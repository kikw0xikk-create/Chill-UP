"""Static checks for release artifacts. Browser interaction QA remains separate."""
from pathlib import Path
import re, subprocess, sys
from PIL import Image
root=Path(__file__).resolve().parents[1]
dist=root/'dist'; errs=[]
html=(dist/'index.html').read_text();js=(dist/'app.js').read_text();css=(dist/'style.css').read_text()
for f in ['index.html','app.js','style.css']:
 if not (dist/f).is_file():errs.append('Missing '+f)
if (dist/'__qa-mobile.html').exists():errs.append('Temporary QA harness in deployment')
res=subprocess.run(['node','--check',str(dist/'app.js')],capture_output=True,text=True)
if res.returncode:errs.append(res.stderr)
assets=['upgrade','cow','rocket','cases','storm','flight','manor','mines','blackjack','plinko','merge','arena','hero','rocket-sprite','cow-sprite','flight-sprite']
assets+=sorted(set(re.findall(r"['\"](tg-[a-z-]+|studio-[a-z-]+)['\"]",js)))
for stem in assets:
 p=dist/'media'/(stem+'.webp')
 if not p.exists():errs.append('Missing '+p.name)
 else:
  try:Image.open(p).verify()
  except Exception as e:errs.append(str(p)+': '+str(e))
if 'Пополнение<br><small>Отключено' not in js or 'Вывод<br><small>Отключено' not in js:errs.append('Wallet disabled labels missing')
for route in ['home','cases','market','bonuses','profile','wallet','inventory','tasks']:
 if route not in js:errs.append('Missing route '+route)
v17=['galactic-case','aurora-promo-case','cow-stage','rocket-stage','flight-stage']+['icon-'+x for x in ['gram','star','game','cases','market','gift','profile','book','heart','shield','eye','info','search','history','wallet','palette','image','crystal']]
for stem in v17:
 p=dist/'media'/(stem+'.webp')
 try:
  with Image.open(p) as im:
   if stem.startswith('icon-') and (im.mode!='RGBA' or im.getchannel('A').getextrema()[0]!=0):errs.append('Missing alpha '+stem)
   im.verify()
 except Exception as e:errs.append(str(p)+': '+str(e))
print('Assets checked:',len(assets)+len(v17))
print('Screenshot files:',len(list((root/'frontend_screenshots').rglob('*.jpg'))))
if errs:print('\n'.join(errs));sys.exit(1)
print('Static checks passed; no financial engine configured.')
