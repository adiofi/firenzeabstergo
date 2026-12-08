"""Rasterize the exact OSM geometry for a lightweight, local mobile map texture.
No external rendering service, map tiles or runtime network dependency.
"""
import json,pathlib,random,sys,math
from PIL import Image,ImageDraw,ImageFont
root=pathlib.Path(__file__).resolve().parents[1];data=json.load(open(sys.argv[1]))['elements'];S=2;W,H=2000,1900;random.seed(1476)
im=Image.new('RGB',(W*S,H*S),'#eeebe4');d=ImageDraw.Draw(im)
def point(p):return ((p['lon']-11.2425)/.0285*W*S,(43.7820-p['lat'])/.0195*H*S)
def pts(e):return [point(p) for p in e['geometry']]
for e in data:
 t=e.get('tags',{});g=e.get('geometry',[])
 if len(g)<3:continue
 if t.get('natural')=='water':d.polygon(pts(e),fill='#c7d0cf',outline='#9eaeae',width=2)
for e in data:
 t=e.get('tags',{});g=e.get('geometry',[])
 if len(g)<2 or 'highway' not in t:continue
 width=6 if t['highway'] in ['primary','secondary','tertiary'] else 3
 d.line(pts(e),fill='#faf8f1',width=width*S,joint='curve')
for e in data:
 t=e.get('tags',{});g=e.get('geometry',[])
 if len(g)<3 or 'building' not in t:continue
 p=pts(e);d.polygon([(x+2*S,y+2*S) for x,y in p],fill='#b9b4a9');fill=random.choice(['#d0cdc5','#d8d4cb','#dcd8ce','#c9c6be','#d5d1c7']);d.polygon(p,fill=fill,outline='#938e83',width=1*S)
 # Fine engraving clipped to individual roofs; small blocks retain clean outlines.
 xs=[v[0] for v in p];ys=[v[1] for v in p];x0,y0=max(0,int(min(xs))),max(0,int(min(ys)));x1,y1=min(W*S,int(max(xs))+1),min(H*S,int(max(ys))+1)
 if x1-x0>12*S and y1-y0>8*S and 0<(x1-x0)*(y1-y0)<1000000:
  size=(x1-x0,y1-y0);mask=Image.new('L',size);md=ImageDraw.Draw(mask);md.polygon([(x-x0,y-y0) for x,y in p],fill=45);hatch=Image.new('RGB',size,fill);hd=ImageDraw.Draw(hatch)
  for v in range(-size[1],size[0],5*S):hd.line([(v,size[1]),(v+size[1],0)],fill='#827d73',width=1)
  im.paste(hatch,(x0,y0),mask)
fontpath='/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf'
try:font=ImageFont.truetype(fontpath,22*S)
except:font=ImageFont.load_default()
for lon,lat,label in [(11.2479,43.7787,'SANTA MARIA NOVELLA'),(11.2620,43.7794,'SAN MARCO'),(11.2605,43.7720,'SAN GIOVANNI'),(11.2490,43.7639,'OLTRARNO')]:
 x,y=point({'lat':lat,'lon':lon});d.text((x,y),label,font=font,fill='#99978f',anchor='mm')
im.resize((3000,2850),Image.Resampling.LANCZOS).save(root/'assets/map.webp',quality=87,method=6)
print('Local map texture:',(root/'assets/map.webp').stat().st_size,'bytes')
