/* ==========================================================================
   SCROLL TRANSITIONS หน้าแรก — คำนวณความคืบหน้าของแต่ละส่วน (.panel) ตามการเลื่อน
     --enter : 0 = ขอบบนของส่วนเพิ่งโผล่ที่ขอบล่างจอ → 1 = เข้ามาเต็มจอแล้ว
     --leave : 0 = ส่วนถัดไปยังไม่เข้ามา → 1 = ส่วนนี้ถูกเลื่อนพ้นจอไปแล้ว
   CSS (html.sfx .panel ใน style.css) ใช้ค่าพวกนี้ทำ mask/ย่อ/จาง
   ใช้ได้ทั้งโหมดเลื่อนทีละหน้า (จอใหญ่) และเลื่อนปกติ (มือถือ)
   ========================================================================== */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!(window.CSS && CSS.supports('clip-path', 'inset(0 round 4px)'))) return;
  const panels = Array.from(document.querySelectorAll('.panel'));
  if (panels.length < 2) return;

  const root = document.documentElement;
  const nav = document.querySelector('.nav');
  root.classList.add('sfx');

  const clamp01 = v => Math.min(1, Math.max(0, v));
  const last = new Map();
  const set = (p, name, v) => {
    const key = p.dataset.sfxId + name;
    const s = v.toFixed(3);
    if (last.get(key) !== s) { last.set(key, s); p.style.setProperty(name, s); }
  };
  panels.forEach((p, i) => { p.dataset.sfxId = i; });

  let ticking = false;
  function update() {
    ticking = false;
    const vh = window.innerHeight;
    const top = nav ? nav.offsetHeight : 0;     // แถบเมนูติดขอบบน: ถือว่า "เต็มจอ" เมื่อถึงใต้เมนู
    panels.forEach((p, i) => {
      const r = p.getBoundingClientRect();
      const enter = i === 0 ? 1 : clamp01((vh - r.top) / Math.max(1, vh - top));
      const leave = i === panels.length - 1 ? 0 : clamp01((vh - r.bottom) / vh);
      set(p, '--enter', enter);
      set(p, '--leave', leave);
    });
  }

  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  window.addEventListener('resize', update);
  update();
})();
