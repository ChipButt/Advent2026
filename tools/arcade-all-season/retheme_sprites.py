"""Ranked Arcade-only recolour of the repository's authorized native sprites.
Original animations, frame dimensions, alpha silhouettes and archive files are preserved.
"""
from PIL import Image
from pathlib import Path
root=Path(__file__).resolve().parents[2]
base=root/'games/workshop-watch/assets/vendor/admurin'
out=root/'games/shared/arcade-all-season';out.mkdir(parents=True,exist_ok=True)
sources={
'hero':base/'pack82/Monster Pack 82 (Event)/Snowmen/Christmas_Snowman_C_Idle.png',
'heroMove':base/'pack82/Monster Pack 82 (Event)/Snowmen/Christmas_Snowman_C_Move.png',
'ginger':base/'pack85/Monster Pack 85 (Event 3)/Spritesheets/Gingerbread/Christmas_Gingerbread_Move.png',
'slime':base/'pack85/Monster Pack 85 (Event 3)/Spritesheets/Slime/Christmas_Slime_Move.png',
'devil':base/'pack85/Monster Pack 85 (Event 3)/Spritesheets/Devil/Christmas_Devil_Move.png',
'boss':base/'pack85/Monster Pack 85 (Event 3)/Spritesheets/Devil/Christmas_Devil_Idle.png'}
for k in ('hero','heroMove','ginger','slime','devil','boss'):
 im=Image.open(sources[k]).convert('RGBA')
 pix=[]
 for r,g,b,a in im.getdata():
  if not a:pix.append((r,g,b,a));continue
  # Warm red festive clothing becomes blue/teal winter workwear. Leave eyes,
  # coal, carrot orange, snow and the original pixel outlines intact.
  if r>g*1.42 and r>b*1.05 and g<r*.64 and not (r>175 and 70<g<175 and b<g*.65):
   v=max(r,g,b)
   if k in ('hero','heroMove'):r,g,b=round(v*.19),round(v*.64),round(v*.78)
   elif k=='ginger':r,g,b=round(v*.51),round(v*.59),round(v*.64)
   else:r,g,b=round(v*.29),round(v*.43),round(v*.65)
  elif k=='ginger' and r>g*1.12 and g>b*1.08 and r>55:
   val=.38*r+.42*g+.2*b;r,g,b=round(val*.76),round(val*.90),round(val*.98)
  pix.append((min(255,r),min(255,g),min(255,b),a))
 im.putdata(pix);im.save(out/f'neutral-{k}.png',optimize=True)
