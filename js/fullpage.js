/* ==========================================================================
   Fullpage scroll — เลื่อนทีละหน้าจอเต็ม (ทีละขั้น) สไตล์ landing page เกม
   หมุนเมาส์/กดลูกศร/ปัดนิ้ว 1 ครั้ง = เลื่อนไป 1 ส่วน
   เปิดใช้เฉพาะจอใหญ่ (>900px) — จอมือถือใช้สกรอลล์ปกติ
   ========================================================================== */
(function () {
  const panels = Array.from(document.querySelectorAll('.panel'));
  if (panels.length < 2) return;

  // เปิด/รีเฟรชหน้าเว็บ → เริ่มที่ส่วนแรกเสมอ (ไม่ให้เบราว์เซอร์กระโดดกลับไปตำแหน่งเดิม)
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (!location.hash) {
    window.scrollTo(0, 0);
    window.addEventListener('load', () => window.scrollTo(0, 0));
  }

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mq = window.matchMedia('(min-width: 901px) and (hover: hover) and (pointer: fine)');

  let enabled = false;
  let current = 0;
  let animating = false;

  // ---- จุดนำทางด้านขวา (dot nav) ----
  const nav = document.createElement('div');
  nav.className = 'fp-nav';
  nav.innerHTML = panels.map((_, i) =>
    `<button class="fp-dot" data-i="${i}" aria-label="ไปส่วนที่ ${i + 1}"></button>`
  ).join('');
  document.body.appendChild(nav);
  const dots = Array.from(nav.querySelectorAll('.fp-dot'));

  const markDots = () => dots.forEach((d, i) => d.classList.toggle('is-active', i === current));

  function nearestIndex() {
    const y = window.scrollY;
    let idx = 0;
    panels.forEach((p, i) => { if (p.offsetTop <= y + 4) idx = i; });
    return idx;
  }

  // ---- เลื่อนแบบนุ่มนวลด้วย rAF + easing (คุมความเร็ว/จังหวะเอง ไม่พึ่ง smooth ของเบราว์เซอร์) ----
  const easeInOutCubic = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  let rafId = null;

  function animateTo(targetY, dur, done) {
    cancelAnimationFrame(rafId);
    const startY = window.scrollY;
    const dist = targetY - startY;
    if (dur <= 0 || Math.abs(dist) < 2) { window.scrollTo(0, targetY); if (done) done(); return; }
    let startTs = null;
    function step(ts) {
      if (startTs === null) startTs = ts;
      const p = Math.min(1, (ts - startTs) / dur);
      window.scrollTo(0, startY + dist * easeInOutCubic(p));
      if (p < 1) rafId = requestAnimationFrame(step);
      else if (done) done();
    }
    rafId = requestAnimationFrame(step);
  }

  function goTo(i) {
    i = Math.max(0, Math.min(panels.length - 1, i));
    if (animating) return;
    current = i;
    animating = true;
    markDots();
    animateTo(panels[i].offsetTop, reduce ? 0 : 820, () => {
      // หน่วงสั้น ๆ หลังเลื่อนจบ กันโมเมนตัมเมาส์/แทร็กแพดสั่งเลื่อนข้ามหลายพาเนล
      setTimeout(() => { animating = false; }, reduce ? 0 : 90);
    });
  }

  // ---- หมุนเมาส์ ----
  const introOn = () => document.documentElement.classList.contains('intro-on');

  function onWheel(e) {
    if (!enabled) return;
    e.preventDefault();
    if (animating || introOn()) return;
    if (e.deltaY > 14) goTo(current + 1);
    else if (e.deltaY < -14) goTo(current - 1);
  }

  // ---- คีย์บอร์ด ----
  function onKey(e) {
    if (!enabled || introOn()) return;
    if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
      e.preventDefault(); goTo(current + 1);
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      e.preventDefault(); goTo(current - 1);
    } else if (e.key === 'Home') {
      e.preventDefault(); goTo(0);
    } else if (e.key === 'End') {
      e.preventDefault(); goTo(panels.length - 1);
    }
  }

  // ---- ปัดนิ้ว (เผื่อจอสัมผัสจอใหญ่) ----
  let touchY = null;
  function onTouchStart(e) { if (enabled) touchY = e.touches[0].clientY; }
  function onTouchMove(e) {
    if (!enabled || animating || touchY === null || introOn()) return;
    const dy = touchY - e.touches[0].clientY;
    if (Math.abs(dy) > 44) { e.preventDefault(); goTo(current + (dy > 0 ? 1 : -1)); touchY = null; }
  }

  dots.forEach(d => d.addEventListener('click', () => goTo(parseInt(d.dataset.i, 10))));

  // อัปเดตจุด active เวลาเลื่อนเอง (เช่นลากสกรอลล์บาร์)
  let sTick = false;
  window.addEventListener('scroll', () => {
    if (sTick) return; sTick = true;
    requestAnimationFrame(() => {
      if (!animating) { current = nearestIndex(); markDots(); }
      sTick = false;
    });
  }, { passive: true });

  function enable() {
    if (enabled) return;
    enabled = true;
    document.body.classList.add('fp-on');
    // ปิด smooth ของ CSS ไว้ก่อน แล้วให้ rAF ของเราคุมความนุ่มนวลแทน
    document.documentElement.style.scrollBehavior = 'auto';
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKey);
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    current = nearestIndex();
    markDots();
  }
  function disable() {
    if (!enabled) return;
    enabled = false;
    document.body.classList.remove('fp-on');
    document.documentElement.style.scrollBehavior = '';
    cancelAnimationFrame(rafId);
    window.removeEventListener('wheel', onWheel, { passive: false });
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('touchstart', onTouchStart);
    window.removeEventListener('touchmove', onTouchMove, { passive: false });
  }

  const apply = () => { if (mq.matches) enable(); else disable(); };
  apply();
  if (mq.addEventListener) mq.addEventListener('change', apply);
  else if (mq.addListener) mq.addListener(apply);
})();
