"""Mix video 2-4: suara, musik tipis, efek otomatis dari scenes.json."""
import subprocess,numpy as np,json,sys
SR=48000;v=sys.argv[1];sc=json.load(open(sys.argv[2]))[v];N=int(round(sc["end"]*30)/30*SR)
def ld(p,af=None):
  c=["ffmpeg","-v","error","-i",p]+(["-af",af] if af else [])+["-vn","-ac","2","-ar",str(SR),"-f","f32le","-"]
  return np.frombuffer(subprocess.run(c,capture_output=True).stdout,np.float32).reshape(-1,2).copy()
vo=ld(f"dl/{v}.mov","highpass=f=75,equalizer=f=3200:t=q:w=1.2:g=2,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=1.5")
vo=np.pad(vo,((0,max(0,N-len(vo))),(0,0)))[:N];vo*=.8/np.percentile(abs(vo),99.995)
F={k:ld(f"sfx4/{k}.mp3") for k in("air","thud","boom","paper","rumble","bed","bed2","bed3")}
fx=np.zeros((N,2),np.float32)
def put(name,t,peak,ref,cut=(0,None),fo=.05):
  a=F[name];s=int(cut[0]*SR);e=len(a) if cut[1] is None else int(cut[1]*SR)
  a=a[s:e]*(peak/abs(a[s:e]).max());k=min(len(a),int(fo*SR));a[-k:]*=np.linspace(1,0,k)[:,None]
  i=int((t-ref+cut[0])*SR)
  if i<0:a=a[-i:];i=0
  a=a[:N-i];fx[i:i+len(a)]+=a
last=-9
def air(t,g=.10):
  global last
  if t-last>1.6:put("air",t,g,1.5,(.5,3.0),1.0);last=t
hit=lambda t,g=.24:put("thud",t,g,.03,(0,2.2),1.2)
S=sc["s"];prev=None
for q in S:
  k,t=q["k"],q["t"];a=q.get("at",[]);a=a if isinstance(a,list) else [a]
  if k!=prev or k not in("face","clip","photo"):air(t,.075 if k in("face","clip","photo","img") else .11)
  if k=="face" and a:hit(a[-1],.15)
  if k=="behind":hit(a[0],.34)
  if k in("clip","ridge") and a:hit(a[0],.2)
  if k=="who":hit(a[-1],.17)
  if k=="date":hit(a[0],.42);hit(a[-1],.2)
  if k=="map":
    if q["m"]=="war":put("boom",a[0],.42,.03,fo=.8)
    elif q["m"] in("closed","stop"):hit(a[-1],.4)
    else:hit(a[-1],.18)
    for n,x in q.get("tag",[]):hit(x,.16)
  if k=="img":(put("boom",a[0],.42,.03,fo=.8) if a else hit(t+.1,.26))
  if k=="photo":hit(t+.05,.1)
  if k in("letter","doc"):put("paper",t+.55,.24,2.5,(1.2,4.6),.8);hit(a[-1],.16)
  if k=="graph":hit(a[0],.18)
  if k=="num":[put("paper",t+.17+i*.2,.13+.03*(i%3),*[(2.9,(2.7,3.35)),(2.3,(1.95,2.6)),(4.7,(4.45,5.1))][i%3],.3) for i in range(7)];put("air",a[0]-.1,.16,1.4,(.5,2.6),.8)
  if k=="num":hit(a[0]+.2,.42)
  if k=="volcano":put("rumble",a[0],.36,1.3,(.3,6.5),2.5);hit(a[0],.3)
  if k in("board","span"):[hit(x,.17) for x in a]
  if k=="cal":put("paper",t+.33,.24,2.9,(2.6,3.5),.4);put("paper",t+.66,.2,2.3,(1.9,2.65),.35);put("air",t+.6,.12,1.5,(.5,3.0),1.0)
  if k=="cal":[hit(a[0]+i*.3,.2) for i in range(4)]
  if k=="dots":hit(a[0]+.5,.22);[hit(z,.2) for z in a[1:]]
  for z in q.get("dok",{}).get("hlAt",[]):hit(z,.13)
  prev=k
# musik: tiga frasa 13 dtk bergantian, saling tumpang 3,2 dtk
bed=np.zeros((N,2),np.float32);p=-1.2;j=0
while p<N/SR:
  a=F[("bed","bed2","bed3")[j%3]].copy();a/=abs(a).max();n=len(a);r=int(1.0*SR);a[:r]*=np.linspace(0,1,r)[:,None]
  i=int(p*SR)
  if i<0:a=a[-i:];i=0
  a=a[:N-i];bed[i:i+len(a)]+=a;p+=10.6;j+=1
env=np.convolve(abs(vo).mean(1),np.ones(9600)/9600,"same");bed*=(.17*(1-.35*np.clip(env/.06,0,1)))[:,None]
m=vo+fx+bed;k=int(.45*SR)
if v!="2":m[-k:]*=np.linspace(1,0,k)[:,None]
print(v,"VO/lainnya dB",round(20*np.log10(np.sqrt((vo**2).mean()/((fx+bed)**2).mean())),1))
raw=m.astype(np.float32).tobytes()
def go(g,out):
  r=subprocess.run(["ffmpeg","-hide_banner","-y","-f","f32le","-ar","48000","-ac","2","-i","-","-af",f"volume={g}dB,alimiter=limit=0.84:level=false,ebur128=peak=true"]+out,input=raw,capture_output=True).stderr.decode()
  s=r[r.rindex("Summary"):];I=float(s.split("I:")[1].split()[0]);P=float(s.split("Peak:")[1].split()[0]);return I,P
g=0
for _ in range(3):I,P=go(g,["-f","null","-"]);g+=-14-I
print("LUFS,peak",go(round(g,2),["-c:a","pcm_s16le",f"work/b/mix{v}.wav"]),"gain",round(g,2))
