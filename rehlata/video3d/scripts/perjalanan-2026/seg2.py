import cv2,numpy as np,mediapipe as mp,sys
from mediapipe.tasks import python as Q
from mediapipe.tasks.python import vision as V
o=V.ImageSegmenterOptions(base_options=Q.BaseOptions(model_asset_path="work/multi.tflite"),running_mode=V.RunningMode.IMAGE,output_confidence_masks=True)
P=sys.argv[1];v,a,n=map(int,sys.argv[2:])
c=cv2.VideoCapture(f"{P}/face{v}.mp4");c.set(cv2.CAP_PROP_POS_FRAMES,a);pr=None
with V.ImageSegmenter.create_from_options(o) as s:
  for i in range(n):
    ok,f=c.read()
    if not ok:break
    q=np.ascontiguousarray(f[:,456:1536]);r=s.segment(mp.Image(image_format=mp.ImageFormat.SRGB,data=cv2.cvtColor(q,cv2.COLOR_BGR2RGB))).confidence_masks
    m=(1-r[0].numpy_view().squeeze()).astype(np.float32);g=cv2.cvtColor(q,cv2.COLOR_BGR2GRAY).astype(np.float32)/255
    b=lambda x:cv2.boxFilter(x,-1,(17,17));mi,mq=b(g),b(m);A=(b(g*m)-mi*mq)/(b(g*g)-mi*mi+2e-4);B=mq-A*mi
    m=np.clip((b(A)*g+b(B)-.35)/.4,0,1);pr=m if pr is None else .6*m+.4*pr
    cv2.imwrite(f"{P}/s{v}_{a+i:05d}.webp",np.dstack([q,(pr*255).astype(np.uint8)])[:,184:904],[cv2.IMWRITE_WEBP_QUALITY,95])
