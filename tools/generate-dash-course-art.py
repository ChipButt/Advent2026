# Original pixel-raster roadworks and coin art; authored at final sprite scale.
from PIL import Image,ImageDraw
from pathlib import Path
import os
ROOT=Path(__file__).resolve().parent.parent
src=(ROOT/'tools/generate-dash-countryside-art.py').read_text()
exec(src[src.index('from PIL'):src.index('def courier(')].replace("ROOT=Path(__file__).resolve().parent.parent","ROOT=Path(__file__).resolve().parent.parent"))
dst=ROOT/'games/arcade-ranked-christmas-dash/course';dst.mkdir(exist_ok=True)
YELLOW=['#7c472d','#ab6d31','#dc9e40','#f4c65b','#ffdf86','#fff0ab']
IRON=['#303239','#535c62','#737b79','#a5afa9','#d1d8c8']
WOOD=['#46372f','#694936','#926340','#b68452','#d1a571','#edc98d']
ORANGE=['#7d3823','#ac4e29','#d96930','#f18d44','#ffb467']
def save(im,name):im.save(dst/(name+'.png'),optimize=True)
# Circular gold arcade coin: distinct rim, embossed star, strong highlight.
im=canvas(26,31)
ell(im,(4,2,22,28),YELLOW,light=(.16,.16))
ell(im,(5,4,18,25),YELLOW[1:],light=(.22,.18),outline=0)
ell(im,(7,7,17,22),YELLOW[:4],light=(.3,.18),outline=0)
poly(im,[(12,8),(14,12),(17,12),(15,15),(16,19),(12,17),(9,19),(10,15),(7,12),(11,12)],YELLOW[4])
ln(im,[(7,6),(5,10),(5,16)],YELLOW[5],1);ln(im,[(19,8),(21,12),(21,21),(18,26)],YELLOW[1],2)
save(im,'coin')
# Jumpable road barrier: short, wide, familiar striped temporary roadworks sign.
im=canvas(60,32)
for x in [10,47]:
 shaded_poly(im,[(x-2,5),(x+3,5),(x+3,26),(x+8,29),(x-8,29),(x-8,26),(x-2,25)],IRON)
shaded_poly(im,[(4,4),(55,4),(57,8),(57,19),(3,19),(2,15),(2,8)],WOOD)
rect(im,(5,7,54,16),'#e8cfaa')
for x in range(8,51,11):poly(im,[(x,7),(x+5,7),(x+1,16),(x-4,16)],ORANGE[2])
ln(im,[(5,7),(54,7)],'#fff1d4',1);ln(im,[(4,18),(55,18)],WOOD[0],1)
for x in [5,54]:rect(im,(x,10,x+1,12),IRON[2])
save(im,'barrier')
# Full-height lane closure: large chunky orange roadworks bollard and double
# hard barricade plates, deliberately distinct from leap-over low barrier.
im=canvas(40,60)
for x in [7,32]:shaded_poly(im,[(x-2,10),(x+2,10),(x+2,51),(x+5,56),(x-6,56),(x-6,53),(x-2,50)],IRON)
for yy in [8,31]:
 shaded_poly(im,[(3,yy),(36,yy),(38,yy+4),(38,yy+17),(3,yy+17),(2,yy+14),(2,yy+3)],ORANGE)
 rect(im,(5,yy+3,34,yy+13),'#e5c9a3')
 for x in [9,20,31]:poly(im,[(x,yy+3),(x+4,yy+3),(x-1,yy+13),(x-5,yy+13)],ORANGE[2])
 ln(im,[(5,yy+3),(34,yy+3)],'#fdf2cb',1)
rect(im,(12,1,27,8),INK);rect(im,(13,2,26,7),'#853a36');rect(im,(14,2,25,5),'#cf4b42');rect(im,(15,2,23,3),'#f18c72');rect(im,(12,8,27,9),IRON[0])
save(im,'roadblock')
# Wide low overhead roadworks gantry, with clear open centre to duck beneath.
im=canvas(72,50)
for x in [6,64]:
 shaded_poly(im,[(x-2,5),(x+3,5),(x+3,43),(x+6,46),(x-6,46),(x-6,43),(x-2,41)],IRON)
 rect(im,(x-1,31,x+1,39),ORANGE[3]);ln(im,[(x,7),(x,29)],IRON[4])
shaded_poly(im,[(1,2),(67,2),(70,4),(70,8),(1,8),(0,6),(0,4)],ORANGE)
rect(im,(3,3,67,6),'#efd6ae')
for x in range(8,65,12):poly(im,[(x,3),(x+5,3),(x+1,6),(x-4,6)],ORANGE[2])
ln(im,[(3,2),(67,2)],'#fff4d0');ln(im,[(3,8),(67,8)],WOOD[0])
save(im,'gantry')
# Rich recessed manhole ellipse made in native pixel art; projected ground
# plane anchors the opening, not a fake upright obstacle.
im=canvas(48,24)
ell(im,(1,1,46,22),IRON,light=(.15,.12))
ell(im,(4,3,43,20),['#202025','#343039','#5c544d'],outline=0,light=(.15,.1))
ell(im,(8,6,39,19),['#101016','#18161d','#29252b'],outline=0,light=(.2,.12))
ln(im,[(8,5),(16,3),(33,4),(39,7)],IRON[4],1)
ln(im,[(7,17),(16,20),(34,19),(41,16)],IRON[1],1)
for x,y in [(6,12),(15,4),(32,4),(41,12),(15,20),(32,20)]:rect(im,(x,y,x+1,y+1),IRON[4])
save(im,'manhole')
