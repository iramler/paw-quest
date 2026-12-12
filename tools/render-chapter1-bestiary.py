"""Verify the approved files and render the production sprite comparison."""
import hashlib
import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
ARCHIVE = ROOT / 'design/approved-assets/monsters/chapter1'
RUNTIME = ROOT / 'assets/trail/chapter1'
OUT = ROOT / 'design/playtest/chapter1-monster-refresh'
MANIFEST = json.loads((ARCHIVE / 'manifest.json').read_text())


def load_art():
    for line in (ARCHIVE / 'SHA256SUMS').read_text().splitlines():
        checksum, file = line.split(maxsplit=1)
        assert hashlib.sha256((ARCHIVE / file).read_bytes()).hexdigest() == checksum, file
    for record in MANIFEST['enemies'].values():
        path = RUNTIME / Path(record['file']).name
        assert hashlib.sha256(path.read_bytes()).hexdigest() == record['sha256'], path
        with Image.open(path) as image:
            box = tuple(record['content_box'])
            assert image.mode == MANIFEST['mode'] and image.size == tuple(MANIFEST['canvas']), path
            assert image.getchannel('A').getbbox() == box, path
            yield record['name'], (record['visible_height_percent_of_lyra'], image.crop(box))


def main():
    with Image.open(ROOT / 'assets/lyra/battle/battle.png') as sheet:
        idle = sheet.crop((0, 0, 128, 128)).convert('RGBA')
        lyra = idle.crop(idle.getchannel('A').getbbox())
    actors = {'Lyra': (100, lyra), **dict(load_art())}
    order = ['Lyra', 'Green Blob', 'Amber Blob', 'Sporeling', 'Buzzbloom',
             'Stumpcrusher', 'Green Bramble', 'Autumn Bramble', 'Cave Beetle', 'Iron Beetle']
    image = Image.new('RGB', (1432, 631), '#23271f')
    draw = ImageDraw.Draw(image)
    title = ImageFont.truetype('DejaVuSans.ttf', 33)
    label = ImageFont.truetype('DejaVuSans.ttf', 19)
    small = ImageFont.truetype('DejaVuSans.ttf', 15)
    draw.text((40, 29), 'Paw Quest · Chapter 1 bestiary', font=title, fill='#fff1d0')
    draw.text((40, 80), 'Visible heights relative to Lyra’s idle stance', font=small, fill='#cad0b8')
    for i,name in enumerate(order):
        scale,sprite = actors[name]
        x,y = 34 + i%5*274, 121 + i//5*238
        draw.rounded_rectangle((x,y,x+260,y+223),radius=16,fill='#30382b',outline='#49533c',width=1)
        base=y+158
        draw.line((x+22,base,x+238,base),fill='#637151',width=1)
        height=round(122*scale/100)
        width=round(height*sprite.width/sprite.height)
        sprite=sprite.resize((width,height),Image.Resampling.LANCZOS)
        image.paste(sprite,(x+130-width//2,base-height-(18 if name=='Buzzbloom' else 0)),sprite)
        draw.text((x+130,y+179),name,font=label,anchor='mm',fill='#fff1d0')
        draw.text((x+130,y+205),f'{scale}%',font=small,anchor='mm',fill='#cad0b8')
    OUT.mkdir(parents=True,exist_ok=True)
    image.save(OUT / 'bestiary-comparison.webp',quality=90)


if __name__=='__main__':
    main()
