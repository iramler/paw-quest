"""Read-only approved archive and branch byte validation. pip install pillow numpy."""
import argparse, hashlib, io, json, zipfile
from pathlib import Path
from PIL import Image
import numpy as np
P=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser()
parser.add_argument('terrain_zip',type=Path)
parser.add_argument('tree_zip',type=Path)
args=parser.parse_args()
m=json.loads((P/'assets/manifest.json').read_text())
def sha(data): return hashlib.sha256(data).hexdigest()
def image(z,n): return Image.open(io.BytesIO(z.read(n))).convert('RGBA')
def runtime(entry):
 p=P/entry['path'];data=p.read_bytes()
 assert len(data)==entry['bytes'] and sha(data)==entry['sha256'],p
 assert list(Image.open(io.BytesIO(data)).size)==entry['dimensions'],p
 return data
for path in (args.terrain_zip,args.tree_zip):
 assert sha(path.read_bytes())==m['source_archives'][path.name],path
with zipfile.ZipFile(args.tree_zip) as z:
 for t in m['trees']:
  k=t['id']
  for layer,a in t['assets'].items(): assert runtime(a)==z.read(f'{k}/{k}_{layer}_runtime.png')
  full=image(z,f'{k}/{k}_runtime.png');trunk=image(z,f'{k}/{k}_trunk_runtime.png');canopy=image(z,f'{k}/{k}_canopy_runtime.png')
  a=np.array(full);b=np.array(Image.alpha_composite(trunk,canopy))
  assert not np.any((a!=b)&(a[:,:,3,None]>0)),k
  assert not np.any((np.array(trunk)[:,:,3]>0)&(np.array(canopy)[:,:,3]>0)),k
  assert list(image(z,f'{k}/{k}_master.png').size)==t['master_dimensions']
  assert sha(z.read(f'{k}/{k}_master.png'))==t['master_sha256']
with zipfile.ZipFile(args.terrain_zip) as z:
 for k,a in m['terrain'].items():
  n=f'approved/runtime/{k}.webp' if k!='paving' else 'pending_paving/willowbrook_paving_8x8.webp'
  assert runtime(a)==z.read(n),k
  assert image(z,n).getextrema()[3]==(255,255),k
print('PASS: source archive fingerprints, tree master dimensions/hashes, byte-identical runtime assets, no visible layer mismatch or overlapping alpha, opaque terrain.')
