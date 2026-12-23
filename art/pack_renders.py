"""Package original Blender output into web-sized assets; no external API."""
from pathlib import Path
from PIL import Image,ImageEnhance
import sys
root=Path(sys.argv[1]);out=Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
names='upgrade cow rocket cases storm flight manor mines blackjack plinko merge arena hero'.split()
for n in names:
 p=root/(n+'.png'); im=Image.open(p).convert('RGB')
 # Slight top crop removes unused backdrop, and downsample reduces residual CPU sampling noise.
 if im.width>700: im=im.crop((0,int(im.height*(.12 if n in ('flight','manor') else .035)),im.width,im.height));im.thumbnail((680,680),Image.Resampling.LANCZOS)
 im=ImageEnhance.Color(im).enhance(1.09)
 im.save(out/(n+'.webp'),format='WEBP',quality=90,method=6)
print('Packaged',len(names),'original renders')
