"""Materialize SVG frames from independently editable joints and facial layers.
The soft fabric bridge follows each moving elbow / knee and overlays both ends.
Only the pose and facial transforms vary; underlying drawn art remains editable.
"""
from pathlib import Path
import re, math
root=Path(__file__).parent
src=(root/'explorer-rig.svg').read_text()
def num(x): return str(round(x,2))
def coords(p):return f'{num(p[0])} {num(p[1])}'
def blend_path(a,h,w):
    th=math.radians(a)
    def rot(x,y):return (x*math.cos(th)-y*math.sin(th),h+x*math.sin(th)+y*math.cos(th))
    # The lower end remains inside the lower-limb body; joint curve has a soft
    # transition rather than drawing two outlined, intersecting end caps.
    l,r=rot(-w+1,8),rot(w-1,8)
    tl,tr=(-w,h-7),(w,h-7)
    # curved side control points follow the hinge with slight extra radius
    ml=rot(-w-1,1);mr=rot(w+1,1)
    return f'M{coords(tl)} Q{coords(ml)} {coords(l)} Q{coords(rot(0,5))} {coords(r)} Q{coords(mr)} {coords(tr)} Q0 {h-4} {coords(tl)}Z',f'M{coords(rot(-w*.48,0))} Q{coords(rot(0,2.5))} {coords(rot(w*.38,1))}'
joint={'LTHIGH':'front-leg','LSHIN':'front-knee','RTHIGH':'back-leg','RSHIN':'back-knee','LARM':'left-arm','LELBOW':'left-elbow','RARM':'right-arm','RELBOW':'right-elbow','HEAD':'head'}
# Three 1-second body cycles, one occasional natural blink in the third cycle.
for i in range(48):
    t=(i%16)*math.tau/16;s=math.sin(t);c=math.cos(t)
    vals={'LTHIGH':30+28*s,'LSHIN':-36-34*s,'RTHIGH':-32+26*s,'RSHIN':38-35*s,'LARM':62+15*s,'LELBOW':-26+18*c,'RARM':-112+15*s,'RELBOW':-35+18*c,'HEAD':3*s}
    out=src
    for k,v in vals.items():
        pattern=r'(<g id="'+joint[k]+r'" transform="[^"]*?rotate\()[^ )]+'
        out=re.sub(pattern,lambda m:m.group(1)+num(v),out)
    for key,h,w in [('LSHIN',25,9),('RSHIN',25,9),('LELBOW',22,7),('RELBOW',22,7)]:
        d,fold=blend_path(vals[key],h,w)
        for suffix,pp in [('fabric',d),('fold',fold)]:
            out=re.sub(r'(<path id="'+joint[key]+'-'+suffix+r'" d=")[^"]+',lambda m:m.group(1)+pp,out)
    blink={36:.50,37:.12,38:.50}.get(i,1)
    gaze=.65*math.sin(i*math.tau/48)
    mouth=.94+.13*math.sin(i*math.tau/24)
    out=out.replace('id="eyes" transform="translate(0 58) scale(1 1) translate(0 -58)"',f'id="eyes" transform="translate(0 58) scale(1 {num(blink)}) translate(0 -58)"')
    if blink<.2:out=out.replace('stroke-linecap="round" opacity="0"','stroke-linecap="round" opacity="1"')
    out=out.replace('id="gaze" transform="translate(0 0)"',f'id="gaze" transform="translate({num(gaze)} 0)"')
    out=out.replace('id="mouth" transform="translate(0 70) scale(1 1) translate(0 -70)"',f'id="mouth" transform="translate(0 70) scale(1 {num(mouth)}) translate(0 -70)"')
    (root/f'pose-{i:02}.svg').write_text(out)
