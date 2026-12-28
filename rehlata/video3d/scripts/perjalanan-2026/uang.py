# memisahkan lembaran dolar dari foto pengguna: latar + lapisan transparan + bayangan
import cv2,json,numpy as np,sys
a=cv2.imread(sys.argv[1]);o=sys.argv[2]
P=dict(a=[(490,30),(733,262),(735,365),(700,445),(655,532),(540,556),(295,385)],
g=[(730,0),(1080,0),(1080,360),(735,360)],
b=[(410,592),(1080,400),(1080,710),(905,775),(882,835),(790,885),(650,755),(530,862),(505,865)],
d=[(0,722),(293,985),(112,1212),(0,1170)],
c=[(67,1290),(640,755),(970,1108),(700,1243),(497,1438),(420,1416),(190,1400)],
e=[(0,1402),(470,1435),(905,1535),(880,1682),(297,1752),(308,1832),(0,1868)],
f=[(297,1752),(1080,1652),(1080,1920),(312,1920)])
S=2;big=cv2.resize(a,None,fx=S,fy=S,interpolation=cv2.INTER_LANCZOS4);big=np.clip(big*1.55-cv2.GaussianBlur(big,(0,0),2.2)*.55,0,255).astype('u1')
bg=a.copy();rot=a[::-1,::-1];meta={}
dbg=a.copy()
for k,p in P.items():
  q=np.array(p,np.int32);m=np.zeros(a.shape[:2],'u1');cv2.fillPoly(m,[q],255);bg[m>0]=rot[m>0];cv2.polylines(dbg,[q],True,(0,0,255),2)
  M=np.zeros(big.shape[:2],'u1');cv2.fillPoly(M,[q*S],255,cv2.LINE_AA)
  x0,y0=q.min(0);x1,y1=q.max(0);cv2.imwrite(f'{o}/uang_{k}.png',np.dstack([big,M])[y0*S:y1*S,x0*S:x1*S])
  pad=60;w,h=x1-x0,y1-y0;sm=np.zeros((h+2*pad,w+2*pad),'u1');cv2.fillPoly(sm,[q-[x0-pad,y0-pad]],255);sm=cv2.GaussianBlur(sm,(0,0),17)
  z=np.zeros(sm.shape+(4,),'u1');z[...,3]=sm;cv2.imwrite(f'{o}/uang_{k}_s.png',cv2.resize(z,None,fx=.5,fy=.5))
  meta[k]=[int(v) for v in (x0,y0,x1,y1)]
cv2.imwrite(f'{o}/uang.jpg',cv2.resize(bg,None,fx=2,fy=2,interpolation=cv2.INTER_LANCZOS4),[1,90]);print(meta)
cv2.imwrite('/tmp/claude-0/s/815654322532/scratchpad/rev/dbg.jpg',np.hstack([dbg,bg]))
