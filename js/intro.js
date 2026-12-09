/* ==========================================================================
   INTRO หน้าแรก — คุมจังหวะ: ให้ CSS เล่น (หัวใจ → ชื่อพรรค) แล้วสั่งออกด้วยรูหัวใจ
   * เปิด/ไม่เปิด ตัดสินโดยสคริปต์เล็กใน <head> ของ index.html (ใส่คลาส html.intro-on)
   * คลิกที่ใดก็ได้ / ปุ่ม "ข้าม" / Esc / Enter / Space = ข้าม
   * บังคับให้เล่นทุกครั้งเพื่อทดสอบ: เปิด index.html?intro
   ========================================================================== */
(function () {
  const root = document.documentElement;
  const el = document.getElementById('intro');
  if (!el) return;
  if (!root.classList.contains('intro-on')) { el.remove(); return; }

  const SHOW_MS = 3350;   // ความยาวช่วงหัวใจ + ตัวอักษร ก่อนเริ่มเปิดหน้าเว็บ
  const OUT_MS  = 850;    // ต้องตรงกับ animation introOut ใน CSS
  let leaving = false;

  function finish() {
    if (leaving) return;
    leaving = true;
    window.scrollTo(0, 0);
    root.classList.add('intro-reveal', 'intro-go');  // ปล่อยแอนิเมชันหน้าแรกให้เล่นพร้อมรูหัวใจเปิด (และกรณีกดข้ามก่อนฟอนต์โหลด)
    el.classList.add('intro--out');
    setTimeout(() => {
      root.classList.remove('intro-on', 'intro-reveal', 'intro-go');
      el.remove();
      document.removeEventListener('keydown', onKey);
    }, OUT_MS);
  }
  function onKey(e) {
    if (['Escape', 'Enter', ' '].includes(e.key)) { e.preventDefault(); finish(); }
  }

  el.addEventListener('click', finish);
  document.addEventListener('keydown', onKey);

  // รอฟอนต์ของ intro โหลดก่อน (สูงสุด 1.5 วิ) ไม่งั้นตัวอักษรจะโผล่มาเป็นฟอนต์สำรอง แล้วค่อยเริ่มเล่น
  const fonts = document.fonts && document.fonts.load
    ? Promise.all([
        document.fonts.load('700 1em "Dancing Script"'),
        document.fonts.load('800 1em "Noto Sans Thai"'),
        document.fonts.load('600 1em "Noto Sans Thai"', 'คิดเพื่อคุณ'),
      ])
    : Promise.resolve();
  Promise.race([fonts, new Promise(r => setTimeout(r, 1500))]).catch(() => {}).then(() => {
    if (leaving) return;
    root.classList.add('intro-go');
    setTimeout(finish, SHOW_MS);
  });
})();
