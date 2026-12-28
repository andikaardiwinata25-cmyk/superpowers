# cutout 608x1080 (offset x=728) dari footage 16:9 yang sudah di-grade
import cv2,numpy as np,sys
P=sys.argv[1]
for k,s,n in(("a",0,64),("f",324,45)):
  c=cv2.VideoCapture(P+"/w/face.mp4");c.set(cv2.CAP_PROP_POS_FRAMES,s)
  for i in range(n):
    ok,f=c.read()
    if not ok:break
    m=cv2.imread(f"work/seg/{k}/{i:03d}.png",-1)[:,:,3]
    cv2.imwrite(f"{P}/w/{k}{i:03d}.webp",np.dstack([f[:,728:1336],m]),[cv2.IMWRITE_WEBP_QUALITY,95])
