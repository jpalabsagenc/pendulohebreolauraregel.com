# Convierte una foto en un plano con cámara 3D (mapa de profundidad), desenfoque de movimiento y neón opcional.
from color import grado
import sys,cv2,numpy as np,onnxruntime as ort,subprocess
src,out,tipo,signo,neon=sys.argv[1],sys.argv[2],sys.argv[3],float(sys.argv[4]),sys.argv[5]
W,H,N,SUB=1080,1920,22,5
im=cv2.imread(src);im=cv2.resize(im,(W,H),interpolation=cv2.INTER_AREA)
x=cv2.resize(im,(518,924))[:,:,::-1].astype('f4')/255;x=((x-[.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype('f4')
o=ort.SessionOptions();o.intra_op_num_threads=2
s=ort.InferenceSession('../depth.onnx',o);d=s.run(None,{s.get_inputs()[0].name:x})[0].squeeze()
d=(d-d.min())/(d.max()-d.min()+1e-6);d=cv2.resize(d.astype('f4'),(W,H));d=cv2.GaussianBlur(cv2.dilate(d,np.ones((25,25))),(0,0),16)
gx,gy=np.meshgrid(np.arange(W,dtype='f4'),np.arange(H,dtype='f4'))
src_f=im.astype('f4')
lejos=np.clip((.30-d)/.30,0,1)**.8
cielo=im[int(H*.05):int(H*.2)].reshape(-1,3).mean(0).astype('f4')
bl=cv2.GaussianBlur(src_f,(0,0),2.4)
src_f=src_f*(1-lejos[...,None])+bl*lejos[...,None]
src_f=src_f*(1-.2*lejos[...,None])+(cielo*.97)*(.2*lejos[...,None])
ref=float(np.median(d[int(H*.42):int(H*.62),int(W*.35):int(W*.75)]))
ds=cv2.GaussianBlur(d,(0,0),48)
peso=np.clip((d-.22)/.14,0,1).astype('f4')
def rampa(t): # rápido-lento-rápido, de -1 a 1
    u=2*t-1;return .28*u+.72*np.sign(u)*abs(u)**4
def cuadro(t,src_f=src_f):
    p=rampa(t)*signo; z=1.19+.045*t
    par=(ds-ref)*18*p; pan=p*92
    mx=(gx-W/2)/z+W/2+pan+par; my=(gy-H*.5)/z+H*.5
    return cv2.remap(src_f.astype("f4"),mx.astype("f4"),my.astype("f4"),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
ff=subprocess.Popen(f'ffmpeg -loglevel error -y -f rawvideo -pix_fmt bgr24 -s {W}x{H} -r 30 -i - -c:v libx264 -preset veryfast -crf 12 -pix_fmt yuv420p {out}'.split(),stdin=subprocess.PIPE)
col=np.array([int(neon[i:i+2],16) for i in (4,2,0)],'f4') if neon!='no' else None
for k in range(N):
    f=sum(cuadro((k+j/SUB*.6)/(N-1)) for j in range(SUB))/SUB
    f=grado(f).astype('f4')
    if col is not None and k<9:
        a=(1-k/9)**1.3
        g=cv2.cvtColor(np.clip(f,0,255).astype('u1'),cv2.COLOR_BGR2GRAY);g=cv2.bilateralFilter(g,7,40,7)
        e=np.hypot(cv2.Sobel(g,cv2.CV_32F,1,0),cv2.Sobel(g,cv2.CV_32F,0,1));e=np.clip(e/190,0,1)
        e=e*cuadro(k/(N-1),peso)*(.55 if neon=='ffffff' else .9)
        glow=e+1.5*cv2.GaussianBlur(e,(0,0),9)+1.6*cv2.GaussianBlur(e,(0,0),32)
        f=f*(1-.3*a)+col*(.05*a)+(glow[...,None]*(col*.75+255*.25))*a
    ff.stdin.write(np.clip(f,0,255).astype('u1').tobytes())
ff.stdin.close();ff.wait()
