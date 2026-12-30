from PIL import Image,ImageDraw,ImageFilter
import math,json,os,random
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
CABINET=ROOT/'games/arcade-ranked-christmas-dash'
DST=str(CABINET/'countryside')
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
 pose=P[{'run':'RunExtended','jump':'Jump','duck':'Roll'}[typ]][idx]
 im=canvas(64,72)
 # Original rig bone offsets, retargeted to a more heroic courier silhouette.
 # Preserve actual control/world state; foot and knee depth produce different
 # stride lengths, elbows/hands retain opposing arm cycle.
 duck=typ=='duck';base=min(pose['FootL'][1],pose['FootR'][1]) if typ=='jump' else 0
 sourcehead=pose['Head'];bob=0 if duck else max(-3,min(3,round((sourcehead[1]-base-1.97)*8)))
 cx=32+lean*3;cy=(43 if duck else 31-bob)
 # Arms first, legs next, then shoulders/torso over their natural joins.
 def arm(side):
  s=-1 if side=='L' else 1; upper=pose['UpperArm'+side];el=pose['LowerArm'+side];hand=pose['Fist'+side]
  elbow=(cx+s*(13+round(abs(el[0])*2)),cy+max(-5,min(14,round(13-(el[1]-base-1.1)*11-el[2]*4))))
  handp=(cx+s*(13+max(0,round(abs(hand[0])*6))),cy+max(-9,min(20,round(17-(hand[1]-base-1.1)*13-hand[2]*4))))
  if duck:elbow=(cx+s*15,cy+10);handp=(cx+s*18,cy+13)
  cap=(cx+s*9,cy+2)
  capsule(im,cap,elbow,4,COAT);capsule(im,elbow,handp,3.5,COAT)
  ell(im,(handp[0]-3,handp[1]-3,handp[0]+3,handp[1]+3),SKIN)
  # Cuff catches warm reflected light.
  ln(im,[(handp[0]-s,handp[1]-4),(handp[0]+s*2,handp[1]-4)],COAT[4],1)
 def leg(side):
  s=-1 if side=='L' else 1;f=pose['Foot'+side];k=pose['LowerLeg'+side]
  # Feet closer to the camera project lower/larger. Actual z and y both matter.
  if duck:
   hip=(cx+s*6,cy+12);knee=(cx+s*11,cy+17);foot=(cx+s*12,64-2*(side=='L'))
  else:
   hip=(cx+s*5.5,cy+16);knee=(cx+s*(6+max(0,round(-k[2]*1.5))),round(max(cy+18,min(60,56-(k[1]-base)*10-k[2]*3))))
   foot=(cx+s*(7+max(0,round(-f[2]*2))),round(max(cy+21,min(67,65-(f[1]-base)*13-f[2]*4))))
  capsule(im,hip,knee,4,PANTS);capsule(im,knee,foot,3.6,PANTS)
  # Distinct rounded, weighty hiking boots with leather vamp and welt.
  fx,fy=foot;near=1 if f[2]<0 else 0
  pts=[(fx-4-near,fy-3),(fx+3,fy-4),(fx+5+near,fy-1),(fx+6,fy+2),(fx+4,fy+4),(fx-4,fy+4),(fx-6,fy+2)]
  shaded_poly(im,pts,SHOE,light=(.25,.11));ln(im,[(fx-4,fy+2),(fx+4,fy+2)],SHOE[4],1);ln(im,[(fx-2,fy-1),(fx+2,fy-1)],SHOE[5],1)
  rect(im,(fx-2,fy-4,fx+2,fy-3),PANTS[3])
 # Draw far-side limbs first.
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
 hx=cx+lean*2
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
 if lean:
  x=hx+lean*8;ell(im,(x-2,hy+3,x+2,hy+7),SKIN);rect(im,(x,hy+4,x,hy+4),INK)
 # Richly lit navy collar separates skin/satchel.
 ln(im,[(cx-5,cy-1),(cx-1,cy+1),(cx+4,cy-1)],COAT[1],2)
 return im
def save(im,name):im.save(os.path.join(DST,name+'.png'),optimize=True)
def make_courier():
 atlas=canvas(64*9,72*3)
 frames=[('run',i) for i in range(16)]+[('jump',i) for i in range(7)]+[('duck',i) for i in (1,2)]
 # Separate sprite sheets for compact image caching, fixed common anchors.
 for typ,inds in [('run',range(16)),('jump',range(7)),('duck',[1,2])]:
  sheet=canvas(64*len(inds),72*3)
  for row,lean in enumerate([-1,0,1]):
   for n,i in enumerate(inds):sheet.alpha_composite(courier(typ,i,lean),(n*64,row*72))
  save(sheet,typ)
 # Pose proof, native six selected frames, nearest scale only for inspection.
 proof=canvas(64*7,72)
 for col,(ty,ix,le) in enumerate([('run',0,0),('run',3,0),('run',6,-1),('run',5,1),('jump',2,0),('jump',4,0),('duck',2,0)]):proof.alpha_composite(courier(ty,ix,le),(col*64,0))
 proof=proof.resize((64*7*3,72*3),Image.Resampling.NEAREST)
 bg=Image.new('RGBA',proof.size,'#7fa5a2');bg.alpha_composite(proof);
 if os.getenv('DASH_ART_PREVIEW_DIR'): bg.convert('RGB').save(os.path.join(os.environ['DASH_ART_PREVIEW_DIR'],'courier-preview.png'))
# Scenery is painted below.
FIR=['#193c43','#24575a','#30706a','#438975','#63a18a','#8ab99b']
SNOW=['#647e92','#8baebd','#bed8dc','#def0e9','#fff9e3']
TIMBER=['#332d36','#55403b','#815640','#aa714d','#c88d5d','#ecc18b']
STONE=['#776b60','#9c8c78','#bfad90','#dac8ac','#f2e3c5']
ROOF=['#2c354a','#42556b','#62798d','#839bae','#9cb3bf']
def pine_sprite(variant=0):
 im=canvas(58,87)
 shaded_poly(im,[(26,59),(32,59),(34,83),(30,85),(25,83)],TIMBER)
 # Organic branch tiers with uneven tips, overlaps and shaded underside.
 for j,(top,right,bottom,left) in enumerate([(34,55,77,3),(22,49,62,8),(9,43,47,14),(2,35,32,22)]):
  x=29+(variant%2)*(j%2);b=bottom
  pts=[(x,top),(x+4,top+9),(x+9,top+16),(right-4,b-11),(right,b-4),(right-3,b),(right-10,b-2),(x+6,b-3),(x,b+1),(x-8,b-3),(left+7,b-1),(left,b-4),(left+4,b-9),(x-9,top+15),(x-4,top+6)]
  shaded_poly(im,pts,FIR,light=(.32,.19),texture=.005)
  # Snow settles on upward branches, irregular clusters reveal shaded greenery.
  spts=[(x,top+1),(x+4,top+10),(x+11,top+16),(right-6,b-10),(right-3,b-6),(right-10,b-8),(x+7,b-13),(x+3,b-9),(x-2,b-11),(x-8,b-8),(left+6,b-7),(left+9,b-12),(x-9,top+15),(x-4,top+7)]
  shaded_poly(im,spts,SNOW,light=(.15,.12),outline=0)
  ln(im,[(x-4,top+7),(x-6,top+12),(x-9,top+16)],SNOW[-1],2)
  for k in range(3):
   xx=x+(k-1)*7; yy=b-4-(k%2)*2;rect(im,(xx,yy,xx+4,yy),FIR[1])
 return im
def cottage_sprite(variant=0):
 im=canvas(104,81)
 wall=STONE if variant%3==0 else ['#603e40','#875d56','#ae7b68','#d5a28a','#ecc6a0'] if variant%3==1 else ['#364e52','#54746e','#7c9787','#abc1a3','#e0dbb5']
 # Side wall and projection; actual painted gable and wood framing.
 shaded_poly(im,[(10,31),(54,9),(89,26),(96,62),(82,73),(10,73)],wall,light=(.15,.15))
 shaded_poly(im,[(80,30),(95,39),(95,61),(81,71)],wall,light=(.88,.08))
 shaded_poly(im,[(10,30),(45,11),(79,30),(79,72),(10,72)],wall,light=(.12,.12),texture=.006)
 for y in range(36,70,9):
  for x in range(12+(y%2)*4,78,13):
   if (x+y)%3: ln(im,[(x,y),(x+5,y)],wall[1],1)
 # Richly shaded wooden frame, stair, carved door.
 for x in (11,77): rect(im,(x,32,x+2,70),TIMBER[1])
 rect(im,(11,69,77,71),TIMBER[1])
 for x in (20,57):
  shaded_poly(im,[(x-1,41),(x+14,41),(x+14,57),(x-1,57)],TIMBER,light=(0,.1))
  rect(im,(x+1,43,x+12,55),'#aa7753');rect(im,(x+2,44,x+11,54),'#e4ab64')
  rect(im,(x+3,45,x+7,48),'#ffe5a2');rect(im,(x+1,49,x+12,50),TIMBER[1]);rect(im,(x+6,43,x+7,55),TIMBER[1])
  rect(im,(x-2,56,x+15,58),TIMBER[3]);rect(im,(x-1,56,x+13,56),TIMBER[5])
 shaded_poly(im,[(37,48),(43,44),(50,44),(54,48),(54,71),(37,71)],TIMBER,light=(.26,.2))
 shaded_poly(im,[(39,49),(44,46),(49,46),(52,50),(52,69),(39,69)],['#2b444a','#3e6265','#55837c','#75a39a'],outline=0)
 ln(im,[(45,49),(45,68)],'#3e6265',1);rect(im,(48,59,50,60),GOLD[3])
 # Layered roof plane, slate tiles on shaded side and a white snow cap.
 shaded_poly(im,[(44,6),(82,23),(101,40),(95,44),(74,30),(43,12)],ROOF)
 for x,y in [(59,18),(69,21),(77,26),(83,31),(89,35)]:
  ln(im,[(x,y),(x+6,y+3)],ROOF[1],1);ln(im,[(x,y-1),(x+5,y+1)],ROOF[4],1)
 shaded_poly(im,[(3,32),(43,5),(82,31),(76,36),(43,15),(8,36)],ROOF)
 shaded_poly(im,[(3,31),(43,3),(82,30),(77,31),(43,11),(9,33)],SNOW,light=(.15,.14),outline=0)
 ln(im,[(8,28),(43,4),(60,16)],SNOW[4],2)
 shaded_poly(im,[(66,6),(74,3),(79,6),(78,22),(67,18)],['#5a3537','#8f4e47','#b5735b','#dc9b78'])
 ln(im,[(68,11),(77,11)],'#673c39',1);ln(im,[(70,16),(76,16)],'#673c39',1)
 shaded_poly(im,[(64,5),(73,2),(81,5),(80,8),(64,8)],SNOW,outline=0)
 shaded_poly(im,[(8,71),(80,71),(95,66),(96,71),(83,76),(7,76)],SNOW,light=(.22,.1),outline=0)
 return im
def lantern_sprite():
 im=canvas(24,48)
 shaded_poly(im,[(10,13),(13,13),(13,43),(16,45),(16,47),(7,47),(7,45),(10,43)],METAL)
 shaded_poly(im,[(7,8),(17,8),(18,23),(16,26),(8,26),(6,23)],METAL)
 shaded_poly(im,[(9,10),(15,10),(16,22),(8,22)],GOLD,light=(.22,.15),outline=0)
 rect(im,(9,11,11,16),GOLD[4]);rect(im,(12,10,12,22),METAL[1])
 shaded_poly(im,[(4,8),(12,3),(20,8),(19,10),(5,10)],METAL)
 ell(im,(10,1,14,5),METAL,outline=0);rect(im,(8,7,16,8),SNOW[3])
 return im
def parcel_sprite():
 im=canvas(38,39)
 shaded_poly(im,[(2,10),(22,2),(35,9),(35,27),(18,36),(2,28)],PACK,light=(.15,.15))
 shaded_poly(im,[(3,11),(21,3),(34,10),(17,18)],['#855939','#b27d50','#d6a76b','#f0ca8c','#ffe1a3'],outline=0)
 shaded_poly(im,[(18,18),(34,11),(34,27),(18,34)],PACK,light=(.05,.25),outline=0)
 poly(im,[(10,8),(14,6),(27,13),(24,15)],GOLD[4]);poly(im,[(24,16),(27,15),(27,31),(24,32)],GOLD[3])
 poly(im,[(3,12),(17,18),(17,21),(3,15)],PACK[2])
 poly(im,[(5,16),(11,19),(11,24),(5,21)],'#eee0b5');ln(im,[(6,19),(10,21)],'#907c70',1)
 ln(im,[(4,27),(16,33),(30,27)],PACK[1],1);rect(im,(17,29,19,31),PACK[3])
 return im
def crate_sprite():
 im=canvas(63,36)
 shaded_poly(im,[(2,10),(11,2),(55,2),(61,9),(61,30),(55,34),(2,34)],TIMBER)
 shaded_poly(im,[(4,11),(58,11),(58,31),(4,31)],TIMBER,light=(.15,.1),texture=.012)
 for y in (17,24):ln(im,[(5,y),(57,y)],TIMBER[1],1);ln(im,[(5,y+1),(57,y+1)],TIMBER[3],1)
 poly(im,[(6,11),(12,11),(12,30),(6,31)],TIMBER[2]);poly(im,[(51,11),(56,11),(56,31),(51,31)],TIMBER[1])
 poly(im,[(11,29),(50,12),(53,14),(15,31)],TIMBER[4]);ln(im,[(13,29),(50,13)],TIMBER[5],1)
 for x in (8,54):
  for y in (13,29):rect(im,(x,y,x+1,y+1),METAL[0]);rect(im,(x,y,x,y),METAL[3])
 shaded_poly(im,[(2,9),(11,2),(55,2),(61,9),(56,12),(39,10),(21,11),(8,10)],SNOW,light=(.2,.1),outline=0)
 return im
def snowman_sprite():
 im=canvas(55,76)
 # Larger than crate: unmistakable impassable character, shaded rounded body.
 ell(im,(8,33,47,72),SNOW,light=(.23,.12))
 ell(im,(12,27,43,55),SNOW,light=(.22,.15))
 ell(im,(16,10,39,36),SNOW,light=(.2,.16))
 for x,y in [(25,43),(27,52),(28,62)]:
  ell(im,(x-2,y-2,x+2,y+2),METAL,outline=0)
 ln(im,[(14,40),(5,34),(2,26)],TIMBER[1],3);ln(im,[(3,28),(0,30)],TIMBER[2],1)
 ln(im,[(42,39),(51,31),(53,24)],TIMBER[1],3);ln(im,[(51,31),(54,34)],TIMBER[2],1)
 for x in (22,33):ell(im,(x-1,19,x+1,22),METAL,outline=0)
 shaded_poly(im,[(27,23),(34,25),(27,28)],['#b56c36','#e99540','#ffc459'],outline=0)
 for x in (24,27,30):rect(im,(x,30,x,30),METAL[1])
 shaded_poly(im,[(12,33),(17,30),(37,30),(43,35),(40,40),(16,40)],['#763841','#aa4947','#d06653','#ef9870'],light=(.13,.12))
 shaded_poly(im,[(35,37),(42,37),(45,51),(42,55),(37,53)],['#763841','#aa4947','#d06653','#ef9870'])
 ell(im,(13,7,43,15),METAL)
 shaded_poly(im,[(18,1),(37,1),(40,11),(17,12)],METAL,light=(.15,.2))
 rect(im,(17,9,39,11),'#ba7548');ln(im,[(20,3),(28,2)],METAL[3],1)
 return im
def arch_sprite():
 im=canvas(68,89)
 for x in (4,55):
  shaded_poly(im,[(x,13),(x+8,13),(x+8,83),(x+11,86),(x+11,88),(x-3,88),(x-3,86),(x,83)],TIMBER)
  for y in (26,51,73):rect(im,(x,y,x+8,y+2),METAL[1]);rect(im,(x+1,y,x+6,y),METAL[3])
 pts=[(1,6),(66,6),(66,22),(1,22)]
 shaded_poly(im,pts,['#733d43','#ae6153','#dc8b69','#efb58a'],light=(.12,.14))
 for x in (6,23,40,57):poly(im,[(x,8),(min(65,x+8),8),(min(65,x-1),19),(max(2,x-7),19)],'#f5d9a2')
 ln(im,[(2,21),(65,21)],TIMBER[1],1)
 shaded_poly(im,[(1,5),(14,3),(39,4),(58,2),(66,4),(65,8),(2,8)],SNOW,outline=0)
 return im
# All-season village artwork: broadleaf trees, crofts, dry roofs and mail.
LEAF=['#254a3e','#366447','#4b8154','#669858','#88b56b','#b3ca83']
LEAF2=['#304c39','#47724a','#65914e','#80a75a','#a8c777','#d1d695']
HAY=['#675039','#98703b','#b68a43','#d5a952','#efcc76','#fff0a0']
CASK=['#382d33','#65483a','#9d6742','#bc8951','#d6ae75','#f5cb85']
TILE=['#4a3a42','#74504d','#ac6b59','#d48a6b','#e4ae85','#f3d4a4']
ROAD_STONE=['#4d5152','#77796d','#a29f8c','#c8bda0','#e4d2af']
def oak_sprite(variant=0):
 im=canvas(70,90)
 # Solid natural trunk and forked branches, canopy built of rich organic clusters.
 shaded_poly(im,[(30,82),(28,71),(30,59),(27,43),(34,40),(38,56),(39,73),(43,82),(40,86),(26,86)],TIMBER,light=(.2,.2))
 capsule(im,(34,65),(20,41),3,TIMBER);capsule(im,(35,63),(49,40),3,TIMBER)
 pal=LEAF if variant!=1 else LEAF2
 branches=[(12,20,44,58),(25,10,60,51),(3,34,41,67),(30,31,66,66),(17,6,47,43),(2,15,31,46)]
 if variant==2:branches=[(7,22,43,60),(25,8,64,53),(25,35,65,69),(3,37,41,66),(20,3,51,40)]
 # Layered directional highlights on top-left boughs.
 for i,b in enumerate(branches):
  ell(im,b,pal,light=(.16,.14),texture=.005)
 for x,y,rx,ry in [(12,36,9,5),(24,17,8,5),(42,19,9,5),(53,32,6,5),(15,48,9,4),(36,44,11,4),(44,56,10,3)]:
  pts=[(x-rx,y),(x-rx//2,y-ry),(x+1,y-ry-1),(x+rx,y-1),(x+rx-3,y+2),(x+1,y+ry),(x-rx+2,y+ry-1)]
  poly(im,pts,pal[4] if (x+y)%2 else pal[3])
 for x,y in [(23,16),(29,13),(10,38),(37,23),(47,19),(52,33),(14,47)]:
  rect(im,(x,y,x+3,y+1),pal[5])
 for x,y in [(11,56),(35,54),(48,62),(22,68)]:
  ln(im,[(x,y),(x+5,y-1)],pal[1],1)
 ln(im,[(32,68),(33,80)],TIMBER[3],2);ln(im,[(29,83),(39,83)],TIMBER[1],1)
 # Ground leaf and grass clumps always beneath trunk.
 poly(im,[(22,85),(26,81),(29,86),(32,83),(34,87),(38,85),(41,87),(45,85),(46,89),(23,89)],pal[2])
 return im
def dry_cottage(variant=0):
 im=canvas(104,81)
 wall=STONE if variant%3==0 else ['#603e40','#875d56','#ae7b68','#d5a28a','#ecc6a0'] if variant%3==1 else ['#364e52','#54746e','#7c9787','#abc1a3','#e0dbb5']
 roof=TILE if variant!=2 else ROOF
 shaded_poly(im,[(10,31),(54,9),(89,26),(96,62),(82,73),(10,73)],wall,light=(.15,.15))
 shaded_poly(im,[(80,30),(95,39),(95,61),(81,71)],wall,light=(.88,.08))
 shaded_poly(im,[(10,30),(45,11),(79,30),(79,72),(10,72)],wall,light=(.12,.12),texture=.006)
 for y in range(36,70,9):
  for x in range(12+(y%2)*4,78,13):
   if (x+y)%3:ln(im,[(x,y),(x+5,y)],wall[1],1)
 for x in (11,77):rect(im,(x,32,x+2,70),TIMBER[1])
 rect(im,(11,69,77,71),TIMBER[1])
 for x in (20,57):
  shaded_poly(im,[(x-1,41),(x+14,41),(x+14,57),(x-1,57)],TIMBER,light=(0,.1))
  rect(im,(x+1,43,x+12,55),'#766b60');rect(im,(x+2,44,x+11,54),'#e4ab64')
  rect(im,(x+3,45,x+7,48),'#ffe5a2');rect(im,(x+1,49,x+12,50),TIMBER[1]);rect(im,(x+6,43,x+7,55),TIMBER[1])
  rect(im,(x-2,56,x+15,58),TIMBER[3]);rect(im,(x-1,56,x+13,56),TIMBER[5])
  # Bright little window box with restrained plants.
  rect(im,(x,58,x+12,61),TIMBER[2]);rect(im,(x+1,58,x+11,58),LEAF[3]);rect(im,(x+3,56,x+4,57),'#df976e');rect(im,(x+8,56,x+9,57),'#efd183')
 shaded_poly(im,[(37,48),(43,44),(50,44),(54,48),(54,71),(37,71)],TIMBER,light=(.26,.2))
 shaded_poly(im,[(39,49),(44,46),(49,46),(52,50),(52,69),(39,69)],['#2b444a','#3e6265','#55837c','#75a39a'],outline=0)
 ln(im,[(45,49),(45,68)],'#3e6265',1);rect(im,(48,59,50,60),GOLD[3])
 # Organic terracotta or slate roof, staggered tile seams with no snow cap.
 shaded_poly(im,[(44,6),(82,23),(101,40),(95,44),(74,30),(43,12)],roof,light=(.15,.12))
 for i in range(6):
  x=55+i*7;y=16+i*3
  ln(im,[(x,y),(x+6,y+3)],roof[1],1);ln(im,[(x,y-1),(x+5,y+1)],roof[4],1)
 shaded_poly(im,[(3,32),(43,5),(82,31),(76,36),(43,15),(8,36)],roof,light=(.16,.14))
 ln(im,[(6,31),(43,6),(78,30)],roof[4],1)
 for j in range(4):
  n=j*5;ln(im,[(10+n*0.25,31-n*.65),(43,11-n*.18),(75-n*.35,31-n*.6)],roof[1],1)
 shaded_poly(im,[(66,6),(74,3),(79,6),(78,22),(67,18)],['#5a3537','#8f4e47','#b5735b','#dc9b78'])
 ln(im,[(68,11),(77,11)],'#673c39',1);ln(im,[(70,16),(76,16)],'#673c39',1)
 shaded_poly(im,[(64,5),(73,2),(81,5),(80,8),(64,8)],TIMBER,outline=0)
 shaded_poly(im,[(7,71),(80,71),(95,66),(95,71),(83,76),(7,76)],ROAD_STONE,light=(.22,.1),outline=0)
 # Dry grass at edges and little stone step exactly beneath door.
 poly(im,[(6,74),(10,70),(13,75),(18,72),(20,77),(6,78)],LEAF[2]);poly(im,[(80,74),(84,71),(91,76),(96,72),(98,77),(82,78)],LEAF[3])
 rect(im,(34,72,56,74),ROAD_STONE[3]);rect(im,(36,75,54,75),ROAD_STONE[2])
 return im
def countryside_lantern():
 im=lantern_sprite();rect(im,(8,7,16,8),METAL[4]);return im
def letter_sprite():
 im=canvas(44,34)
 # Oversized cream envelope, dark contour and bright red wax seal. Totally
 # different silhouette/palette from the hay and cart hazards.
 shaded_poly(im,[(2,9),(14,2),(41,7),(41,25),(31,32),(3,28)],['#75604c','#b99c72','#d8bc86','#efd6a2','#fff0c7'],light=(.13,.08))
 poly(im,[(3,10),(14,3),(40,8),(31,15)],'#fff1cb')
 shaded_poly(im,[(3,10),(31,15),(40,8),(40,25),(31,31),(3,27)],['#9a795a','#c5a578','#e2c38e','#f3d7a1','#fff0c7'],light=(.08,.1),outline=0)
 ln(im,[(4,11),(18,21),(38,11)],'#bb996d',2);ln(im,[(4,26),(13,19)],'#b89c77',1);ln(im,[(30,30),(24,20)],'#b89c77',1)
 ell(im,(15,17,23,24),['#793942','#b54d4b','#d97a59','#f1a677'],outline=0);rect(im,(18,18,20,19),'#f3c176')
 rect(im,(30,13,36,16),'#779a9a');rect(im,(31,13,35,14),'#bdc8a5')
 return im
def hay_sprite():
 im=canvas(63,36)
 shaded_poly(im,[(2,10),(10,3),(55,3),(61,10),(61,30),(55,34),(2,34)],HAY,light=(.17,.12),texture=.012)
 shaded_poly(im,[(3,11),(59,11),(59,31),(3,31)],HAY,light=(.15,.15),texture=.013,outline=0)
 # Straw fibres arranged in intentional clustered zigzag strokes.
 for n in range(27):
  x=5+(n*17)%53;y=12+(n*11)%17;ln(im,[(x,y),(min(58,x+3),y-1)],HAY[4 if n%3 else 2],1)
 for x in (14,46):
  poly(im,[(x,6),(x+3,6),(x+4,31),(x,32)],TIMBER[2]);ln(im,[(x+1,10),(x+2,29)],HAY[4],1)
 poly(im,[(3,9),(11,3),(55,3),(61,9),(53,12),(7,11)],HAY[4]);ln(im,[(11,5),(50,5)],HAY[5],1)
 return im
def cart_sprite():
 im=canvas(55,76)
 # Tall loaded cart matches impassable snowman silhouette, not the low jump bale.
 # Dark wooden chassis, wheel hubs and two upright casks topped with a handle.
 for x in (9,42):
  ell(im,(x-7,59,x+7,74),METAL);ell(im,(x-4,62,x+4,71),TIMBER,outline=0);rect(im,(x-1,65,x+1,67),METAL[4])
 shaded_poly(im,[(4,48),(49,48),(45,64),(9,64)],TIMBER)
 rect(im,(6,49,47,53),TIMBER[4]);ln(im,[(8,61),(45,61)],TIMBER[1],1)
 # Tall casks, rounded top, visible bronze bands.
 for x,y,w,h in [(13,22,29,34),(25,3,24,34)]:
  shaded_poly(im,[(x+4,y),(x+w-4,y),(x+w-1,y+7),(x+w,y+h-8),(x+w-5,y+h),(x+5,y+h),(x,y+h-8),(x+1,y+7)],CASK,light=(.2,.12))
  ell(im,(x+3,y,x+w-3,y+9),CASK,light=(.19,.2),outline=0)
  for xx in (x+7,x+13,x+19):ln(im,[(xx,y+9),(xx,y+h-5)],CASK[2],1)
  for yy in (y+11,y+h-9):
   rect(im,(x+1,yy,x+w-1,yy+3),METAL[1]);rect(im,(x+4,yy,x+w-5,yy),METAL[3])
 # unmistakable warning marker on cart front (no text needed)
 poly(im,[(22,45),(31,39),(40,45),(31,52)],'#713e38')
 poly(im,[(24,45),(31,41),(38,45),(31,50)],'#e7b570')
 ln(im,[(28,43),(34,48)],'#9d4b3e',2);ln(im,[(34,43),(28,48)],'#9d4b3e',2)
 return im
def wooden_gate():
 im=canvas(68,89)
 for x in (4,55):
  shaded_poly(im,[(x,13),(x+8,13),(x+8,83),(x+11,86),(x+11,88),(x-3,88),(x-3,86),(x,83)],TIMBER)
  for y in (26,51,73):
   rect(im,(x,y,x+8,y+2),METAL[1]);rect(im,(x+1,y,x+6,y),METAL[3])
 # Chunky wooden crossbeam, iron bolts and one central amber warning chevron.
 shaded_poly(im,[(1,4),(66,4),(66,22),(1,22)],TIMBER,light=(.15,.13),texture=.008)
 ln(im,[(3,6),(63,6)],TIMBER[4],2);ln(im,[(4,19),(63,19)],TIMBER[1],1)
 for x in (6,60):ell(im,(x-2,10,x+2,14),METAL,outline=0)
 poly(im,[(23,9),(45,9),(45,18),(23,18)],'#4c4240')
 poly(im,[(24,10),(31,10),(34,13),(37,10),(44,10),(34,17)],GOLD[3])
 return im
def shrub_sprite():
 im=canvas(52,32)
 for b in [(3,9,23,30),(15,2,40,28),(28,10,50,30),(11,15,35,31)]:ell(im,b,LEAF,light=(.15,.14))
 for x,y in [(10,18),(21,9),(35,15),(42,20)]:rect(im,(x,y,x+3,y+1),LEAF[5])
 for x,y in [(10,21),(25,14),(40,22)]:rect(im,(x,y,x+1,y+1),'#efd183')
 return im
make_courier()
for n in range(3):save(oak_sprite(n),'pine'+str(n));save(dry_cottage(n),'cottage'+str(n))
for n,f in [('lantern',countryside_lantern),('parcel',letter_sprite),('crate',hay_sprite),('snowman',cart_sprite),('arch',wooden_gate),('shrub',shrub_sprite)]:save(f(),n)
if os.getenv('DASH_ART_PREVIEW_DIR'):
 names=['pine0','pine1','cottage0','cottage1','lantern','parcel','crate','snowman','arch','shrub']
 preview=Image.new('RGBA',(len(names)*110,96),'#8eac83')
 for i,n in enumerate(names):
  a=Image.open(os.path.join(DST,n+'.png'));preview.alpha_composite(a,(i*110+(110-a.width)//2,92-a.height))
 preview.resize((preview.width*2,preview.height*2),Image.Resampling.NEAREST).convert('RGB').save(os.path.join(os.environ['DASH_ART_PREVIEW_DIR'],'world-preview.jpg'),quality=96)
# Matching year-round cabinet/guide icon: actual original courier pose, coin,
# small dry path and leafy shrub. Never reuse the old snowy elf icon.
icon=canvas(96,88)
shaded_poly(icon,[(4,72),(24,58),(57,52),(92,68),(92,78),(68,85),(10,83)],ROAD_STONE,light=(.2,.1),outline=0)
for x,y in [(9,76),(20,80),(42,68),(53,73),(77,70)]:
 rect(icon,(x,y,x+8,y+1),ROAD_STONE[3])
leaf=shrub_sprite().resize((26,16),Image.Resampling.NEAREST)
icon.alpha_composite(leaf,(2,57));icon.alpha_composite(leaf,(68,62))
cour=courier('run',4,1);bbox=cour.getbbox();cour=cour.crop(bbox)
icon.alpha_composite(cour,(17,8))
coin=Image.open(CABINET/'course/coin.png').convert('RGBA').resize((26,31),Image.Resampling.NEAREST)
icon.alpha_composite(coin,(63,19))
rect(icon,(75,18,76,23),GOLD[-1]);rect(icon,(73,20,78,21),GOLD[-1])
save(icon,'cabinet-icon')
