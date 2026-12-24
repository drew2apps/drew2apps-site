"""Cheese as a solid: a distance field in centimetres, sampled on a grid, turned into a mesh with colours painted from the inside out."""
import numpy as np, math
from numba import njit, prange
F=dict(fastmath=True,cache=True)
@njit(**F)
def h3(x,y,z):
    n=(x*374761393+y*668265263+z*2147483647*3+x*y*73856093)&0x7fffffff
    n=((n^(n>>13))*1274126177)&0x7fffffff
    return ((n^(n>>16))&0xffffff)/16777215.
@njit(**F)
def n3(x,y,z): # smooth noise 0..1
    a=math.floor(x);b=math.floor(y);c=math.floor(z);u=x-a;v=y-b;w=z-c;u=u*u*u*(u*(u*6-15)+10);v=v*v*v*(v*(v*6-15)+10);w=w*w*w*(w*(w*6-15)+10);i=int(a);j=int(b);k=int(c);r=0.
    for p in(0,1):
        for q in(0,1):
            for s in(0,1): r+=h3(i+p,j+q,k+s)*(u if p else 1-u)*(v if q else 1-v)*(w if s else 1-w)
    return r
@njit(**F)
def fbm(x,y,z,o):
    s=0.;a=.5;t=0.
    for i in range(o): s+=a*n3(x+i*17.3,y+i*9.1,z-i*5.7);t+=a;a*=.5;x*=2.03;y*=2.03;z*=2.03
    return s/t
@njit(**F)
def cell(x,y,z): # nearest and second nearest feature point, and the nearest one's number
    i=int(math.floor(x));j=int(math.floor(y));k=int(math.floor(z));a=9.;b=9.;n=0.
    for p in(-1,0,1):
        for q in(-1,0,1):
            for s in(-1,0,1):
                X=i+p;Y=j+q;Z=k+s;d=math.sqrt((X+h3(X,Y,Z)-x)**2+(Y+h3(X+31,Y,Z)-y)**2+(Z+h3(X,Y+57,Z)-z)**2)
                if d<a: b=a;a=d;n=h3(X,Y,Z+91)
                elif d<b: b=d
    return a,b,n
@njit(**F)
def ss(a,b,x):
    t=(x-a)/(b-a);t=0. if t<0 else 1. if t>1 else t;return t*t*(3-2*t)
@njit(**F)
def smax(a,b,k):
    if k<=0: return max(a,b)
    h=max(k-abs(a-b),0)/k;return max(a,b)+h*h*k*.25
@njit(**F)
def prof(P,n,t): # radius at height fraction t from a table
    x=t*(n-1);i=int(x);i=0 if i<0 else n-2 if i>n-2 else i;f=x-i;p0=P[max(i-1,0)];p1=P[i];p2=P[i+1];p3=P[min(i+2,n-1)]
    return p1+.5*f*(p2-p0+f*(2*p0-5*p1+4*p2-p3+f*(3*(p1-p2)+p3-p0)))
# shape numbers: 0 round with a profile, 1 box, 2 heart, 3 log, 4 pyramid
@njit(**F)
def base(x,y,z,S,P):
    k=int(S[0]);a=S[1];b=S[2];H=S[3];e=S[4];bul=S[5];dome=S[6];sag=S[7]
    if k==3:
        f=1-S[5]*(x/b);r=math.sqrt((y-a*f)**2+z*z);q=r-a*f;w=abs(x)-b;return smax(q,w,e*2)
    t=y/H;tt=0. if t<0 else 1. if t>1 else t
    if k==5: # loose curds piled in a bowl
        r=math.sqrt(x*x+z*z);bw=max(r-a*ss(-.6,4.4,y),.75-y);m=H*(1-.30*(r/a)**2+.10*(n3(x*.55+3,1.,z*.55)-.5));q=(y-m+b*.42+.10*(n3(x*1.3,5.,z*1.3)-.5))*.8 # cream first, then curds sitting in it
        if y>H+b*1.2: return max(bw,(y-H-b*.5)*.8)
        i=int(math.floor(x/b));j=int(math.floor(y/b));k2=int(math.floor(z/b))
        for p in(-1,0,1):
            for t2 in(-1,0,1):
                for w2 in(-1,0,1):
                    X=i+p;Y=j+t2;Z=k2+w2;cx=(X+.1+.8*h3(X,Y,Z))*b;cy=(Y+.1+.8*h3(X+31,Y,Z))*b;cz=(Z+.1+.8*h3(X,Y+57,Z))*b;cr=math.sqrt(cx*cx+cz*cz)
                    if cy>H*(1-.30*(cr/a)**2)+b*.05 or cr>a*.97: continue
                    R=b*(.30+.30*h3(X,Y,Z+91));e=(math.sqrt((x-cx)**2+((y-cy)*1.25)**2+(z-cz)**2)-R*(1+.45*(n3(x/b*2.1+X,y/b*2.1,z/b*2.1)-.5)))*.8
                    f=max(b*.2-abs(q-e),0.)/(b*.2);q=min(q,e)-f*f*b*.05
        return max(bw,q)
    if k==6: # thick cream, spooned
        r=math.sqrt(x*x+z*z);g=math.atan2(z,x);f=r/a;m=H*(.62+.38*math.exp(-(f*2.2)**2)+.085*math.sin(g*1.+f*11.)*ss(0.,.25,f)*(1-f*.4)+.05*(fbm(x*.5,1.,z*.5,3)-.5));return max((y-m)*.75,max(r-a*ss(-.6,4.4,y),.75-y))
    if k==0:
        r=math.sqrt(x*x+z*z);R=a*prof(P,len(P),tt)+bul*(1-(2*tt-1)**2)+sag*(1-tt)**3;R2=a*prof(P,len(P),max(tt-.01,0.));R3=a*prof(P,len(P),min(tt+.01,1.));q=(r-R)/math.sqrt(1+((R3-R2)/(.02*H))**2)
        top=y-H-dome*(1-min(1.,(r/a))**2);return smax(q,max(top,-y) if e<=0 else smax(top,-y,e),e*2)
    if k==1:
        B=bul*(1-(2*tt-1)**2)+sag*(1-tt)**3;c=S[8];X=abs(x)-a-B+c;Z=abs(z)-b-B+c;q=math.sqrt(max(X,0)**2+max(Z,0)**2)+min(max(X,Z),0)-c
        top=y-H-dome*(1-min(1.,max(abs(x)/a,abs(z)/b))**2);return smax(q,smax(top,-y,e),e*2)
    if k==4:
        f=1-S[5]*tt;q=smax(abs(x)-a*f,abs(z)-a*f,S[8]*2)/math.sqrt(1+(a*S[5]/H)**2);return smax(q,smax(y-H,-y,e),e*2)
    X=abs(x)/a;Z=-z/a+.55 # heart: two lobes and a point
    if X+Z>1: q=math.sqrt((X-.25)**2+(Z-.75)**2)-math.sqrt(2)/4
    else:
        m=.5*max(X+Z,0);q=math.sqrt(min(X*X+(Z-1)**2,(X-m)**2+(Z-m)**2));q=q if X>Z else -q
    q=q*a-S[8];return smax(q,smax(y-H,-y,e),e*2)

# rind numbers
SMOOTH,BLOOM,WASHED,ROUGH,CLOTH,BRAIN,WAX,CRUST,NONE,LEAF,WET=range(11)
@njit(**F)
def relief(x,y,z,k,amt,s,stamp,S): # how far the rind stands out, in cm
    if k==BLOOM: return amt*((fbm(x*.9+s,y*.9,z*.9,3)-.5)*1.2+(fbm(x*5,y*5+s,z*5,2)-.5)*.35)
    if k==WASHED: 
        w=1.1*fbm(x*1.3+s,y*1.3,z*1.3,2);a,b,n=cell(x*2.6+w,y*2.6-w,z*2.6+s);return amt*((fbm(x*.8+s,y*.8,z*.8,3)-.5)*1.3+(ss(0.,.4,b-a)-.7)*.28*(.3+.7*ss(.3,.62,fbm(x*.9+3,y*.9,z*.9,2))))
    if k==ROUGH or k==CRUST:
        a,b,n=cell(x*1.1+s,y*1.1,z*1.1);g=fbm(x*1.7,y*1.7+s,z*1.7,4)
        p=ss(.33,.12,a)*ss(.35,.6,n);return amt*((fbm(x*.35+s,y*.35,z*.35,2)-.5)*1.6+(g-.5)*1.5-p*(1.3 if k==CRUST else .6))
    if k==CLOTH: return amt*((fbm(x*.25+s,y*.25,z*.25,3)-.5)*2.2+(fbm(x*1.5,y*1.5+s,z*1.5,3)-.5)*.6)
    if k==BRAIN:
        w=1.5*fbm(x*1.1+s,y*1.1,z*1.1,3);a,b,n=cell((x+w)*2.7,(y+w*.7)*2.7+s,(z-w)*2.7);return amt*((ss(0.,.42,b-a)-.65)*(.75+.5*n)+(fbm(x*.6,y*.6+s,z*.6,2)-.5)*1.3)
    return amt*(fbm(x*.3+s,y*.3,z*.3,3)-.5)*2
@njit(**F)
def crack(x,y,z,k,amt,s): # the cut face: 0 knife-smooth, 1 crumbly, 2 split along the grain, 3 soft, 4 layered
    if k==1:
        a,b,n=cell(x*1.3+s,y*1.3,z*1.3);c,d,m=cell(x*3.4,y*3.4+s,z*3.4);return amt*((n-.5)*.9*ss(0,.3,b-a)+(m-.5)*.4+(fbm(x*.6,y*.6,z*.6+s,3)-.5)*1.2)
    if k==2:
        w=fbm(x*.35+s,y*.35,z*.35,3);a,b,n=cell(x*.55+w*2,y*.95+s,z*.55);c,d,m=cell(x*2.1+s,y*3.1,z*2.1);return amt*((w-.5)*2.6+(n-.5)*.9+(m-.5)*.35+(fbm(x*5,y*5,z*5+s,2)-.5)*.3)
    if k==3: return amt*((fbm(x*.7+s,y*.7,z*.7,2)-.5)*1.4)
    if k==4: return amt*((fbm(x*.55+s,y*3.4+fbm(x*.5,y*.5,z*.5,2)*2,z*.55,3)-.5)*1.9)
    if k==5: # wet shreds in cream
        w=fbm(x*.6,y*.6,z*.6+s,2)*1.8;g=(x*.6+y*.9-z*.4)*1.25+w*1.8;f=abs(g-math.floor(g)-.5)*2;return amt*((f*f*(3-2*f)-.5)*.55*ss(.3,.6,fbm(x*.9+5,y*.9,z*.9,2))+(w-.9)*1.1)
    return amt*(fbm(x*.5+s,y*.5,z*.5,2)-.5)
@njit(**F)
def vein(x,y,z,V,s,H): # 0..1 mould, for blues
    a=V[1];w=fbm(x*.45*a+s,y*.45*a,z*.45*a,3);X=x*a+w*2.4;Y=y*a-w*1.9;Z=z*a+w*1.3
    c,d,n=cell(X*.62,Y*.62+s,Z*.62);bl=n3(X*2.3+4,Y*2.3,Z*2.3)*.6+n3(X*6,Y*6+2,Z*6)*.4;line=1-ss(.0,.03+.42*bl*bl,d-c);keep=ss(.62-V[0]*.8,.8-V[0]*.8,fbm(X*.42+9,Y*.42,Z*.42+s,2))
    e,f,m=cell(X*1.05+5,Y*1.05,Z*1.05+s);r=.24+.24*(fbm(X*3,Y*3,Z*3,2)-.5);pock=ss(r+.05,r-.09,e)*(1. if m<V[0]*1.15 else 0.)
    v=max(line*keep*ss(.25,.6,fbm(X*1.8,Y*1.8,Z*1.8+s,2)),pock)
    if V[2]>0: # needles: straight channels, upright (1) or from the side (2)
        if V[2]<1.5: q=V[3];gx=x/q;gz=z/q;dx=(gx-round(gx))*q+.12*(n3(y*.5,round(gx)*3.,round(gz)*7.)-.5);dz=(gz-round(gz))*q;t=math.sqrt(dx*dx+dz*dz)
        else: q=V[3];r2=math.sqrt(x*x+z*z);g=math.atan2(z,x)*8/6.2832*2;gy=y/q;t=math.sqrt(((g-round(g))*r2*.39)**2+((gy-round(gy))*q)**2)
        v=max(v,ss(.2,.06,t)*ss(.38,.6,fbm(x*.8+s,y*.8,z*.8,2)))
    return min(v,1.)
@njit(parallel=True,**F)
def field(org,h,nx,ny,nz,S,P,rk,ra,ck,ca,s,cut,holes,V,stamp,st,E,crk,face):
    out=np.empty((nx,ny,nz),np.float32);c1,s1,c2,s2,oy,cx,cz,edge=cut
    for i in prange(nx):
        for j in range(ny):
            for k in range(nz):
                x=org[0]+i*h;y=org[1]+j*h;z=org[2]+k*h
                b=base(x,y,z,S,P)
                if E[3]>0: # thin slices, stacked a little unevenly
                    l=math.floor(y/E[3]);l=min(max(l,0.),round(S[3]/E[3])-1);dx=(n3(l*7.3,2.,s)-.5)*E[6];dz=(n3(l*5.1,9.,s)-.5)*E[6];q=max(abs(y-(l+.5)*E[3])-E[3]*.5+.012-(E[9]*ss(-S[1]*.6,-S[1]*.85,x)),max(y-S[3],-y));b=smax(base(x+dx,min(max(y,.2),S[3]-.2),z+dz,S,P),q,E[3]*.45)
                if b>3*h+ra: out[i,j,k]=b;continue
                lo=ss(0.,min(.25,S[3]*.1),y) # sits flat on the board
                d=b-relief(x,y,z,rk,ra,s,st,S)*lo
                if stamp.shape[0]>1:
                    r=math.sqrt(x*x+z*z)
                    if r>S[1]*.8 and b>-3*h:
                        u=(math.atan2(z,x)/6.283185+.5)*stamp.shape[1];v=(1-y/S[3])*stamp.shape[0];iu=(stamp.shape[1]-1-int(u))%stamp.shape[1];iv=int(v)
                        if 0<=iv<stamp.shape[0]: d-=stamp[iv,iu]*st
                if face.shape[0]>1 and y>S[3]*.7 and b>-3*h:
                    fu=int((x/S[1]*.5+.5)*face.shape[1]);fv=int((z/(S[1] if S[0]!=1 else S[2])*.5+.5)*face.shape[0])
                    if 0<=fu<face.shape[1] and 0<=fv<face.shape[0]: d-=face[fv,fu]*E[4]
                if E[1]>0: d-=E[1]*(math.sin(x*E[5])*math.sin(z*E[5])+math.sin(math.atan2(z,x)*S[1]*E[5])*math.sin(y*E[5]))*.5
                if E[7]>0:
                    aa,bb,mm=cell(x*3.1+s,y*3.1,z*3.1)
                    if mm<.72: d-=.07*ss(.5,.25,aa)
                if ck==5: tt=y/S[3];d+=.10*(.5+.5*math.sin(math.atan2(z,x)*17+2*n3(x,y,z)))*ss(.45,.62,tt)*ss(1.05,.8,tt)
                X=x-cx;Z=z-cz;w=min(X*s1-Z*c1,-X*s2+Z*c2) # inside the missing wedge when positive
                if edge>1: w=X*c1+Z*s1
                if edge>2: w=min(w,edge-2-w) # a slab taken out, one slice left standing
                if edge<0: w=y+edge
                if E[8]>0: w=min(w,(E[8]+.5*(n3(x*1.1,3.,z*1.1)-.5)*E[8]*.12-y))
                if edge!=0 and w>-3*h-ca:
                    w+=crack(x,y,z,ck,ca,s)-E[2]*max(0.,1-(2*y/S[3]-1)**2)*ss(0.,S[3]*.5,-b);d=smax(d,w,.06*ra+h*.6)
                if d<h*4 and d>-6*h:
                    for q in range(holes.shape[0]):
                        a=holes[q];e=math.sqrt((x-a[0])**2+((y-a[1])*a[4])**2+(z-a[2])**2)-a[3];
                        if e<h*3: d=smax(d,-e,a[3]*.18)
                    if E[10]>0 and (b<-.2 or S[0]==1): # pinholes and little slits
                        pk=E[11];aa,bb,mm=cell(x*pk+s,y*pk*1.5,z*pk)
                        if mm<E[10]: d=max(d,(.10+.16*mm/E[10]-aa)/pk)
                    if crk>0 and b<-.22: # small splits and gaps between curds
                        t=abs(fbm(x*.8+s*3,y*2.2,z*.8,3)-.5);d=max(d,(.012-t)*3-(1-ss(.62-crk*.3,.72-crk*.3,n3(x*.7+4,y*.7+s,z*.7)))*.4)
                    if V[0]>0 and b<-.15:
                        v=vein(x,y,z,V,s,S[3]);d=max(d,(v-.72)*V[4]*(.25+fbm(x*2.5,y*2.5,z*2.5+s,2)))
                out[i,j,k]=d
    return out
