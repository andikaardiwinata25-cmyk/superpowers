# person cutout (VP9-free: writes png sequence w/ alpha, 9:16 crop) for time ranges
import cv2,numpy as np,mediapipe as mp,subprocess,os,sys
from mediapipe.tasks import python as P
from mediapipe.tasks.python import vision as V
o=V.ImageSegmenterOptions(base_options=P.BaseOptions(model_asset_path="work/multi.tflite"),running_mode=V.RunningMode.IMAGE,output_confidence_masks=True)
W,H,X=608,1080,728
for name,a,n in [("a",0.0,64),("f",10.8,45)]:
  os.makedirs(f"work/seg/{name}",exist_ok=True)
  raw=subprocess.run(["ffmpeg","-v","error","-ss",str(a),"-i","dl/1.mov","-frames:v",str(n),"-f","rawvideo","-pix_fmt","rgb24","-"],capture_output=True).stdout
  fr=np.frombuffer(raw,np.uint8).reshape(-1,1080,1920,3)
  with V.ImageSegmenter.create_from_options(o) as s:
    prev=None
    for i,f in enumerate(fr):
      c=np.ascontiguousarray(f[:,456:1536+72][:1080,:1080])  # square crop
      r=s.segment(mp.Image(image_format=mp.ImageFormat.SRGB,data=c)).confidence_masks
      m=1-r[0].numpy_view().squeeze()
      m=m.astype(np.float32)
      g=cv2.cvtColor(c,cv2.COLOR_RGB2GRAY).astype(np.float32)/255
      # guided filter refine
      k=(17,17);b=lambda x:cv2.boxFilter(x,-1,k)
      mi,mp_=b(g),b(m);A=(b(g*m)-mi*mp_)/(b(g*g)-mi*mi+2e-4);B=mp_-A*mi
      m=np.clip((b(A)*g+b(B)-0.35)/0.4,0,1)
      prev=m if prev is None else 0.6*m+0.4*prev
      x0=X-456
      out=np.dstack([c[:,x0:x0+W][:,:,::-1],(prev[:,x0:x0+W]*255).astype(np.uint8)])
      cv2.imwrite(f"work/seg/{name}/{i:03d}.png",out)
  print(name,len(fr))
