"""Import the five personal photographs supplied by Oakar into the gallery."""
from pathlib import Path
from PIL import Image, ImageOps

objects = Path(r'C:\Users\USER-TUF A15\.dsh\attachments\v1\objects')
hashes = [
    'b6b7082dddb0530aac6b99ffc3ffae374b280262292d52a57857b9b6ed5d2971',
    '8e3b55699052490a892128e6dd4fdfab09bf079657b0e3cd1e2d4b57b5999e89',
    '68cf3be22cf1862205d0ac1803986c6dfd5eecb734aaa54c4a30f607c13a5d6f',
    'dc822ccd736bc1f882cd563c17c6a65e6cf58107539b60313fba606a3ea8be13',
    '169c2f8496c29d52f82daf963d21f6d98aff04067f9d7a0065b2028053ec95b1',
]
out_dir = Path(__file__).resolve().parent.parent / 'public' / 'images' / 'personal'
out_dir.mkdir(parents=True, exist_ok=True)

for index, digest in enumerate(hashes, start=1):
    source = next((objects / digest[:2]).glob(f'{digest}*'))
    image = Image.open(source)
    image = ImageOps.exif_transpose(image).convert('RGB')
    width, height = image.size
    longest = max(width, height)
    if longest > 1400:
        scale = 1400 / longest
        image = image.resize((round(width * scale), round(height * scale)), Image.Resampling.LANCZOS)
    target = out_dir / f'personal-{index:02d}.webp'
    image.save(target, 'WEBP', quality=84, method=6)
    print(f'{target.name}: {image.size[0]}x{image.size[1]}  {target.stat().st_size // 1024} KiB'
          f'  ratio={image.size[0] / image.size[1]:.3f}')