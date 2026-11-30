# -*- coding: utf-8 -*-
"""จำลองเอฟเฟกต์ตัวคน 2 เลเยอร์ (เงาซ้อนหลัง + ตัวจริง) บนฉากเหลือง"""
import os, math
from PIL import Image, ImageDraw, ImageFilter

BASE = os.path.join(os.path.dirname(__file__), "..")
W, H = 900, 1000
panel = Image.new("RGBA", (W, H), (0, 0, 0, 0))

grad = Image.new("RGBA", (W, H)); gd = grad.load()
for y in range(H):
    t = y / H
    for x in range(W):
        gd[x, y] = (int(255 - 8 * t), int(247 - 30 * t), int(218 - 100 * t), 255)
panel.alpha_composite(grad)

# วงแหวน
rings = Image.new("RGBA", (W, H), (0, 0, 0, 0)); rd = ImageDraw.Draw(rings)
rcx, rcy = int(W*.5), int(H*.43)
for r, a, w in [(150, 30, 3), (224, 22, 2), (292, 80, 3)]:
    rd.ellipse([rcx-r, rcy-r, rcx+r, rcy+r], outline=(138, 101, 0, a), width=w)
panel.alpha_composite(rings)

person = Image.open(os.path.join(BASE, "photo", "cut", "34649_20260604052445.png")).convert("RGBA")
figH = int(H * .78)
sc = figH / person.height
nw, nh = int(person.width * sc), int(person.height * sc)
main = person.resize((nw, nh), Image.LANCZOS)
bx, by = (W - nw) // 2, H - nh

# เงาคน (silhouette): ดำ + เบลอ + จาง + เยื้อง + สเกล
sil = Image.new("RGBA", main.size, (0, 0, 0, 0))
sil.paste((0, 0, 0, 255), (0, 0), main)      # ทำเป็นดำตาม alpha
sscale = 1.05
sw, sh = int(nw * sscale), int(nh * sscale)
sil = sil.resize((sw, sh), Image.LANCZOS).filter(ImageFilter.GaussianBlur(4))
# ลด opacity เหลือ ~15%
al = sil.split()[3].point(lambda a: int(a * .15))
sil.putalpha(al)
# วางเยื้องขวา 46 ขึ้น 8 (อิงฐานเท้าเดียวกัน)
sbx = bx + 46 - (sw - nw) // 2
sby = (H - sh) - 8
panel.alpha_composite(sil, (sbx, sby))

# ตัวจริง + เงาตกกระทบ
drop = Image.new("RGBA", main.size, (0, 0, 0, 0))
drop.paste((23, 23, 23, 90), (0, 0), main)
drop = drop.filter(ImageFilter.GaussianBlur(12))
panel.alpha_composite(drop, (bx + 6, by + 14))
panel.alpha_composite(main, (bx, by))

panel.convert("RGB").save(os.path.join(os.path.dirname(__file__), "preview_art.png"), quality=90)
print("saved")
