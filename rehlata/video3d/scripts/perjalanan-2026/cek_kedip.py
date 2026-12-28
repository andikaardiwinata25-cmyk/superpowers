import subprocess,numpy as np,sys
v=sys.argv[1];W,H=96,54
p=subprocess.Popen(["ffmpeg","-v","error","-threads","2","-i",f"v{v}.mp4","-vf",f"scale={W}:{H}:flags=area,format=rgb24","-f","rawvideo","-"],stdout=subprocess.PIPE)
a=np.frombuffer(p.communicate()[0],np.uint8).reshape(-1,H,W,3).astype(np.float32)
o=[]
for i in range(1,len(a)-1):
  for g in(1,2,3):
    if i+g>=len(a):break
    A,B=a[i-1],a[i+g];n=abs(A-B).mean(2);d=np.minimum(abs(a[i]-A).mean(2),abs(a[i]-B).mean(2))
    k=((d>7)&(n<3)).sum()
    if k>60:o.append((i,int(k)));break
print(v,len(a),o)
