#!/usr/bin/env python3
"""Build tiny Hamburg background images from the homepage's nine original slides."""
from pathlib import Path
from urllib.parse import unquote, quote
from urllib.request import urlopen
from io import BytesIO
from PIL import Image, ImageOps

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
SLIDES = [
    "slide1.png", "New Project (3).png", "paperforwater.png",
    "New Project (10).png", "New Project (5).png", "New Project (6).png",
    "New Project (7).png", "New Project (8).png", "New Project (9).png",
]
out = HERE / "slides"
out.mkdir(exist_ok=True)
for i, name in enumerate(SLIDES, 1):
    local = ROOT / "i/assets/static/slides" / name
    if local.is_file():
        source = local
    else:
        with urlopen("https://openrockets.com/i/assets/static/slides/" + quote(name), timeout=30) as response:
            source = BytesIO(response.read())
    with Image.open(source) as image:
        small = ImageOps.fit(ImageOps.exif_transpose(image).convert("RGB"), (64, 36), Image.Resampling.LANCZOS)
        target = out / f"{i}.webp"
        small.save(target, "WEBP", quality=45, method=6)
        print(f"{target.name}: {target.stat().st_size} bytes")
