"""Tata suara lengkap (suara, musik, efek) tiap bagian. python3 suara.py <1|2|3|4> scenes.json
Efek ditempel ke waktu gerakan yang sama dengan animasinya; angka berjalan berbunyi tepat saat angkanya berganti."""
import subprocess,numpy as np,json,sys
SR=48000;X=7/30;v=sys.argv[1];END=12.3 if v=="1" else round(json.load(open(sys.argv[2]))[v]["end"]*30)/30
N=int(round(END*SR));rg=np.random.default_rng(int(v))
def ld(p,af=None):
  c=["ffmpeg","-v","error","-i",p]+(["-af",af] if af else [])+["-vn","-ac","2","-ar",str(SR),"-f","f32le","-"]
  return np.frombuffer(subprocess.run(c,capture_output=True).stdout,np.float32).reshape(-1,2).copy()
vo=ld(f"dl/{v}.mov","highpass=f=75,equalizer=f=3200:t=q:w=1.2:g=2,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=1.5")
vo=np.pad(vo,((0,max(0,N-len(vo))),(0,0)))[:N];vo*=.8/(abs(vo).max() if v=="1" else np.percentile(abs(vo),99.995))
FN=dict(thud="a1",air="a2",boom="a3",paper="a4",rumble="a5",bed="a6",bed2="a7",bed3="a8")
F={k:ld(f"sfx5/{FN.get(k,k)}.mp3") for k in [*FN,*"woosh swish deep riser digi tik pop cap jepret uang stabilo jet ketik ramai".split()]}
# lembutkan suara yang terlalu tajam supaya tetap elegan
def lp(a,fc):
  f=np.fft.rfft(a,axis=0);q=np.fft.rfftfreq(len(a),1/SR);return np.fft.irfft(f/np.sqrt(1+(q/fc)**4)[:,None],n=len(a),axis=0).astype(np.float32)
for k,fc in dict(digi=6500,ketik=5200,tik=6000,pop=6500,riser=6000,woosh=7000,stabilo=6000,jepret=6500,cap=5000).items():F[k]=lp(F[k],fc)
fx=np.zeros((N,2),np.float32);LOG=[]
def put(name,t,peak,ref=0,cut=(0,None),fo=.05,fi=.004,laju=1.,pan=0.):
  a=F[name];s=int(cut[0]*SR);e=len(a) if cut[1] is None else int(cut[1]*SR);a=a[s:e];ref=(ref-cut[0])/laju
  if laju!=1:
    p=np.arange(int(len(a)/laju)-1)*laju;i=p.astype(int);w=(p-i)[:,None];a=a[i]*(1-w)+a[np.minimum(i+1,len(a)-1)]*w
  a=a*(peak/abs(a).max());k=min(len(a),int(fo*SR));a[-k:]*=np.linspace(1,0,k)[:,None];k=min(len(a),int(fi*SR));a[:k]*=np.linspace(0,1,k)[:,None]
  a=a*np.array([1-max(0,pan),1+min(0,pan)]);i=int((t-ref)*SR);LOG.append((round(t,2),name))
  if i<0:a=a[-i:];i=0
  a=a[:max(0,N-i)];fx[i:i+len(a)]+=a
hit=lambda t,g=.26:put("thud",t,g,.03,(0,2.2),1.2)
pop=lambda t,g=.12,l=1.:put("pop",t,g,.02,(0,.6),.3,laju=l)
last={}
def lewat(jenis,t,g,jarak=.7,**k):
  """whoosh/transisi: puncaknya jatuh di t, tidak bertumpuk"""
  if t-last.get("w",-9)<jarak:return
  last["w"]=t
  if jenis=="woosh":put("woosh",t,g,.88,(.35,1.6),.5,.05,**k)
  if jenis=="deep":put("deep",t,g,.93,(.3,2.2),.8,.08,**k)
  if jenis=="swish":put("swish",t,g,.4,(.15,.85),.25,.02,**k)
  if jenis=="air":put("air",t,g,1.5,(.5,3.0),1.0,.1,**k)
def tulis(t,g=.10):put("swish",t+.1,g,.4,(.15,.85),.25,.02,laju=1.12+.1*rg.random())
def hitung(t0,t1,n,g=.13,akhir=True,mulai=0,ease=3):
  """hitungan digital: n langkah mengikuti easing-out angka, makin lambat menjelang akhir"""
  prev=-9
  for i in range(1,n+1):
    u=1-(1-i/n)**(1/ease);t=t0+(t1-t0)*u
    if t-prev<.043:continue
    prev=t;q=i/n;put("tik",t,g*(.75+.25*q),.005,(0,.12),.05,laju=1.15+.35*q);put("digi",t,g*.55,.0,(.1*(i%5),.1*(i%5)+.035),.02,.002,laju=.62+.16*q)
  if akhir:pop(t1,g*1.35,.92)
naik=lambda t,g=.11,d=1.8:put("riser",t,g,4.13,(4.13-d,4.3),.12,d*.6)
def garis(t,i,g=.17):put("stabilo",t,g,[1.0,1.95,2.75][i%3],[(1.,1.4),(1.95,2.3),(2.75,3.2)][i%3],.1)
def gema(name,t0,t1,s,g,fi=.8,fo=.8):put(name,t0,g,s,(s,s+t1-t0),fo,fi)
if v=="1":
  lewat("air",.95,.10);naik(.98,.09,.95);hitung(.98,1.95,12,.13);hit(1.05,.24)
  lewat("woosh",2.07,.24);put("air",2.3,.10,1.5,(.5,3.0),1.0);tulis(2.6);hit(2.62,.26);tulis(3.35,.07)
  lewat("woosh",4.37,.2)
  for i,(t,g) in enumerate(((5.46,.32),(5.65,.34),(5.82,.46))):hit(t,g);put("deep",t,.10+.03*i,.93,(.75,1.5),.4,.03)
  put("boom",5.82,.22,.03,fo=.8)
  lewat("woosh",6.47,.24);tulis(6.7);pop(6.95,.13);pop(7.15,.09,1.1)
  lewat("deep",8.24,.22);gema("ramai",8.1,10.95,60,.05)
  lewat("air",10.87,.11);naik(11.42,.09,1.2);put("boom",11.42,.5,.03,fo=.8);tulis(10.96,.07)
else:
  sc=json.load(open(sys.argv[2]))[v];S=sc["s"];prev=None;ke=0
  for q in S:
    k,t=q["k"],q["t"];a=q.get("at",[]);a=a if isinstance(a,list) else [a];m=q.get("m")
    T=t-X/2  # tengah peralihan
    besar=k not in("face","clip","photo");akhir=S[S.index(q)+1]["t"] if q is not S[-1] else END
    # ---- transisi antar adegan
    if t>0:
      if k=="face" and prev=="face":lewat("swish",T,.055)
      elif k=="face":lewat("swish",T,.11)
      elif k in("clip","photo"):lewat("woosh" if ke%2 else "deep",T,.15 if prev!=k else .11);ke+=1
      elif k!="dunia":lewat("woosh" if ke%2==0 else "deep",T,.23);ke+=1
      else:lewat("deep" if ke%2 else "woosh",T,.13 if m=="haram" else .22);ke+=1
    if besar:put("air",t+.5,.085,1.5,(.5,3.0),1.0)
    # ---- teks masuk
    if k not in("num","dots","date","behind","cal","span","board","logo"):
      for i,x in enumerate(a[:len(q.get("x",[]))]):tulis(x,.075 if k=="face" else .10)
    if q.get("subAt"):tulis(q["subAt"],.06)
    # ---- khusus tiap animasi
    if k=="face" and a:hit(a[-1],.18)
    if k=="behind":naik(a[0],.11,1.6);hitung(a[0]-.05,a[0]+1.05,14,.13);hit(a[0]+.05,.38)
    if k in("clip","photo") and a:hit(a[0],.2)
    if k=="photo":put("jepret",t+.02,.13,.483,(.36,.83),.2)
    if k=="who":hit(a[-1],.2);pop(q.get("subAt",a[0]-.2),.08)
    if k=="date":
      if q["n"]:hitung(a[0],a[0]+.85,max(8,min(14,int(q["n"]))),.13)
      hit(a[0]+.05,.42);tulis(a[1],.09);tulis(a[2],.09);hit(a[-1],.2)
    if k=="map":
      if m=="closed":
        for i in range(6):put("swish",t+.5+i*.23,.055,.4,(.15,.85),.25,.05,laju=.8+.05*i,pan=(-.5,.5)[i%2])
        naik(a[-1],.11);put("boom",a[-1],.16,.03,fo=.8);hit(a[-1],.36)
      elif m=="egypt":
        gema("jet",t+.4,t+5.5,12,.10,1.2,2.0);[pop(t+2.0+i*.53,.11,1+.08*i) for i in range(2)];hit(a[-1],.2)
      else:
        hit(a[0],.2);[(put("woosh",x-.25,.12,.88,(.35,1.6),.5,.05),pop(x,.15,1+.1*i),hit(x,.16)) for i,(_,x) in enumerate(q.get("tag",[]))]
    if k=="img":(put("boom",a[0],.42,.03,fo=.8) if a else hit(t+.1,.28));put("rumble",t+.3,.10,1.3,(.3,4.0),1.8)
    if k in("letter","doc"):
      put("paper",t+.55,.26,2.5,(1.2,4.6),.8);hit(a[-1],.16)
      if q.get("ok") is False:put("cap",a[-1]+.12,.3,.017,fo=.1);hit(a[-1]+.12,.34)
    for i,z in enumerate(q.get("dok",{}).get("hlAt",[])):garis(z+.02,i);hit(z,.1)
    if k=="graph":naik(t+2.45,.15,2.2);hitung(t+.25,t+2.45,30,.06,False,ease=1.2);pop(t+2.45,.16);hit(t+2.45,.24)
    if k=="num":
      put("uang",t+.35,.17,.4,(.15,2.1),.4);[put("paper",t+.17+i*.2,.13+.03*(i%3),*[(2.9,(2.7,3.35)),(2.3,(1.95,2.6)),(4.7,(4.45,5.1))][i%3],.3) for i in range(7)]
      hitung(a[0]-40/30,a[0]+8/30,34,.17);naik(a[0]+.1,.09,1.4);hit(a[0]+.27,.46)
    if k=="dots":hitung(a[0]-.4,a[0]+.8,30,.16);hit(a[0]+.8,.36);tulis(a[0]+.6,.09)
    if k=="volcano":put("rumble",a[0],.38,1.3,(.3,6.5),2.5);put("boom",a[0]+.1,.3,.03,fo=.8);hit(a[0],.3)
    if k=="board":
      for i,x in enumerate(a):
        [put("ketik",x+j*.045,.10,.1,(.02,.2),.08,laju=1.1+.1*j) for j in range(4)];hit(x+.17,.24);pop(x+.2,.12,1.05 if q["ok"] else .8)
    if k=="span":
      hitung(a[0],a[0]+.6,5,.12,False);hit(a[0],.24);tulis(a[1],.08);hitung(a[2],a[2]+.6,9,.12,False);hit(a[2],.24);tulis(a[3],.08)
      [pop(a[1]+(a[2]+.47-a[1])*u,.09,.9+.08*i) for i,u in enumerate((.35,.5,.65,1))]
    if k=="cal":
      put("paper",t+.33,.28,2.9,(2.6,3.5),.4);put("paper",t+.66,.24,2.3,(1.9,2.65),.35);tulis(a[0]);tulis(a[0]+.47)
      [(garis(a[0]+.03+i*.3,i,.2),pop(a[0]+.38+i*.3,.08,1+.06*i),hit(a[0]+.05+i*.3,.18)) for i in range(4)]
    if k=="logo":[(put("swish",a[2]+i*8/30,.10,.4,(.15,.85),.25,.02,laju=1+.06*i),pop(a[2]+.14+i*8/30,.15,.94+.07*i),hit(a[2]+.12+i*8/30,.15)) for i in range(4)];tulis(a[0],.08);tulis(a[1],.08)
    if k=="dunia":
      [hit(x,.36 if m=="giza" and x==a[-1] else .18) for x in a]
      if m=="giza":put("jet",t+.5,.24,14.4,(13.2,18.5),2.6,.5);put("boom",a[-1],.26,.03,fo=.8)
      if m=="kabin":gema("jet",t,akhir,0,.05,.6,.6);lewat("deep",138.2,.2);put("air",138.6,.12,1.5,(.5,3.0),1.0);[put("tik",138.95+i*.062+.02*rg.random(),.045+.02*rg.random(),.005,(0,.12),.05,laju=.55+.25*rg.random(),pan=rg.uniform(-.5,.5)) for i in range(38)];gema("ramai",139.0,akhir+.2,30,.06)
      if m=="papan":
        x=t+.1
        while x<t+2.15:u=(x-t)/2.15;put("ketik",x,(.13*(1-u*.55))*(.7+.3*rg.random()),.1,(.02,.16),.06,laju=1.05+.3*rg.random(),pan=rg.uniform(-.4,.4));x+=.038+.075*u*u
      if m=="awan":gema("jet",t-.2,akhir+.2,10.6,.15,.7,1.0)
      if m=="padat":put("jet",t+1.9,.17,14.4,(11.6,17.5),1.6,1.0);gema("ramai",t,akhir+.2,90,.05)
      if m=="haram":gema("ramai",t-.1,akhir+.3,150,.10,.5,.8)
      if m=="tiket":
        [put("swish",t+.25+i*.45,.08,.4,(.15,.85),.25,.02,laju=.85+.08*(i%3),pan=(-.5,.5)[i%2]) for i in range(5)];[put("paper",t+.1+i*.42,.14,*[(2.9,(2.7,3.35)),(2.3,(1.95,2.6)),(4.7,(4.45,5.1))][i%3],.3) for i in range(6)]
        put("cap",a[-1],.26,.017,fo=.1)
    prev=k
bed=np.zeros((N,2),np.float32)
if v=="1":
  s=F["bed"]/abs(F["bed"]).max();o=s[int(1.45*SR):];n=min(len(o),N);bed[:n]+=o[:n];i=int((11.42-2.42)*SR);bed[i:]+=s[:N-i]
else:
  p=-1.2;j=0
  while p<END:
    a=F[("bed","bed2","bed3")[j%3]].copy();a/=abs(a).max();n=len(a);r=SR;a[:r]*=np.linspace(0,1,r)[:,None];i=int(p*SR)
    if i<0:a=a[-i:];i=0
    a=a[:N-i];bed[i:i+len(a)]+=a;p+=10.6;j+=1
env=np.convolve(abs(vo).mean(1),np.ones(9600)/9600,"same");bed*=(.17*(1-.35*np.clip(env/.06,0,1)))[:,None]
# efek merunduk tipis (maks 38%) saat orang bicara supaya kata tetap jelas
fx*=(1-.38*np.clip(env/.1,0,1))[:,None]
m=vo+fx+bed;k=int((.3 if v=="1" else .45)*SR)
if v!="2":m[-k:]*=np.linspace(1,0,k)[:,None]
db=lambda x:round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1)
W=SR//2;seg=[(db(fx[i:i+W]),db(vo[i:i+W]),i/SR) for i in range(0,N-W,W)]
print(v,"efek",len(LOG),"| suara/efek dB",round(db(vo)-db(fx),1),"| efek menutupi suara:",[(round(t,1),round(a-b,1)) for a,b,t in seg if b>-30 and a-b>-3])
raw=m.astype(np.float32).tobytes()
def go(g,out):
  r=subprocess.run(["ffmpeg","-hide_banner","-y","-f","f32le","-ar","48000","-ac","2","-i","-","-af",f"volume={g}dB,alimiter=limit=0.84:level=false,ebur128=peak=true"]+out,input=raw,capture_output=True).stderr.decode()
  s=r[r.rindex("Summary"):];return float(s.split("I:")[1].split()[0]),float(s.split("Peak:")[1].split()[0])
g=0
for _ in range(3):I,P=go(g,["-f","null","-"]);g+=-14-I
print("LUFS,peak",go(round(g,2),["-c:a","pcm_s16le",f"work/b/baru{v}.wav"]),"gain",round(g,2))
import pickle;np.save(f"work/b/fx{v}.npy",fx.mean(1)[::6])
