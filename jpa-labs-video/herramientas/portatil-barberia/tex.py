import json,urllib.request
g=lambda u:urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'curl/8'}),timeout=90).read()
for n in('wood_table_001','oak_veneer_01','plastered_wall_04','beige_wall_001','walnut_veneer'):
    j=json.loads(g('https://api.polyhaven.com/files/'+n))
    for k,s in(('Diffuse','d'),('Rough','r'),('nor_gl','n')):
        try: open(f'tex/{n}_{s}.jpg','wb').write(g(j[k]['2k']['jpg']['url']))
        except Exception as e: print(n,k,e,list(j))
