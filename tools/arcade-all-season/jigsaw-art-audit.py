from PIL import Image,ImageDraw,ImageFont,ImageOps
import json,base64,re,io
from pathlib import Path
s=Path('games/jigsaw/catalog.js').read_text()
items=[x for x in json.loads(s[s.index('[',s.index('Object.freeze')):s.rindex(']')+1]) if x['difficulty']=='medium']
out=Image.new('RGB',(4*300,6*230),'#13252c');d=ImageDraw.Draw(out)
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
for i,x in enumerate(items):
 p=Path('games/jigsaw/assets/christmas')/(x['id']+'.webp')
 im=Image.open(p).convert('RGB');im.thumbnail((282,194));a=(i%4)*300;b=(i//4)*230
 out.paste(im,(a+(300-im.width)//2,b+4));d.text((a+8,b+202),x['title'],fill='white',font=font)
b=io.BytesIO();out.save(b,format='JPEG',quality=85);s=base64.b64encode(b.getvalue()).decode()
for i in range(0,len(s),1500):print('JIGSAW_ART:'+s[i:i+1500])
