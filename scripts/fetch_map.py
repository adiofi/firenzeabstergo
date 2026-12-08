import urllib.request,urllib.parse,pathlib,json
bbox='43.7625,11.2425,43.7820,11.2710'
query='[out:json][timeout:60];(way["building"]('+bbox+');way["highway"]('+bbox+');way["waterway"]('+bbox+');way["natural"="water"]('+bbox+'););out geom;'
for host in ['https://overpass.kumi.systems/api/interpreter','https://overpass-api.de/api/interpreter']:
 try:
  req=urllib.request.Request(host,data=urllib.parse.urlencode({'data':query}).encode(),headers={'User-Agent':'FirenzeAbstergo/1.0 (personal travel guide)'})
  raw=urllib.request.urlopen(req,timeout=80).read();d=json.loads(raw);assert 'elements' in d
  (pathlib.Path(__file__).resolve().parents[1] / 'data' / 'cartography-source.json').write_bytes(raw)
  print('OSM elements:',len(d['elements']));break
 except Exception as e: print(host,str(e),flush=True)
