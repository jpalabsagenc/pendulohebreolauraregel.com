import cv2,numpy as np,sys,os
FPS=30;BT=15;W,H=1080,1920
P={}
def L(i):
    if i not in P:
        z=np.load(f'd{i}.npz');im=z['im'].astype(np.float32);d=z['d'];m=z['m']
        if i<4:
            mm=np.clip(cv2.GaussianBlur(cv2.dilate(m,np.ones((15,15))),(0,0),9),0,1);r=(d*(1-mm)).sum(1)/((1-mm).sum(1)+1e-3);r=cv2.GaussianBlur(r[:,None],(1,61),14);d=(d*mm+r*(1-mm)).astype(np.float32)
        if i==1:
            t=cv2.imread('suelo.png',-1).astype(np.float32);y0=560
            q=np.float32([[300,y0+1150],[960,y0+1150],[1160,y0+1330],[95,y0+1330]])
            M=cv2.getPerspectiveTransform(np.float32([[0,30],[1600,30],[1600,400],[0,400]]),q)
            a=cv2.warpPerspective(t[...,3]/255,M,(im.shape[1],im.shape[0]),flags=cv2.INTER_AREA)[...,None]*.86
            P['suelo']=a
        lum=im.mean(2);h=np.zeros_like(lum)
        for (k,x0,y0,x1,y1) in((1,290,780,540,855),(2,640,735,860,798),(2,1105,748,1155,795),(3,120,785,285,838)):
            if k==i: h[560+y0:560+y1,x0:x1]=np.clip((lum[560+y0:560+y1,x0:x1]-105)/90,0,1)
        P[i]=(im,d,m,h if i<4 else None,cv2.GaussianBlur(h,(0,0),38)*3.2+cv2.GaussianBlur(h,(0,0),9)*1.0 if i<4 else None)
    return P[i]
# foto, tiempos dur, camara ini/fin (cx,cy,ancho,giro), paralaje ini/fin (x,y), salida (dx,dy), extra
O=560
SH=[
 (1,4,(627,O+760,1330,0),(600,O+790,1190,-1),(-14,0),(14,4),(-1,0),dict(luz=1,suelo=1)),
 (1,2,(470,O+850,560,-5),(400,O+835,470,-2),(-26,0),(18,0),(-1,0),{}),
 (2,2,(800,O+790,560,5),(870,O+800,500,2),(-26,0),(20,0),(-1,0),dict(faro=1)),
 (3,3,(470,O+930,620,-4),(412,O+960,470,0),(24,0),(-22,0),(0,1),{}),
 (1,1,(200,O+850,430,4),(185,O+840,390,2),(-16,0),(10,0),(1,0),{}),
 (3,1,(900,O+880,460,-3),(985,O+885,420,-2),(14,0),(-14,0),(1,0),{}),
 (2,3,(640,O+770,1150,3),(620,O+790,980,0),(26,0),(-24,2),(0,-1),dict(ps=1,barrido=1)),
 (4,2,(560,630,625,-2),(610,640,560,0),(26,0),(-16,6),(1,0),{}),
 (4,1,(930,740,440,4),(985,775,400,2),(16,0),(-14,0),(0,1),{}),
 (4,1,(617,650,430,-3),(617,645,370,0),(12,0),(-10,0),(-1,0),{}),
 (5,2,(800,640,622,2),(860,610,600,0),(-26,0),(20,0),(0,-1),{}),
 (5,1,(860,400,480,-3),(900,400,430,0),(-14,0),(12,0),(0,-1),{}),
 (5,1,(960,860,440,3),(1000,870,420,1),(12,0),(-12,0),(1,0),{}),
 (6,2,(740,640,622,-2),(860,640,585,0),(28,0),(-22,0),(-1,0),{}),
 (1,6,(560,O+720,1150,-1),(627,O+745,1300,0),(18,0),(-14,0),None,dict(fin=1,suelo=0,luzfija=1,barrido=1)),
]
st=[];s=0
for x in SH: st.append(s);s+=x[1]*BT
N=s
E=lambda u:u*u*(3-2*u)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);nx=(xx-W/2)/W;ny=(yy-H/2)/W;rr=nx*nx+ny*ny
vig=np.clip(1.06-.42*rr*1.1,.45,1)[...,None]
WF=5
def cam(k,f):
    """camara del plano k en el fotograma local f (continuo)"""
    i,b,a,z,p0,p1,o,ex=SH[k];n=b*BT;u=np.clip(f/n,0,1)
    v=1-(1-u)**2.2
    c=[a[j]+(z[j]-a[j])*v for j in range(4)];p=[p0[j]+(p1[j]-p0[j])*u for j in range(2)]
    if i>3:
        hh=c[2]*1.0+14;hw=c[2]*.55+14   # no salirse de la foto
        c[1]=np.clip(c[1],hh,1254-hh) if hh<627 else 627;c[0]=np.clip(c[0],hw,1254-hw)
    dx=dy=0
    if o and f>n-WF: q=((f-n+WF)/WF)**2.6*.62;dx+=o[0]*q;dy+=o[1]*q
    if k and SH[k-1][6] and f<WF: q=((WF-f)/WF)**2.6*.62;dx-=SH[k-1][6][0]*q;dy-=SH[k-1][6][1]*q
    return i,c,p,dx,dy,ex,u,n
G={1:(nx,ny,rr)}
G[2]=tuple(cv2.resize(q,(W//2,H//2),interpolation=cv2.INTER_AREA) for q in G[1])
def samp(k,f,hf=1):
    nx,ny,rr=G[hf]
    i,c,p,dx,dy,ex,u,n=cam(k,f);im,d,m,hd,gl=L(i)
    w=c[2];cx=c[0]+dx*w;cy=c[1]+dy*w
    t=np.deg2rad(c[3]);fe=1+.16*rr   # ligera lente gran angular
    X=nx*fe;Y=ny*fe
    mx=(cx+(X*np.cos(t)-Y*np.sin(t))*w).astype(np.float32);my=(cy+(X*np.sin(t)+Y*np.cos(t))*w).astype(np.float32)
    d0=.42 if i<4 else .4;sc=w/700
    dd=cv2.remap(d,mx,my,1,borderMode=cv2.BORDER_REFLECT);sx=(mx-p[0]*sc*(dd-d0)).astype(np.float32);sy=(my-p[1]*sc*(dd-d0)).astype(np.float32)
    dd=cv2.remap(d,sx,sy,1,borderMode=cv2.BORDER_REFLECT);sx=(mx-p[0]*sc*(dd-d0)).astype(np.float32);sy=(my-p[1]*sc*(dd-d0)).astype(np.float32)
    R=lambda s,q=cv2.INTER_CUBIC:cv2.remap(s,sx,sy,q,borderMode=cv2.BORDER_REFLECT)
    g=R(im)
    if ex.get('suelo'):
        a=R(P['suelo'],1)[...,None];tx=.75+.25*g/170;g=g*(1-a)+a*236*np.clip(tx,.6,1.05)
    if i<4:
        gain=1.
        lz=0
        if ex.get('luz'):
            lz=1. if (4<=f<7 or f>=10) else .12
            gain=.55+.45*E(np.clip((f-10)/16,0,1))
        elif ex.get('luzfija') or k in(1,2): lz=.85
        ga=1.0
        if ex.get('barrido') or k in(1,3,4,5):
            pos=-.75+1.9*u;b=np.exp(-((nx+ny*.45-pos)/.13)**2);ma=R(m,1);g=g*(1+ .95*b*ma)[...,None]+(16*b*ma)[...,None]
        g=g*gain
        if lz: g=g+lz*(R(hd,1)[...,None]*np.float32([255,250,240])*.75+R(gl,1)[...,None]*np.float32([255,236,214])*.38)
    return g
def over(g,n,a,dy=0,dx=0):
    if a<=0:return g
    if n not in P:P[n]=cv2.imread(n+'.png',-1).astype(np.float32)
    t=P[n]
    if dy or dx:t=cv2.warpAffine(t,np.float32([[1,0,dx],[0,1,dy]]),(W,H))
    k=t[...,3:]/255*a;return g*(1-k)+t[...,:3]*k
def frame(F):
    k=max(j for j in range(len(st)) if st[j]<=F);f=F-st[k];n=SH[k][1]*BT;o=SH[k][6]
    A=cam(k,f);Z=cam(k,min(f+.9,n-.001));px=(abs(A[3]-Z[3])+abs(A[4]-Z[4]))*W
    fast=px>12;hf=2 if px>60 else 1;ns=int(np.clip(px/6,4,90)) if fast else 3
    g=sum(np.clip(samp(k,min(f+(j/ns)*(.9 if fast else .5),n-.001),hf),0,255) for j in range(ns))/ns
    if hf==2:g=cv2.resize(g,(W,H),interpolation=cv2.INTER_CUBIC)
    # contraste, viñeta, destello en el corte, grano
    x=g/255;x=np.clip(x,0,1);x=x*(1-.22)+.22*(x*x*(3-2*x));bl=cv2.resize(cv2.GaussianBlur(cv2.resize(np.clip(x-.72,0,1),(270,480)),(0,0),14),(W,H));g=(x+bl*.5)*255*vig
    if k and f==0 and st[k]//BT in(4,14,17,26): g=g*1.25+14
    ex=SH[k][7]
    if ex.get('ps'):
        a=E(np.clip((f-5)/5,0,1))*(1-E(np.clip((f-n+8)/4,0,1)));g=over(g,'ps',a,0,-60*(1-a) if f<n/2 else 0)
    if ex.get('fin'):
        for q,(nm,t0) in enumerate((('fin1',7),('fin2',15),('fin3',22))):
            a=E(np.clip((f-t0)/8,0,1));g=over(g,nm,a,34*(1-a))
    g=g+np.random.default_rng(F).normal(0,2.2,(H,W,1)).astype(np.float32)
    return np.clip(g,0,255).astype(np.uint8)
if __name__=='__main__':
    cv2.setNumThreads(1);a,b=int(sys.argv[1]),int(sys.argv[2]);os.makedirs('f',exist_ok=True)
    L4=range(N) if len(sys.argv)<4 else [int(z) for z in sys.argv[3].split(',')]
    for F in list(L4)[a::b]: cv2.imwrite(f'f/{F:04d}.jpg',frame(F),[1,95])
