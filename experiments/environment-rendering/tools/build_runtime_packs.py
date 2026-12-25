#!/usr/bin/env python3
"""Build lossless runtime derivatives; original asset manifest and PNGs are read-only."""
from pathlib import Path
import base64, hashlib, itertools, json, math
from PIL import Image

ROOT=Path(__file__).resolve().parents[1]
ASSETS=ROOT/'assets'
OUT=ASSETS/'runtime'
OUT.mkdir(exist_ok=True)
manifest=json.loads((ASSETS/'manifest.json').read_text())
result={'version':1,'source_manifest_sha256':hashlib.sha256((ASSETS/'manifest.json').read_bytes()).hexdigest(),'packs':{},'occupancy':{}}
for tier,ratio in [('compact',.625),('high',1)]:
    pack={}
    for species in manifest['trees']:
        name=species['id']
        parts={}
        originals={}
        for k,v in species['assets'].items():
            source=ROOT/v['path']
            assert hashlib.sha256(source.read_bytes()).hexdigest()==v['sha256']
            with Image.open(source) as im:
                originals[k]=im.convert('RGBA')
        originals['combined']=Image.alpha_composite(originals['trunk'],originals['canopy'])
        # Fixed source-based occupancy for both packs. BOX averages the original
        # alpha in each 8×8 source cell, independent of chosen visual resolution.
        alpha=originals['canopy'].getchannel('A').resize((80,92),Image.Resampling.BOX)
        bits=bytearray(math.ceil(80*92/8))
        for i,a in enumerate(alpha.getdata()):
            if a>50: bits[i//8]|=1<<(i%8)
        result['occupancy'][name]=base64.b64encode(bits).decode()
        for k,im in originals.items():
            x,y,r,b=im.getbbox()
            # Two source pixels of transparent guard (clamped at image boundaries).
            x,y,r,b=max(0,x-2),max(0,y-2),min(im.width,r+2),min(im.height,b+2)
            crop=im.crop((x,y,r,b))
            scale=.5 if k=='shadow' else ratio
            size=(math.ceil(crop.width*scale),math.ceil(crop.height*scale))
            if crop.size!=size: crop=crop.resize(size,Image.Resampling.LANCZOS)
            parts[k]=(crop,[x,y,r-x,b-y])
        # Small two-row atlas with 2px transparent guard around each part.
        # No neighboring sprite can bleed into a sampled source rectangle.
        def dimensions(order,split):
            rows=[order[:split],order[split:]]
            return max(sum(parts[k][0].width+4 for k in row) for row in rows),sum(max(parts[k][0].height+4 for k in row) for row in rows)
        order,split=min(itertools.product(itertools.permutations(parts),range(1,len(parts))),key=lambda t:math.prod(dimensions(*t)))
        size=dimensions(order,split)
        atlas=Image.new('RGBA',size)
        meta={}
        y=0
        for row in [order[:split],order[split:]]:
            x=0
            for k in row:
                crop,rect=parts[k]
                atlas.paste(crop,(x+2,y+2))
                meta[k]={'source':[x+2,y+2,crop.width,crop.height],'rect':rect}
                x+=crop.width+4
            y+=max(parts[k][0].height+4 for k in row)
        path=OUT/f'{tier}-{name}.webp'
        atlas.save(path,lossless=True,method=6,exact=False)
        with Image.open(path) as im:
            assert im.size==size
            # Lossless visible channels and exact alpha (transparent RGB can be optimized).
            from PIL import ImageChops
            diff=ImageChops.difference(im.convert('RGBA'),atlas)
            mask=atlas.getchannel('A').point(lambda a:255 if a else 0)
            assert all(not ImageChops.multiply(ch,mask).getbbox() for ch in diff.split()[:3])
            assert not diff.getchannel('A').getbbox()
        pack[name]={'path':str(path.relative_to(ROOT)),'dimensions':list(size),'bytes':path.stat().st_size,'sha256':hashlib.sha256(path.read_bytes()).hexdigest(),'parts':meta}
    result['packs'][tier]=pack
(OUT/'manifest.json').write_text(json.dumps(result,indent=2)+'\n')
for tier,pack in result['packs'].items():
    print(tier,'MiB compressed',round(sum(a['bytes'] for a in pack.values())/2**20,3),'MiB decoded RGBA',round(sum(math.prod(a['dimensions'])*4 for a in pack.values())/2**20,3))
