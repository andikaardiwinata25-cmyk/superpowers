import cv2,numpy as np,sys
P=sys.argv[1]
cap=cv2.VideoCapture(P+"/face.mp4");st={"a":0,"c":129,"f":324};i=0
while True:
  ok,f=cap.read()
  if not ok:break
  for k,s in st.items():
    m=cv2.imread(f"work/seg/{k}/{i-s:03d}.png",-1) if i>=s else None
    if m is not None:
      a=cv2.resize(m[:,:,3],(1080,1920),interpolation=cv2.INTER_CUBIC)
      cv2.imwrite(f"{P}/seg/{k}{i-s:03d}.webp",np.dstack([f,a]),[cv2.IMWRITE_WEBP_QUALITY,90])
  i+=1
print(i)
