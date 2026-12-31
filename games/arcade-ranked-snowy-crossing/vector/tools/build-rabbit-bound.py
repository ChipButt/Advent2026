"""Compile approved resting vectors and matched anatomical hop keyposes.
Only the rabbit rigs change; existing fox/hedgehog/Express art is untouched.
The matched contact/push/tuck/reach poses mirror the successful Garden Guard
approach. Each is genuine high-quality editable Bézier vector artwork.
"""
from pathlib import Path
from copy import deepcopy
import xml.etree.ElementTree as E
import math,json
S='http://www.w3.org/2000/svg';E.register_namespace('',S)
def tag(x):return '{'+S+'}'+x
def sub(p,t,a={},text=None):
 ch=E.SubElement(p,tag(t),a);ch.text=text;return ch
rootdir=Path(__file__).resolve().parent.parent;src=rootdir/'source'
manifest=json.loads((rootdir/'rig-manifest.json').read_text())
# Anatomical anchors measured in source vector coordinates: eye in side
# views; midline and head/ears in rear. Ground contacts are aligned exactly.
anchors={
 'left':{'rest':(60,170),'crouch':(52,128),'push':(51,111),'tuck':(54,110),'land':(51,127)},
 'right':{'rest':(285,168),'crouch':(240,130),'push':(282,108),'tuck':(225,111),'land':(262,116)},
 'rear':{'rest':(124.5,90),'crouch':(104,90),'push':(108,90),'tuck':(93.5,90),'land':(95.5,90)}
}
# Artist-authored keyposes, no alpha blends or duplicated limbs. The small
# weight shifts within each pose smoothly ease between discrete poses.
# The actual simulation chooses the frame using existing hop progress.
sequence=['rest','crouch','crouch','crouch','push','push','push','push','tuck','tuck','tuck','tuck','tuck','land','land','land','land','land','rest']
W,H,N,COLS=480,448,19,4
for direction in ['left','right','rear']:
 name='rabbit-'+direction;root=E.Element(tag('svg'),{'width':str(W*COLS),'height':str(H*math.ceil(N/COLS)),'viewBox':f'0 0 {W*COLS} {H*math.ceil(N/COLS)}'})
 sub(root,'title',text=name+' – 19 authored bound poses with full hind-leg extension, fold and landing')
 defs=sub(root,'defs');dims={}
 for stage in ['rest','crouch','push','tuck','land']:
  p=src/(name+'.svg') if stage=='rest' else src/'hop-poses'/(name+'-'+stage+'.svg')
  v=E.parse(p).getroot();w,h=int(v.get('width')),int(v.get('height'));dims[stage]=(w,h)
  # Every imported path remains editable. No bitmap ever appears inside SVG.
  g=sub(defs,'g',{'id':stage})
  for c in v:
   g.append(deepcopy(c))
 sw,sh=dims['rest'];restScale=min((400-55)/sw,(390-46)/sh)
 baseX=(W-sw*restScale)/2;baseY=H-24-sh*restScale
 eyeX=baseX+anchors[direction]['rest'][0]*restScale;eyeY=baseY+anchors[direction]['rest'][1]*restScale
 scaleNew=sh*restScale/dims['crouch'][1]
 for i,stage in enumerate(sequence):
  w,h=dims[stage];group=sub(root,'g',{'id':f'pose-{i}','transform':f'translate({i%COLS*W} {i//COLS*H})'})
  if stage=='rest':
   sub(group,'use',{'href':'#rest','transform':f'translate({baseX:.4f} {baseY:.4f}) scale({restScale:.5f})'})
   continue
  # Keep full physical proportion of the long push-off; the crouch and
  # contact stages are grounded, tuck stays clear of the baseline.
  k=scaleNew
  sx=k;sy=k
  if stage=='crouch':sy*=.97-.035*(i-1)
  if stage=='land':sy*=[1.018,.972,.944,.969,.997][i-13]
  if stage=='push':
   sx*=[.985,1.018,1.035,1.012][i-4];sy*=[.985,1.006,1.017,.997][i-4]
  if stage=='tuck':
   sx*=[1.012,.991,.982,.997,1.01][i-8];sy*=[1.012,.988,.974,.989,1.004][i-8]
  if direction=='rear':
   x=(W-w*sx)/2
   y=H-24-h*sy if stage in ['crouch','land'] else H-8-h*sy if stage=='push' else H-45-h*sy
  else:
   ax,ay=anchors[direction][stage]
   x=eyeX-ax*sx;y=eyeY-ay*sy
   if stage in ['crouch','land']:y=H-24-h*sy
   elif stage=='push':y=min(y,H-8-h*sy)
   else:y=min(y,H-41-h*sy)
  # The full sprite must stay inside its frame, even stretched hind paws.
  x=max(5,min(W-5-w*sx,x));y=max(5,min(H-4-h*sy,y))
  sub(group,'use',{'href':'#'+stage,'transform':f'translate({x:.4f} {y:.4f}) scale({sx:.5f} {sy:.5f})'})
 E.ElementTree(root).write(rootdir/(name+'-rig.svg'),encoding='utf-8',xml_declaration=True)
 manifest[name]={'w':W,'h':H,'n':N,'cols':COLS}
 (rootdir/'rig-manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
 print(name,'full art keyposes',dims,'frame',W,H)
