import subprocess,numpy as np
F=[329,689,3761,4958,5053];N=1920*1080*3//2;R={}
for f in F:
  b=subprocess.run(["ffmpeg","-v","error","-i",f"fix/Video4Wide_{f:05d}.png","-vf","scale=in_range=pc:out_range=pc:out_color_matrix=bt601,format=yuvj420p","-f","rawvideo","-"],capture_output=True).stdout
  assert len(b)==N;R[f]=b
d=subprocess.Popen(["ffmpeg","-v","error","-i","v4.mp4","-f","rawvideo","-pix_fmt","yuvj420p","-"],stdout=subprocess.PIPE,bufsize=N)
e=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","yuvj420p","-color_range","pc","-colorspace","bt470bg","-s","1920x1080","-r","30","-i","-","-c:v","libx264","-preset","veryfast","-crf","16","-pix_fmt","yuvj420p","-color_range","pc","-colorspace","bt470bg","v4b.mp4"],stdin=subprocess.PIPE)
i=0;prev=None
while True:
  b=d.stdout.read(N)
  if len(b)<N:break
  if i in R:
    b=R[i];m=lambda q:np.frombuffer(q,np.uint8)[:1920*1080].mean();print(i,"terang",round(m(prev),2),round(m(b),2))
  e.stdin.write(b);prev=b;i+=1
e.stdin.close();e.wait();print(i,e.returncode)
