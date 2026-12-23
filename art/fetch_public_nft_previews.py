"""Small set of public Telegram collectible model thumbnails for private UI reference.
Sources: Telegram public collectible pages and ssamy2/TelegramGiftsAssests (README says free to use).
These are model illustrations, not inventory, listing offers, prices or proof of ownership.
"""
import json,urllib.request, pathlib, sys
from PIL import Image
repo='https://api.github.com/repos/ssamy2/TelegramGiftsAssests/contents/models/'
out=pathlib.Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
groups=[
('plush_pepe','christmas','tg-plush-pepe-christmas'),
('toy_bear','snowman','tg-toy-bear-snowman'),
('toy_bear','polar_bear','tg-toy-bear-polar'),
('snow_globe','winter','tg-snow-globe-winter'),
('snow_globe','night_snow','tg-snow-globe-night'),
('eternal_rose','opal_dream','tg-eternal-rose-opal'),
('eternal_rose','celestial_bud','tg-eternal-rose-celestial'),
('durovs_cap','jade','tg-durovs-cap-jade'),
('durovs_cap','ivory','tg-durovs-cap-ivory'),
('jelly_bunny','meat_jelly','tg-jelly-bunny-meat'),
('jelly_bunny','pinkie_pie','tg-jelly-bunny-pinkie'),
('crystal_ball','teddy_bear','tg-crystal-ball-bear')]
def fetch(url):
 req=urllib.request.Request(url,headers={'User-Agent':'ChillUP-PrivatePrototype/1.0','Accept':'application/vnd.github+json'})
 return urllib.request.urlopen(req,timeout=18).read()
cache={}
verify=[]
for group,model,stem in groups:
 try:
  if group not in cache:cache[group]=json.loads(fetch(repo+group))
  item=next(i for i in cache[group] if i['name']==model+'.webp')
  url=item['download_url']
  body=fetch(url);p=out/(stem+'.webp');p.write_bytes(body)
  im=Image.open(p);im.verify();print('OK',stem,len(body));verify.append((stem,url))
 except Exception as e: print('BLOCKED',stem,repr(e))
pathlib.Path(out.parent.parent/'art'/'PUBLIC_NFT_ASSETS.md').write_text('# Public NFT-model reference images\n\nSource: [TelegramGiftsAssests](https://github.com/ssamy2/TelegramGiftsAssests), public model thumbnails, repository README states free to use. Original gift artwork belongs to its creators. The local frontend does not claim ownership of any token or display real offers. Only model artwork is shown; the original token number/owner/backdrop are not represented.\n\n'+'\n'.join(f'- {stem}: {url}' for stem,url in verify)+'\n')
