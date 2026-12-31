"""Layer-aware equipment removal for Crowware's licensed game-specific sprites.
Keep the original legs, armor, head, mantle and per-frame arm placement.
Props share hand and rear layers; material masks remove them, with compact
glove reconstruction only where the original held item occluded the wrist.
Input Aseprite files are obtained separately from the authorized publisher.
"""
import struct,zlib,pathlib
from PIL import Image
def layers(p):
 b=p.read_bytes(); n,w,h,d=struct.unpack_from('<HHHH',b,6); pos=128; frames=[]
 for frame in range(n):
  fsz,magic,cnt=struct.unpack_from('<IHH',b,pos); off=pos+16; cels={}
  for _ in range(cnt):
   sz,typ=struct.unpack_from('<IH',b,off)
   if typ==0x2005:
    layer,x,y,opacity,ctype=struct.unpack_from('<HhhBH',b,off+6)
    start=off+22
    if ctype in (0,2):
     cw,ch=struct.unpack_from('<HH',b,start); data=b[start+4:off+sz]; data=zlib.decompress(data) if ctype==2 else data
     im=Image.frombytes('RGBA',(cw,ch),data)
    elif ctype==1:
     other=struct.unpack_from('<H',b,start)[0]; im=frames[other][layer][0]
    else: raise ValueError(ctype)
    rgb=Image.new('RGBA',(80,80));rgb.alpha_composite(im,(x,y));cels[layer]=(im,rgb,x,y)
   off+=sz
  frames.append(cels);pos+=fsz
 return frames

def col(p):return '%02x%02x%02x'%p[:3]
OUT='#131720'
def getpix(im):return {(x,y):im.getpixel((x,y)) for y in range(80) for x in range(80) if im.getpixel((x,y))[3]}
def rgba(x):return tuple(bytes.fromhex(x.strip('#')))+(255,)
def dist(a,b):return max(abs(a[0]-b[0]),abs(a[1]-b[1]))
def clean(im,hero,layer,di,k):
 pix=getpix(im)
 if not pix:return im
 if layer==0 and hero in ('Rogue','Mage'):return im
 if layer==0 and hero=='Ranger' and di!=2:return im
 if layer==0 and hero=='Knight' and di in (0,2):return im
 c={p:col(v) for p,v in pix.items()}
 # Remove material colours (blade, staff, bow). Cloak/tips stay on rear layer.
 if hero=='Knight':
  gear={'946342','dfac5d','55372d','efe5bf'}
  if layer==4 or di in (1,3):
   gs=[p for p,z in c.items() if z=='dfac5d']
   # Large contiguous gold region marks shield, as distinct from tiny sword hilt.
   if (layer==0 or di in (0,2)) and len(gs)>10:
    side=1 if di in (0,1) else -1
    sh=[p for p in gs if side*(p[0]-40)>0]
    if len(sh)>5:
     xmin,xmax=min(p[0] for p in sh)-3,max(p[0] for p in sh)+3
     ymin,ymax=min(p[1] for p in sh)-1,max(p[1] for p in sh)+4
     # shield face and outline, retain shoulder above.
     for p in list(c):
      if xmin<=p[0]<=xmax and ymin<=p[1]<=ymax:pix.pop(p,None);c.pop(p,None)
  if layer==0:return render(pix)
  gear|={'acb8ae'} # weapon silver also shoulder highlight; restored from proximal seeds below
 elif hero=='Rogue':gear={'946342','dfac5d','efe5bf','73838a'}
 elif hero=='Mage':gear={'946342','55372d','44ac9d','99efd4','dfac5d','fff6b8'}
 else:gear={'946342','55372d','dfac5d'}
 # Retain non-outline apparel pixels. Weapon highlights use gear palette.
 arm={'202532','313947','475765','73838a','463448','75516a','9e7390','acb8ae'}
 if hero=='Knight':arm.discard('acb8ae')
 if hero=='Rogue':arm.discard('73838a')
 # Keep sleeve seeds within anatomically plausible x limits, ignore sword steel.
 seeds={p for p,z in c.items() if z in arm and z not in gear and 26<=p[0]<=54 and 30<=p[1]<=49}
 if hero=='Knight':
  seeds={p for p in seeds if (p[1]<=38 or not any(dist(p,q)<=1 for q,z in c.items() if z in {'efe5bf','946342','dfac5d','acb8ae'}))}
 if hero=='Ranger':
  seeds={p for p in seeds if c[p]!='73838a'}
  # Bow may contain steel highlights; keep only sleeve colours attached to skin glove.
  seeds={p for p in seeds if c[p] not in {'73838a'} or p[1]<=39}
 # Identify blade or bow metal outline and discard it, not the arm sleeve.
 if hero in ('Knight','Rogue'):
  blade={p for p,z in c.items() if z=='efe5bf'}
  seeds={p for p in seeds if not any(dist(p,q)<=2 for q in blade)}
 if hero=='Ranger':
  seeds={p for p in seeds if c[p]!='73838a'}
  # Bow's outward extent is mostly a narrow horizontal/vertical line.
  # Retain natural forearm through the first wrist, not the unsupported string.
  gearpts={p for p,z in c.items() if z in {'dfac5d','946342','55372d'}}
  seeds={p for p in seeds if not any(dist(p,q)<=1 for q in gearpts) or (32<=p[0]<=47 and 32<=p[1]<=42)}
 # Outline one pixel around sleeves, include authentic black silhouette but no disembodied props.
 keep={p:v for p,v in pix.items() if p in seeds or (c[p]=='131720' and any(dist(p,q)<=1 for q in seeds))}
 if hero in ('Knight','Rogue'):
  keep={p:v for p,v in keep.items() if not any(dist(p,q)<=1 for q in blade)}
 # Restore pale shoulder highlight only when close to head/upper arm, not blade.
 if hero=='Knight':
  for p,z in c.items():
   if z=='acb8ae' and p[1]<=35 and any(dist(p,q)<=1 for q in seeds):keep[p]=pix[p]
 # At covered wrists the removed item occupied the hand silhouette; restore a compact
 # matching glove on each exposed end from the original sleeve's per-frame position.
 if layer==4 and hero in ('Knight','Rogue','Ranger') and di in (0,2):
  for side in (-1,1):
   pts=[p for p in seeds if side*(p[0]-40)>3 and 32<=p[1]<=45]
   if not pts: continue
   shoulder=[p for p in pts if p[1]<=min(q[1] for q in pts)+3]
   if not shoulder: continue
   # use arm extent but avoid remaining blade-tip artifacts
   end=max(pts,key=lambda p:p[1]-0.4*abs(p[0]-40))
   x,y=end; shade='313947'; light='475765'
   if hero=='Ranger':shade='55372d';light='946342'
   for dx,dy,z in [(-1,0,'131720'),(0,0,shade),(1,0,light),(-1,1,'131720'),(0,1,light),(1,1,shade),(0,2,'131720'),(1,2,'131720')]:
    keep[(x+dx,y+dy)]=rgba(z)
 return render(keep)
def render(pix):
 im=Image.new('RGBA',(80,80))
 for p,v in pix.items(): im.putpixel(p,v)
 return im
def ranger_without_feather(im,layer):
 # The gold/red plume is drawn above the hood on Head, while the pale
 # attachment is in Armor. Remove the protruding pixels; replace only
 # the two tiny interior feather-root accents with adjacent hood green.
 pix=getpix(im)
 if layer==3:
  for p,v in list(pix.items()):
   y=p[1]; z=col(v)
   if y<25 or (y<=26 and z in {'dfac5d','a44239'}):
    del pix[p]
   elif y<=28 and z in {'dfac5d','a44239'}:
    pix[p]=rgba('546333')
 elif layer==2:
  pix={p:v for p,v in pix.items() if p[1]>=32}
 return render(pix)
def build(hero,di,i,frame):
 out=Image.new('RGBA',(80,80))
 for l in sorted(frame):
  a=frame[l][1]
  if l in (0,4):a=clean(a,hero,l,di,i)
  if hero=='Ranger' and l in (2,3):a=ranger_without_feather(a,l)
  if l<5:out.alpha_composite(a)
 # Cull isolated weapon-edge remnants after removal; source body is contiguous.
 pix=getpix(out)
 remaining=set(pix); groups=[]
 while remaining:
  seed=remaining.pop();group={seed};stack=[seed]
  while stack:
   x,y=stack.pop()
   for dx in (-1,0,1):
    for dy in (-1,0,1):
     q=(x+dx,y+dy)
     if q in remaining:remaining.remove(q);group.add(q);stack.append(q)
  groups.append(group)
 group=max(groups,key=len)
 return render({p:v for p,v in pix.items() if p in group})
