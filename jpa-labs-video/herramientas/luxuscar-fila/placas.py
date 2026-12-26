# Placa negra con el logo del cliente, encajada en perspectiva en cada foto y seguida en la toma en fila.
import cv2,numpy as np
from PIL import Image
def placa(asp,solo_texto=False):
    H=240;W=int(H*asp)
    y=np.linspace(1,0,H)[:,None,None];p=np.ones((H,W,3),'f4')*(13+15*y)
    cv2.rectangle(p,(5,5),(W-6,H-6),(92,96,100),4)
    lg=Image.open('/home/user/pendulohebreolauraregel.com/jpa-labs-video/public/luxuscar/logo.png').convert('RGBA');lg=lg.crop(lg.getchannel('A').point(lambda v:255 if v>30 else 0).getbbox())
    k=min((W-44)/lg.width,(H-30)/lg.height);lg=lg.resize((int(lg.width*k),int(lg.height*k)),Image.LANCZOS)
    a=np.array(lg).astype('f4');x0=(W-lg.width)//2;y0=(H-lg.height)//2
    al=a[...,3:]/255;z=p[y0:y0+lg.height,x0:x0+lg.width];z[:]=z*(1-al)+np.clip(a[...,2::-1]*1.12,0,235)*al
    m=np.zeros((H,W),'f4');r=16;cv2.rectangle(m,(r,0),(W-r,H),1,-1);cv2.rectangle(m,(0,r),(W,H-r),1,-1)
    for c in((r,r),(W-r,r),(r,H-r),(W-r,H-r)):cv2.circle(m,c,r,1,-1)
    return p,m
def pon(im,q,luz=1.,bl=.5):
    q=np.array(q,'f4');w=np.linalg.norm(q[1]-q[0]);h=np.linalg.norm(q[3]-q[0]);p,m=placa(w/h)
    S=3;H,W=im.shape[:2];x0,y0=np.maximum(np.floor(q.min(0)).astype(int)-4,0);x1=min(int(q[:,0].max())+5,W);y1=min(int(q[:,1].max())+5,H)
    P=p.shape;d=cv2.getPerspectiveTransform(np.array([[0,0],[P[1],0],[P[1],P[0]],[0,P[0]]],'f4'),((q-[x0,y0])*S).astype('f4'))
    sg=max(P[1]/(w*S)/2.2,.01);pre=cv2.GaussianBlur(np.dstack([p,m*255]).astype('f4'),(0,0),sg)
    o=cv2.warpPerspective(pre,d,((x1-x0)*S,(y1-y0)*S),flags=cv2.INTER_LINEAR);o=cv2.resize(o,(x1-x0,y1-y0),interpolation=cv2.INTER_AREA)
    o=cv2.GaussianBlur(o,(0,0),bl);a=np.clip(o[...,3:]/255,0,1);z=im[y0:y1,x0:x1].astype('f4')
    im[y0:y1,x0:x1]=np.clip(z*(1-a)+o[...,:3]*luz*np.where(a>0,1,0)*a,0,255);return im
R=lambda a,b,c,d:[(a,b),(c,b),(c,d),(a,d)]
o=lambda L:[(x+480,y+1150) for x,y in L]
Q={'11':R(477,1275,603,1314),'21':R(458,1227,622,1265),'31':R(466,1292,614,1336),'41':R(470,1247,611,1289),
'14':R(437,1266,641,1321),'24':R(437,1309,643,1364),'34':R(426,1257,654,1313),'44':R(435,1188,646,1237),
'32':o([(438,250),(632,264),(630,320),(436,303)]),'12':o([(420,317),(690,366),(687,449),(415,396)]),'22':o([(152,207),(561,279),(551,371),(149,296)]),'42':o([(474,217),(712,224),(710,298),(471,288)])}
if __name__=='__main__':
    T=[]
    for n,q in Q.items():
        im=cv2.resize(cv2.imread(f'img/s{n}.png'),(1080,1920),interpolation=cv2.INTER_AREA).astype('f4');pon(im,q);cv2.imwrite(f'img2/s{n}.png',im)
        cx=int(np.clip(np.mean([p[0] for p in q]),300,780));cy=int(np.mean([p[1] for p in q]));T.append(im[cy-130:cy+130,cx-300:cx+300])
    T.append(T[0]*0);cv2.imwrite('p1.jpg',np.vstack([np.hstack(T[i:i+3]) for i in range(0,12,3)]))
