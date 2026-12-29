"""Original scorebook: 13 cabinet-specific authored eight-bar arrangements.
No samples, external melodies, model output, randomized notes or game state.
The approved audition's procedural instrument palette is retained.
"""
from pathlib import Path
import json, numpy as np
ROOT=Path(__file__).resolve().parent
APPROVED=ROOT
render_source=(APPROVED/'compose.py').read_text().split('def funky():')[0]
scope={'__file__':str(APPROVED/'compose.py')}
exec(render_source,scope)
BaseSong=scope['Song'];scope['outdir']=ROOT/'rendered';scope['outdir'].mkdir(exist_ok=True)
# Four-note chord voicings, distinct progression per cabinet. Offset is relative
# to the track's tonic; upper note choices are authored melodic pitch classes.
M=(0,4,7,12); m=(0,3,7,12); M7=(0,4,7,11); m7=(0,3,7,10); D7=(0,4,7,10); sus=(0,5,7,12); add9=(0,4,7,14)
# Each entry: title / BPM+urgency / tonic / 8 chord symbols / 8 lead bars
# (pitch offsets on key; repeated opening hooks, answered and then developed).
# Six or seven lead note positions and lengths are distinct per game.
BOOK={
"block-breaker":dict(title="Ricochet Riff",bpm=142,ramp=22,key=64,form=[(0,m7),(0,m7),(-4,M7),(-2,D7),(0,m7),(-5,m7),(-4,M7),(-2,D7)],
rh=[(0,.23),(.50,.22),(1.25,.48),(2,.22),(2.75,.22),(3.25,.45)],
lead=[[0,7,3,10,7,5],[0,7,3,12,10,7],[-4,3,0,7,3,0],[-2,5,2,8,5,2],[0,7,3,10,7,5],[-5,2,-2,7,5,2],[-4,3,7,12,10,7],[2,5,8,5,2,-2]],
bass=[(0,0,.38),(.5,7,.20),(1.25,12,.31),(2,0,.32),(2.75,7,.21),(3.5,10,.28)],stabs=[(.75,.18),(1.75,.19),(2.5,.21),(3.75,.17)],kick=[0,1.25,2,2.75,3.5],snare=[1,3],hat=[0,.5,1,1.5,2,2.5,3,3.5],fill="rim",mix=[1.06,1.04,.92,.8,1.08,1,.75],swing=0),
"gift-bubble-shooter":dict(title="Bubble Parade",bpm=115,ramp=17,key=60,form=[(0,M7),(5,add9),(0,M7),(7,D7),(9,m7),(5,M7),(2,m7),(7,D7)],
rh=[(0,.48),(.75,.19),(1.5,.40),(2.25,.24),(2.75,.37),(3.5,.28)],
lead=[[4,7,12,7,9,7],[5,9,12,9,7,5],[4,7,14,12,9,7],[2,5,11,7,5,2],[9,12,16,12,14,12],[9,5,12,9,7,5],[2,5,9,12,9,5],[7,11,14,11,5,2]],
bass=[(0,0,.62),(1.0,4,.23),(1.75,7,.33),(2.5,12,.45),(3.5,7,.24)],stabs=[(.5,.28),(1.5,.28),(3,.34)],kick=[0,2.5,3.5],snare=[1,3],hat=[0,.5,1.5,2,2.5,3.5],fill="open",mix=[.9,.85,1.05,1.25,.76,.81,1],swing=.04),
"present-stack":dict(title="Crate Groove",bpm=130,ramp=24,key=62,form=[(0,m7),(-2,M),(3,M7),(-5,m7),(0,m7),(5,m7),(3,M7),(-2,D7)],
rh=[(0,.23),(.75,.19),(1,.27),(1.75,.19),(2.5,.45),(3.25,.35)],
lead=[[0,3,7,5,10,7],[0,3,7,12,10,7],[3,7,10,7,5,3],[-5,-2,2,5,7,5],[0,3,7,5,10,7],[5,8,12,10,8,5],[3,7,10,14,12,10],[-2,2,5,8,5,2]],
bass=[(0,0,.24),(.75,12,.21),(1,0,.23),(1.5,7,.22),(2,0,.30),(2.75,7,.20),(3.25,12,.19),(3.75,7,.15)],stabs=[(.5,.14),(1.25,.18),(2.5,.14),(3.25,.18)],kick=[0,.75,1.5,2,3.25],snare=[1,3],hat=[i/4 for i in range(16)],fill="kick",mix=[1,1.18,1.1,.65,1.04,.94,.68],swing=.035),
"tiny-ski-run":dict(title="Glacier Glide",bpm=150,ramp=18,key=69,form=[(0,add9),(7,M),(9,m7),(5,M7),(0,add9),(2,m7),(5,M7),(7,sus)],
rh=[(0,.40),(.5,.20),(1,.20),(1.5,.40),(2.5,.33),(3.25,.45)],
lead=[[0,4,7,12,11,7],[7,11,14,12,11,7],[9,12,16,14,12,9],[5,9,12,14,12,9],[0,4,7,12,16,12],[2,5,9,14,12,9],[5,9,12,17,16,12],[7,12,14,19,14,11]],
bass=[(0,0,.40),(.5,7,.34),(1,12,.35),(1.5,7,.35),(2,0,.40),(2.5,7,.35),(3,12,.35),(3.5,14,.33)],stabs=[(0,.29),(1.5,.26),(2.75,.25),(3.5,.22)],kick=[0,1,2,3,3.5],snare=[1,3],hat=[i/4 for i in range(16)],fill="hat",mix=[1.06,.95,.88,1.14,1.02,1.14,1.06],swing=0),
"christmas-dash":dict(title="Rush Hour",bpm=154,ramp=18,key=62,form=[(0,m),(-2,M),(-4,M),(5,D7),(0,m),(3,M7),(-2,M),(5,D7)],
rh=[(0,.20),(.25,.20),(.75,.35),(1.5,.20),(2,.30),(2.75,.20),(3.25,.44)],
lead=[[0,3,7,5,10,7,3],[0,3,7,12,10,7,5],[-4,0,3,7,3,0,-4],[5,9,12,10,9,5,7],[0,3,7,5,10,7,3],[3,7,10,14,12,10,7],[-2,2,5,10,9,5,2],[5,9,12,14,12,9,5]],
bass=[(0,0,.20),(.25,0,.17),(.75,7,.31),(1.5,12,.24),(2,0,.28),(2.75,7,.18),(3.25,12,.28),(3.75,7,.18)],stabs=[(.5,.18),(1.25,.20),(2.5,.19),(3.5,.20)],kick=[0,.75,1.5,2,2.75,3.5],snare=[1,3],hat=[i/4 for i in range(16)],fill="hat",mix=[1,1.05,.88,.8,1.12,1.15,.7],swing=0),
"santas-sorting-shift":dict(title="Conveyor Shuffle",bpm=126,ramp=20,key=65,form=[(0,M7),(2,m7),(7,D7),(0,M7),(5,M7),(4,m7),(2,m7),(7,D7)],
rh=[(0,.32),(.75,.19),(1.5,.28),(2,.20),(2.75,.30),(3.5,.28)],
lead=[[4,7,9,7,4,2],[2,5,9,12,9,5],[7,11,14,12,11,7],[4,7,12,9,7,4],[5,9,12,16,12,9],[4,7,11,14,11,7],[2,5,9,14,12,9],[7,11,14,11,7,2]],
bass=[(0,0,.36),(.75,7,.24),(1.5,0,.23),(2,7,.28),(2.75,12,.20),(3.5,7,.26)],stabs=[(.25,.17),(1,.22),(1.75,.17),(2.75,.17),(3.5,.24)],kick=[0,1.5,2.75,3.5],snare=[1,3],hat=[i/4 for i in range(16)],fill="rim",mix=[.94,1,1.19,.72,.92,1.02,.65],swing=.045),
"santa-letter-sort":dict(title="Postbox Pop",bpm=122,ramp=18,key=67,form=[(0,add9),(4,m7),(5,M7),(7,D7),(0,M7),(9,m7),(2,m7),(7,sus)],
rh=[(0,.27),(.5,.25),(1.25,.55),(2.25,.20),(2.75,.20),(3.25,.37)],
lead=[[0,7,4,9,7,4],[4,7,11,9,7,4],[5,9,12,9,7,5],[7,11,14,12,11,7],[0,7,4,9,7,4],[9,12,16,14,12,9],[2,5,9,12,9,5],[7,12,14,12,9,7]],
bass=[(0,0,.55),(1.0,7,.34),(2,12,.45),(3.25,7,.32)],stabs=[(.5,.24),(1.5,.24),(2.5,.25),(3.5,.24)],kick=[0,2,2.75],snare=[1,3],hat=[0,.5,1.5,2,2.5,3,3.5],fill="open",mix=[.87,.88,.99,1.31,.73,.8,1.08],swing=.03),
"snowy-crossing":dict(title="River Hop",bpm=136,ramp=22,key=62,form=[(0,M),(5,M7),(0,M),(7,sus),(9,m7),(5,M7),(2,m7),(7,D7)],
rh=[(0,.18),(.5,.24),(1.25,.20),(1.75,.37),(2.5,.23),(3.25,.42)],
lead=[[0,4,7,9,7,4],[5,9,12,14,12,9],[0,4,7,12,9,7],[7,12,14,16,14,12],[9,12,16,14,12,9],[5,9,12,17,16,12],[2,5,9,14,12,9],[7,11,14,19,14,11]],
bass=[(0,0,.36),(.5,7,.20),(1.25,12,.29),(2,0,.41),(2.75,7,.21),(3.5,12,.22)],stabs=[(.75,.17),(1.5,.23),(2.75,.17),(3.5,.20)],kick=[0,.5,1.75,2.5,3.5],snare=[1,3],hat=[0,.5,1,1.5,2,2.5,3,3.5],fill="kick",mix=[1.02,1.13,.9,.8,1,1,.82],swing=0),
"chimney-drop-in":dict(title="Copper Tunnels",bpm=146,ramp=20,key=60,form=[(0,m),(-4,M),(-2,M),(7,D7),(0,m),(3,M7),(-4,M7),(7,D7)],
rh=[(0,.23),(.5,.22),(1,.30),(1.75,.20),(2.5,.40),(3.5,.22)],
lead=[[0,7,10,7,3,5],[0,7,12,10,7,3],[-4,3,7,10,7,3],[7,11,14,11,8,5],[0,7,10,7,3,5],[3,10,14,12,10,7],[-4,3,7,12,10,7],[7,11,14,17,14,11]],
bass=[(0,0,.31),(.5,12,.21),(1.25,7,.21),(1.75,0,.20),(2.5,7,.28),(3,12,.23),(3.75,7,.20)],stabs=[(.25,.16),(1,.18),(2,.2),(3.25,.18)],kick=[0,1.25,2,2.5,3.25],snare=[1,3],hat=[i/4 for i in range(16)],fill="rim",mix=[.98,1.14,.95,.78,1.1,.97,.93],swing=0),
"workshop-watch":dict(title="Clockwork Guard",bpm=128,ramp=25,key=64,form=[(0,m7),(5,m7),(-4,M7),(-2,D7),(0,m7),(-5,m7),(5,m7),(-2,D7)],
rh=[(0,.62),(1,.26),(1.5,.33),(2.25,.25),(2.75,.27),(3.5,.35)],
lead=[[0,3,5,7,10,7],[5,8,10,12,15,12],[-4,0,3,7,10,7],[-2,2,5,8,5,2],[0,3,5,7,10,7],[-5,-2,2,5,7,5],[5,8,12,15,12,10],[-2,2,5,8,11,5]],
bass=[(0,0,.68),(1.25,7,.24),(2,0,.55),(3,7,.29),(3.5,12,.24)],stabs=[(0,.35),(1.5,.28),(2.75,.23)],kick=[0,1.5,2.75],snare=[1,3],hat=[0,.5,1,1.5,2,2.5,3,3.5],fill="kick",mix=[.86,1.02,1.13,.62,.86,.82,.72],swing=0),
"snow-shoveller":dict(title="Clean Sweep",bpm=112,ramp=16,key=62,form=[(0,M7),(9,m7),(2,m7),(7,D7),(5,M7),(0,M7),(4,m7),(7,D7)],
rh=[(0,.45),(.75,.31),(1.5,.20),(2.25,.30),(3,.24),(3.5,.31)],
lead=[[4,9,7,4,2,4],[9,12,16,12,9,7],[2,5,9,12,9,5],[7,11,14,11,9,7],[5,9,12,16,12,9],[4,7,11,14,11,7],[4,7,11,16,14,11],[7,11,14,12,9,7]],
bass=[(0,0,.50),(.75,7,.26),(1.75,12,.24),(2.5,0,.45),(3.5,7,.27)],stabs=[(.5,.28),(1.75,.23),(2.75,.27),(3.5,.22)],kick=[0,1.75,2.5],snare=[1,3],hat=[0,.5,1,1.5,2,2.5,3.5],fill="open",mix=[.88,1.11,1.04,1.13,.82,.78,1.1],swing=.045),
"snowball-knockdown":dict(title="Target Swing",bpm=118,ramp=18,key=70,form=[(0,M7),(5,D7),(0,M7),(7,D7),(9,m7),(2,m7),(5,D7),(7,D7)],
rh=[(0,.36),(.75,.27),(1.5,.35),(2.5,.19),(3,.28),(3.75,.17)],
lead=[[0,4,7,4,9,7],[5,9,12,9,8,5],[0,4,7,12,9,7],[7,11,14,11,8,7],[9,12,16,14,12,9],[2,5,9,12,9,5],[5,9,12,15,12,9],[7,11,14,17,14,11]],
bass=[(0,0,.38),(.75,4,.25),(1.5,7,.27),(2.5,12,.29),(3.5,7,.27)],stabs=[(.5,.21),(1.25,.23),(2,.24),(3.25,.21)],kick=[0,2,2.75,3.5],snare=[1,3],hat=[0,.5,1.5,2,2.5,3.5],fill="rim",mix=[.98,1.08,.92,.78,1.03,.9,.75],swing=.055),
"christmas-village-hunt":dict(title="Market Trail",bpm=120,ramp=20,key=65,form=[(0,add9),(5,M7),(2,m7),(7,sus),(9,m7),(4,m7),(5,M7),(7,D7)],
rh=[(0,.40),(.75,.20),(1.25,.34),(2,.28),(2.75,.22),(3.25,.35)],
lead=[[0,5,4,7,9,7],[5,9,12,9,7,5],[2,5,9,7,5,2],[7,12,14,12,9,7],[9,12,16,14,12,9],[4,7,11,14,11,7],[5,9,12,17,16,12],[7,11,14,12,9,7]],
bass=[(0,0,.45),(1,7,.28),(1.75,12,.23),(2.5,0,.41),(3.5,7,.26)],stabs=[(.5,.24),(1.5,.24),(2.75,.28),(3.5,.2)],kick=[0,1.75,2.5,3.5],snare=[1,3],hat=[0,.5,1,1.5,2,2.5,3.5],fill="open",mix=[.93,.96,1.03,1.19,.8,.87,1.15],swing=.04),
}
# Use bounded ranges to keep bass as bass and treble hooks naturally singable.
# Each part's rhythm is explicit. Different roll/fill and chord voicing patterns
# shape the second half; no note pitches are generated randomly.
class Score(BaseSong):
 def __init__(self,bpm):super().__init__(bpm);self.events=[]
 def inst(self,n,b,l,k,v=1,p=0,swing=0):self.events.append([b,swing,k,n,l,v,p]);super().inst(n,b,l,k,v,p,swing)
 def drum(self,b,k,v=1,swing=0):self.events.append([b,swing,k,0,0,v,0]);super().drum(b,k,v,swing)
 def grid(self):
  t=[[] for _ in range(128)]
  for b,s,k,n,l,v,p in self.events:
   i=round(b*4)%128;t[i].append([round(s if i%2 else 0,4),k,n,l,round(v,4),p])
  return t
def render(id,c):
 s=Score(c['bpm']);tonic=c['key'];lead,bass,chord,bell,drum,hat,echo=c['mix']
 assert len(c['form'])==len(c['lead'])==8
 for bar,((root,voicing),notes) in enumerate(zip(c['form'],c['lead'])):
  o=bar*4;assert len(notes)==len(c['rh'])
  for i,p in enumerate(c['kick']):s.drum(o+p,'kick',drum*(1 if i==0 else .78))
  for p in c['snare']:s.drum(o+p,'snare',drum*.91)
  for i,p in enumerate(c['hat']):s.drum(o+p,'open' if p==3.5 and bar%2 else 'hat',hat*(.86 if p%1==0 else .59 if p%0.5==0 else .32),c['swing'])
  if bar in (3,7):
   for p in ([3.5,3.75] if c['fill']=='rim' else [3.75]):s.drum(o+p,c['fill'],.48*(hat if c['fill']=='open' else drum),c['swing'])
  for p,n,l in c['bass']:
   # Third and seventh bass approach follow the actual current chord quality.
   off=voicing[1] if n==4 else voicing[-1] if n==10 else n
   s.inst(tonic-24+root+off,o+p,l,'bass',bass*(1 if p==0 else .8),-.03,c['swing'])
  for j,(p,l) in enumerate(c['stabs']):
   for k,n in enumerate(voicing):
    shift=12 if bar>=4 and k==3 and j==len(c['stabs'])-1 and id in ['tiny-ski-run','block-breaker','christmas-dash','snowy-crossing'] else 0
    s.inst(tonic-12+root+n+shift,o+p,l,'stab',chord*.78,-.3+k*.18,c['swing'])
  for j,((p,l),n) in enumerate(zip(c['rh'],notes)):
   s.inst(tonic+n,o+p,l,'lead',lead*(.98 if j==0 else .91),.05,c['swing'])
  if bar in (1,3,5,7) and id not in ['present-stack','workshop-watch']:s.inst(tonic+root+voicing[2]+12,o+3.75,.18,'bell',bell*.49,.35,c['swing'])
 s.finish(id)
 return s.grid()
if __name__=='__main__':
 tracks={};patterns={}
 for id,c in BOOK.items():
  patterns[id]=render(id,c);tracks[id]=[id,c['bpm'],0,c['ramp']]
 (ROOT/'score-grids.json').write_text(json.dumps(patterns,separators=(',',':')))
 (ROOT/'track-map.json').write_text(json.dumps(tracks,separators=(',',':')))
 print('Original bespoke score grids',len(patterns))
