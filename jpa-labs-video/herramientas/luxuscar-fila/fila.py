import cv2,numpy as np,subprocess
from color import grado,bordes
W,H=1080,1920
c=cv2.VideoCapture('fila.mp4');fr=[]
while True:
    ok,f=c.read()
    if not ok:break
    fr.append(f)
print(len(fr));N=129
cajas=[(179,140),(425,115),(668,118),(911,135)]
cols=[(214,200,60),(255,255,255),(255,60,50),(90,190,255)]
ev=[(1,2.38,.45),(3,2.82,.45),(0,3.18,.45),(2,3.5,.45)]+[(i,3.86,.5) for i in range(4)]
ff=subprocess.Popen(f'ffmpeg -loglevel error -y -f rawvideo -pix_fmt bgr24 -s {W}x{H} -r 30 -i - -c:v libx264 -preset veryfast -crf 12 -pix_fmt yuv420p clips/fila.mp4'.split(),stdin=subprocess.PIPE)
X,Y=np.meshgrid(np.arange(W,dtype='f4'),np.arange(H,dtype='f4'))
def mask(i):
    x,w=cajas[i];return np.exp(-np.maximum(abs(X-x)-w*.8,0)**2/(2*20**2))*np.exp(-np.maximum(np.maximum([1006,978,1050,1052][i]-Y,Y-1180),0)**2/(2*np.where(Y<1080,5,22)**2))
M=[mask(i)[...,None] for i in range(4)]
base=cv2.resize(fr[0],(W,H));K=[]
for i,(x,w) in enumerate(cajas[:2]):
    m=np.zeros((H,W),'u1');y0=[1005,975][i];cv2.grabCut(base,m,(x-w+10,y0,2*w-20,1200-y0),np.zeros((1,65)),np.zeros((1,65)),5,cv2.GC_INIT_WITH_RECT)
    K.append(cv2.GaussianBlur(np.isin(m,(1,3)).astype('f4'),(0,0),5)[...,None])
cv2.imwrite('k.png',np.hstack([k[950:1220]*255 for k in K]))
gan=[np.array([.80,1.10,1.17],'f4'),np.array([1.16,1.16,1.16],'f4')]
for k in range(N):
    p=k/(N-1)*(len(fr)-1.001);a=int(p);q=p-a
    f=fr[a].astype('f4')*(1-q)+fr[min(a+1,len(fr)-1)].astype('f4')*q
    f=cv2.resize(f,(W,H),interpolation=cv2.INTER_CUBIC);f=grado(f).astype('f4')
    pint=cv2.GaussianBlur(np.clip((f[...,2]-f[...,0]-7)/16,0,1).astype('f4'),(0,0),1.6)[...,None]
    for i in range(2): kk=K[i]*(pint if i==0 else 1);f=f*(1-kk)+kk*(f*gan[i]+np.array([[0,3,5],[3,3,3]][i],'f4'))
    f=np.clip(f,0,255).astype('f4')
    e=None;t=k/30
    for i,t0,d in ev:
        if t0<=t<t0+d:
            if e is None: e=bordes(f)
            v=(1-(t-t0)/d)**1.2;m=M[i];g=(e[...,None]*m).astype('f4')
            gl=g[...,0]+.5*cv2.GaussianBlur(g[...,0],(0,0),5)+.6*cv2.GaussianBlur(g[...,0],(0,0),26)
            col=np.array(cols[i][::-1],'f4');f=f*(1-.25*m*v)+gl[...,None]*(col*.8+50)*v*.55+m*col*.06*v
    ff.stdin.write(np.clip(f,0,255).astype('u1').tobytes())
ff.stdin.close();ff.wait()
