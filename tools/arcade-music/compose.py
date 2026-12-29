import numpy as np
from scipy.signal import butter,sosfilt
from scipy.io.wavfile import write
from pathlib import Path
SR=44100
rng=np.random.default_rng(872109)
outdir=Path(__file__).resolve().parent/'rendered'
outdir.mkdir(parents=True,exist_ok=True)
def hz(m):return 440*2**((m-69)/12)
def env(t,d,a=.005,r=.05):
 return np.minimum(1,t/a)*np.minimum(1,np.maximum(0,(d-t)/r))
def noise(n,low,high):
 x=rng.normal(0,1,n);sos=butter(2,[low,high],fs=SR,btype='bandpass',output='sos');x=sosfilt(sos,x);return x/(np.std(x)+1e-8)
class Song:
 def __init__(self,bpm):self.bpm=bpm;self.beat=60/bpm;self.n=round(32*self.beat*SR);self.buf=np.zeros((self.n,2),np.float64)
 def add(self,x,b,pan=0,gain=1,swing=0):
  # wrap any release tail exactly across the circular musical seam
  if swing and round(b*4)%2:b+=swing
  inds=(np.arange(len(x))+round(b*self.beat*SR))%self.n
  self.buf[inds,0]+=x*gain*np.sqrt((1-pan)/2);self.buf[inds,1]+=x*gain*np.sqrt((1+pan)/2)
 def inst(self,note,beat,length,kind,vel=1,pan=0,swing=0):
  d=length*self.beat;t=np.arange(round(d*SR))/SR;f=hz(note);p=2*np.pi*f*t
  if kind=='bass':
   # rounded pulse and fundamental, fast percussive pluck
   x=.74*np.sin(p)+.27*np.sin(2*p)+.15*np.sin(3*p)+.06*np.sin(5*p)
   x=np.tanh(x*1.22)*env(t,d,.004,.045)*(.65+.35*np.exp(-t*14));level=.22
  elif kind=='lead':
   # animated pulse/triangle blend, short pitch scoop and vibrato
   p=2*np.pi*f*t-.13*(1-np.exp(-t*80))+ .12*np.sin(2*np.pi*5*t)*np.minimum(1,t/.16)
   x=.66*np.sin(p)+.25*np.sin(3*p)+.095*np.sin(5*p)+.16*np.sin(2*p)
   x=np.tanh(x*1.2)*env(t,d,.008,.045)*(.74+.26*np.exp(-t*13));level=.12
  elif kind=='stab':
   # subtle detuned paired saw partials, bright transient, rounded decay
   x=sum((np.sin(p*k)+.44*np.sin(p*k*1.003))/k for k in range(1,7))/2.5
   x*=env(t,d,.009,.045)*np.exp(-t*10);level=.057
  elif kind=='bell':
   x=np.sin(p)+.28*np.sin(p*2.005)+.17*np.sin(p*3.99);x*=env(t,d,.002,.05)*np.exp(-t*7.7);level=.085
  else:raise ValueError(kind)
  self.add(x,beat,pan,vel*level,swing)
  if kind=='lead':
   # discreet stereo rhythmic echo; not separate performance or sample
   self.add(x,beat+.75,-.43,vel*level*.19,swing);self.add(x,beat+1.5,.38,vel*level*.07,swing)
 def drum(self,b,kind,vel=1,swing=0):
  d={'kick':.18,'snare':.15,'hat':.055,'open':.17,'rim':.06}[kind];t=np.arange(round(d*SR))/SR
  if kind=='kick':
   phase=2*np.pi*(46*t+57*(1-np.exp(-t*39))/39);x=np.sin(phase)*np.exp(-t*23)+.09*noise(len(t),1400,5000)*np.exp(-t*90);gain=.27;pan=0
  elif kind=='snare':
   x=.56*noise(len(t),800,8500)*np.exp(-t*28)+.39*np.sin(2*np.pi*175*t)*np.exp(-t*27);gain=.155;pan=.04
  elif kind=='rim':
   x=.68*np.sin(2*np.pi*1210*t)*np.exp(-t*80)+.27*noise(len(t),1000,6200)*np.exp(-t*60);gain=.085;pan=-.13
  else:
   x=noise(len(t),5600,13000)*np.exp(-t*(70 if kind=='hat' else 19));gain=.045 if kind=='hat' else .052;pan=.2 if kind=='hat' else -.22
  x*=env(t,d,.001,.012);self.add(x,b,pan,gain*vel,swing)
 def finish(self,name):
  # mild shared bus soft saturation; fixed gain, no clipped peaks
  x=np.tanh(self.buf*1.22)/1.22;peak=np.max(np.abs(x));x*=.82/max(peak,.82)
  write(outdir/(name+'.wav'),SR,np.int16(np.clip(x,-1,1)*32767))
  print(name,'duration',self.n/SR,'peak',20*np.log10(np.max(np.abs(x))),'rms',20*np.log10(np.sqrt(np.mean(x*x))))

def funky():
 s=Song(128);roots=[45,45,50,40,45,41,50,40];chords=[[57,60,64,67],[57,60,64,67],[57,60,65,69],[56,59,62,64],[57,60,64,67],[57,60,64,65],[57,60,65,69],[56,59,62,64]]
 # distinct original phrases, pitched hook answer and last turnaround
 phrases=[
 [(0,69,.48),(0.75,76,.25),(1.25,72,.45),(2,74,.28),(2.5,72,.28),(3,67,.52)],
 [(0,69,.48),(.75,76,.25),(1.25,72,.45),(2,71,.28),(2.5,72,.28),(3,64,.52)],
 [(0,69,.45),(.75,77,.24),(1.25,74,.56),(2.25,72,.24),(2.75,69,.28),(3.25,65,.43)],
 [(0,68,.48),(.75,71,.28),(1.5,74,.45),(2.25,76,.26),(2.75,71,.3),(3.5,68,.27)],
 [(0,69,.48),(.75,76,.25),(1.25,72,.45),(2,74,.28),(2.5,72,.28),(3,67,.52)],
 [(0,72,.48),(.75,76,.28),(1.25,77,.48),(2,76,.27),(2.5,72,.27),(3,69,.60)],
 [(0,74,.45),(.75,77,.25),(1.5,81,.45),(2.25,77,.28),(2.75,74,.28),(3.25,72,.42)],
 [(0,71,.4),(.75,68,.35),(1.5,64,.4),(2.25,68,.25),(2.75,71,.3),(3.5,76,.24)]]
 for bar,(root,ch,phrase) in enumerate(zip(roots,chords,phrases)):
  o=bar*4
  # funk grid pocket: kick anticipations and syncopated bass
  for p,v in [(0,1),(1.5,.82),(2,.92),(3.25,.8)]+([(3.75,.65)] if bar in [3,7] else []):s.drum(o+p,'kick',v)
  for p in [1,3]:s.drum(o+p,'snare',.92)
  if bar in [1,3,5,7]:s.drum(o+2.75,'rim',.53,.035)
  for j in range(16):s.drum(o+j/4,'open' if j in [6,14] else 'hat',(.94 if j%4==0 else .60 if j%2==0 else .35),.035)
  bass=[(0,0,.55),(.75,12,.18),(1.25,7,.30),(1.75,0,.22),(2.25,10 if bar!=3 and bar!=7 else 7,.26),(2.75,7,.21),(3.25,12,.23),(3.75,7,.18)]
  for pos,n,l in bass:s.inst(root+n,o+pos,l,'bass',1 if pos==0 else .85,-.03,.035)
  for p,l in [(.5,.22),(1.75,.22),(2.5,.22),(3.5,.22)]:
   for i,n in enumerate(ch):s.inst(n,o+p,l,'stab',.82,(-.3+i*.18),.035)
  for p,n,l in phrase:s.inst(n,o+p,l,'lead',.98,.05,.035)
  if bar in [1,3,5,7]:s.inst(ch[-1]+12,o+3.75,.18,'bell',.49,.35,.035)
 s.finish('01-Pixel-Funk')
def chase():
 s=Song(150);roots=[43,43,39,41,43,46,39,41]; chords=[[55,58,62,65],[55,58,62,65],[55,58,63,67],[57,60,65,69],[55,58,62,65],[58,62,65,69],[55,58,63,67],[57,60,65,69]]
 # call and reply, rising high-register variation in second half; final
 # upbeat returns directly to the first hook.
 phrases=[
 [(0,67,.28),(.5,74,.28),(1,72,.24),(1.5,70,.36),(2.25,67,.27),(2.75,70,.27),(3.25,74,.43)],
 [(0,75,.28),(.5,74,.28),(1,70,.3),(1.5,67,.38),(2.25,65,.26),(2.75,67,.27),(3.25,70,.4)],
 [(0,67,.28),(.5,75,.28),(1,74,.24),(1.5,70,.35),(2.25,67,.25),(2.75,70,.27),(3.25,75,.4)],
 [(0,72,.28),(.5,69,.28),(1,65,.30),(1.5,67,.35),(2.25,69,.25),(2.75,72,.25),(3.5,74,.20)],
 [(0,67,.28),(.5,74,.28),(1,72,.24),(1.5,70,.36),(2.25,67,.27),(2.75,70,.27),(3.25,79,.43)],
 [(0,77,.28),(.5,81,.28),(1,77,.24),(1.5,74,.38),(2.25,70,.25),(2.75,74,.25),(3.25,77,.4)],
 [(0,79,.28),(.5,75,.28),(1,70,.25),(1.5,67,.35),(2.25,70,.28),(2.75,75,.28),(3.25,74,.4)],
 [(0,72,.28),(.5,69,.28),(1,65,.30),(1.5,69,.35),(2.25,72,.25),(2.75,74,.25),(3.5,77,.21)]]
 for bar,(root,ch,phrase) in enumerate(zip(roots,chords,phrases)):
  o=bar*4
  for p,v in [(0,1),(1.75,.72),(2,.95),(3.5,.67)]:s.drum(o+p,'kick',v)
  for p in [1,3]:s.drum(o+p,'snare',.9)
  for j in range(8):s.drum(o+j/2,'open' if j==7 else 'hat',.85 if j%2==0 else .59)
  if bar in [3,7]:
   for p in [3.25,3.5,3.75]:s.drum(o+p,'rim',.59)
  for p,off,l in [(0,0,.33),(.5,7,.32),(1,12,.32),(1.5,7,.32),(2,0,.32),(2.5,7,.32),(3,12,.28),(3.5,7,.32)]:s.inst(root+off,o+p,l,'bass',1 if p in [0,2] else .76)
  for p in [.5,1.5,2.5,3.5]:
   for i,n in enumerate(ch):s.inst(n,o+p,.25,'stab',.65,(-.3+i*.19))
  for p,n,l in phrase:s.inst(n,o+p,l,'lead',.97,.07)
  # answering high wood-pluck emphasizes upbeat without clutter
  for p in [1.75,3.75]:s.inst(ch[(bar+int(p))%4]+12,o+p,.17,'bell',.52,-.28)
 s.finish('02-Retro-Chase')
funky();chase()
