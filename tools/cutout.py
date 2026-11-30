# -*- coding: utf-8 -*-
"""ลบพื้นหลังรูปสมาชิก -> PNG โปร่งใส ลงในโฟลเดอร์ photo/cut/"""
import os, glob, io
from rembg import remove, new_session
from PIL import Image

SRC = os.path.join(os.path.dirname(__file__), "..", "photo")
OUT = os.path.join(SRC, "cut")
os.makedirs(OUT, exist_ok=True)

# โมเดลเฉพาะคน แยกตัวคนออกจากพื้นหลังได้เนียนกว่าตัวทั่วไป
session = new_session("u2net_human_seg")

files = sorted(glob.glob(os.path.join(SRC, "*.jpg")))
print(f"found {len(files)} photos")
for f in files:
    name = os.path.splitext(os.path.basename(f))[0]
    with open(f, "rb") as fh:
        data = fh.read()
    cut = remove(
        data,
        session=session,
        alpha_matting=True,               # ขอบเนียนขึ้น
        alpha_matting_foreground_threshold=250,
        alpha_matting_background_threshold=15,
        alpha_matting_erode_size=8,
    )
    img = Image.open(io.BytesIO(cut)).convert("RGBA")
    # ครอปให้ชิดตัวคน (ตัดพื้นที่โปร่งรอบ ๆ ออก) เผื่อขอบเล็กน้อย
    bbox = img.getbbox()
    if bbox:
        pad = int(min(img.size) * 0.02)
        l, t, r, b = bbox
        l = max(0, l - pad); t = max(0, t - pad)
        r = min(img.width, r + pad); b = min(img.height, b + pad)
        img = img.crop((l, t, r, b))
    out = os.path.join(OUT, name + ".png")
    img.save(out)
    print("ok:", os.path.basename(out), img.size)
print("done")
