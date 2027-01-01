"""Author seven original puzzle/cabinet scorebooks in the project WebAudio format.

Use the established original oscillator/percussion palette. Pitches, chords,
rhythms and variations are authored here, never copied or randomly generated.
The original fifteen score grids are preserved without any musical changes.
Run from any directory; the source embeds only compact quarter-beat event grids.
"""
from pathlib import Path
import json,re
M=(0,4,7,12); m=(0,3,7,12); M7=(0,4,7,11); m7=(0,3,7,10); D7=(0,4,7,10); sus=(0,5,7,12); add9=(0,4,7,14)
# Distinct, deliberately calmer pieces for thinking-focused machines.
BOOK={
"christmas-potion-sort":dict(title="Bottle Bop",bpm=113,ramp=7,key=65,
form=[(0,M7),(7,m7),(5,M7),(2,m7),(0,M7),(9,m7),(5,add9),(7,D7)],
rh=[(0,.28),(.75,.15),(1.25,.45),(2.25,.22),(3,.30),(3.5,.22)],
lead=[[4,0,7,9,7,4],[7,10,14,12,10,7],[5,9,12,9,7,5],[2,5,9,7,5,2],[4,0,7,12,9,7],[9,12,16,14,12,9],[5,12,9,7,9,5],[7,11,14,12,11,7]],
bass=[(0,0,.48),(1.5,7,.28),(2.25,0,.32),(3.5,12,.22)],stabs=[(.5,.22),(1.75,.3),(2.75,.22)],kick=[0,1.5,2.75],snare=[1,3],hat=[.5,1.5,2.5,3.5],fill="rim",swing=.04,mix=[.97,.83,.74,.66,.7,.48]),

"ice-links":dict(title="Crystal Causeway",bpm=96,ramp=8,key=60,
form=[(0,add9),(9,m7),(4,m7),(5,M7),(0,add9),(2,m7),(5,M7),(7,sus)],
rh=[(0,.63),(1,.45),(1.75,.35),(2.5,.25),(3,.65)],
lead=[[0,7,14,12,9],[9,12,16,12,7],[4,7,11,9,7],[5,12,16,14,12],[0,7,14,16,12],[2,9,12,9,5],[5,9,12,16,14],[7,12,14,19,14]],
bass=[(0,0,.85),(2,7,.6),(3.25,12,.32)],stabs=[(.5,.45),(2.25,.45)],kick=[0,2],snare=[3],hat=[1.5,3.5],fill="open",swing=0,mix=[.82,.75,.86,.92,.44,.35]),

"fourfold":dict(title="Four Corners",bpm=111,ramp=10,key=67,
form=[(0,m7),(3,add9),(-2,D7),(0,m7),(5,m7),(-4,M7),(-2,D7),(0,m7)],
rh=[(0,.2),(.5,.28),(1.25,.18),(1.75,.3),(2.75,.42),(3.5,.22)],
lead=[[0,3,10,7,5,3],[3,7,12,10,7,5],[-2,2,5,8,5,2],[0,3,10,12,7,3],[5,8,12,15,12,8],[-4,0,3,7,10,7],[-2,5,8,10,8,5],[0,3,7,10,7,0]],
bass=[(0,0,.3),(.75,7,.18),(1.5,12,.31),(2.5,0,.45),(3.5,7,.23)],stabs=[(.25,.18),(1.5,.24),(2,.16),(3.25,.25)],kick=[0,.75,2.5],snare=[1,3],hat=[.5,1.5,2.75,3.5],fill="rim",swing=.025,mix=[.88,.94,.75,.63,.67,.47]),

"santas-arrow-escape":dict(title="Clear the Way",bpm=123,ramp=14,key=62,
form=[(0,m),(5,m7),(-2,M),(7,D7),(0,m7),(3,M7),(5,m7),(7,D7)],
rh=[(0,.28),(.5,.18),(1,.28),(1.75,.18),(2,.3),(3.25,.45)],
lead=[[0,7,3,5,7,10],[5,12,8,10,12,8],[-2,5,2,7,9,5],[7,14,11,10,8,5],[0,7,3,5,7,12],[3,10,7,12,14,10],[5,12,8,10,12,15],[7,14,11,17,14,11]],
bass=[(0,0,.32),(.5,7,.25),(1,12,.27),(2,0,.33),(2.5,7,.22),(3.25,12,.3)],stabs=[(.75,.18),(1.5,.24),(2.75,.18),(3.5,.2)],kick=[0,1,2,3.25],snare=[1.5,3],hat=[.5,1.5,2.5,3.5],fill="kick",swing=0,mix=[.85,.96,.69,.52,.83,.58]),

"star-battle":dict(title="Daisy Dots",bpm=102,ramp=7,key=69,
form=[(0,M7),(5,add9),(2,m7),(7,D7),(9,m7),(4,m7),(5,M7),(7,sus)],
rh=[(0,.45),(.75,.25),(1.5,.35),(2.5,.27),(3.25,.47)],
lead=[[4,7,11,9,7],[5,9,12,7,5],[2,5,9,12,9],[7,11,14,11,7],[9,12,16,14,12],[4,7,11,9,7],[5,9,12,17,14],[7,12,14,12,7]],
bass=[(0,0,.65),(1.5,7,.26),(2.75,12,.38)],stabs=[(.5,.28),(2,.33),(3.5,.28)],kick=[0,2.75],snare=[3],hat=[.75,1.75,2.75,3.5],fill="rim",swing=.045,mix=[.88,.73,.84,.91,.47,.46]),

"festive-blocks":dict(title="Building Blocks",bpm=119,ramp=12,key=70,
form=[(0,m7),(-5,m7),(3,M7),(-2,D7),(0,m7),(5,m7),(3,M7),(-2,D7)],
rh=[(0,.24),(.75,.32),(1.5,.19),(2,.19),(2.5,.4),(3.5,.25)],
lead=[[0,10,7,3,7,5],[-5,5,2,-2,2,7],[3,12,10,7,10,12],[-2,8,5,2,5,2],[0,10,7,3,7,12],[5,15,12,8,12,10],[3,12,10,14,12,10],[-2,8,5,11,8,5]],
bass=[(0,0,.48),(1,12,.22),(1.75,7,.2),(2.5,0,.32),(3.25,7,.27)],stabs=[(.5,.25),(1.75,.18),(2.75,.22)],kick=[0,1.75,2.5,3.5],snare=[1,3],hat=[0,.5,1.5,2,2.5,3.5],fill="open",swing=.035,mix=[.87,.94,.83,.65,.77,.48]),

"snowy-sweets":dict(title="Sweet Shop Skip",bpm=117,ramp=14,key=64,
form=[(0,add9),(2,m7),(5,M7),(7,D7),(0,add9),(9,m7),(5,M7),(7,D7)],
rh=[(0,.2),(.5,.18),(1.25,.37),(1.75,.23),(2.5,.32),(3,.22),(3.5,.23)],
lead=[[0,4,12,9,7,4,7],[2,5,12,9,5,2,5],[5,9,14,12,9,5,9],[7,11,14,12,11,7,5],[0,4,12,16,14,12,7],[9,12,16,19,16,14,12],[5,9,14,17,16,12,9],[7,11,14,17,14,11,7]],
bass=[(0,0,.36),(.75,7,.21),(1.5,12,.3),(2,0,.42),(3,7,.35)],stabs=[(.75,.21),(1.75,.2),(2.75,.22),(3.75,.16)],kick=[0,.75,2,3],snare=[1,3],hat=[.5,1,1.5,2.5,3.5],fill="rim",swing=.035,mix=[.93,.84,.78,1.08,.73,.47]),
}

def grid(c):
    """128 quarter-beat positions, exactly eight measures in 4/4."""
    out=[[] for _ in range(128)]
    mel,bass,stab,bell,drum,hat=c['mix']
    tonic=c['key']
    def add(b,kind,n=0,dt=0,v=1,pan=0):
        i=round(b*4)
        assert 0<=i<128
        out[i].append([c['swing'] if i%2 else 0,kind,n,dt,round(v,4),round(pan,3)])
    for bar,((root,voicing),notes) in enumerate(zip(c['form'],c['lead'])):
        o=bar*4
        assert len(notes)==len(c['rh'])
        for j,p in enumerate(c['kick']):add(o+p,'kick',v=drum*(1 if j==0 else .76))
        for p in c['snare']:add(o+p,'snare',v=drum*.8)
        for p in c['hat']:add(o+p,'hat',v=hat*(.9 if p%1==0 else .64))
        if bar in (3,7):add(o+3.75,c['fill'],v=hat*.85 if c['fill']=='open' else drum*.55)
        for p,n,l in c['bass']:add(o+p,'bass',tonic-24+root+n,l,bass*(1 if p==0 else .8),-.03)
        for p,l in c['stabs']:
            for j,n in enumerate(voicing):add(o+p,'stab',tonic-12+root+n,l,stab*.72,-.3+j*.18)
        for j,((p,l),n) in enumerate(zip(c['rh'],notes)):add(o+p,'lead',tonic+n,l,mel*(1 if j==0 else .87),.04)
        if bar in (1,3,5,7):add(o+3.75,'bell',tonic+root+voicing[2]+12,.17,bell*.4,.35)
    return out

def main():
    file=Path(__file__).resolve().parents[2]/'games/shared/arcade-music-engine.js'
    source=file.read_text()
    tm=re.search(r'const tracks=(\{.*?\});',source)
    gm=re.search(r'const patterns=(\{.*?\});',source)
    tracks=json.loads(tm.group(1));patterns=json.loads(gm.group(1))
    for id,c in BOOK.items():
        tracks[id]=[id,c['bpm'],0,c['ramp']]
        patterns[id]=grid(c)
    for name,value in [('tracks',tracks),('patterns',patterns)]:
        source=re.sub(r'const '+name+r'=\{.*?\};',lambda _: 'const '+name+'='+json.dumps(value,separators=(',',':'))+';',source,count=1)
    source=source.replace('Fifteen genuinely original cabinet scorebooks','Twenty-two genuinely original cabinet scorebooks')
    file.write_text(source)
    print('Original added cabinet tracks:',', '.join(BOOK))
if __name__=='__main__':main()
