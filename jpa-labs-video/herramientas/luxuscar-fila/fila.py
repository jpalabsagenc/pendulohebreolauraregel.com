import cv2,numpy as np,subprocess
from color import grado,bordes
W,H=1080,1920
c=cv2.VideoCapture('fila.mp4');fr=[]
while True:
    ok,f=c.read()
    if not ok:break
    fr.append(f)
N=129
from placas import pon
fr=[cv2.resize(x,(W,H),interpolation=cv2.INTER_CUBIC) for x in fr]
g=[cv2.cvtColor(x,cv2.COLOR_BGR2GRAY) for x in fr]
PL=[((127,1122,166,1135),(75,1060,275,1165)),((393,1105,455,1118),(330,1050,515,1140)),((655,1138,699,1151),(570,1070,760,1165)),((921,1138,963,1151),(840,1080,1010,1165))]
A=[]
for (_,z) in PL:  # seguimiento de cada frontal respecto al primer cuadro
    mk=np.zeros_like(g[0]);mk[z[1]:z[3],z[0]:z[2]]=255;p0=cv2.goodFeaturesToTrack(g[0],120,.01,5,mask=mk);T=[];p=p0
    for k in range(len(fr)):
        if k: p,_,_=cv2.calcOpticalFlowPyrLK(g[k-1],g[k],p,None,winSize=(21,21),maxLevel=3)
        T.append(cv2.estimateAffinePartial2D(p0,p,ransacReprojThreshold=1.)[0])
    T=np.array(T);T=np.array([[np.convolve(np.pad(T[:,i,j],4,'edge'),np.ones(9)/9,'valid') for j in range(3)] for i in range(2)]).transpose(2,0,1);A.append(T)
print([np.round(T[-1],2).tolist() for T in A])
for k in range(len(fr)):
    x=fr[k].astype('f4')
    for (r,_),T in zip(PL,A):
        q=np.array([(r[0],r[1]),(r[2],r[1]),(r[2],r[3]),(r[0],r[3])],'f4');pon(x,q@T[k][:,:2].T+T[k][:,2],1.15,.35)
    fr[k]=x
cajas=[(179,140),(425,115),(668,118),(911,135)]
cols=[(214,200,60),(255,255,255),(255,60,50),(90,190,255)]
ev=[(1,2.38,.45),(3,2.82,.45),(0,3.18,.45),(2,3.5,.45)]+[(i,3.86,.5) for i in range(4)]
ff=subprocess.Popen(f'ffmpeg -loglevel error -y -f rawvideo -pix_fmt bgr24 -s {W}x{H} -r 30 -i - -c:v libx264 -preset veryfast -crf 12 -pix_fmt yuv420p clips/fila.mp4'.split(),stdin=subprocess.PIPE)
X,Y=np.meshgrid(np.arange(W,dtype='f4'),np.arange(H,dtype='f4'))
def mask(i):
    x,w=cajas[i];return np.exp(-np.maximum(abs(X-x)-w*.8,0)**2/(2*20**2))*np.exp(-np.maximum(np.maximum([1006,978,1050,1052][i]-Y,Y-1180),0)**2/(2*np.where(Y<1080,5,22)**2))
M=[mask(i)[...,None] for i in range(4)]
base=np.clip(fr[0],0,255).astype('u1');K=[]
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
