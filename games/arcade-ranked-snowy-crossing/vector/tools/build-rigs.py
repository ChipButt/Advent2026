from pathlib import Path
import xml.etree.ElementTree as E, math,json
import numpy as np
from copy import deepcopy
S='http://www.w3.org/2000/svg';E.register_namespace('',S)
def tag(x): return '{'+S+'}'+x
dst=Path(__file__).resolve().parent.parent
src=dst/'source'
# x-center of individual, visible paws in original directional master.
# Each leg moves independently; a continuous triangular mesh shares exact edge
# vertices across the body and legs and interpolates motion over the knee.
# Drawing original source vectors through clipped triangles preserves original
# texture paths, and avoids duplicated joint edges / holes.
specs={
'rabbit-left':([38,85,242],252,285,325),
'rabbit-right':([96,247,300],252,285,325),
'rabbit-rear':([48,195],283,305,325),
'fox-left':([59,111,203,291],216,250,286),
'fox-right':([111,185,277,337],216,250,286),
'hedgehog-left':([90,150,232,293],221,246,269),
'hedgehog-right':([91,143,239,287],221,246,269)}
def sub(p,t,a={},text=None):
 ch=E.SubElement(p,tag(t),a);ch.text=text;return ch
def use(p,id,tf=None,clip=None):
 a={'href':'#'+id}
 if tf:a['transform']=tf
 if clip:a['clip-path']='url(#'+clip+')'
 return sub(p,'use',a)
def transform(srcp,dstp):
 a=np.array([[p[0],p[1],1] for p in srcp]);b=np.array(dstp);m=np.linalg.solve(a,b)
 return 'matrix('+ ' '.join(f'{x:.7f}' for x in [m[0,0],m[0,1],m[1,0],m[1,1],m[2,0],m[2,1]])+')'
def polystr(p):return ' '.join(f'{x:.5f},{y:.5f}' for x,y in p)
manifest={}
bounds=json.loads((dst/'tools/contour-bounds.json').read_text())
for name,(centres,y0,yk,yf) in specs.items():
 r0=E.parse(src/(name+'.svg')).getroot();sw=int(r0.get('width'));sh=int(r0.get('height'))
 rabbit=name.startswith('rabbit');w,h=(400,390) if rabbit else (440,340) if name.startswith('fox') else (420,320)
 n=19 if rabbit else 24;cols=4;rows=math.ceil(n/cols)
 root=E.Element(tag('svg'),{'width':str(w*cols),'height':str(h*rows),'viewBox':f'0 0 {w*cols} {h*rows}'})
 sub(root,'title',text=name+' — faithful original vector contours, independent continuous limb deformation')
 defs=sub(root,'defs');master=sub(defs,'g',{'id':'approved-master'})
 for ii,ch in enumerate(r0):
  cp=deepcopy(ch);cp.set('id',f'contour-{ii}');master.append(cp)
 c=sub(defs,'clipPath',{'id':'body','clipPathUnits':'userSpaceOnUse'});sub(c,'rect',{'x':'-20','y':'-20','width':str(sw+40),'height':str(y0+20.5)})
 # Mid-points between adjacent feet are interpolated, not discontinuous.
 # Individual foot centre vertices and intervening "joint transition" nodes
 # give two segments per actual limb, avoiding the rectangular crop problem.
 xs=[-10]+centres+[sw+10];ys=[y0,yk,yf,sh+20]
 tris=[]
 for k in range(len(ys)-1):
  for j in range(len(xs)-1):
   a=(xs[j],ys[k]);b=(xs[j+1],ys[k]);c=(xs[j+1],ys[k+1]);d=(xs[j],ys[k+1])
   for tri in [(a,b,c),(a,c,d)]:
    idx=len(tris);tris.append(tri)
    # tiny overlap in the source plane to cover antialias at shared edges
    centroid=np.mean(tri,axis=0);v=[]
    for t in tri:
     off=np.array(t)-centroid; v.append(np.array(t)+off/max(1,np.linalg.norm(off))*.65)
    c0=sub(defs,'clipPath',{'id':f'mesh-{idx}','clipPathUnits':'userSpaceOnUse'})
    sub(c0,'polygon',{'points':polystr(v)})
    g=sub(defs,'g',{'id':f'segment-{idx}','clip-path':f'url(#mesh-{idx})'})
    xlo,ylo=np.min(tri,axis=0)-2;xhi,yhi=np.max(tri,axis=0)+2
    for ii,(bx0,by0,bx1,by1) in enumerate(bounds[name]):
     if bx1>=xlo and bx0<=xhi and by1>=ylo and by0<=yhi:use(g,f'contour-{ii}')
 scale=min((w-55)/sw,(h-46)/sh);ox=(w-sw*scale)/2;oy=h-24-sh*scale
 for i in range(n):
  t=i/(n-1) if rabbit else i/n
  g=sub(root,'g',{'id':f'pose-{i}','transform':f'translate({i%cols*w+ox:.4f} {i//cols*h+oy:.4f}) scale({scale:.5f})'})
  if rabbit and i in [0,n-1]:use(g,'approved-master');continue
  direction=1 if name.endswith('right') else -1
  disps=[]
  for j,cx in enumerate(centres):
   if rabbit:
    p=math.sin(math.pi*t);thrust=math.sin(2*math.pi*t)
    if name.endswith('rear'):dx=(-1 if j else 1)*7*p;dy=-10*p
    else:
     front=cx>sw/2 if direction>0 else cx<sw/2
     dx=direction*((-15 if front else 24)*p+(9 if front else -8)*thrust)
     dy=-(14 if front else 18)*p
   else:
    phase=2*math.pi*t+((j+int(name.endswith('right')))%2)*math.pi
    dx=direction*21*math.sin(phase)
    dy=-12*max(0,math.cos(phase))
   disps.append((dx,dy))
  def deform(p):
   x,y=p;f=0 if y<=y0 else .60*(y-y0)/(yk-y0) if y<yk else .60+.40*min(1,(y-yk)/(yf-yk))
   dx=np.interp(x,xs,[0]+[a for a,b in disps]+[0]);dy=np.interp(x,xs,[0]+[b for a,b in disps]+[0])
   return (x+f*dx,y+f*dy)
  for idx,tri in enumerate(tris):
   use(g,f'segment-{idx}',transform(tri,[deform(p) for p in tri]))
  use(g,'approved-master',clip='body')
 E.ElementTree(root).write(dst/(name+'-rig.svg'),encoding='utf-8',xml_declaration=True)
 manifest[name]={'w':w,'h':h,'n':n,'cols':cols}
 print(name,len(tris),'continuous mesh triangles')

# The oblique master vectors are exported unchanged into their own one-frame
# sheets; the native game moves and aligns them by lane travel.
for name in ['train-engine-left','train-engine-right','train-coach-left','train-coach-right']:
 r=E.parse(src/(name+'.svg')).getroot();w=int(r.get('width'));h=int(r.get('height'));r.set('viewBox',f'0 0 {w} {h}')
 E.ElementTree(r).write(dst/(name+'-rig.svg'),encoding='utf-8',xml_declaration=True)
 manifest[name]={'w':w,'h':h,'n':1,'cols':1}
(dst/'rig-manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
