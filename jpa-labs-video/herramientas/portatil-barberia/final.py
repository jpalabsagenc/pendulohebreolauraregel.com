# final.py carpeta modo(f|v) ... : compone base + web + textos
import cv2,numpy as np,sys,glob,json,os,subprocess
D='/tmp/claude-0/s/882319485956/scratchpad/portatil'; J=json.load(open(D+'/proj.json')); W,Hh=1080,1920
K=[f for f in range(0,222,4)]+list(range(222,330))+[f for f in range(330,449,4)]+[449]
def ss(t,a,b): x=max(0,min(1,(t-a)/(b-a))); return x*x*(3-2*x)
def lee(d,p,f,fl): 
    im=cv2.imread(f'{d}/{p}_{f:04d}_.png',fl); 
    if im is None: raise SystemExit(f'falta {d}/{p}_{f:04d}')
    return im[...,:3].astype('f4')/(65535 if im.dtype==np.uint16 else 255)
cache={}
def base(d,f):
    if (d,f) not in cache:
        if len(cache)>4: cache.pop(next(iter(cache)))
        cache[(d,f)]=lee(d,'b',f,-1)
    return cache[(d,f)]
flu={}
def flujo(d,a,b):
    if (a,b) not in flu:
        flu.clear(); g=[cv2.cvtColor(base(d,x),cv2.COLOR_BGR2GRAY)**.6 for x in(a,b)]; g=[((x-cv2.GaussianBlur(x,(0,0),9))*420+128).clip(0,255).astype('u1') for x in g]   # sin luz de baja frecuencia: los reflejos no engañan al flujo
        di=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); di.setVariationalRefinementAlpha(40.); di.setVariationalRefinementIterations(10); flu[(a,b)]=tuple(cv2.GaussianBlur(np.dstack([cv2.medianBlur(q[...,i],5) for i in(0,1)]),(0,0),3) for q in(di.calc(g[0],g[1],None),di.calc(g[1],g[0],None)))
    return flu[(a,b)]
def beauty(d,f,exacto=False):
    if f==225: f=224
    if exacto or f in K: return base(d,f)
    a=max(k for k in K if k<f); b=min(k for k in K if k>f); u=(f-a)/(b-a); A,B=base(d,a),base(d,b); fab,fba=flujo(d,a,b); h,w=A.shape[:2]; gx,gy=np.meshgrid(np.arange(w,dtype='f4'),np.arange(h,dtype='f4'))
    a1=cv2.remap(A,gx-u*fab[...,0],gy-u*fab[...,1],cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); b1=cv2.remap(B,gx-(1-u)*fba[...,0],gy-(1-u)*fba[...,1],cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    r=a1*(1-u)+b1*u; cu=np.float32([[0,0],[1280,0],[1280,800],[0,800]]); e=w/1080   # tapa: plano rígido, homografía exacta en vez de flujo
    Hs=[cv2.getPerspectiveTransform(np.float32(J[str(x)]['p'])*e,np.float32(J[str(f)]['p'])*e) for x in(a,b)]
    la,lb=[cv2.warpPerspective(I,M_,(w,h),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE) for I,M_ in((A,Hs[0]),(B,Hs[1]))]; m=tapa(f,w,h)
    r=r*(1-m)+(la*(1-u)+lb*u)*m; dk=lambda x:np.float32(J[str(x)]['dk'][:4])*e   # base del portátil: otro plano exacto (la taza queda fuera)
    Hs=[cv2.getPerspectiveTransform(dk(x),dk(f)) for x in(a,b)]; la,lb=[cv2.warpPerspective(I,M_,(w,h),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE) for I,M_ in((A,Hs[0]),(B,Hs[1]))]
    j=J[str(f)]; q=np.float32([j['dk'][0],j['dk'][1],j['dk'][2],j['fb'][0],j['fb'][1],j['dk'][4],j['dk'][5],j['dk'][6]])*e
    m=cv2.GaussianBlur(cv2.fillPoly(np.zeros((h,w),'f4'),[q.round().astype('i4')],1.),(0,0),1.6)[...,None]*(1-m)
    return r*(1-m)+(la*(1-u)+lb*u)*m
def tapa(f,w,h):
    M_=cv2.getPerspectiveTransform(np.float32([[0,0],[1280,0],[1280,800],[0,800]]),np.float32(J[str(f)]['p'])*(w/1080)); q=cv2.perspectiveTransform(np.float32([[[-30,-46],[1310,-46],[1310,862],[-30,862]]]),M_)[0]
    return cv2.GaussianBlur(cv2.fillConvexPoly(np.zeros((h,w),'f4'),q.round().astype('i4'),1.),(0,0),1.6)[...,None]
REL=[]
def relevo(d,f,b):   # al salir, el peine 3D tapa luz de la pantalla: el reflejo se va poco a poco, no de golpe
    if not REL:
        A,B=base(d,225),base(d,226); h,w=A.shape[:2]; n=1-tapa(226,w,h)
        D_=(A-B)*n; REL.append(cv2.GaussianBlur(D_,(0,0),5)/np.maximum(cv2.GaussianBlur(n[...,0],(0,0),5),.05)[...,None]*n)
    return b+REL[0]*(1-ss(f,226,250))
yy,xx=np.mgrid[0:Hh,0:W].astype('f4'); VIG=(1-.20*np.clip(((xx-540)/900)**2+((yy-960)/1350)**2,0,1))[...,None]
def escena(d,f,exacto=False):
    b0=beauty(d,f,exacto); b0=relevo(d,f,b0) if 226<=f<250 else b0
    b=cv2.resize(b0,(W,Hh),interpolation=cv2.INTER_LANCZOS4).clip(0,1); j=J[str(f)]
    if f>=236:   # el diente elegido conserva el ámbar de la web (AgX lo lleva a coral/naranja)
        q=np.float32(j['pz'])[[1,3,2,0]]; Hm=cv2.getPerspectiveTransform(np.float32([[0,0],[564,0],[564,550],[0,550]]),q); d_=cv2.perspectiveTransform(np.float32([[[76,443],[570,443],[570,503],[76,503]]]),Hm)[0]
        pol=cv2.GaussianBlur(cv2.fillConvexPoly(np.zeros((Hh,W),'f4'),d_.round().astype('i4'),1.),(0,0),1.5); st=lambda x,a,b:np.clip((x-a)/(b-a),0,1); R=b[...,2]; g_=b[...,1]/(R+1e-4)
        k=pol*st(R,.34,.55)*(1-st(g_,.76,.84))*ss(f,236,244); R2=np.minimum(R*1.06,1); n=np.stack([R2*.20,R2*.70,R2],2); b=b*(1-k[...,None])+n*k[...,None]
    web=cv2.imread(f'{D}/web/{f:04d}.jpg'); P=np.float32(j['p'])*2+np.float32([-.5,-.5]); M=cv2.getPerspectiveTransform(np.float32([[0,0],[2560,0],[2560,1600],[0,1600]]),P)
    w=cv2.resize(cv2.warpPerspective(web,M,(W*2,Hh*2),flags=cv2.INTER_LINEAR),(W,Hh),interpolation=cv2.INTER_AREA).astype('f4')/255
    if 226<=f<330: m=lee(D+'/mk','m',f,-1); c=lee(D+'/mk','w',f,-1)
    else: m=cv2.resize(cv2.fillConvexPoly(np.zeros((Hh*2,W*2),'u1'),np.round(P*16).astype('i4'),255,cv2.LINE_AA,4),(W,Hh),interpolation=cv2.INTER_AREA)[...,None].astype('f4')/255; c=0
    r=j['coc']*.36
    if r>.35: w=cv2.GaussianBlur(w,(0,0),r)
    e=w*m*.94+c*.94; hal=cv2.GaussianBlur(cv2.resize(e,(W//4,Hh//4),interpolation=cv2.INTER_AREA),(0,0),9); e=e+cv2.resize(hal,(W,Hh))*.045
    return (1-(1-b)*(1-e.clip(0,1)))*VIG
def txt(n): return cv2.imread(f'{D}/tex/t_{n}.png',-1).astype('f4')/255
TX={}
def pon(im,n,a,dy=0):
    if a<=0: return im
    if n not in TX: TX[n]=txt(n)
    t=TX[n]
    if dy: t=cv2.warpAffine(t,np.float32([[1,0,0],[0,1,dy]]),(W,Hh),flags=cv2.INTER_LINEAR)
    al=t[...,3:]*a; return im*(1-al)+t[...,:3]*al
VEN=[(-1,4.15),(4.65,9.0),(10.35,99)]
def textos(im,l,t):
    im=pon(im,'demo',1)
    for i,(a,b) in enumerate(VEN):
        e=ss(t,a,a+.45) if a>=0 else 1; s=1-ss(t,b-.3,b); im=pon(im,f'{l}_{i}',e*s,round((1-e)*22,2))
    return pon(im,'jpa',ss(t,11.3,12)*.92)
def grano(im,f): g=np.random.default_rng(f).normal(0,1,(Hh,W,1)).astype('f4'); return ((im+g*.0055).clip(0,1)*255+.5).astype('u1')
if __name__=='__main__':
    d,modo=sys.argv[1:3]
    if modo=='f': # fijos: final.py dir f frames idioma salida
        L=[]
        for q in sys.argv[3].split(','): f=int(q); L.append(grano(textos(escena(d,f,True),sys.argv[4],f/30),f))
        cv2.imwrite(sys.argv[5],np.hstack(L))
    elif modo=='v': # final.py dir v a b : tramo sin audio, dos idiomas
        a,b=int(sys.argv[3]),int(sys.argv[4]); ps={l:subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','30','-i','-','-c:v','libx264','-preset','medium','-crf','10','-threads','2','-vf','scale=out_color_matrix=bt709:out_range=tv','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',f'{D}/tr_{l}_{a:04d}.mp4'],stdin=subprocess.PIPE) for l in('es','de')}
        for f in range(a,b):
            s=escena(d,f)
            for l,p in ps.items(): p.stdin.write(grano(textos(s,l,f/30),f).tobytes())
        for p in ps.values(): p.stdin.close(); p.wait()
        print('tramo',a,b)
