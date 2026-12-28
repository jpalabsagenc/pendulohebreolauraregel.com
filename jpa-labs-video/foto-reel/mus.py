import numpy as np,wave
sr=48000;B=.5;D=16.0;n=int(sr*D);L=np.zeros(n+sr*3);R=np.zeros(n+sr*3);rg=np.random.default_rng(4)
def add(t,s,g=1,p=0):
    i=int(t*sr);s=s[:max(0,len(L)-i)];L[i:i+len(s)]+=s*g*(1-max(p,0));R[i:i+len(s)]+=s*g*(1+min(p,0))
T=lambda d:np.arange(int(d*sr))/sr
def filt(x,lo,hi):
    F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/sr);return np.fft.irfft(F/(1+(f/hi)**4)*((f/lo)**4/(1+(f/lo)**4)),len(x))
def kick():t=T(.42);return np.sin(2*np.pi*(48*t+7.5*(1-np.exp(-t*34))))*np.exp(-t*8)+.25*rg.normal(0,1,len(t))*np.exp(-t*400)
def b808(f,d,f2=None):
    t=T(d);fr=np.full(len(t),f*1.)
    if f2:fr=f+(f2-f)*np.clip((t-d*.55)/(d*.25),0,1)
    s=np.sin(2*np.pi*np.cumsum(fr)/sr);return np.tanh(2.4*s)*np.minimum(1,t*300)*np.exp(-t*1.3)*np.clip((d-t)*40,0,1)
def clap():t=T(.3);x=filt(rg.normal(0,1,len(t)),900,7000);return x*(np.exp(-t*22)+.6*np.exp(-((t-.012)/.003)**2)+.5*np.exp(-((t-.024)/.003)**2))
def hat(d=.05):t=T(max(d,.05)+.03);return filt(rg.normal(0,1,len(t)),7500,16000)*np.exp(-t/d*2.4)
def bell(f):t=T(.55);m=np.sin(2*np.pi*f*2.01*t)*1.6*np.exp(-t*9);return np.sin(2*np.pi*f*t+m)*np.exp(-t*7)*np.minimum(1,t*600)
def whoosh(d=.42):
    t=T(d);x=rg.normal(0,1,len(t));u=t/d;out=np.zeros_like(x)
    for c,h in((500,1500),(1500,4000),(3500,9000)):out+=filt(x,c,h)*np.exp(-((u-.55-(c/20000))/.2)**2)
    return out
def boom():t=T(1.6);return np.sin(2*np.pi*(34*t+5*(1-np.exp(-t*9))))*np.exp(-t*2.6)+.4*filt(rg.normal(0,1,len(t)),60,900)*np.exp(-t*7)
nt=lambda k:440*2**((k-69)/12)
# acordes menores, colchón oscuro
for s,r in((0,38),(4,38),(8,34),(12,36),(16,38),(20,34),(24,36),(26,38)):
    d=(4 if s<24 else 2 if s==24 else 6)*B;t=T(d+.3)
    p=sum(np.sin(2*np.pi*nt(r+12+q)*t*(1+e))+.3*np.sin(4*np.pi*nt(r+12+q)*t) for q in(0,7,15) for e in(-.0025,.0025));add(s*B,p*np.minimum(1,t*3)*np.clip((d+.3-t)*4,0,1),.028)
mel=[62,65,69,65,74,69,65,60];
for i in range(64):
    b=i/2
    if b>=26:break
    if b>=1:add(b*B,bell(nt(mel[i%8]+(12 if 16<=b else 0)-(4 if 8<=b%16<12 else 0))),.10 if i%2 else .14,(-1)**i*.35)
bs=[(4,38,1.5,None),(6,38,1,41),(7,36,1,None),(8,34,1.5,None),(10,34,1,None),(11,36,2,None),(13,36,1,38),(16,38,1.5,None),(18,38,1,41),(19,36,1,None),(20,34,1.5,None),(22,34,1,None),(23,36,1,None),(24,36,2,38),(26,26+12,3,None)]
for b,k,d,g in bs:add(b*B,b808(nt(k-0),d*B,nt(g) if g else None),.34)
for b in [4,5.5,6,7.5,8,9.5,10,11,12,13.5,16,17.5,18,19,20,21.5,22,23,24,25,26,28,30]:add(b*B,kick(),.62)
for b in range(5,30,2):
    if b not in(15,27):add(b*B,clap(),.42)
for i in range(16,104):
    b=i/4
    if 14<=b<16:continue
    add(b*B,hat(.03 if i%2 else .05),.16 if i%4==2 else .09,.2*(-1)**i)
for b in(7.75,7.875,13.75,13.875,19.75,19.875,23.67,23.83):add(b*B,hat(.025),.13)
for b in(4,6,8,11,12,13,16,18,19,20,22,23,24,26):add(b*B-.24,whoosh(),.30,.3*(-1)**b)
# golpe de faros, subida y remates
for b in(4/15,10/15):
    t=T(.12);add(b*B,filt(rg.normal(0,1,len(t)),1500,9000)*np.exp(-t*90)+.5*np.sin(2*np.pi*95*t)*np.exp(-t*40),.5)
for b,g in((0,.35),(4,.75),(16,.7),(26,.95)):add(b*B,boom(),g)
t=T(1.);add(3*B-.0,filt(rg.normal(0,1,len(t)),1200,9000)[:int(.5*sr)]*(np.arange(int(.5*sr))/(.5*sr))**2,.22)
t=T(1.);add(14*B,filt(rg.normal(0,1,len(t)),1500,9000)*t**2,.2)
x=np.stack([L,R],1)
# eco corto de sala
for dl,g in((.031,.13),(.047,.11),(.071,.08),(.25,.07)):
    k=int(dl*sr);x[k:]+=x[:-k,::-1]*g
x=x[:n];x=np.tanh(x*1.25);x[-int(.5*sr):]*=np.linspace(1,0,int(.5*sr))[:,None]**1.5
w=wave.open('mus.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((x/abs(x).max()*.89*32767).astype('<i2').tobytes())
