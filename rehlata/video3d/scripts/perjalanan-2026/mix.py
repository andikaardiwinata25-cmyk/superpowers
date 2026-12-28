import subprocess,numpy as np,wave
SR=48000;N=int(12.3*SR)
def ld(p,af=None):
  c=["ffmpeg","-v","error","-i",p]+(["-af",af] if af else [])+["-ac","2","-ar",str(SR),"-f","f32le","-"]
  return np.frombuffer(subprocess.run(c,capture_output=True).stdout,np.float32).reshape(-1,2).copy()
vo=ld("dl/1.mov","highpass=f=75,equalizer=f=3200:t=q:w=1.2:g=2,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=1.5")
vo=np.pad(vo,((0,max(0,N-len(vo))),(0,0)))[:N]; vo*=0.8/abs(vo).max()
fx=np.zeros((N,2),np.float32)
def put(name,t,peak,ref,cut=(0,None),fo=.05):
  """taruh sfx sehingga titik ref (dtk dalam file) jatuh tepat di t"""
  a=ld(f"sfx/{name}.mp3");s=int(cut[0]*SR);e=len(a) if cut[1] is None else int(cut[1]*SR)
  a=a[s:e]*(peak/abs(a[s:e]).max());k=min(len(a),int(fo*SR));a[-k:]*=np.linspace(1,0,k)[:,None]
  i=int((t-ref+cut[0])*SR)
  if i<0:a=a[-i:];i=0
  a=a[:N-i];fx[i:i+len(a)]+=a
W=dict(ref=.76,cut=(.4,1.4),fo=.3); Z=dict(ref=.46,cut=(.25,.9),fo=.1)
put("whoosh2",.12,.22,**W)
put("count",1.0,.13,1.0,(1.0,1.85)); put("hit",1.9,.4,.02)
put("whoosh2",2.07,.3,**W); put("pop",3.5,.3,.0,(0,.15))
put("swish",4.37,.25,**Z)
for t,g in((5.46,.62),(5.65,.66),(5.82,.8)):put("hit",t,g,.02)
put("boom",5.83,.33,.03,(0,1.3),.9)
put("whoosh2",6.47,.3,**W)
for t in(7.06,7.5,7.86):put("pop",t,.34,0,(0,.15))
put("swish",8.24,.24,**Z); pass
put("riser",11.05,.24,2.95,(1.0,3.2),.15)
put("hit",11.42,.6,.02); put("boom",11.42,.5,.03,(0,3),1)
bed=ld("sfx/bed.mp3")[:N];bed*=.11/abs(bed).max()
env=np.convolve(abs(vo).mean(1),np.ones(4800)/4800,"same");bed*=(1-.5*np.clip(env/.06,0,1))[:,None]
bed[:SR//4]*=np.linspace(0,1,SR//4)[:,None]
m=vo+.85*fx+bed
k=int(.18*SR);m[-k:]*=np.linspace(1,0,k)[:,None]
print("rasio VO/fx+bed dB",20*np.log10(np.sqrt((vo**2).mean()/((.85*fx+bed)**2).mean())))
subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar","48000","-ac","2","-i","-","-af","volume=0.3dB,alimiter=limit=0.84:level=false","-c:a","pcm_s16le","work/mix.wav"],input=m.astype(np.float32).tobytes())
