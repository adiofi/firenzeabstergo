"""Generate the local artistic map from a downloaded OpenStreetMap snapshot.
Usage: python scripts/build_map.py /absolute/path/to/overpass.json
OSM data © OpenStreetMap contributors, ODbL 1.0; see docs/MAPA.md.
"""
import json,sys,pathlib,html,random
src=pathlib.Path(sys.argv[1]);data=json.loads(src.read_text());W,H=2000,1900
west,east,south,north=11.2425,11.2710,43.7625,43.7820
random.seed(1476)
def project(p):return ((p['lon']-west)/(east-west)*W,(north-p['lat'])/(north-south)*H)
def path(g,closed=False):
 return 'M'+'L'.join(f'{x:.1f},{y:.1f}' for x,y in map(project,g))+('Z' if closed else '')
out=['''<svg xmlns="http://www.w3.org/2000/svg" width="2000" height="1900" viewBox="0 0 2000 1900"><title>Firenze · plano artístico sobre cartografía real de OpenStreetMap</title><defs><pattern id="roof" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><path d="M0 0V5" stroke="#827d74" stroke-width=".45" opacity=".26"/></pattern><pattern id="water" width="12" height="7" patternUnits="userSpaceOnUse"><path d="M0 3H12" stroke="#a4adae" stroke-width=".6" opacity=".4"/></pattern></defs><rect width="2000" height="1900" fill="#eeebe4"/>''']
# Local green spaces, drawn as subdued gray gardens.
for e in data['elements']:
 t=e.get('tags',{});g=e.get('geometry',[])
 if len(g)<3:continue
 if t.get('leisure') in ['park','garden'] or t.get('landuse') in ['grass','forest','recreation_ground']:
  out.append(f'<path d="{path(g,True)}" fill="#d9ddd3" stroke="#bbc0b3" stroke-width="1"/>')
# The Arno water polygons are included by the Overpass natural=water query.
water=[]
for e in data['elements']:
 t=e.get('tags',{});g=e.get('geometry',[])
 if t.get('natural')=='water' and len(g)>2:
  water.append(f'<path d="{path(g,True)}" fill="#c6d0d0" stroke="#9ca8a8" stroke-width="1.8"/><path d="{path(g,True)}" fill="url(#water)"/>')
if not water:
 # Approximate banks only if the source lacks water polygons.
 points=[{'lon':11.24,'lat':43.7712},{'lon':11.248,'lat':43.7693},{'lon':11.2532,'lat':43.7679},{'lon':11.262,'lat':43.7661},{'lon':11.272,'lat':43.7654}]
 water=[f'<path d="{path(points)}" fill="none" stroke="#bfc9ca" stroke-width="65"/>']
out+=water
# Streets use no external tiles or map service at runtime.
for e in data['elements']:
 t=e.get('tags',{});g=e.get('geometry',[])
 if 'highway' not in t or len(g)<2:continue
 if t['highway'] in ['steps','footway','path','pedestrian']:width=2.2
 elif t['highway'] in ['primary','secondary','tertiary']:width=6
 else:width=3.5
 out.append(f'<path d="{path(g)}" fill="none" stroke="#f8f6f0" stroke-width="{width}" stroke-linejoin="round"/>')
# Building footprints: shadow, fine outline, and hand-engraved roof hatching.
count=0
out.append('<g stroke-linejoin="round">')
for e in data['elements']:
 t=e.get('tags',{});g=e.get('geometry',[])
 if 'building' not in t or len(g)<3:continue
 d=path(g,True);fill=random.choice(['#d0cdc5','#d8d4cb','#dcd8ce','#c9c6be','#d5d1c7'])
 out.append(f'<path d="{d}" fill="#918b81" opacity=".14" transform="translate(1.6 2)"/><path d="{d}" fill="{fill}" stroke="#938e84" stroke-width=".65"/><path d="{d}" fill="url(#roof)"/>');count+=1
out.append('</g>')
# District labels sit in quiet spaces and do not replace actual street data.
for lon,lat,text in [(11.2484,43.7790,'SANTA MARIA NOVELLA'),(11.2620,43.7794,'SAN MARCO'),(11.2605,43.7720,'SAN GIOVANNI'),(11.2490,43.7645,'OLTRARNO')]:
 x,y=project({'lon':lon,'lat':lat});out.append(f'<text x="{x:.1f}" y="{y:.1f}" text-anchor="middle" fill="#66655e" opacity=".55" font-family="Georgia,serif" font-size="19" letter-spacing="5">{text}</text>')
# Arno label follows its west-east flow.
x,y=project({'lon':11.2585,'lat':43.76685});out.append(f'<text x="{x:.1f}" y="{y:.1f}" fill="#687b7e" font-family="Georgia,serif" font-size="21" letter-spacing="9" transform="rotate(12 {x:.1f} {y:.1f})">ARNO</text>')
out.append('</svg>');dest=pathlib.Path(__file__).resolve().parents[1]/'assets/map.svg';dest.write_text(''.join(out));print(f'{count} real building footprints; {dest.stat().st_size} bytes; {len(water)} water shapes')
