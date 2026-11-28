from pathlib import Path
from PIL import Image, ImageEnhance, ImageFilter, ImageOps
import math
import random

root = Path(__file__).resolve().parent.parent
src = Image.open(root / 'public/images/cloudscape.jpg').convert('RGB')
print('source', src.size)

# Crop cloud-rich patches, avoiding the horizon and the dominant sun.
boxes = [
    (150, 355, 610, 755),
    (510, 405, 940, 760),
    (900, 390, 1335, 750),
]
random.seed(8)

for index, box in enumerate(boxes, start=1):
    crop = src.crop(box)
    crop = ImageOps.fit(crop, (512, 512), method=Image.Resampling.LANCZOS, centering=(0.5, 0.55))
    gray = ImageOps.grayscale(crop)
    gray = ImageEnhance.Contrast(gray).enhance(1.15)
    gray = ImageEnhance.Brightness(gray).enhance(1.05)
    # Slightly blur only the finest photographic texture so it reads as volume,
    # then lift the cloud highlights.
    gray = gray.filter(ImageFilter.GaussianBlur(0.7))
    gray = gray.point(lambda value: min(255, int(value * 1.18 + 12)))
    image = Image.merge('RGB', (gray, gray, gray))

    mask = Image.new('L', (512, 512), 0)
    pixels = mask.load()
    for y in range(512):
        for x in range(512):
            nx = (x - 256) / 250
            ny = (y - 238) / 235
            dist = math.sqrt(nx * nx + ny * ny)
            noise = random.uniform(-0.045, 0.045)
            edge = 1 - max(0, min(1, (dist + noise - 0.52) / 0.4))
            edge = edge ** 1.35
            # Keep a heavier base so overlap reads as volume.
            vertical = 0.72 + (y / 512) * 0.28
            pixels[x, y] = int(max(0, min(255, edge * vertical * 255)))
    mask = mask.filter(ImageFilter.GaussianBlur(6))
    image.putalpha(mask)
    out = root / f'public/images/cloud-puff-{index}.png'
    image.save(out, optimize=True)
    print(out.name, out.stat().st_size)
