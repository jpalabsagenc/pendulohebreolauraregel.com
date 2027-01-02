# Música propia, generada por código para este reel: teclas suaves, bajo y escobilla. 80 BPM, 5 compases de 3 s.
import numpy as np,wave
sr=48000;T=15;n=sr*T;L=np.zeros(n+sr*4);R=np.zeros(n+sr*4);rg=np.random.default_rng(11);b=.75
def put(x,at,g=1,p=0): i=int(at*sr);L[i:i+len(x)]+=x*g*(1-max(0,p));R[i:i+len(x)]+=x*g*(1+min(0,p))
def fl(x,lo,hi): F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/sr);return np.fft.irfft(F*((f/lo)**4/(1+(f/lo)**4))**.5/(1+(f/hi)**4)**.5,len(x))
tt=lambda d:np.arange(int(d*sr))/sr
hz=lambda m:440*2**((m-69)/12)
def rhodes(m,d,v=1):
    t=tt(d+.8);f=hz(m);x=np.sin(2*np.pi*f*t+(.9*v)*np.exp(-t*3.2)*np.sin(2*np.pi*f*t))+.16*np.sin(2*np.pi*f*7*t)*np.exp(-t*24)*v
    return x*np.exp(-t*1.15)*np.minimum(1,t/.006)*np.clip((d+.8-t)/.7,0,1)*(1+.10*np.sin(2*np.pi*4.3*t))
A=[(38,(60,64,65,69)),(43,(59,64,65,69)),(36,(59,62,64,67)),(45,(55,60,64,71)),(38,(60,64,65,69))]
for k,(r,ch) in enumerate(A):
    at=k*3
    for j,m in enumerate(ch): put(rhodes(m,2.6,.9),at+.012*j,.085,(-.35,.1,-.1,.35)[j]); put(rhodes(m,1.0,.6),at+1.875+.01*j,.045,(.3,-.1,.1,-.3)[j])
    for q,g,m in((0,1,r),(1.5,.7,r),(2.625,.5,r+7)):
        t=tt(1.1);put((np.sin(2*np.pi*hz(m)*t)+.25*np.sin(4*np.pi*hz(m)*t))*np.exp(-t*2.4)*np.minimum(1,t/.01)*np.clip((1.1-t)*8,0,1),at+q,.20*g)
for at,m in((1.5,76),(1.875,74),(2.25,72),(4.5,71),(5.25,74),(7.5,79),(8.25,76),(8.625,74),(12.75,77),(13.5,76)): put(rhodes(m,1.2,.5),at,.05,.2);put(rhodes(m,1.0,.3),at+.375,.018,-.4)
for i in range(4,20):
    at=i*b;t=tt(.3)
    if i%4 in(0,2) : put(np.sin(2*np.pi*(46*t+4*(1-np.exp(-t*30))))*np.exp(-t*12),at,.30)
    if i%4 in(1,3): x=fl(rg.normal(0,1,len(t)),1200,6000);put(x*np.exp(-t*20),at,.045,.1)
    for h in(0,.56): t2=tt(.08);put(fl(rg.normal(0,1,len(t2)),6000,12000)*np.exp(-t2*60),at+h*b,.022,-.2)
# sonidos de la escena: toque al elegir hora, aire al salir el peine, madera al posarse
t=tt(.05);put(np.sin(2*np.pi*1300*t)*np.exp(-t*130)+.5*fl(rg.normal(0,1,len(t)),900,5000)*np.exp(-t*220),6.8,.16)
t=tt(1.7);x=fl(rg.normal(0,1,len(t)),250,1500);put(x*np.sin(np.pi*(t/1.7)**.7)**2,7.5,.10,-.1)
def toque(at,g): t=tt(.16);put((np.sin(2*np.pi*310*t)+.6*np.sin(2*np.pi*760*t)*np.exp(-t*30))*np.exp(-t*48)+.5*fl(rg.normal(0,1,len(t)),400,4500)*np.exp(-t*110),at,g,-.05)
toque(CON:=float(__import__('sys').argv[1]),.17);toque(CON+.11,.06)
s=np.stack([L[:n],R[:n]],1);k=rg.normal(0,1,n)*.0009;s+=k[:,None];t=np.arange(n)/sr;s*=(np.minimum(1,t/.03)*np.clip((T-t)/1.1,0,1))[:,None]
s=np.tanh(s*1.6);s*=.84/abs(s).max();w=wave.open('musica.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((s*32767).astype('<i2').tobytes())
