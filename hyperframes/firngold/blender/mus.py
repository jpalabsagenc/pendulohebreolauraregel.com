import numpy as np, wave
from numpy.random import default_rng
sr=48000; T=19.5; n=int(sr*T); t=np.arange(n)/sr; L=np.zeros(n); R=np.zeros(n); rg=default_rng(3); bpm=100; b=60/bpm
def put(x,at,g=1,pan=0):
    i=int(at*sr); 
    if i>=n: return
    x=x[:n-i]; L[i:i+len(x)]+=x*g*(1-max(0,pan)); R[i:i+len(x)]+=x*g*(1+min(0,pan))
def lp(x,fc):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/sr); return np.fft.irfft(X/(1+(f/np.maximum(fc,1))**4)**.5,len(x))
def saw(f,d,det=(0,)):
    tt=np.arange(int(d*sr))/sr; s=0
    for c in det:
        ff=f*2**(c/1200); ph=rg.random()
        for k in range(1,int(min(30,9000/ff))+1): s=s+np.sin(2*np.pi*k*(ff*tt+ph))/k
    return s/len(det)
hz=lambda m:440*2**((m-69)/12)
prog=[(45,(57,60,64,67)),(41,(53,57,60,64)),(48,(55,60,64,67)),(43,(55,59,62,66))]
bar=4*b
for k in range(int(T/bar)+1):
    r,ch=prog[k%4]; at=k*bar
    for m in ch:
        x=lp(saw(hz(m),bar+.4,(-9,0,8)),1100); e=np.minimum(1,np.arange(len(x))/sr/.25)*np.minimum(1,(len(x)-np.arange(len(x)))/sr/.4); put(x*e,at,.055,(m%3-1)*.3)
    for s in range(16):
        x=lp(saw(hz(r-12+(12 if s%4==2 else 0)),b/4*.95),620); x*=np.exp(-np.arange(len(x))/sr*9); put(x,at+s*b/4,.30 if at+s*b/4>1.2 else .16)
    if at>=2*b:
        for s in range(8):
            m=ch[[0,2,1,3,2,1,3,2][s]]+12; x=lp(saw(hz(m),.5,(-5,5)),2600)*np.exp(-np.arange(int(.5*sr))/sr*7); 
            for q,g in((0,.07),(.375*b*2,.035),(.75*b*2,.018)): put(x,at+s*b/2+q,g,(-.4,.4)[s%2])
for i in range(int(T/b)+1):
    at=i*b
    if at<1.1: continue
    tt=np.arange(int(.35*sr))/sr; put(np.sin(2*np.pi*(48*tt+9*(1-np.exp(-tt*28))))*np.exp(-tt*9),at,.55)
    if i%2:
        x=rg.standard_normal(int(.3*sr)); x=x-lp(x,900); tt=np.arange(len(x))/sr; put(lp(x,7000)*np.where(tt<.17,np.exp(-tt*6),np.exp(-1.02-(tt-.17)*45)),at,.16); put(np.sin(2*np.pi*185*tt)*np.exp(-tt*22),at,.2)
    for h in(0,.5): x=rg.standard_normal(int(.06*sr)); x=x-lp(x,6500); put(x*np.exp(-np.arange(len(x))/sr*70),at+h*b,.07,.2)
duck=np.ones(n)
for i in range(int(T/b)+1):
    k=int(i*b*sr); 
    if i*b>1.1: m=min(n-k,int(.25*sr)); duck[k:k+m]*=.62+.38*np.linspace(0,1,m)
L*=duck; R*=duck
# efectos
def ruido(d,f1,f2): x=rg.standard_normal(int(d*sr)); return lp(x,f2)-lp(x,f1)
def whoosh(at,d=.6,g=.12): x=ruido(d,300,2600); e=np.sin(np.pi*np.linspace(0,1,len(x)))**2; put(x*e,at,g)
for a in(1.1,7.4,13.2,15.7): whoosh(a)
def golpe(at,g=.5): tt=np.arange(int(.18*sr))/sr; put(np.sin(2*np.pi*85*tt)*np.exp(-tt*30)+lp(rg.standard_normal(len(tt)),1500)*np.exp(-tt*55)*.5,at,g)
golpe(4.72,.35); golpe(7.42,.6)
x=ruido(1.2,200,1400); put(x*np.sin(np.pi*np.linspace(0,1,len(x))),11.3,.06)
for i in range(18):
    a=6.95+i*.485
    if a<15.0: x=ruido(.07,350,3200); put(x*np.exp(-np.arange(len(x))/sr*55),a,.13,(-.15,.15)[i%2])
for a in(1.55,10.55,15.55,17.15,18.3): x=ruido(.02,1500,8000); put(x*np.exp(-np.arange(len(x))/sr*260),a,.3)
s=np.stack([L,R],1); s*=np.minimum(1,(T-t)/.8)[:,None]*np.minimum(1,t/.02)[:,None]; s=np.tanh(s*1.3); s/=abs(s).max()/.9
w=wave.open('/tmp/claude-0/s/882319485956/scratchpad/web3/mus.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((s*32767).astype('<i2').tobytes())
