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
  a=ld(f"sfx4/{name}.mp3");s=int(cut[0]*SR);e=len(a) if cut[1] is None else int(cut[1]*SR)
  a=a[s:e]*(peak/abs(a[s:e]).max());k=min(len(a),int(fo*SR));a[-k:]*=np.linspace(1,0,k)[:,None]
  i=int((t-ref+cut[0])*SR)
  if i<0:a=a[-i:];i=0
  a=a[:N-i];fx[i:i+len(a)]+=a
A=dict(ref=1.5,cut=(.5,3.0),fo=1.0)
put("air",.95,.09,**A)
put("air",2.1,.12,**A)
put("thud",2.62,.22,.03,fo=1)
for t,g in((5.46,.30),(5.65,.32),(5.82,.42)):put("thud",t,g,.03,(0,2.2),1.2)
put("air",6.45,.11,**A)
put("air",8.2,.12,**A)
put("air",10.9,.08,**A)
put("boom",11.42,.5,.03,fo=.8)
bed=np.zeros((N,2),np.float32);src=ld("sfx4/bed.mp3");src/=abs(src).max()
one=src[int(1.45*SR):];n1=min(len(one),N);bed[:n1]+=one[:n1]
i=int((11.42-2.42)*SR);bed[i:]+=src[:N-i]
env=np.convolve(abs(vo).mean(1),np.ones(9600)/9600,"same");bed*=(.19*(1-.35*np.clip(env/.06,0,1)))[:,None]
m=vo+fx+bed
k=int(.3*SR);m[-k:]*=np.linspace(1,0,k)[:,None]
print("rasio VO/fx+bed dB",20*np.log10(np.sqrt((vo**2).mean()/((fx+bed)**2).mean())))
subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar","48000","-ac","2","-i","-","-af","volume=0.4dB,alimiter=limit=0.84:level=false","-c:a","pcm_s16le","work/b/mix1.wav"],input=m.astype(np.float32).tobytes())
