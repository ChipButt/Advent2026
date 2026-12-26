from PIL import Image,ImageDraw
import vtracer,sys,base64,io,cairosvg
from pathlib import Path
from collections import deque
im=Image.open('icon-source/neutral-sheet.png').convert('RGBA')
indices=[0,4,6,12,18,20,21,8,14]
w,h=im.size; print('SOURCE',w,h)
out=Image.new('RGBA',(960,960),(0,0,0,0))
Path('icon-traced').mkdir(exist_ok=True)
for k,index in enumerate(indices):
 if int(sys.argv[1])!=k//3: continue
 x0=round((k%3)*w/3);x1=round((k%3+1)*w/3);y0=round((k//3)*h/3);y1=round((k//3+1)*h/3)
 p=im.crop((x0,y0,x1,y1));a=p.getchannel('A'); mask=a.point(lambda v:255 if v>=150 else 0);pix=mask.load();seen=set();W,H=p.size
 for y in range(H):
  for x in range(W):
   if not pix[x,y] or (x,y) in seen:continue
   stack=[(x,y)];seen.add((x,y));component=[]
   while stack:
    u,v=stack.pop();component.append((u,v))
    for u2,v2 in ((u+1,v),(u-1,v),(u,v+1),(u,v-1)):
     if 0<=u2<W and 0<=v2<H and pix[u2,v2] and (u2,v2) not in seen:seen.add((u2,v2));stack.append((u2,v2))
   if len(component)<25:
    for u,v in component:pix[u,v]=0
 p.putalpha(mask);bbox=p.getbbox();assert bbox; p=p.crop(bbox);p.thumbnail((298,298),Image.Resampling.LANCZOS)
 tile=Image.new('RGBA',(320,320),(0,0,0,0));tile.alpha_composite(p,((320-p.width)//2,(320-p.height)//2))
 png=Path(f'icon-traced/game-{index:02}.png');svg=png.with_suffix('.svg');tile.save(png)
 vtracer.Config(hierarchical='stacked',mode='spline',filter_speckle=6,color_precision=6,layer_difference=12,corner_threshold=60,length_threshold=4.0,max_iterations=10,splice_threshold=45,path_precision=2).convert_file(str(png),str(svg))
 doc=svg.read_text();assert '<path' in doc and '<image' not in doc
 b=base64.b64encode(svg.read_bytes()).decode()
 for i in range(0,len(b),1500):print(f'NEUTRAL_ICON_{index:02}:'+b[i:i+1500])
 render=Image.open(io.BytesIO(cairosvg.svg2png(url=str(svg),output_width=320,output_height=320))).convert('RGBA');assert render.getpixel((0,0))[3]<20, 'opaque background';out.alpha_composite(render,((k%3)*320,(k//3)*320))
bg=Image.new('RGBA',out.size,'#1c3440');bg.alpha_composite(out);b=io.BytesIO();bg.convert('RGB').save(b,format='JPEG',quality=85)
s=base64.b64encode(b.getvalue()).decode()
for i in range(0,len(s),1500):print('NEUTRAL_ICON_PREVIEW:'+s[i:i+1500])
