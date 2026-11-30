/* ==========================================================================
   แอนิเมชัน: reveal-on-scroll + นับตัวเลขสถิติ
   โหลดไฟล์นี้ "หลัง" สคริปต์ที่ render การ์ด (members/policies) เพื่อให้เห็น element ครบ
   ========================================================================== */
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // element ที่อยากให้เลื่อนโผล่ตอนสกรอลล์
  const SEL = [
    '.section__head', '.feature', '.person',
    '.team-card', '.workforce .tagline', '.workforce .sub', '.marquee',
    '.hero__art', '.cta',
    '.quest__top', '.quest__intro', '.quest__panel', '.quest__nav',
    '.pagehead h1', '.pagehead p'
  ].join(',');

  const items = Array.from(document.querySelectorAll(SEL));

  // เลือกทิศทางการโผล่ให้มีจังหวะแบบ landing page เกม
  const variantFor = el => {
    if (el.classList.contains('cta') || el.classList.contains('marquee')) return 'reveal--zoom';
    return '';
  };

  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(el => el.classList.add('reveal', 'in'));
  } else {
    items.forEach(el => {
      el.classList.add('reveal');
      const v = variantFor(el);
      if (v) el.classList.add(v);
    });
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        // หน่วงเวลาแบบสลับ ให้ element ในกลุ่มเดียวกันโผล่ไล่กันเป็นจังหวะ
        const group = Array.from(el.parentElement.children).filter(c => c.classList.contains('reveal'));
        const idx = Math.max(0, group.indexOf(el));
        el.style.transitionDelay = (idx % 6) * 0.1 + 's';
        el.classList.add('in');
        obs.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    items.forEach(el => io.observe(el));
  }

  // ---------- พารัลแลกซ์ hero: เนื้อหาลอยขึ้น + จางหายตอนสกรอลล์ ----------
  if (!reduce) {
    const hero = document.querySelector('.hero--cover');
    const inner = hero && hero.querySelector('.hero__inner');
    if (hero && inner) {
      let ticking = false;
      const update = () => {
        const y = window.scrollY;
        const h = hero.offsetHeight || 1;
        inner.style.transform = 'translateY(' + (y * 0.28) + 'px)';
        inner.style.opacity = Math.max(0, 1 - y / (h * 0.85));
        ticking = false;
      };
      window.addEventListener('scroll', () => {
        if (!ticking) { requestAnimationFrame(update); ticking = true; }
      }, { passive: true });
      update();
    }
  }

  // ---- นับตัวเลขสถิติขึ้น (เล่นครั้งเดียวเมื่อเห็น) ----
  const nums = Array.from(document.querySelectorAll('.stat__num'));
  const countUp = el => {
    const raw = el.textContent.trim();
    const target = parseInt(raw, 10);
    if (isNaN(target)) return;
    const suffix = raw.replace(/[0-9]/g, '');
    if (reduce) { el.textContent = target + suffix; return; }
    const dur = 1100;
    let startT = null;
    const tick = now => {
      if (startT === null) startT = now;
      const p = Math.min(1, (now - startT) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  if (nums.length) {
    if (reduce || !('IntersectionObserver' in window)) {
      nums.forEach(countUp);
    } else {
      const io2 = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          countUp(entry.target);
          obs.unobserve(entry.target);
        });
      }, { threshold: 0.6 });
      nums.forEach(el => io2.observe(el));
    }
  }
})();
