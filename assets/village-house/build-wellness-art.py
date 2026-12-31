from pathlib import Path
from math import sin,cos,pi
from xml.sax.saxutils import escape
P=Path(__file__).parent
D='''<linearGradient id="wall" x2=".18" y2="1"><stop stop-color="#e9bd83"/><stop offset=".55" stop-color="#c49460"/><stop offset="1" stop-color="#9e703f"/></linearGradient>
<linearGradient id="floor" x2=".2" y2="1"><stop stop-color="#c4945e"/><stop offset=".5" stop-color="#b7804a"/><stop offset="1" stop-color="#835137"/></linearGradient>
<linearGradient id="oak" x2=".36" y2="1"><stop stop-color="#e1b17b"/><stop offset=".35" stop-color="#b67b45"/><stop offset=".7" stop-color="#9b6034"/><stop offset="1" stop-color="#69422a"/></linearGradient>
<linearGradient id="edge" x2=".1" y2="1"><stop stop-color="#ffe7b4"/><stop offset=".45" stop-color="#c58c4f"/><stop offset="1" stop-color="#81502f"/></linearGradient>
<linearGradient id="green" x2=".3" y2="1"><stop stop-color="#79947c"/><stop offset=".35" stop-color="#456b55"/><stop offset="1" stop-color="#24463b"/></linearGradient>
<linearGradient id="greenDark" x2=".3" y2="1"><stop stop-color="#537663"/><stop offset=".6" stop-color="#315344"/><stop offset="1" stop-color="#243d32"/></linearGradient>
<linearGradient id="gold" x2=".7" y2="1"><stop stop-color="#fff1bd"/><stop offset=".37" stop-color="#e7b65b"/><stop offset=".76" stop-color="#a77832"/><stop offset="1" stop-color="#eec676"/></linearGradient>
<linearGradient id="glass" x2=".65" y2="1"><stop stop-color="#c7e9e6"/><stop offset=".7" stop-color="#72a7b5"/><stop offset="1" stop-color="#456e83"/></linearGradient>
<linearGradient id="metal" x2=".3" y2="1"><stop stop-color="#b7c2bd"/><stop offset=".36" stop-color="#677776"/><stop offset="1" stop-color="#273a3b"/></linearGradient>
<linearGradient id="belt" x2=".1" y2="1"><stop stop-color="#676b62"/><stop offset="1" stop-color="#2e3431"/></linearGradient>
<linearGradient id="stone" x2=".3" y2="1"><stop stop-color="#a18a71"/><stop offset=".6" stop-color="#77634e"/><stop offset="1" stop-color="#493d36"/></linearGradient>
<linearGradient id="cream" x2=".15" y2="1"><stop stop-color="#fff5d8"/><stop offset=".56" stop-color="#ead7ad"/><stop offset="1" stop-color="#c8a777"/></linearGradient>
<linearGradient id="red" x2=".2" y2="1"><stop stop-color="#ef9a73"/><stop offset=".48" stop-color="#b9523e"/><stop offset="1" stop-color="#78372e"/></linearGradient>
<radialGradient id="light"><stop stop-color="#fff1bb" stop-opacity=".60"/><stop offset=".7" stop-color="#f9c76f" stop-opacity=".17"/><stop offset="1" stop-color="#ffda94" stop-opacity="0"/></radialGradient>
<radialGradient id="shade"><stop stop-color="#38271d" stop-opacity=".58"/><stop offset="1" stop-color="#38271d" stop-opacity="0"/></radialGradient>
<radialGradient id="warm"><stop stop-color="#ffe4a1"/><stop offset="1" stop-color="#cb8241"/></radialGradient>'''
def rect(x,y,w,h,f,rx=0,stroke=None,sw=1):return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{f}"'+(f' stroke="{stroke}" stroke-width="{sw}"' if stroke else '')+'/>'
def ell(x,y,rx,ry,f,st=None,sw=1):return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{f}"'+(f' stroke="{st}" stroke-width="{sw}"' if st else '')+'/>'
def path(d,f='none',s=None,w=1):return f'<path d="{d}" fill="{f}"'+(f' stroke="{s}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"' if s else '')+'/>'
def g(s,x=0,y=0,k=1):return f'<g transform="translate({x} {y}) scale({k})">{s}</g>'
def svg(name,body,view='0 0 400 500',defs=''):P.joinpath(name).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{view}"><defs>{D}{defs}</defs>{body}</svg>')
def grain(x,y,w,h,n=5):
 return ''.join(path(f'M{x+3} {y+h*(i+1)/(n+1):.1f} Q{x+w*.43:.1f} {y+h*(i+1)/(n+1)-2:.1f} {x+w-3} {y+h*(i+1)/(n+1):.1f}','none','#7d4c29',.40) for i in range(n))
def board(x,y,w,h,rx=3):
 return rect(x,y,w,h,'url(#oak)',rx,'#68482e',1)+rect(x+1,y+1,w-2,max(2,h*.16),'url(#edge)',rx)+grain(x,y,w,h,3)
def lantern(x,y,k=1):
 a=path('M0 -25 Q-5 -42 8 -43 Q20 -42 16 -28','none','#674b37',2)+path('M-9 -20 L21 -20 16 -25 -4 -25Z','url(#gold)','#68492e',1)+path('M-5 -18 L17 -18 13 13 -1 13Z','url(#warm)','#68492e',1.8)+path('M6 -18V13M-5 -18L13 13M17 -18L-1 13','none','#805e3a',1.1)+path('M-5 14H17L13 19H-1Z','url(#gold)','#694a2f',1.2)+ell(6,0,31,32,'url(#light)')
 return g(a,x,y,k)
def window(x,y,k=1):
 a=path('M-3 100V27 Q-3 0 38 0 Q79 0 79 27V100Z','url(#greenDark)','#28463a',2)+path('M4 91V28Q4 8 38 8Q72 8 72 28V91Z','url(#glass)','#e3c490',1)
 clip_id=f'window-glass-{x}-{y}'.replace('.','-')
 a+=f'<defs><clipPath id="{clip_id}"><path d="M4 91V28Q4 8 38 8Q72 8 72 28V91Z"/></clipPath></defs><g clip-path="url(#{clip_id})">'+path('M4 62L20 45 30 56 45 31 72 56V91H4Z','#c6e6ee')+path('M4 77Q18 57 36 76T72 72V91H4Z','#eff9f2')
 for i in [11,54]:
  a+=path(f'M{i} 43L{i-10} 63H{i-6}L{i-14} 79H{i+13}L{i+7} 65H{i+10}Z','#517962')+path(f'M{i} 43L{i-8} 59H{i+7}Z','#e2eee2')
 a+='</g>'+path('M38 8V91M4 50H72','none','#355746',5)+rect(-6,91,88,10,'url(#green)',2,'#294539',1.5)+path('M-2 93H78','none','#abb394',1)
 return g(a,x,y,k)
def plant(x,y,k=1):
 a=ell(0,28,23,4,'url(#shade)')+path('M-17 6H17L12 29H-12Z','url(#cream)','#8d6d48',1.3)+ell(0,6,17,4,'url(#oak)')
 for i in range(7):
  t=i*pi/6;xx=cos(t)*25;yy=-sin(t)*24
  a+=path(f'M0 6 Q{xx*.25:.1f} {yy/2:.1f} {xx:.1f} {yy:.1f}','none','#536447',1.5)+ell(xx,yy,9,5,'url(#green)','#375545',.8)
 return g(a,x,y,k)
def floor(y=300):
 a=path(f'M0 {y}H400V500H0Z','url(#floor)')
 for i,yy in enumerate([y+18,y+41,y+70,y+103,y+143,500]):
  if yy<500:a+=path(f'M0 {yy}H400','none','#795135',1.1)+path(f'M0 {yy+1}H400','none','#dfae73',.75)
  for x in [45+(i%2)*100,200+(i%2)*55,355-(i%2)*55]:
   if yy<490:a+=path(f'M{x} {yy}l12 13','none','#93623d',.6)
 return a
def roomBase(mode='gym'):
 a=rect(0,0,400,500,'url(#wall)')
 if mode=='sauna':
  a=rect(0,0,400,500,'url(#oak)')
 for x in range(0,401,24):
  a+=path(f'M{x} 0V300','none','#805636',.7)+path(f'M{x+1} 0V300','none','#e6b47e',.5)
  a+=path(f'M{x+10} 43Q{x+5} 99 {x+11} 157T{x+9} 281','none','#9c724a',.33)+path(f'M{x+17} 54Q{x+19} 139 {x+15} 220','none','#e4b47e',.35)
 a+=floor(312)+rect(0,300,400,12,'url(#greenDark)' if mode!='sauna' else 'url(#oak)')
 roofShape='M0 45L400 1V14L0 58Z' if mode=='run' else 'M0 1L400 45V58L0 14Z' if mode=='lift' else 'M0 35L200 0 400 35V47L200 13 0 47Z'
 roof=path(roofShape,'url(#greenDark)' if mode!='sauna' else 'url(#oak)','#4d4834',1.6)
 for x in ([5,382] if mode=='run' else [18,382] if mode=='lift' else [18,133,267,382]):
  top=58-44*(x+5)/400 if mode=='run' else 14+44*(x+5)/400 if mode=='lift' else 47-34*min(x+5,395-x)/200
  a+=rect(x,top,10,304-top,'url(#greenDark)' if mode!='sauna' else 'url(#oak)',1,'#654a32',.9)
 a+=roof
 a+=ell(200,124,155,145,'url(#light)')
 return a
def locker(x,y,k=1):
 a=ell(45,114,61,11,'url(#shade)')+rect(0,0,90,112,'url(#oak)',3,'#67472e',1.6)+rect(-3,-4,96,8,'url(#edge)',3,'#725131',1)
 for i in range(3):
  xx=4+i*28;a+=rect(xx,5,25,99,'url(#greenDark)',2,'#263f35',1.2)+rect(xx+3,9,19,91,'none',2,'#78917a',.6)
  for j in range(3):a+=rect(xx+6,18+j*5,13,2,'#19382d',1)+path(f'M{xx+6} {19+j*5}h13','none','#80947b',.55)
  a+=ell(xx+5,62,3.2,3.2,'url(#gold)','#664b2a',.5)
 a+=rect(2,104,86,8,'url(#oak)',1,'#65452b',1)
 return g(a,x,y,k)
def bench(x,y,k=1):
 a=ell(0,54,57,12,'url(#shade)')+rect(-39,-22,7,63,'url(#oak)',1,'#68482e',1)+rect(32,-22,7,63,'url(#oak)',1,'#68482e',1)+board(-46,17,92,9,2)+path('M-38 24L-31 53H-24L-26 24ZM38 24L31 53H24L26 24Z','url(#oak)','#68482e',1.1)+board(-45,-20,90,12,2)+board(-45,-5,90,10,2)+path('M-47 12H47V21H-47Z','url(#edge)','#6c4a2c',1.2)+rect(-24,11,37,8,'url(#red)',4,'#7a362d',1)+path('M25 -19H39V19H25Z','url(#cream)','#b5946c',.65)+path('M25 12H39M25 15H39','none','#a25b49',1.3)
 return g(a,x,y,k)
def dumbbell(x,y,k=1):
 a=rect(-18,-3,36,6,'url(#metal)',2,'#303e3b',1)+path('M-25 -9L-17 -12 -11 -7 -11 7 -17 12 -25 9Z','url(#metal)','#263b37',1)+path('M25 -9L17 -12 11 -7 11 7 17 12 25 9Z','url(#metal)','#263b37',1)+ell(-17,0,3,3,'url(#gold)')+ell(17,0,3,3,'url(#gold)')
 return g(a,x,y,k)
def rack(x,y,k=1):
 a=ell(0,52,54,8,'url(#shade)')+rect(-45,-16,5,66,'url(#oak)',1,'#69492f')+rect(40,-16,5,66,'url(#oak)',1,'#69492f')
 for yy in [0,29]:
  a+=rect(-44,yy,88,7,'url(#green)',2,'#2e4c3b',1)
  for xx in [-28,0,28]:a+=dumbbell(xx,yy-4,.5)
 return g(a,x,y,k)
def weightBench(x,y,k=1):
 a=ell(0,34,43,10,'url(#shade)')+path('M-24 0L-31 34H-21L-14 0ZM24 0L31 34H21L14 0Z','url(#oak)','#715036',1)+path('M-22 -17Q-25 -20 -27 -9L-38 9Q-39 16 -30 17H30Q39 16 38 9L27 -9Q25 -20 22 -17Z','url(#green)','#2a4738',1.7)+path('M-25 -15Q0 -19 25 -15','none','#adc1a2',1.4)
 return g(a,x,y,k)
def clock(x,y):
 a=ell(x,y,30,30,'url(#greenDark)','#243e33',1.5)+ell(x,y,25,25,'url(#cream)','#ae925f',1.4)
 for i in range(12):
  t=i*pi/6;a+=path(f'M{x+21*sin(t):.2f} {y-21*cos(t):.2f} L{x+24*sin(t):.2f} {y-24*cos(t):.2f}','none','#4c654a',1.6)
 return a+ell(x,y,2.1,2.1,'url(#gold)')
def gymback():
 a=roomBase()+window(39,66,.96)+window(304,66,.96)+clock(200,107)+locker(10,197,1.04)+bench(344,261,.94)
 for x in [76,200,324]:
  by=47-34*min(x,400-x)/200;cy=by+22
  a+=ell(x,by-1,5,2.5,'url(#gold)','#735433',.8)+path(f'M{x} {by}V{cy-10}','none','#523b2a',2)+ell(x,cy,24,12,'url(#red)','#744d31',1.3)+ell(x,cy+6,20,6,'url(#cream)')+ell(x,cy+17,39,48,'url(#light)')
 return a
# The exact treadmill geometry is shared by the full room and close-up.
# The dashboard is viewed from behind in both; front layer occludes elf correctly.
belt=ell(200,458,141,20,'url(#shade)')+path('M124 325H276L326 456Q328 466 314 468H86Q72 466 74 456Z','url(#greenDark)','#243d32',3)+path('M136 339H264L303 449H97Z','url(#belt)','#b6a56a',2)
for yy in range(346,450,7):
 q=(yy-339)/110;belt+=path(f'M{136-39*q:.1f} {yy}H{264+39*q:.1f}','none','#969b8d',.75)
belt+=rect(91,448,218,20,'url(#green)',6,'#264238',2)+rect(137,454,126,5,'url(#gold)',2)
front=path('M94 282L86 451M306 282L314 451','none','#31473b',13)+path('M96 285L89 448M304 285L311 448','none','#819286',3)+path('M106 281L128 257Q135 250 147 250H253Q265 250 272 257L294 281Q303 289 292 302H108Q97 289 106 281Z','url(#greenDark)','#274237',3)+path('M123 268Q127 254 145 254H255Q273 254 277 268L278 292H122Z','url(#green)','#52705a',1.1)+path('M135 259Q199 251 265 259','none','#aac2a2',2)+path('M105 279L83 304M295 279L317 304','none','#32483e',13)+path('M105 279L83 304M295 279L317 304','none','#879a8d',3)+ell(83,304,6,6,'url(#gold)','#674a2b',1.1)+ell(317,304,6,6,'url(#gold)','#674a2b',1.1)

# Shared machine in overview, no substitute display or reversed perspective.
wide=gymback()+g(belt+front,20,207,.40)+rack(310,334,.98)+weightBench(313,410,.9)+path('M90 446Q84 446 78 454L62 480Q58 487 71 490H329Q342 487 338 480L322 454Q316 446 310 446Z','url(#green)','#2c5140',2)+path('M92 450H308L331 484H69Z','none','#a7bb92',1.2)
svg('wellness-gym.svg',wide)
# Wide title composition uses the actual treadmill and bench/rack geometry,
# placed at readable scale on the right of the title's safe area.
gymhero=rect(0,0,400,95,'url(#greenDark)')+rect(0,82,400,13,'url(#floor)')
for x in range(0,400,23):gymhero+=path(f'M{x} 0V82','none','#527360',.5)
gymhero+=g(belt+front,164,-81,.35)+rack(343,37,.78)+weightBench(347,72,.73)+dumbbell(305,83,.52)
svg('wellness-gym-hero.svg',gymhero,view='0 0 400 95')

# The actual wider room is the only authored world. Every sub-camera uses
# the exact same SVG; only this transparent active-treadmill foreground layer
# is duplicated at its original world transform to occlude the elf precisely.
svg('wellness-gym-tread-foreground.svg',g(front,20,207,.40))
# Retain earlier asset names for older isolated review URLs; all now share
# the exact authored wider room rather than manually positioned background art.
for name in ['wellness-run.svg','wellness-run-backdrop.svg','wellness-lift.svg','wellness-jump.svg']:
 svg(name,wide)
svg('wellness-run-belt.svg',g(belt,20,207,.40))
svg('wellness-run-foreground.svg',g(front,20,207,.40))
# Wellness reception: three closed doors on a single wall and floor plane.
# The native button hit area exactly covers each door leaf; the inscription is
# embedded into each door's nameplate rather than hovering over a portal.
lobby=rect(0,0,400,620,'url(#greenDark)')
lobby+=rect(0,0,400,96,'url(#wall)')
for x in range(0,401,24):
 lobby+=path(f'M{x} 0V96','none','#875c3e',.7)+path(f'M{x+1} 0V96','none','#e6b47e',.5)
for x in range(0,401,25):
 lobby+=path(f'M{x} 95V365','none','#263f36',.75)+path(f'M{x+1} 95V365','none','#62826a',.55)
lobby+=rect(0,80,400,13,'url(#oak)',0,'#654a32',1.2)+rect(0,81,400,3,'url(#edge)')
for x in [4,386]:lobby+=rect(x,93,10,260,'url(#green)',1,'#29483c',1)
lobby+=rect(0,354,400,12,'url(#oak)',0,'#68482e',1.5)+rect(0,366,400,254,'url(#floor)')
for yy in [384,410,445,485,535,598]:
 lobby+=path(f'M0 {yy}H400','none','#754d32',1.15)+path(f'M0 {yy+1.4}H400','none','#d8a877',.65)
for x in [36,136,264,364]:
 lobby+=path(f'M{200+(x-200)*.8} 366L{x} 620','none','#835634',1.1)
def lobbyDoor(x,theme,label):
 y=158;w=112;h=234
 doorY=y+9;insideX=x+9;insideW=w-18;insideH=h-11
 a=ell(x+w/2,y+h+2,w*.54,7,'url(#shade)')
 if theme=='sauna':
  outer=f'M{x} {y+40}Q{x} {y} {x+w/2} {y}Q{x+w} {y} {x+w} {y+40}V{y+h}H{x}Z'
  inner=f'M{x+9} {y+43}Q{x+9} {y+10} {x+w/2} {y+10}Q{x+w-9} {y+10} {x+w-9} {y+43}V{y+h-3}H{x+9}Z'
  a+=path(outer,'url(#oak)','#563d2b',2.2)+path(inner,'url(#oak)','#67452b',1.4)
  a+=path(f'M{x+4} {y+41}Q{x+4} {y+4} {x+w/2} {y+4}Q{x+w-4} {y+4} {x+w-4} {y+41}','none','#dab076',1.4)
 else:
  a+=rect(x,y,w,h,'url(#oak)',3,'#563d2b',2.2)+rect(x+3,y+3,w-6,h-3,'none',2,'#dab076',1.4)
  a+=rect(insideX,doorY,insideW,insideH,'#253b34',2,'#45382e',1.4)
 if theme=='gym':
  a+=rect(insideX+2,doorY+2,insideW-4,insideH-5,'url(#green)',1,'#233e35',1.5)
  a+=rect(insideX+7,doorY+8,insideW-14,insideH-17,'none',1,'#8ba794',.8)
  # braced louvers inset into the steel locker-room door
  for yy in [doorY+62,doorY+151]:
   a+=rect(x+30,yy,52,38,'#31473e',3,'#283e35',1.3)+rect(x+32,yy+2,48,34,'#405e4c',2,'#64876a',.7)
   for row in range(5):a+=rect(x+36,yy+6+row*6,40,3,'#233b32',.8)+path(f'M{x+36} {yy+9+row*6}h40','none','#79947c',.55)
  a+=rect(x+15,doorY+119,11,29,'url(#metal)',2,'#283c35',1.1)+path(f'M{x+20} {doorY+132}h12','none','#d6caa2',4)+rect(x+16,doorY+198,80,22,'url(#metal)',1,'#33453f',1)
 elif theme=='kitchen':
  a+=rect(insideX+2,doorY+2,insideW-4,insideH-5,'#884f3c',1,'#503c32',1.3)+rect(insideX+7,doorY+8,insideW-14,insideH-17,'none',1,'#c88c6f',.8)
  # A small protected, wired safety-glass panel; no open room view.
  gx=x+31;gy=doorY+61;gw=50;gh=47
  a+=rect(gx-4,gy-4,gw+8,gh+8,'url(#metal)',2,'#4c4a43',1)+rect(gx,gy,gw,gh,'#9eb8b9',1,'#53686c',1)
  clip=f'kitchen-door-glass-{x}';a+=f'<defs><clipPath id="{clip}"><rect x="{gx}" y="{gy}" width="{gw}" height="{gh}" rx="1"/></clipPath></defs><g clip-path="url(#{clip})">'
  a+=path(f'M{gx-12} {gy+gh}L{gx+gw} {gy-6}L{gx+gw+8} {gy+12}L{gx+14} {gy+gh+5}Z','#c5d7d4')
  for d in range(-60,70,9):
   a+=path(f'M{gx+d} {gy}l60 60M{gx+d} {gy}l-60 60','none','#688082',.55)
  a+='</g>'+rect(gx,gy,gw,gh,'none',1,'#53686c',1)
  a+=rect(x+17,doorY+118,17,48,'url(#metal)',2,'#4e534d',1)+rect(x+21,doorY+123,9,38,'none',1,'#bdc7bf',.65)+rect(x+16,doorY+198,80,22,'url(#metal)',1,'#5b5c50',1)
 else:
  lid=f'sauna-leaf-{x}';a+=f'<defs><clipPath id="{lid}"><path d="{inner}"/></clipPath></defs><g clip-path="url(#{lid})">'
  for xx in range(x+18,x+103,12):
   a+=path(f'M{xx} {doorY-1}V{doorY+216}','none','#7f4d2f',.85)+path(f'M{xx+1} {doorY-1}V{doorY+216}','none','#e5b482',.6)
  a+='</g>'
  gx=x+34;gy=doorY+58;gw=44;gh=83
  a+=rect(gx-5,gy-5,gw+10,gh+10,'url(#edge)',4,'#67462c',1.2)+rect(gx,gy,gw,gh,'#c8a778',2,'#80563b',1.1)
  a+=path(f'M{gx+5} {gy+gh-7}V{gy+8}Q{gx+5} {gy+5} {gx+9} {gy+5}H{gx+gw-7}V{gy+gh-7}Z','#d8bb91')
  a+=path(f'M{gx+5} {gy+75}L{gx+gw-7} {gy+27}V{gy+48}L{gx+5} {gy+76}Z','#efd6ae')
  a+=path(f'M{gx+22} {gy}V{gy+gh}','none','#956b47',1.15)
  a+=rect(x+18,doorY+128,9,34,'url(#edge)',4,'#704a31',1)+rect(x+20,doorY+133,5,24,'url(#oak)',2,'#68482e',.65)
  a+=rect(x+15,doorY+198,82,12,'url(#edge)',1,'#61442b',1.1)
 # Three real hinges and fixed threshold for each leaf.
 for yy in [doorY+20,doorY+105,doorY+190]:a+=rect(x+w-12,yy,7,17,'url(#metal)',1,'#38463e',.8)
 a+=rect(x+4,y+h-4,w-8,6,'url(#stone)',1,'#65523f',1)
 # Signages are built into actual doors, with room-specific identities.
 if theme=='gym':
  # The existing green door has a single inset athletic badge; every edge
  # is inside the leaf, with its dumbbell crest and GYM wordmark centred.
  a+=rect(x+17,doorY+17,78,35,'url(#greenDark)',4,'#9bb596',1.25)+rect(x+20,doorY+20,72,29,'none',2,'#6d9278',.75)
  a+=path(f'M{x+25} {doorY+26}H{x+35}M{x+77} {doorY+26}H{x+87}','none','#a7b9a1',.9)
  a+=g(dumbbell(0,0,1),x+56,doorY+26,.29)
  a+=f'<text x="{x+56}" y="{doorY+45}" font-family="Arial,sans-serif" font-weight="900" font-style="italic" font-size="17" letter-spacing="1" fill="#f2eed5" text-anchor="middle">{escape(label.upper())}</text>'
 elif theme=='kitchen':
  a+=rect(x+15,doorY+21,82,28,'url(#gold)',3,'#6e5032',1.1)+rect(x+18,doorY+24,76,22,'#d7bd87',2,'#8d734d',.8)
  a+=ell(x+21,doorY+35,1.5,1.5,'#8a7049')+ell(x+91,doorY+35,1.5,1.5,'#8a7049')
  a+=f'<text x="{x+56}" y="{doorY+40}" font-family="Georgia,serif" font-weight="700" font-size="14" fill="#45372b" text-anchor="middle">{escape(label)}</text>'
 else:
  a+=rect(x+17,doorY+22,78,29,'url(#edge)',8,'#84542f',1.1)+path(f'M{x+22} {doorY+45}Q{x+56} {doorY+40} {x+90} {doorY+45}','none','#a97843',.85)
  a+=f'<text x="{x+56}" y="{doorY+41}" font-family="Georgia,serif" font-weight="700" font-style="italic" font-size="16" fill="#5c402c" text-anchor="middle">{escape(label)}</text>'
 return a
# Vary real dimensions with a uniform scale, never by stretching the door leaf.
# Wider commercial entrance and all three doors share the grounded rear plane.
lobbyDoors=[('gym','Gym',10,120),('kitchen','Kitchen',141,118),('sauna','Sauna',270,120)]
for theme,label,x,w in lobbyDoors:
 k=w/112;y=365-234*k
 lobby+=f'<g transform="translate({x} {y:.5f}) scale({k:.6f}) translate(0 -158)">'+lobbyDoor(0,theme,label)+'</g>'
# A small foreground reception desk and waiting seat establish the far wall's depth.
# They are decorative physical features, never buttons or overlaid hit targets.
lobby+=path('M124 386H276L305 433H95Z','url(#greenDark)','#385743',1.4)+path('M129 391H271L296 429H104Z','none','#c8aa75',1)
# Desk: opaque front panels, realistic worktop projection, grounded floor shadow.
desk=ell(93,518,90,12,'url(#shade)')+path('M12 446L25 425H166L182 446V508L169 522H25L12 508Z','url(#oak)','#69462e',2)
desk+=path('M12 446H182V508L169 522H25L12 508Z','url(#greenDark)','#334c3b',1.5)
for xx in [31,78,125]:desk+=rect(xx,455,36,53,'url(#green)',3,'#77947d',1)+rect(xx+4,459,28,45,'none',1,'#315344',.75)
desk+=path('M9 444L25 421H166L185 444L180 450H14Z','url(#edge)','#795235',1.6)+path('M14 443H179','none','#f1d7a4',1.4)
# Only the two functional reception objects: a left-hand sign and a
# generously sized brass service bell centred on the clear counter.
desk+=path('M25 433L30 402H92L96 433Z','#d6b477','#76532e',1.2)+rect(30,401,62,28,'url(#cream)',2,'#9d7749',1.1)
desk+='<text x="61" y="412.5" font-family="Georgia,serif" font-size="10.5" font-weight="700" text-anchor="middle" fill="#4d3c2b">Ring for</text><text x="61" y="424" font-family="Georgia,serif" font-size="10.5" font-weight="700" text-anchor="middle" fill="#4d3c2b">assistance</text>'
# Real brass dome with base flange and contact shadow; large, readable at 320px.
desk+=ell(121,438,22,5,'url(#shade)')+ell(121,435,19,5,'url(#gold)','#80592d',1.2)
desk+=path('M103 434Q104 413 121 413Q138 413 139 434Q121 441 103 434Z','url(#gold)','#89612e',1.35)+path('M109 428Q111 417 121 416','none','#fff2bb',2.1)
desk+=rect(117.5,406,7,7,'url(#gold)',2,'#89612e',.9)+ell(121,406,5,2.6,'url(#gold)','#80592d',.8)+path('M104 434Q121 438 138 434','none','#6e4a27',1.2)
lobby+=desk
svg('wellness-reception-desk-overlay.svg',desk,view='0 0 400 620')
# Waiting bench, supported backrest and feet, seat perspective consistent with desk.
lobby+=ell(312,505,75,11,'url(#shade)')+rect(251,431,9,67,'url(#oak)',2,'#6c4931',1)+rect(363,431,9,67,'url(#oak)',2,'#6c4931',1)
lobby+=rect(245,425,133,30,'url(#green)',4,'#334d39',1.7)+rect(250,431,123,19,'none',3,'#88a184',.8)
lobby+=path('M250 462L242 476Q240 481 248 484H376Q384 481 382 476L373 462Z','url(#green)','#304b39',1.6)+path('M250 464H373','none','#91ab8e',1.2)
lobby+=path('M252 485L247 501H255L264 485ZM370 485L375 501H367L358 485Z','url(#oak)','#62452e',1)
svg('wellness-lobby.svg',lobby,view='0 0 400 620')
# Purpose-designed title banner: three miniature closed doors at right; no
# cropped duplicates of full-size door labels or overhead beam.
hero=rect(0,0,400,95,'url(#greenDark)')+rect(0,83,400,12,'url(#floor)')
for theme,label,x,k in [('gym','Gym',226,.34),('kitchen','Kitchen',280,.34),('sauna','Sauna',334,.34)]:
 y=83-234*k;hero+=f'<g transform="translate({x} {y:.5f}) scale({k:.6f}) translate(0 -158)">'+lobbyDoor(0,theme,'')+'</g>'
 # A separately typeset, readable miniature nameplate follows the actual door.
 # The real lobby plaque/door asset stays untouched.
 yy=y+14.8;xx=x+56*k
 hue='#fff4d6' if theme=='gym' else '#44372a'
 hero+=f'<rect x="{xx-18:.2f}" y="{yy-9:.2f}" width="36" height="11" rx="2" fill="{("#355344" if theme=="gym" else "#d4b277")}" stroke="{("#a5bca0" if theme=="gym" else "#936c42")}" stroke-width=".65"/><text x="{xx:.2f}" y="{yy-.8:.2f}" font-family="Arial,sans-serif" font-weight="700" font-size="8.8" text-anchor="middle" fill="{hue}">{escape(label)}</text>'
svg('wellness-lobby-hero.svg',hero,view='0 0 400 95')
# Kitchen backdrop
kitchen=roomBase()+window(151,55,1.25)
for x in [279]:
 kitchen+=rect(x,61,112,151,'url(#greenDark)',4,'#29483c',2)+rect(x+6,67,100,139,'url(#woodSide)' if False else 'url(#oak)',2,'#78947c',1)
 for yy in [112,161,206]:
  kitchen+=board(x+7,yy,98,7,1)
  for j in range(3):
   xx=x+25+j*27
   kitchen+=ell(xx,yy-7,11,5,'url(#cream)','#9f8157',.7)+path(f'M{xx-11} {yy-7}Q{xx-8} {yy+2} {xx} {yy+2}Q{xx+8} {yy+2} {xx+11} {yy-7}Z','url(#cream)','#a58960',.7)
 kitchen+=plant(x+12,67,.45)
# fridge physically integrated at left, with handle and magnetic notes
kitchen+=ell(63,241,60,8,'url(#shade)')+rect(10,60,109,180,'url(#greenDark)',8,'#244439',2.3)+rect(15,65,99,59,'url(#green)',5,'#a2b294',1.1)+rect(15,128,99,105,'url(#green)',5,'#a2b294',1.1)+path('M27 81V108M27 144V178','none','#a7b5a2',5)+path('M27 81V108M27 144V178','none','#e4d5b0',1.2)+rect(73,152,25,32,'url(#cream)',2,'#a79063',.9)+ell(85,154,3,3,'url(#red)')+path('M77 163h15m-15 5h12m-12 5h14','none','#9b8155',.8)
kitchen+=board(0,239,400,15,3)+rect(0,254,400,70,'url(#greenDark)',2,'#29483c',1.5)
for x in [12,112,212,312]:
 kitchen+=rect(x,263,76,51,'url(#green)',3,'#759281',1)+rect(x+9,270,58,36,'none',3,'#2e5040',.9)+ell(x+38,274,9,3,'url(#gold)','#785332',.6)
kitchen+=plant(193,232,.7)+board(0,319,400,12,2)+path('M0 330H400L400 466H0Z','url(#oak)','#745035',1.8)
for x in [3,134,266,397]:kitchen+=path(f'M{x} 332L{(x-200)*1.03+200:.1f} 466','none','#6d4930',2)+path(f'M{x+2} 333L{(x-200)*1.03+202:.1f} 466','none','#ebbb7e',1)
for yy in range(340,462,13):kitchen+=path(f'M0 {yy}Q200 {yy-5} 400 {yy}','none','#9c663c',.6)
kitchen+=board(0,466,400,17,2)+rect(0,483,400,17,'url(#greenDark)')
# physical recipe book, lying on prep counter; game mode covers the lower portion but no click through.
kitchen+=ell(327,390,46,19,'url(#shade)')+path('M279 362L324 350 367 366 369 408 326 419 279 397Z','url(#greenDark)','#29453a',2)+path('M283 363L324 354 364 369 365 401 326 411 283 394Z','url(#cream)','#a58756',1.3)+path('M281 360L324 351 365 367 365 395 326 407 282 391Z','url(#green)','#36553e',1.6)+path('M324 352L326 407','none','#c8b375',2)+path('M291 366L316 360 317 389 291 381Z','none','#d5bc79',1.1)+path('M335 369L356 377 355 393 337 386Z','none','#d5bc79',1.1)+ell(304,374,6,5,'url(#gold)')

svg('wellness-kitchen.svg',kitchen)
# Sauna with an actual seat plane and front lip for controlled layering.
sauna=roomBase('sauna')+window(151,52,1.28)
# The lantern stems attach to the joist underside, not floating on the wall.
for xx in [45,355]:
 beamY=47-34*min(xx,400-xx)/200
 lampY=96
 sauna+=ell(xx,beamY-1,7,3,'url(#gold)','#785237',1)+path(f'M{xx} {beamY+1}V{lampY-38}','none','#60452e',2.4)+path(f'M{xx+0.7} {beamY+3}V{lampY-40}','none','#ceaa73',.65)+lantern(xx-6,lampY,.9)

sauna+=ell(200,383,186,18,'url(#shade)')
for i in range(3):sauna+=path(f'M22 {234+i*24}Q200 {219+i*24} 378 {234+i*24}V{250+i*24}Q200 {235+i*24} 22 {250+i*24}Z','url(#oak)','#765033',1.4)+path(f'M25 {237+i*24}Q200 {223+i*24} 375 {237+i*24}','none','#e9b87a',1.6)
for x in [39,319]:sauna+=rect(x,327,18,66,'url(#oak)',1,'#68472d',1.2)
sauna+=path('M22 306Q200 288 378 306L384 344Q200 328 16 344Z','url(#edge)','#704b30',2)
for yy in [310,318,326,334]:sauna+=path(f'M24 {yy}Q200 {yy-16} 377 {yy}','none','#a16b3d',.9)
sauna+=path('M16 344Q200 328 384 344V355Q200 339 16 355Z','url(#oak)','#74482c',1.6)
# A closed enamelled steel heater with hot stones only in its open top.
heaterStart=len(sauna)
sauna+=ell(329,456,65,14,'url(#shade)')+path('M279 373Q329 351 379 373L378 451Q376 465 330 469Q284 465 280 451Z','url(#metal)','#35443f',2)
sauna+=path('M284 387Q329 408 374 387V445Q329 465 284 445Z','#4d5954','#314640',1.2)
for xx in [292,307,322,337,352,367]:
 sauna+=path(f'M{xx} 403V439','none','#273b37',3)+path(f'M{xx+1} 403V439','none','#718778',.85)
sauna+=path('M287 448Q329 463 372 448','none','#929e88',1.8)+ell(330,374,52,19,'url(#metal)','#303d38',2)+ell(330,372,46,14,'#33382e','#d3a268',1.2)
for xx,yy,rx,ry in [(303,370,12,9),(324,360,15,11),(345,365,13,10),(360,373,13,9),(337,378,15,9),(314,378,13,9)]:
 sauna+=ell(xx,yy,rx,ry,'url(#stone)','#493d33',1.2)+path(f'M{xx-rx*.55} {yy-ry*.45}Q{xx} {yy-ry*.9} {xx+rx*.44} {yy-ry*.4}','none','#b9a68b',.6)
sauna+=path('M283 378Q330 396 377 378L377 385Q330 403 283 385Z','url(#metal)','#39483f',1.4)
# Wooden bucket is opaque, with actual water visible within the rim.
sauna+=ell(263,468,25,8,'url(#shade)')+path('M245 407L250 465Q264 474 282 465L286 407Z','url(#oak)','#725133',1.5)
for xx in [253,262,271,280]:sauna+=path(f'M{xx} 411L{263+(xx-263)*.8} 464','none','#805834',.8)
sauna+=ell(266,407,20,8,'url(#edge)','#745238',1.4)+ell(266,407,15,4.5,'#83aeb1','#54767c',.85)+path('M247 422Q266 429 284 422M249 451Q266 458 282 451','none','#b8a171',3)
# Deliberately compose the actual heater, stones and bucket at banner scale.
saunahero=rect(0,0,400,95,'url(#wall)')+rect(0,83,400,12,'url(#floor)')
for x in range(0,400,22):saunahero+=path(f'M{x} 0V83','none','#875c3e',.65)
saunahero+=g(sauna[heaterStart:],102,-233,.68)
svg('wellness-sauna-hero.svg',saunahero,view='0 0 400 95')
# Ladle rests on the left seat board, aligned with the bench perspective and cast shadow.
sauna+=ell(91,324,35,5,'url(#shade)')+path('M74 322L119 318','none','#734b2e',5)+path('M74 321L119 317','none','#d0a066',3)+ell(68,322,12,6,'url(#oak)','#684a30',1.1)+ell(68,320,9,3.5,'url(#edge)','#90623d',.8)
svg('wellness-sauna.svg',sauna)
# A foreground seat lip over native seated avatar thighs, so his legs appear in front of bench edge.
svg('wellness-sauna-seat.svg',path('M16 344Q200 328 384 344V355Q200 339 16 355Z','url(#oak)','#74482c',1.6))
# Equivalent approved Gym exterior: green roof, gold dumbbell sculpture, doorway and windows. Original approved raster preserved.
ex=ell(200,466,181,24,'url(#shade)')+path('M49 180L200 87 351 180V461H49Z','url(#cream)','#704d31',4)+path('M24 185L200 77 376 185 356 211 200 123 44 211Z','url(#green)','#28483b',4)+path('M36 184L200 88 364 184','none','#b8c39d',3)+rect(54,216,292,242,'url(#oak)',4,'#725033',3)
for xx in [69,331]:ex+=rect(xx,224,10,231,'url(#edge)',1)
ex+=rect(90,231,220,43,'url(#greenDark)',7,'#d1af65',3)+rect(151,299,98,162,'url(#greenDark)',5,'#765034',3)+rect(158,306,84,148,'url(#oak)',3,'#d0ab74',1.5)+path('M182 338V449M217 338V449','none','#94633c',2)+ell(229,390,5,5,'url(#gold)')
for xx in [85,275]:ex+=window(xx,310,.47)
ex+=rect(105,455,190,11,'url(#stone)',3,'#74654f',1)+g(dumbbell(0,0,1.4),200,80,2)+path('M130 225H270','none','#e7c777',1.5)
svg('wellness-exterior.svg',ex)
