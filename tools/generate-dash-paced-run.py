from PIL import Image,ImageDraw,ImageFilter
import math,json,os,random
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
CABINET=ROOT/'games/arcade-ranked-christmas-dash'
DST=str(CABINET/'paced')
P=json.loads((CABINET/'arcade-rig-poses.mjs').read_text().split('export const poses=',1)[1].rstrip().rstrip(';'))
os.makedirs(DST,exist_ok=True)
# Hand-painted pixel palette: weighted dark contours and six-stage ramps.
INK='#242537'; WARM='#352b35'
HAIR=['#2b2530','#453039','#65403a','#8f543d','#ba7548','#dc9b62','#f3c889']
SKIN=['#673c3b','#a25947','#cf865d','#edb47c','#ffe2ac','#fff0ce']
COAT=['#1b344a','#244c67','#296c87','#398fa4','#54afba','#8ad3ce']
PACK=['#412e35','#653f39','#96603f','#ba8450','#dfb477','#f5d59a']
PANTS=['#23293e','#39425b','#50566d','#777c92','#a4a7b0']
SHOE=['#252635','#44373c','#684c44','#8c6c53','#c3a27a','#ead6aa']
METAL=['#323943','#536474','#8197a0','#b6cec9','#e7efda']
GOLD=['#73522e','#a97233','#d99f4d','#f5c873','#ffe4a2']
def canvas(w,h):return Image.new('RGBA',(w,h),(0,0,0,0))
def rgb(s):return tuple(int(s[i:i+2],16) for i in (1,3,5))
def poly(im,pts,col):ImageDraw.Draw(im).polygon([(round(x),round(y)) for x,y in pts],fill=col)
def rect(im,xy,col):ImageDraw.Draw(im).rectangle(tuple(round(i) for i in xy),fill=col)
def ln(im,pts,col,w=1):ImageDraw.Draw(im).line([(round(x),round(y)) for x,y in pts],fill=col,width=w,joint='curve')
def maskshape(size,pts=None,ellipse=None):
 m=Image.new('L',size); d=ImageDraw.Draw(m)
 if pts:d.polygon([(round(x),round(y)) for x,y in pts],fill=255)
 else:d.ellipse(tuple(round(i) for i in ellipse),fill=255)
 return m
def shade(im,m,ramp,light=(.22,.2),rim=INK,outline=1,texture=0):
 # A true pixel raster (no downscaling). Deliberately ramp-quantised light and
 # shade with weighted silhouette contours; small controlled clusters only.
 bbox=m.getbbox()
 if bbox is None:return
 x0,y0,x1,y1=bbox; ww=max(1,x1-x0);hh=max(1,y1-y0)
 if outline:
  border=m.filter(ImageFilter.MaxFilter(outline*2+1))
  im.paste(rim,(0,0),border)
 interior=m.filter(ImageFilter.MinFilter(3)) if outline else m
 d=im.load();mp=m.load();ip=interior.load()
 for y in range(y0,y1):
  for x in range(x0,x1):
   if not mp[x,y]:continue
   u=(x-x0)/ww;v=(y-y0)/hh
   lum=1.02-math.sqrt(((u-light[0])*.77)**2+((v-light[1])*.77)**2)
   if texture:lum+=(((x*13+y*9+x*y)%11)-5)*texture
   ii=max(0,min(len(ramp)-1,int(lum*(len(ramp)-.2))))
   if not ip[x,y]:ii=max(0,ii-1)
   d[x,y]=rgb(ramp[ii])+(255,)
def shaded_poly(im,pts,ramp,**kw):shade(im,maskshape(im.size,pts=pts),ramp,**kw)
def ell(im,xy,ramp,**kw):shade(im,maskshape(im.size,ellipse=xy),ramp,**kw)
def capsule(im,a,b,r,ramp,light=(.16,.2),outline=1):
 x,y=a;X,Y=b;dx=X-x;dy=Y-y;l=max(1,math.hypot(dx,dy));nx=-dy/l*r;ny=dx/l*r
 pts=[(x+nx,y+ny),(X+nx,Y+ny),(X-nx,Y-ny),(x-nx,y-ny)]
 m=maskshape(im.size,pts=pts);d=ImageDraw.Draw(m)
 d.ellipse((round(x-r),round(y-r),round(x+r),round(y+r)),fill=255)
 d.ellipse((round(X-r),round(Y-r),round(X+r),round(Y+r)),fill=255)
 shade(im,m,ramp,light=light,outline=outline)
def courier(typ,idx,lean):
 raw=P[{'run':'RunExtended','jump':'Jump','duck':'Roll'}[typ]]
 # Symmetrize phase offsets using both genuine source half-cycles.
 # World/camera X is exactly rear-facing; neither z-depth nor steering can
 # introduce lateral splay. The legs retain independent source Y/Z bending.
 pose=raw[idx]
 if typ=='run':
  other=raw[(idx+8)%16];pose={}
  for name,v in raw[idx].items():
   if name.endswith(('L','R')) and name[:-1]+('R' if name[-1]=='L' else 'L') in other:
    q=other[name[:-1]+('R' if name[-1]=='L' else 'L')]
    pose[name]=[(v[0]-q[0])/2,(v[1]+q[1])/2,(v[2]+q[2])/2]
   else:pose[name]=[(v[0]+other[name][0])/2,(v[1]+other[name][1])/2,(v[2]+other[name][2])/2]
 im=canvas(72,80)
 duck=typ=='duck';base=min(pose['FootL'][1],pose['FootR'][1]) if typ=='jump' else 0
 sourcehead=pose['Head'];bob=0 if duck else max(-2,min(2,round((sourcehead[1]-base-1.97)*6)))
 cx=36;cy=(43 if duck else 30-bob)
 def arm(side):
  s=-1 if side=='L' else 1;el=pose['LowerArm'+side];hand=pose['Fist'+side]
  elbow=(cx+s*15,cy+max(2,min(13,round(13-(el[1]-base-1.1)*10-el[2]*5))))
  handp=(cx+s*15,cy+max(0,min(20,round(17-(hand[1]-base-1.1)*12-hand[2]*6))))
  if duck:elbow=(cx+s*15,cy+10);handp=(cx+s*18,cy+13)
  capsule(im,(cx+s*10,cy+2),elbow,4,COAT);capsule(im,elbow,handp,3.3,COAT)
  ell(im,(handp[0]-3,handp[1]-3,handp[0]+3,handp[1]+3),SKIN)
  ln(im,[(handp[0]-2,handp[1]-4),(handp[0]+2,handp[1]-4)],COAT[4],1)
 def leg(side):
  sign=-1 if side=='L' else 1;f=pose['Foot'+side];k=pose['LowerLeg'+side];u=pose['UpperLeg'+side]
  # Orthographic rear elevation: project sagittal plane onto vertical axis.
  # Identical lateral tracks from hip to heel; depth only alters Y and sole
  # visibility. All segment lengths are sourced from the rig, not skewed X.
  x=cx+sign*6.8;hy=cy+16
  def proj(p):return (x,hy+round((u[1]-p[1])*23-(p[2]-u[2])*8))
  hip=(x,hy);knee=proj(k);foot=proj(f)
  knee=(x,max(hy+1,min(66,knee[1])));foot=(x,max(hy+3,min(73,foot[1])))
  # Segmented knees have constant width; near feet reveal the sole as the
  # heel lifts (back-swing), forward feet show narrower heel and toe-away.
  ramp=PANTS if f[2]<0 else PANTS[:-1]
  capsule(im,hip,knee,4,ramp);capsule(im,knee,foot,3.25,ramp)
  ln(im,[(x-2,hy+2),(x-2,knee[1])],ramp[min(3,len(ramp)-1)],1)
  fx,fy=foot
  lifting=f[2]<-.16 and f[1]>.12
  if lifting:
   # Rear-view shoe sole, centered exactly on ankle (no foot splay).
   pts=[(fx-3,fy-5),(fx+3,fy-5),(fx+5,fy-2),(fx+5,fy+3),(fx+3,fy+6),(fx-3,fy+6),(fx-5,fy+3),(fx-5,fy-2)]
   shaded_poly(im,pts,SHOE,light=(.27,.15))
   rect(im,(fx-3,fy-1,fx+3,fy+4),SHOE[2])
   for yy in [0,2,4]:ln(im,[(fx-3,fy+yy),(fx+3,fy+yy)],SHOE[4] if yy==0 else SHOE[0],1)
  else:
   wide=4 if f[2]>.15 else 5
   pts=[(fx-3,fy-4),(fx+3,fy-4),(fx+wide,fy-1),(fx+wide,fy+2),(fx+3,fy+3),(fx-3,fy+3),(fx-wide,fy+2),(fx-wide,fy-1)]
   shaded_poly(im,pts,SHOE,light=(.22,.12))
   ln(im,[(fx-3,fy+1),(fx+3,fy+1)],SHOE[4],1)
  rect(im,(fx-2,fy-5,fx+2,fy-4),PANTS[3])
 for side in sorted(['L','R'],key=lambda s:pose['Fist'+s][2],reverse=True):arm(side)
 for side in sorted(['L','R'],key=lambda s:pose['Foot'+s][2],reverse=True):leg(side)
 # Anatomical, organic shoulder and coat silhouette.
 t=[(cx-7,cy-3),(cx+7,cy-3),(cx+13,cy),(cx+14,cy+7),(cx+12,cy+14),(cx+8,cy+18),(cx-9,cy+18),(cx-12,cy+14),(cx-14,cy+8),(cx-13,cy+1)]
 shaded_poly(im,t,COAT,light=(.2,.11))
 # Folded coat shoulder seam, collar, hem and belt.
 poly(im,[(cx-12,cy+3),(cx-10,cy),(cx-5,cy-1),(cx-6,cy+1),(cx-9,cy+2),(cx-10,cy+6)],COAT[4])
 poly(im,[(cx+10,cy+7),(cx+12,cy+8),(cx+9,cy+15),(cx+5,cy+16),(cx+6,cy+12)],COAT[1])
 ln(im,[(cx-10,cy+16),(cx+8,cy+16)],COAT[1],1)
 ln(im,[(cx-9,cy+17),(cx+7,cy+17)],COAT[4],1)
 # Rounded leather delivery backpack with rolled lid, straps, seams and buckle.
 for s in [-1,1]:
  capsule(im,(cx+s*6,cy-2),(cx+s*9,cy+13),1.4,PACK,outline=0)
 bag=[(cx-8,cy+1),(cx-4,cy-1),(cx+5,cy-1),(cx+9,cy+2),(cx+10,cy+13),(cx+7,cy+16),(cx-6,cy+16),(cx-9,cy+13)]
 shaded_poly(im,bag,PACK,light=(.18,.15))
 poly(im,[(cx-7,cy+1),(cx-3,cy),(cx+5,cy),(cx+8,cy+3),(cx+6,cy+5),(cx-6,cy+5),(cx-8,cy+3)],PACK[4])
 ln(im,[(cx-7,cy+5),(cx+6,cy+5)],PACK[1],1)
 rect(im,(cx-1,cy+5,cx+1,cy+13),PACK[1]);rect(im,(cx-2,cy+8,cx+2,cy+11),GOLD[2]);rect(im,(cx-1,cy+9,cx+1,cy+10),PACK[0])
 ln(im,[(cx-7,cy+7),(cx-7,cy+12),(cx-5,cy+14),(cx+5,cy+14)],PACK[3],1)
 rect(im,(cx-5,cy+2,cx,cy+2),PACK[5])
 # Human head: rounded short ears, nape, broad irregular tousled hair; no hat,
 # pointed elf ears, festive costume or green cap. The 3/4 lean changes contour.
 hy=cy-(5 if duck else 12)
 if duck:hy-=2
 hx=cx
 ell(im,(hx-8,hy+5,hx-4,hy+11),SKIN)
 ell(im,(hx+4,hy+5,hx+8,hy+11),SKIN)
 ell(im,(hx-7,hy-5,hx+7,hy+12),SKIN)
 # Neck line, short hair down the nape, layered wavy tuft clusters.
 rect(im,(hx-4,hy+11,hx+4,hy+14),SKIN[2])
 hair=[(hx-9,hy+2),(hx-10,hy-2),(hx-8,hy-6),(hx-4,hy-9),(hx,hy-8),(hx+3,hy-11),(hx+7,hy-8),(hx+10,hy-5),(hx+11,hy-1),(hx+8,hy+3),(hx+7,hy+9),(hx+4,hy+11),(hx-2,hy+10),(hx-6,hy+9)]
 shaded_poly(im,hair,HAIR,light=(.2,.13))
 # Individually placed colour clusters follow the hair growth rather than noise.
 poly(im,[(hx-8,hy-3),(hx-5,hy-6),(hx-2,hy-6),(hx-3,hy-4),(hx-6,hy-2),(hx-7,hy+1)],HAIR[5])
 poly(im,[(hx-2,hy-7),(hx+2,hy-9),(hx+4,hy-8),(hx+1,hy-6),(hx-1,hy-4),(hx-3,hy-3)],HAIR[6])
 poly(im,[(hx+2,hy-5),(hx+6,hy-7),(hx+8,hy-4),(hx+6,hy-1),(hx+3,hy+1)],HAIR[4])
 poly(im,[(hx-7,hy+2),(hx-4,hy+1),(hx-3,hy+5),(hx-1,hy+7),(hx-4,hy+7)],HAIR[3])
 poly(im,[(hx+3,hy+2),(hx+7,hy),(hx+7,hy+4),(hx+4,hy+8),(hx+1,hy+9)],HAIR[2])
 ln(im,[(hx-2,hy+9),(hx+3,hy+10),(hx+6,hy+8)],HAIR[0],1)
 # Small side-face sliver only while changing lanes.

 # Richly lit navy collar separates skin/satchel.
 ln(im,[(cx-5,cy-1),(cx-1,cy+1),(cx+4,cy-1)],COAT[1],2)
 return im

def make_paced_run():
 sheet=canvas(72*16,80*3)
 for row,lean in enumerate([-1,0,1]):
  for n in range(16):sheet.alpha_composite(courier('run',n,lean),(n*72,row*80))
 sheet.save(os.path.join(DST,'run.png'),optimize=True)
 if os.getenv('DASH_ART_PREVIEW_DIR'):
  proof=canvas(72*8,80*2)
  for i in range(16):
   proof.alpha_composite(courier('run',i,0),((i%8)*72,(i//8)*80))
  proof=proof.resize((72*8*3,80*2*3),Image.Resampling.NEAREST)
  bg=Image.new('RGBA',proof.size,'#b3a68c');bg.alpha_composite(proof);bg.convert('RGB').save(os.path.join(os.environ['DASH_ART_PREVIEW_DIR'],'paced-stride-frames.png'))
make_paced_run()
