"""Static release validation. Browser checks in render-smoke and the scenario tests."""
from pathlib import Path
import re
import subprocess
from PIL import Image

root = Path(__file__).resolve().parents[1]
dist = root / 'dist'
html = (dist / 'index.html').read_text(encoding='utf-8')
style = (dist / 'style.css').read_text(encoding='utf-8')
js = '\n'.join(p.read_text(encoding='utf-8') for p in dist.glob('*.js'))
for name in ['app.js', 'arcade.js', 'puzzles.js']:
    subprocess.run(['node', '--check', str(dist / name)], check=True)
    assert name + '?v=29' in html
assert 'style.css?v=29' in html
for route in ['home', 'cases', 'tasks', 'bonuses', 'profile', 'wallet', 'history',
              'auth', 'market', 'inventory', 'upgrade', 'cow', 'rocket', 'storm',
              'flight', 'manor', 'mines', 'blackjack', 'plinko', 'merge', 'arena']:
    assert route in js, route
for path in re.findall(r'url\([\'"]?([^\'"?)]+)', style):
    assert (dist / path).is_file(), path
for banned in ['Math.random(', 'initDataUnsafe', 'openInvoice(', 'sendTransaction(',
               'chill-currency', 'Лимит вывода', 'Макет количества', 'Emoji']:
    assert banned not in js + html, banned
assert not re.search(r'[\U0001F300-\U0001FAFF]', html + js)
keys = re.findall(r'localStorage\.setItem\(\s*[\'"](.+?)[\'"]', js)
assert set(keys) == {'chill-theme', 'chill-favorites', 'chill-owner-sandbox-v24', 'chill-atmosphere'}, keys
assets = sorted((dist / 'media').glob('*.webp'))
for path in assets:
    with Image.open(path) as im:
        im.load()
        assert im.width >= 64 and im.height >= 64, path
        if path.stem.endswith('-sprite') or path.stem in ['won', 'lost', 'fox', 'icebox']:
            assert 'A' in im.getbands(), path
credits = (root / 'art/PUBLIC_NFT_ASSETS.md').read_text(encoding='utf-8')
gifts = list((dist / 'media').glob('tg-*.webp'))
assert len(gifts) == 12
for path in gifts:
    assert path.stem in credits and path.stem in js, path
for path in re.findall(r'https://raw.githubusercontent.com/ssamy2/TelegramGiftsAssests/main/models/(\S+)', credits):
    assert path in js, path
print('Static checks passed.', len(assets), 'WebP images,', len(gifts), 'public models,',
      len(list((root / 'frontend_screenshots').rglob('*.jpg'))), 'QA screenshots.')
