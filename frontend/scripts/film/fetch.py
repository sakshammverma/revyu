import json,urllib.request,concurrent.futures as cf
H={'User-Agent':'asset-fetch/1.0'}
def j(u): return json.load(urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=30))
def dl(u,p): open(p,'wb').write(urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=60).read()); print(p)
jobs=[]
al=j('https://api.polyhaven.com/assets?t=textures'); 
for n in ['walnut_veneer','dark_wood','wood_table_001','fine_grained_wood','beige_wall_001','white_plaster_02','painted_plaster_wall','oak_veneer_01']: print(n, n in al)
hd=j('https://api.polyhaven.com/assets?t=hdris')
for n in ['photo_studio_loft_hall','brown_photostudio_02','studio_small_09','lebombo','wooden_lounge','small_empty_room_1','comfy_cafe']: print(n,n in hd)
mo=j('https://api.polyhaven.com/assets?t=models'); print([m for m in mo if any(k in m for k in ['plant','potted','brass','tea','glass','cup','bowl','gift','bell','jar'])])
for n in ['photo_studio_loft_hall','comfy_cafe']:
    if n in hd: jobs.append((j(f'https://api.polyhaven.com/files/{n}')['hdri']['2k']['hdr']['url'],n+'.hdr'))
for n in ['walnut_veneer','oak_veneer_01','painted_plaster_wall','white_plaster_02']:
    if n in al:
        f=j(f'https://api.polyhaven.com/files/{n}')
        for k in ['Diffuse','Rough','nor_gl']:
            if k in f: jobs.append((f[k]['2k']['jpg']['url'],f'{n}_{k}.jpg'))
with cf.ThreadPoolExecutor(6) as ex: list(ex.map(lambda a:dl(*a),jobs))
