#!/usr/bin/env python3
"""Convert licensed Crowware Dungeon Delver sprites to editable SVG geometry
and matching game-only nearest-neighbour render caches.
Usage: python3 tools/maze-crowware-vectorize.py /path/to/Dungeon-Delver
Requires Pillow. No original ZIP, source sheets or Aseprite project is bundled.
"""
import hashlib,json,sys
from pathlib import Path
from PIL import Image
from collections import defaultdict
from xml.sax.saxutils import escape
from maze_crowware_unarmed import layers, build
ROOT=Path(__file__).resolve().parents[1]/'games/arcade-ranked-shift-maze/art'
SRC=Path(sys.argv[1])
meta=json.loads((SRC/'Frames.json').read_text())
mapping={'mara-flint':'Rogue','elias-vale':'Knight','nia-ash':'Ranger','rowan-pike':'Mage'}
directions={'front':'South','right':'East','back':'North','left':'West'}
svgdir=ROOT/'explorers';pngdir=ROOT/'cache/explorers';svgdir.mkdir(exist_ok=True);pngdir.mkdir(exist_ok=True)
manifest=[]
crop=(17,8,63,74);W,H=46,66
def sha(f):return hashlib.sha256(f.read_bytes()).hexdigest()
def svg(paths,frames,name):
    width=W*len(frames)
    pieces=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {H}" width="{width}" height="{H}" role="img" aria-label="{escape(name)}" shape-rendering="crispEdges">']
    for k,a in enumerate(frames):
        groups=defaultdict(list)
        for y in range(H):
            x=0
            while x<W:
                pixel=a.getpixel((x,y));end=x+1
                while end<W and a.getpixel((end,y))==pixel:end+=1
                if pixel[3]:
                    xx=k*W+x; n=end-x
                    groups[pixel].append(f'M{xx} {y}h{n}v1H{xx}z')
                x=end
        pieces.append(f'<g id="pose-{k+1}">')
        for (r,g,b,alpha),cmd in sorted(groups.items()):
            attr='' if alpha==255 else f' fill-opacity="{alpha/255:.8f}"'
            pieces.append(f'<path fill="#{r:02x}{g:02x}{b:02x}"{attr} d="{"".join(cmd)}"/>')
        pieces.append('</g>')
    pieces.append('</svg>\n')
    paths.write_text(''.join(pieces))
def add(source,cache,frames,mode,size,timings=None):
    svg(source,frames,source.stem)
    if mode=='strip':
        out=Image.new('RGBA',(size[0]*len(frames),size[1]))
        for k,a in enumerate(frames):out.paste(a.resize(size,Image.Resampling.NEAREST),(k*size[0],0))
        out.save(cache,optimize=True)
    else:
        imgs=[a.resize(size,Image.Resampling.NEAREST) for a in frames]
        if len(imgs)>1:imgs[0].save(cache,save_all=True,append_images=imgs[1:],duration=timings,loop=0,disposal=1,blend=0)
        else:imgs[0].save(cache,optimize=True)
    manifest.append({'cache':str(cache.relative_to(ROOT)),'source':str(source.relative_to(ROOT)),'source_sha256':sha(source),'cache_sha256':sha(cache),'frames':len(frames),'mode':mode})
for id,hero in mapping.items():
    source_frames=layers(SRC/'Aseprite'/f'{hero}.aseprite')
    for d,label in directions.items():
        sets={}
        for action in ('Idle','Walk'):
            m=next(c for c in meta[hero]['clips'] if c['name']==action and c['direction']==label)
            frames=[]
            for k in range(m['frames']):
                f=build(hero,list(directions).index(d),k,source_frames[m['row']*8+k])
                bb=f.getbbox();assert bb and bb[0]>=crop[0] and bb[1]>=crop[1] and bb[2]<=crop[2] and bb[3]<=crop[3],(hero,d,action,k,bb)
                frames.append(f.crop(crop))
            assert len({hashlib.sha256(f.tobytes()).hexdigest() for f in frames})>=2,(hero,d,action)
            sets[action]=(frames,m)
        idle,im=sets['Idle'];walk,wm=sets['Walk']
        add(svgdir/f'{id}-{d}-board-idle.svg',pngdir/f'{id}-{d}-board.png',idle,'apng',(92,132),im['ms'])
        add(svgdir/f'{id}-{d}-board-walk.svg',pngdir/f'{id}-{d}-board-walk.png',walk,'strip',(92,132))
        svg(svgdir/f'{id}-{d}-board.svg',[idle[0]],f'{id} {d}')
        svg(svgdir/f'{id}-{d}.svg',[idle[0]],f'{id} {d}')
        if d=='front':
            add(svgdir/f'{id}-front-selection.svg',pngdir/f'{id}-front-selection.png',idle,'apng',(184,264),im['ms'])
(ROOT/'cache/explorers-manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
print('Generated',len(manifest),'cache/source pairs from publisher pose sequences')
