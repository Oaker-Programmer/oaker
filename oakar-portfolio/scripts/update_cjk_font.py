"""Rebuild the bundled Noto Serif SC subset from all Chinese copy in src/."""
from pathlib import Path
from urllib.parse import quote
from urllib.request import Request, urlopen
import re

root = Path(__file__).resolve().parent.parent
characters = set()
for path in list(root.glob('src/**/*.js')) + list(root.glob('src/**/*.jsx')) + list(root.glob('src/**/*.css')):
    text = path.read_text(encoding='utf-8')
    characters.update(ch for ch in text if '\u3400' <= ch <= '\u9fff' or '\uf900' <= ch <= '\ufaff')
    characters.update(ch for ch in text if ch in '，。、！？：；“”‘’（）《》〈〉—…·「」『』')
characters.update('的中国文化翻译语言连接沟通世界欢迎联系关于我服务作品精选岁月春夏秋冬晨昏暮夜')
text = ''.join(sorted(characters))
print(f'{len(text)} Chinese characters in the subset')

base_css_url = (
    'https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@400;500;600;700'
    f'&text={quote(text)}&display=swap'
)
request = Request(
    base_css_url,
    headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36'},
)
css = urlopen(request, timeout=45).read().decode('utf-8')
match = re.search(r'src: url\((?P<url>[^)]+)\)', css)
if not match:
    raise SystemExit('Could not find the font URL in the Google Fonts response.')
font_request = Request(match.group('url'), headers={'User-Agent': request.headers['User-agent']})
font_bytes = urlopen(font_request, timeout=45).read()
for output in [root / 'src/fonts/NotoSerifSC-subset.woff2', root / 'public/fonts/NotoSerifSC-subset.woff2']:
    if output.parent.exists():
        output.write_bytes(font_bytes)
        print(f'wrote {output.relative_to(root)} ({len(font_bytes) // 1024} KiB)')
