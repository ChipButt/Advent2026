from PIL import Image
import base64,io,sys
n=int(sys.argv[1]); im=Image.open(f'jigsaw-source/sheet-{n}.png').convert('RGB')
assert im.size==(1536,1024),im.size
for i in range(6):
 x=(i%3)*512;y=(i//3)*512
 tile=im.crop((x,y,x+512,y+512));b=io.BytesIO();tile.save(b,format='WEBP',quality=88,method=6)
 s=base64.b64encode(b.getvalue()).decode()
 for t in range(0,len(s),1500):print(f'JIGSAW_TILE_{n}_{i}:'+s[t:t+1500])