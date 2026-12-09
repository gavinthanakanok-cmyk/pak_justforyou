# เว็บพรรค Just for u — เลือกตั้งประธานนักเรียน (Prototype)

เว็บไซต์หาเสียงแบบ static (HTML/CSS/JS) ธีมจากโลโก้พรรค: แดงหัวใจ · ครีม · เงิน

## หน้าเว็บ
| ไฟล์ | หน้า |
|------|------|
| `index.html` | หน้าหลัก |
| `members.html` | หน้าสมาชิก |
| `policies.html` | หน้านโยบาย |

## วิธีดู prototype
ดับเบิลคลิกเปิด `index.html` ในเบราว์เซอร์ได้เลย (ไม่ต้องติดตั้งอะไร)
หรือรันเซิร์ฟเวอร์ในโฟลเดอร์นี้:

```powershell
python -m http.server 8000
# แล้วเปิด http://localhost:8000
```

## เว็บจริง (GitHub Pages)
- เว็บ: https://gavinthanakanok-cmyk.github.io/pak_justforyou/
- โค้ด: https://github.com/gavinthanakanok-cmyk/pak_justforyou

### วิธีอัปเดตเว็บ
แก้ไฟล์ตามปกติ แล้วรันในโฟลเดอร์นี้:

```powershell
git add -A
git commit -m "อธิบายสั้น ๆ ว่าแก้อะไร"
git push
```

รอประมาณ 1 นาที เว็บจริงจะอัปเดตเอง (ถ้ายังเห็นของเก่า ให้กด Ctrl+F5)

> รูปใน `photo/` จะ **ไม่ถูกอัปโหลด** ยกเว้นที่ระบุไว้ใน `.gitignore` (ตอนนี้มีแค่รูปประธาน + cover)
> ถ้าจะใช้รูปใหม่บนเว็บ ต้องเพิ่มบรรทัด `!photo/ชื่อไฟล์` ใน `.gitignore` ด้วย

## ธีมสี (แก้ได้ที่ `css/style.css` → `:root`)
- ❤️ แดง `#C8102E` (`--primary`) — สีหลัก/ปุ่ม (ตัวอักษรบนพื้นแดงเป็นสีขาว)
- แดงเข้ม `#A50E26` (`--accent`) — ตัวอักษรเน้นบนพื้นขาว
- ครีม `#F7EEE3` (`--cream`) · เงิน `#C3C8CE` (`--silver`)
- ฟอนต์: **Noto Sans Thai** ทั้งเว็บ (หัวข้อใหญ่ใช้แบบบีบแคบ `font-stretch: 75%` หนา 800) · **Dancing Script** เฉพาะตัว J ในโลโก้และ intro
- สไตล์ "โมเดิร์น" อยู่ในบล็อก `MODERN LAYER` ของ `css/style.css`

## แอนิเมชันหน้าแรก
- **Intro** (`js/intro.js` + CSS ส่วน INTRO): หัวใจขยายเต็มจอ → ชื่อพรรคแบบ kinetic typography → รูปหัวใจเปิดเข้าหน้าเว็บ
  เล่นเมื่อเปิดเว็บใหม่/รีเฟรช · ไม่เล่นเมื่อกดกลับมาหน้าแรกจากหน้าอื่น · บังคับเล่น: `index.html?intro` · กดตรงไหนก็ได้เพื่อข้าม
- **Scroll transitions** (`js/scrollfx.js` + CSS ส่วน SCROLL TRANSITIONS): ส่วนที่เข้ามาขยายจากการ์ดมุมโค้งจนเต็มจอ ส่วนที่ออกย่อและจางลง

## สิ่งที่ต้องแก้ให้เป็นข้อมูลจริง
เนื้อหาตอนนี้เป็นตัวอย่าง (placeholder) — เปลี่ยนได้แก่:
- ชื่อพรรค / เบอร์ / ปีการศึกษา
- ชื่อ–สกุลผู้สมัครและสมาชิก (ใน `members.html` และ hero ของ `index.html`)
- รายละเอียดนโยบาย (`policies.html`)
- ลิงก์โซเชียลใน footer

> มี project agent `party-web` ใน `.claude/agents/` ช่วยแก้ไข/พัฒนาเว็บนี้ต่อได้

## รองรับมือถือ / แท็บเล็ต
ทดสอบแล้ว 36 ขนาดจอ (จำลองใน Chromium พร้อมโหมดสัมผัส): iPhone SE → 16 Pro Max, Galaxy S24/S24+/Ultra, A15/A55,
Z Flip 6, Z Fold 6 (พับ/กาง), Pixel 8/9 Pro XL, Redmi Note 13, OPPO/vivo, จอเล็ก 320px,
iPad mini / iPad 10 / iPad Air / iPad Pro 11 & 13 และ Galaxy Tab S9 — ทั้งแนวตั้งและแนวนอน
- จอ ≤ 720px ใช้เมนู ☰ · จอสัมผัส (มือถือ/iPad) เลื่อนปกติ ไม่ใช้โหมดเลื่อนทีละหน้า (ใช้เฉพาะคอมที่มีเมาส์)
- กฎเฉพาะมือถือ/แท็บเล็ตอยู่ในบล็อก `MOBILE & TABLET` ของ `css/style.css`
