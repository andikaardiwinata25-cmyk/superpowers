import cv2,numpy as np,glob
U="/root/.claude/uploads/f65bd7f0-410f-588d-a5d0-784395be74e5/"
for f,n in(("3121c53e","etihad"),("5a9ab3e4","hifly"),("0bc6fb49","omanair"),("af7068bc","emirates")):
    a=cv2.imread(U+f+"-image.jpg").astype(np.float32)
    d=255-a.min(2);ys,xs=np.where(d>60);p=4
    a=a[max(0,ys.min()-p):ys.max()+p+1,max(0,xs.min()-p):xs.max()+p+1]
    k=max(1,round(1300/a.shape[1]));a=np.clip(cv2.resize(a,None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC),0,255)
    a=cv2.GaussianBlur(a,(0,0),max(.4,k*.32))
    d=255-a.min(2)
    # kekuatan tinta setempat -> tepi tajam pada setengah kekuatan
    r=int(k*3)|1;loc=cv2.dilate(d,np.ones((r,r)));loc=cv2.GaussianBlur(np.maximum(loc,60),(0,0),k)
    al=np.clip((d/loc-.5)*(k*.9)+.5,0,1)*(d>18)
    core=(d>loc*.86).astype(np.float32);acc=np.zeros_like(a);w=np.zeros(d.shape,np.float32)
    for s in(k*.6,k*2.5):
        g=cv2.GaussianBlur(core,(0,0),s);c=cv2.GaussianBlur(a*core[...,None],(0,0),s);m=(w<=1e-3)&(g>1e-3);acc[m]=c[m]/g[m][:,None];w[m]=1
    acc[w==0]=a[w==0]
    cv2.imwrite(f"public/v1/w/logo_{n}.png",np.dstack([acc,al*255]).clip(0,255).astype(np.uint8));print(n,k,a.shape)
