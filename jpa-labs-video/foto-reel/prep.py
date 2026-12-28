import cv2,numpy as np,onnxruntime as ort
S='/tmp/claude-0/s/882319485956/scratchpad/'
D=ort.InferenceSession(S+'mod/depth.onnx');I=ort.InferenceSession(S+'mod/isnet.onnx')
T,B=560,560
out=[]
for i in range(1,7):
    im=cv2.imread(S+f'ig4/p{i}.jpg');h,w=im.shape[:2];r=im[...,::-1].astype(np.float32)/255
    x=cv2.resize(r,(770,770),interpolation=cv2.INTER_AREA);x=((x-[.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype(np.float32)
    d=D.run(None,{D.get_inputs()[0].name:x})[0][0];d=(d-d.min())/(d.max()-d.min());d=cv2.resize(d,(w,h),interpolation=cv2.INTER_CUBIC)
    m=np.zeros((h,w),np.float32)
    if i<4:
        x=(cv2.resize(r,(1024,1024))-.5).transpose(2,0,1)[None].astype(np.float32)
        m=I.run(None,{I.get_inputs()[0].name:x})[0][0,0];m=cv2.resize((m-m.min())/(m.max()-m.min()),(w,h))
        # lienzo vertical: pared arriba y suelo abajo, prolongando los bordes reales
        f=im.astype(np.float32);C=np.zeros((h+T+B,w,3),np.float32);C[T:T+h]=f
        top=cv2.GaussianBlur(f[:40],(0,0),12).mean(0);top=cv2.GaussianBlur(top[None],(0,0),25)[0]
        fl=cv2.GaussianBlur(np.concatenate([f[:T][::-1],f[:200]]),(0,0),9)[:T];k=np.clip(np.linspace(-.15,1.25,T),0,1)[:,None,None];C[:T]=fl*k*k*(3-2*k)
        bot=cv2.GaussianBlur(f[-60:],(0,0),14)[-1];bot=cv2.GaussianBlur(bot[None],(0,0),40)[0]
        k=np.linspace(1,.28,B)[:,None,None];C[T+h:]=bot[None]*k
        # costuras suaves
        for yy,s in((T+h,-1),):
            for j in range(50):
                a=j/50; y=yy+j if s==1 else yy-1-j; ref=top if s==1 else bot; C[y]=C[y]*a+ref*(1-a)
        n=np.random.default_rng(i).normal(0,1.3,C.shape[:2]);C[:T]+=n[:T,:,None];C[T+h:]+=n[T+h:,:,None]
        im=np.clip(C,0,255).astype(np.uint8)
        d=np.concatenate([np.repeat(d[:1],T,0),d,np.repeat(d[-1:],B,0)]);m=np.pad(m,((T,B),(0,0)))
    d=cv2.GaussianBlur(cv2.dilate(d,np.ones((9,9))),(0,0),5)
    np.savez(f'd{i}.npz',im=im,d=d.astype(np.float32),m=m)
    v=np.hstack([im,cv2.cvtColor((d*255).clip(0,255).astype(np.uint8),8),cv2.cvtColor((m*255).astype(np.uint8),8)]);out.append(cv2.resize(v,(900,int(v.shape[0]*900/v.shape[1]))))
cv2.imwrite('prep.jpg',np.vstack([np.hstack(out[:2]),np.hstack([out[2],np.pad(np.vstack(out[3:5]),((0,max(0,out[2].shape[0]-600)),(0,0),(0,0)))[:out[2].shape[0]]])]))
