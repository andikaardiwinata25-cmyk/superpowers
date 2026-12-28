"""Data medan 3D: citra NASA Blue Marble (GIBS) + ketinggian Terrain Tiles + topeng negara Natural Earth."""
import numpy as np,cv2,json,sys,math,urllib.request,os
from concurrent.futures import ThreadPoolExecutor as T
P,G,GEO=sys.argv[1:4]
def get(u,f):
  if not os.path.exists(f) or os.path.getsize(f)<100:
    for _ in range(3):
      try:open(f,"wb").write(urllib.request.urlopen(u,timeout=40).read());break
      except Exception as e:print(e)
  return cv2.imread(f)
L0,L1,B0,B1=14,74,6,48;W,H=4800,3360
def dem(z,lon,lat):
  n=2**z;x=(lon+180)/360*n;y=(1-np.arcsinh(np.tan(np.radians(lat)))/np.pi)/2*n
  x0,x1,y0,y1=int(x.min()),int(x.max()),int(y.min()),int(y.max())
  q=[(i,j) for j in range(y0,y1+1) for i in range(x0,x1+1)]
  with T(12) as t:I=list(t.map(lambda a:get(f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{a[0]}/{a[1]}.png",f"{G}/e{z}_{a[0]}_{a[1]}.png"),q))
  M=np.zeros(((y1-y0+1)*256,(x1-x0+1)*256),np.float32)
  for (i,j),m in zip(q,I):
    m=m.astype(np.float32);M[(j-y0)*256:(j-y0+1)*256,(i-x0)*256:(i-x0+1)*256]=m[...,2]*256+m[...,1]+m[...,0]/256-32768
  return cv2.remap(M,((x-x0)*256-.5).astype(np.float32),((y-y0)*256-.5).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
def shade(h,sx,sy,ex,az=315,al=38):
  gx=cv2.Sobel(h,cv2.CV_32F,1,0,ksize=3)/8/sx*ex;gy=cv2.Sobel(h,cv2.CV_32F,0,1,ksize=3)/8/sy*ex
  a,l=math.radians(az),math.radians(al);lx,ly,lz=math.sin(a)*math.cos(l),-math.cos(a)*math.cos(l),math.sin(l)
  return (-gx*lx-gy*ly+lz)/np.sqrt(gx*gx+gy*gy+1)/lz
# --- kawasan
def q(a):
  i,j=a;b=(L0+i*15,B1-(j+1)*14,L0+(i+1)*15,B1-j*14)
  return a,get(f"https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.1.1&LAYERS=BlueMarble_NextGeneration&SRS=EPSG:4326&BBOX={b[0]},{b[1]},{b[2]},{b[3]}&WIDTH=1200&HEIGHT=1120&FORMAT=image/jpeg",f"{G}/b{i}_{j}.jpg")
C=np.zeros((H,W,3),np.float32)
with T(6) as t:
  for (i,j),m in t.map(q,[(i,j) for i in range(4) for j in range(3)]):C[j*1120:(j+1)*1120,i*1200:(i+1)*1200]=m
lon,lat=np.meshgrid(np.linspace(L0,L1,W,dtype=np.float32),np.linspace(B1,B0,H,dtype=np.float32))
h=dem(6,lon,lat);land=(C[...,2]>C[...,0]*.95)|(h>5);land=cv2.GaussianBlur(land.astype(np.float32),(0,0),1.2)
hl=np.maximum(h,0);s=shade(cv2.GaussianBlur(hl,(0,0),.8),1390*np.cos(np.radians(lat)),1390,9)
s=.6*s+.4*shade(cv2.GaussianBlur(hl,(0,0),5),1390,1390,14)
bathy=np.clip((np.minimum(h,0)+4000)/4000,0,1)[...,None]
sea=np.array([58,40,14],np.float32)*(.55+.45*bathy)+np.array([44,46,16],np.float32)*bathy**6  # BGR
base=np.clip(C*1.12+6,0,255);g=base.mean(2,keepdims=True);base=g+(base-g)*1.08
col=(base*np.clip(s,.25,1.7)[...,None])*land[...,None]+sea*(.85+.15*np.clip(shade(h,1390,1390,3),0,2))[...,None]*(1-land[...,None])
cv2.imwrite(f"{P}/medan.jpg",np.clip(col,0,255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,90])
hv=cv2.resize(cv2.GaussianBlur(hl*land,(0,0),3),(601,421),interpolation=cv2.INTER_AREA);hv.astype("<i2").tofile(f"{P}/medan.bin")
geo=json.load(open(GEO));w,hh=W//2,H//2
def m(names,line=False):
  a=np.zeros((hh,w),np.uint8)
  for c in geo:
    if names and c["n"] not in names:continue
    for r in c["r"]:
      p=np.array([[(x-L0)/(L1-L0)*w*16,(B1-y)/(B1-B0)*hh*16] for x,y in r]).astype(np.int32)
      cv2.polylines(a,[p],True,150,2,cv2.LINE_AA,4) if line else cv2.fillPoly(a,[p],255,cv2.LINE_AA,4)
  return cv2.GaussianBlur(a,(0,0),.7 if line else 1.6)
cv2.imwrite(f"{P}/topeng1.png",np.dstack([m(["Saudi Arabia"]),m(["Israel"]),m(["Iran"])]))      # R iran G israel B saudi
cv2.imwrite(f"{P}/topeng2.png",np.dstack([m(None,True),m(["United Arab Emirates"]),m(["Egypt"])]))  # R mesir G uea B batas
# --- gunung: DEM kepulauan Krakatau (Anak Krakatau di tengah), warna prosedural, 0 = laut
d=.06;N=1600;lo,la=np.meshgrid(np.linspace(105.4236-d,105.4236+d,N,dtype=np.float64),np.linspace(-6.1016+d,-6.1016-d,N,dtype=np.float64))
z=cv2.GaussianBlur(dem(13,lo,la),(0,0),2.2);px=2*d*111000/N;yy,xx=np.mgrid[0:N,0:N]-N/2+.5;rr=np.hypot(xx,yy)*px;th=np.arctan2(yy,xx)
rng=np.random.default_rng(4);anak=np.clip((1900-rr)/300,0,1)
al=sum(np.interp(th,np.linspace(-np.pi,np.pi,k+1),np.r_[v,v[0]])*w for k,w in ((22,1),(47,.7),(96,.5)) for v in [rng.normal(size=k)]).astype(np.float32) # alur lahar
z+=cv2.GaussianBlur((al*5.5*anak*np.clip(rr/250,0,1)*np.clip(z/60,0,1)).astype(np.float32),(0,0),1.5)
z-=(34*np.exp(-(rr/70)**2)).astype(np.float32)                          # kawah
no=sum(cv2.resize(rng.normal(size=(k,k)).astype(np.float32),(N,N),interpolation=cv2.INTER_CUBIC)/i for i,k in enumerate((25,80,250,800),1))*.12
sl=np.hypot(cv2.Sobel(z,cv2.CV_32F,1,0)/8/px,cv2.Sobel(z,cv2.CV_32F,0,1)/8/px);b=lambda *c:np.array(c,np.float32)
batu=np.clip((sl-.75)*1.6+no,0,1)[...,None];hutan=b(38,72,48)*(1-batu)+b(78,92,104)*batu
abu=b(62,64,72)+b(26,30,38)*np.clip(no*2,-1,1)[...,None];tepi=(np.clip(1-z/45,0,1)*np.clip(.5+no*3,0,1))[...,None];abu=abu*(1-.6*tepi)+b(40,70,52)*.6*tepi
c=hutan*(1-anak[...,None])+abu*anak[...,None];c*=(1+no*.6)[...,None]*np.clip(shade(z,px,px,2.2,235,34),.2,1.9)[...,None]
cv2.imwrite(f"{P}/gunung.jpg",np.clip(c,0,255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,90])
k=1+1.5*np.clip((2300-rr)/500,0,1)                                      # anak krakatau dilebihkan supaya terbaca
laut=cv2.distanceTransform((z<4).astype(np.uint8),cv2.DIST_L2,5)*px   # dasar laut melandai dari pantai
z=np.where(laut>0,-np.minimum(laut/11,60),z)
cv2.resize((z*k).astype(np.float32),(401,401),interpolation=cv2.INTER_AREA).astype("<i2").tofile(f"{P}/gunung.bin");print("gunung",z.min(),z.max(),(z*k)[760:840,760:840].max())
