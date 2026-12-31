"""Soundtrack for the Chhat film, synthesised here from nothing. 100 BPM; every cue sits on the picture's clock (film.js)."""
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve
R=48000; LEN=37.2; N=int(LEN*R); rng=np.random.default_rng(4); B=.6
mus=np.zeros((N,2)); fx=np.zeros((N,2)); rain=np.zeros((N,2)); wet=np.zeros((N,2)); tt=np.arange(N)/R
T=lambda d: np.arange(int(d*R))/R
def flt(x,lo=None,hi=None):
    if lo: x=sosfilt(butter(2,lo,'high',fs=R,output='sos'),x)
    if hi: x=sosfilt(butter(2,hi,'low',fs=R,output='sos'),x)
    return x
def put(bus,x,t,g=1.,pan=0.,rv=0.):
    i=int(round(t*R)); n=min(len(x),N-i)
    if i<0 or n<=0: return
    s=np.stack([x[:n]*np.cos((pan+1)*np.pi/4),x[:n]*np.sin((pan+1)*np.pi/4)],1)*g*1.41; bus[i:i+n]+=s
    if rv: wet[i:i+n]+=s*rv
def pluck(f,d=2.2,br=.5):   # string: harmonics that die from the top, a small bend at the start, like a santoor or a sitar's lighter cousin
    t=T(d); x=np.zeros_like(t); ph=2*np.pi*f*(t+.0009*(1-np.exp(-t*30)))
    for k in range(1,15):
        if f*k>14000: break
        x+=np.sin(ph*k*(1+.00006*k*k)+k)*(br**(k*.42))*np.exp(-t*(1.5+.9*k*(f/300)**.5))*(1 if k%5 else .35)
    x+=flt(rng.normal(size=len(t)),2500,9000)*np.exp(-t*240)*.35; return x*.42*np.minimum(1,t/.0015)
def dha(): t=T(.55); return np.sin(2*np.pi*(86*t+18*(1-np.exp(-t*16))/16))*np.exp(-t*7)*.95+np.sin(2*np.pi*392*t)*np.exp(-t*22)*.25+flt(rng.normal(size=len(t)),900,5000)*np.exp(-t*160)*.4
def na(): t=T(.25); return (np.sin(2*np.pi*415*t)+.55*np.sin(2*np.pi*830*t)+.35*np.sin(2*np.pi*1262*t))*np.exp(-t*24)*.5+flt(rng.normal(size=len(t)),1500,8000)*np.exp(-t*190)*.5
def te(): t=T(.09); return flt(rng.normal(size=len(t)),700,3600)*np.exp(-t*75)*.8
def ge(): t=T(.7); f=70+34*np.exp(-t*3)*np.sin(np.pi*np.clip(t/.3,0,1)); return np.sin(2*np.pi*np.cumsum(f)/R)*np.exp(-t*5)*.9
def peg(): t=T(.12); return flt(rng.normal(size=len(t)),1800,9000)*(np.exp(-t*220)+.7*np.exp(-np.abs(t-.028)*420))+np.sin(2*np.pi*1350*t)*np.exp(-t*90)*.5
def swish(d=.42,lo=500,hi=4200): t=T(d); return flt(rng.normal(size=len(t)),lo,hi)*np.sin(np.pi*(t/d)**.6)**2*.5
def thunder(d=4.5): t=T(d); n=flt(rng.normal(size=len(t)),28,150); e=np.zeros_like(t); 
def rumble(d,crack=1.):
    t=T(d); e=np.exp(-t*1.1)*(1-np.exp(-t*30)); m=1+.6*np.sin(2*np.pi*1.7*t+1)*np.sin(2*np.pi*3.1*t); return (flt(rng.normal(size=len(t)),30,170)*7*e*m+flt(rng.normal(size=len(t)),250,2600)*np.exp(-t*7)*crack*(1-np.exp(-t*60)))*.55
S=146.83; r=lambda s: S*2**(s/12)     # raga Desh: Sa Re Ma Pa Ni up, komal ni on the way down
SA,RE,GA,MA,PA,DH,nk,NI=0,2,4,5,7,9,10,11
env=lambda a,b,fi,fo: (np.clip((tt-a)/fi,0,1)*np.clip((b-tt)/fo,0,1))[:,None]
# drone
dr=np.zeros(N)
for i,(s,g) in enumerate(((PA-12,.7),(SA,1.),(SA,1.),(SA-12,1.1))):
    q=i*.6
    while q<LEN-1:
        x=pluck(r(s),3.4,.72)*g; k=int(q*R); n=min(len(x),N-k); dr[k:k+n]+=x[:n]; q+=2.4
dr2=np.stack([dr,np.roll(dr,480)],1); mus+=dr2*.16*(env(0,4.35,.02,.1)+env(10.8,20.6,.05,.25)*.9+env(27.0,LEN,1.,1.0)*1.1)
# music
def tune(t0,notes,g,oct=12,rv=.5,d=2.2,br=.5,step=B/2):
    for k,(p,s,*a) in enumerate(notes): put(mus,pluck(r(s+oct),d,br),t0+p*step,g*(a[0] if a else 1.),.22*(-1)**k,rv)
A=[(0,SA),(1,RE),(2,MA),(3,PA,1.1),(5,MA,.7),(6,PA),(7,NI),(8,SA+12,1.2),(10,nk,.9),(11,DH,.7),(12,PA,1.),(13,MA,.7)]
tune(0,A,.34)
put(mus,pluck(r(GA+12),1.2),4.2,.0)
for q,s,g in ((8.45,SA,.8),(8.6,MA,.8),(8.75,PA,.9),(8.9,NI,1.)): put(mus,pluck(r(s+12),1.4),q,.3*g,0,.5)      # she looks up
for q,s in ((9.6,GA),(9.75,RE)): put(mus,pluck(r(s+12),1.),q,.3,0,.4)                                               # and shrugs
put(mus,te(),9.6,.5); put(mus,dha(),10.35,.5,0,.2); put(mus,na(),10.5,.4); put(mus,na(),10.65,.45)
def groove(a,b,g,full=1):
    q=a; i=0
    P=[(dha,1.),(te,.35),(na,.6),(te,.3),(ge,.8),(na,.55),(te,.35),(na,.7)]
    while q<b-.02:
        f,k=P[i%8]; put(mus,f(),q+rng.normal()*.002,g*k*(1+.06*rng.normal()),.12*(-1)**i,.12)
        if full and i%2: put(mus,te(),q+.15,g*.2,-.25)
        q+=B/2; i+=1
groove(10.8,20.4,.62)
M=[(0,PA),(1,NI),(2,SA+12,1.1),(3,RE+12),(4,SA+12,.8),(5,NI,.8),(6,PA,.9),(7,MA,.7)]; M2=[(0,RE+12),(1,MA+12,1.1),(2,GA+12),(3,RE+12),(4,SA+12,1.),(5,nk,.8),(6,DH,.8),(7,PA)]
for i,ph in enumerate((M,M2,M,M2)): tune(10.8+i*2.4,ph,.21,12,.3,1.3,.45)
for i in range(16): put(mus,pluck(r((SA,PA-12,MA-12,PA-12)[(i//4)%4]-(0 if (i//4)%4==0 else 0)-12),1.,.6),10.8+i*B,.33)
# pegs and washing: each one a step higher
UP=[SA,RE,MA,PA,NI,SA+12,RE+12]
for i,s in enumerate(UP): q=12+i*1.2; put(fx,peg(),q-.02,.75,-.2+.06*i,.15); put(fx,swish(),q+.02,.5,.1); put(mus,pluck(r(s+24),1.6,.4),q,.2,.25,.7)
for i in range(12): put(fx,te(),19.55+i*.0667+.03,.35+.02*i,.2); put(fx,flt(peg(),3000),19.55+i*.0667+.03,.12)
# the phone
def buzz(d): t=T(d); return (np.sign(np.sin(2*np.pi*148*t))*.5+np.sin(2*np.pi*74*t))*(.8+.2*np.sin(2*np.pi*37*t))*np.minimum(1,np.minimum(t,d-t)/.012)
b1=flt(buzz(.32),90,1500); put(fx,b1,4.2,.34,.35,.1); put(fx,b1,4.62,.34,.2,.1); put(fx,flt(buzz(.5),90,1700),4.86,.5,.05,.12)
def bell(f,d=1.6): t=T(d); return sum(np.sin(2*np.pi*f*k*t)*g*np.exp(-t*e) for k,g,e in ((1,1,4),(2.01,.45,6),(3.02,.22,9),(5.4,.1,15)))*.4*np.minimum(1,t/.002)
def alert(t,g): put(fx,bell(r(PA+24)),t,g,-.1,.5); put(fx,bell(r(SA+36)),t+.15,g,.1,.5)
put(fx,swish(.4,300,2400),5.4,.4); alert(5.62,.62); put(fx,te(),6.0,.25)
# weather
n2=lambda lo,hi: np.stack([flt(rng.normal(size=N),lo,hi) for _ in 'lr'],1)
gust=(.6+.4*np.sin(2*np.pi*.19*tt)*np.sin(2*np.pi*.31*tt+1))[:,None]; air=n2(180,700); fx+=air*gust*(.018*env(0,12,.05,2)+.05*np.clip((tt-11)/10,0,1)[:,None]**2*env(11,27,.5,1.)+.10*env(22.8,25.4,.1,.6))
q=.35
while q<11: 
    k=T(rng.uniform(.05,.11)); x=np.sin(2*np.pi*(rng.uniform(2700,4300)*k+rng.choice([-1,1])*4000*k*k))*np.sin(np.pi*k/k[-1])
    for j in range(rng.integers(1,4)): put(fx,x,q+j*.13,.022,rng.uniform(-.8,.8),.6)
    q+=rng.uniform(.5,1.5)
put(fx,flt(rumble(3.4,.0),None,140),14.6,.35,.5,.2); put(fx,flt(rumble(3.2,.1),None,260),18.0,.45,.3,.2)
wash=n2(500,9000); body=n2(140,900); drops=np.zeros((N,2))
for _ in range(5200):
    t0=rng.uniform(26.7,LEN-.1); f=rng.uniform(700,3400); x=T(.03); 
    y=np.sin(2*np.pi*(f*x+f*9*x*x))*np.exp(-x*170)*rng.uniform(.2,1)**3; i=int(t0*R); n=min(len(y),N-i); p=rng.uniform(0,1); drops[i:i+n,0]+=y[:n]*p; drops[i:i+n,1]+=y[:n]*(1-p)
near=(np.clip((tt-26.65)/.3,0,1)*(1-.55*np.clip((tt-27.5)/.8,0,1)))[:,None]; far=env(20.4,22.8,.03,.02)*(.55+.45*np.clip((tt-21.3)/.35,0,1))[:,None]; dist=(np.clip((tt-16)/10,0,1)**2*(tt<26.7)*((tt<20.4)|(tt>22.8)))[:,None]
rain+=(wash*.095+body*.07)*near+(wash*.10+body*.09)*far*.9+(body*.055+wash*.012)*dist*(1-.6*env(23.6,25.2,.2,.1)); rain+=drops*.32*near; fo=np.clip((LEN-tt)/1.1,0,1)[:,None]**1.5; rain*=fo
# next door
put(fx,rumble(3.,.8),21.55,.75,-.15,.35); put(fx,swish(.5,250,2200),21.6,.8)
for i,s in enumerate((SA+12,NI,nk,DH,PA+0,MA)): put(mus,pluck(r(s+12),1.1,.5),21.75+i*.09,.22,0,.4)
# the last sock: almost nothing, then one snap
for q in (22.8,23.4): put(mus,ge(),q,.42,0,.3)
put(fx,peg(),23.98,1.15,-.1,.5); put(mus,pluck(r(SA+36),2.6,.45),24.0,.3,0,1.); put(fx,swish(.35),24.05,.5)
roll=25.2; i=0
while roll<26.38: put(mus,(na if i%2 else dha)(),roll,.26+.32*(roll-25.2)/1.2,.15*(-1)**i,.15); roll+=.15 if roll<25.8 else .1; i+=1
put(mus,dha(),26.4,.8,0,.3); put(mus,ge(),26.4,.6)
put(fx,rumble(5.,1.4),26.68,1.05,0,.4)
# chai
W=[(0,SA),(2,RE,.8),(3,MA,.9),(4,PA,1.1),(7,MA,.7),(8,GA,.9),(9,RE,.8),(10,NI-12,.8),(12,SA,1.1)]
tune(27.6,W,.36,12,.8,3.2,.55); put(mus,ge(),27.6,.4,0,.3); put(mus,ge(),30.,.35,0,.3); put(mus,na(),31.95,.25); put(mus,na(),32.1,.3); put(mus,na(),32.25,.35)
x=T(.34); put(fx,flt(rng.normal(size=len(x)),1200,5200)*np.sin(np.pi*x/x[-1])**2*(.7+.3*np.sin(2*np.pi*46*x)),29.1,.13,-.1)
# name
put(mus,dha(),32.7,.8,0,.35)
for i,s in enumerate((SA-12,PA-12,SA,PA,SA+12,GA+12,SA+24)): put(mus,pluck(r(s+12 if i else s+12),4.2,.6),32.7+i*.045,.30,(-.4+.13*i),.9)
put(fx,swish(.4,300,2400),33.35,.35); alert(33.75,.3); tune(34.2,[(0,PA),(1,NI),(2,SA+12,1.1)],.26,12,.9,3.,.5)
ir=T(1.9); I=np.stack([flt(rng.normal(size=len(ir)),250,5200)*np.exp(-ir*3.4) for _ in 'lr'],1); I/=np.sqrt((I**2).sum(0)); rv=np.stack([fftconvolve(wet[:,c],I[:,c])[:N] for c in (0,1)],1)
hold=1-.0*tt; mix=mus*.8+fx*.8+rain+rv*.30; mix*=np.clip((LEN-.02-tt)/.7,0,1)[:,None]
mix=mix/np.abs(mix).max()*1.9; mix=np.tanh(mix)*.8; wavfile.write('/tmp/chhat-film/chhat.wav',R,(mix*32767).astype(np.int16))
for a,b,l in ((0,4.2,'sunny'),(5.6,8.4,'phone'),(10.8,20.4,'groove'),(20.4,21.5,'next door'),(21.6,22.8,'hit'),(22.8,23.95,'sock wait'),(24.2,25.1,'after snap'),(26.7,27.5,'rain hits'),(28,32,'chai'),(33,36,'end')):
    x=mix[int(a*R):int(b*R)]; print(f'{l:11s} rms {20*np.log10(np.sqrt((x**2).mean())+1e-9):6.1f} dB  peak {20*np.log10(np.abs(x).max()):6.1f}')
