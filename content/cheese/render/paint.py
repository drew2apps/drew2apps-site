import numpy as np, math
from numba import njit, prange
from field import *
@njit(**F)
def mx(a,b,t): return a+(b-a)*t
@njit(parallel=True,**F)
def paint(v,S,P,rk,ra,s,Rc,Pc,th,near,V,Vc,Bits,Coat,kind,stamp,ash,wrap,E,face,fc,holes,Sc):
    # Rc: 4 rind colours, Pc: centre, near the rind. returns colour, and (roughness, how much light passes through, bump size, sheen)
    n=v.shape[0];C=np.empty((n,4),np.float32);M=np.empty((n,4),np.float32)
    for q in prange(n):
        x=v[q,0];y=v[q,1];z=v[q,2];rv=relief(x,y,z,rk,ra,s,0,S)*ss(0.,min(.25,S[3]*.1),y);d=-base(x,y,z,S,P)+rv;rv=min(max(rv/(ra+1e-6),-1.),1.)
        big=fbm(x*.22+s,y*.22,z*.22,3);mid=fbm(x*.9,y*.9+s,z*.9,4);fine=fbm(x*4.5,y*4.5,z*4.5+s,3)
        side=ss(S[3]*.02,S[3]*.15,y)*ss(S[3]*.02,S[3]*.15,S[3]-y)
        a=ss(.38,.62,big*.55+mid*.45);b=ss(.55,.72,mid*.6+fine*.4);c=ss(.5,.68,fbm(x*.55+7,y*.55,z*.55+s,4))
        ro=.6;sb=.25;bu=1.;sh=0.;r0=0.;r1=0.;r2=0.
        dust=0.
        if rk==BLOOM: a*=.55;b*=.25;c=c*c*ss(.52,.74,fbm(x*1.7,y*1.7+s,z*1.7,4))*.9*(.35+.65*side+.3*ss(.47,.6,big));ro=.95;sh=.35;bu=.5;sb=.35
        elif rk==WASHED: b*=.6;c*=.45;ro=.5-.12*fine;bu=.5;sb=.45;dust=.12*ss(.56,.74,fbm(x*1.3+3,y*1.3,z*1.3+s,4))
        elif rk==ROUGH or rk==CRUST: ro=.86;bu=1.6;sb=.12;e,f,m=cell(x*1.1+s,y*1.1,z*1.1);pit=ss(.33,.1,e)*ss(.35,.6,m);dust=.55*ss(.5,.72,fbm(x*.8+5,y*.8,z*.8+s,5))
        elif rk==CLOTH: fi=fbm(x*2.6,y*2.6+s,z*2.6,4);a=ss(.3,.7,fi*.6+big*.4);b=ss(.5,.75,fbm(x*3.4+9,y*3.4,z*3.4,3));c=ss(.45,.75,fbm(x*1.5+7,y*1.5,z*1.5+s,4)*.6+fi*.4)*.8;ro=.92;bu=1.1;sb=.1;dust=.3*ss(.42,.75,fbm(x*1.1+5,y*1.1,z*1.1+s,5))
        elif rk==BRAIN: ro=.85;bu=.6;sb=.3;sh=.2;w=1.5*fbm(x*1.1+s,y*1.1,z*1.1,3);e,f,m=cell((x+w)*2.7,(y+w*.7)*2.7+s,(z-w)*2.7);b=b*.5+.2*(1-ss(0.,.42,f-e))
        elif rk==WAX: a*=.35;b*=.12;c*=.2;ro=.42+.1*mid;bu=.3;sb=.3
        elif rk==SMOOTH: a*=.7;b*=.4;c*=.45;ro=.5;bu=.45;sb=.25
        elif rk==WET or rk==NONE: a*=.5;b*=.2;c=0.;ro=.24 if rk==WET else .46;bu=.3;sb=.7
        o=np.zeros(3)
        for i in range(3):
            r=mx(mx(mx(Rc[0,i],Rc[1,i],a),Rc[2,i],b*.8),Rc[3,i],c)
            if rk==ROUGH or rk==CRUST: r*=1-.45*pit
            r=mx(r,(.62,.59,.52)[i],dust);o[i]=r*(1.+(.24*(fine-.5)+.3*rv)*(.35 if rk in(BLOOM,NONE,WET,WAX) else 1.))
        if stamp.shape[0]>1:
            u=(math.atan2(z,x)/6.283185+.5)*stamp.shape[1];vv=(1-y/S[3])*stamp.shape[0];iv=int(vv)
            if 0<=iv<stamp.shape[0] and d<.4:
                k=stamp[iv,(stamp.shape[1]-1-int(u))%stamp.shape[1]]*Sc[3]
                for i in range(3): o[i]=mx(o[i],Sc[i],k)
        if face.shape[0]>1 and y>S[3]*.7 and d<.4:
            fu=int((x/S[1]*.5+.5)*face.shape[1]);fv=int((z/(S[1] if S[0]!=1 else S[2])*.5+.5)*face.shape[0])
            if 0<=fu<face.shape[1] and 0<=fv<face.shape[0]:
                k=face[fv,fu]*fc
                for i in range(3): o[i]=mx(o[i],Sc[i],k)
        if E[1]>0: o*=1+min(.2,E[1]*4)*(math.sin(x*E[5])*math.sin(z*E[5])*(1-side)+math.sin(math.atan2(z,x)*S[1]*E[5])*math.sin(y*E[5])*side)
        if wrap>0 and d<.35: # reed bands round the side
            if wrap<1.5 and abs(y/S[3]-.5)<.42:
                l=y/S[3]*5.2+.25*math.sin(math.atan2(z,x)*2+1);fr=l-math.floor(l);k=ss(.30,.36,fr)*ss(.70,.64,fr)*side
                for i in range(3): o[i]=mx(o[i],(.27,.2,.085)[i]*(.7+.6*n3(math.atan2(z,x)*60,y*9,2.)),k)
                ro=mx(ro,.8,k)
        if Coat[0]>=0 and d<.5:
            e,f,m=cell(x*3.1+s,y*3.1,z*3.1);k=ss(.5,.36,e)*(1. if m<.72 else 0.)
            for i in range(3): o[i]=mx(o[i],Coat[i]*(.55+.9*m),k)
            ro=mx(ro,.85,k);sb*=1-.7*k
        inside=ss(th*.75,th*1.25,d+(mid-.5)*th*.5)
        under=ss(ra*.7+.02,ra*.7+.1,d) # just below the skin: still rind, but cut clean
        if d>.02:
            k=1-ss(0.,near,d-th);k=k*k*.9;g=(fbm(x*1.6,y*1.6+s,z*1.6,3)-.5);gr=(fbm(x*9,y*9,z*9,2)-.5)
            pl=min(1.,max(.2,(1.-Pc[0,2])*2.2))
            for i in range(3):
                p=mx(Pc[0,i],Pc[1,i],k)*(1+(.10*g+.07*gr)*pl)
                edge=mx(Rc[1,i],Pc[1,i],.35)*.8;o2=mx(mx(o[i],edge,under),p,inside);o[i]=o2
            ro=mx(ro,(.42,.62,.7,.3,.3,.14)[kind],inside);sb=mx(sb,(.75,.7,.55,.85,.9,.9)[kind],inside);bu=mx(bu,(.35,.8,1.3,.2,.5,.2)[kind],inside);sh=sh*(1-inside)
            if V[0]>0:
                m=vein(x,y,z,V,s,S[3])*ss(.1,.45,d)*(1-.7*(1-ss(.2,1.6,d)));hal=ss(.05,.5,m);tt=fbm(x*3.1,y*3.1+s,z*3.1,3)
                for i in range(3): o[i]=mx(o[i]*(1-.18*hal*(1.,.6,.75)[i]),mx(Vc[0,i],Vc[1,i],ss(.35,.65,tt)),ss(.25,.7,m)*(.78+.3*(tt-.5)))
                ro=mx(ro,.95,ss(.3,.7,m));sb*=1-.8*ss(.3,.7,m)
            if E[0]>0: # dark line of charcoal just under the skin
                l=ss(E[0]*2.2,E[0],abs(d-th))*(.55+.5*mid)
                for i in range(3): o[i]=mx(o[i],.05,l*.8)
            for j in range(holes.shape[0]): # inside an eye: shinier and a touch deeper
                e=math.sqrt((x-holes[j,0])**2+((y-holes[j,1])*holes[j,4])**2+(z-holes[j,2])**2)/holes[j,3]
                if e<1.12: k=ss(1.1,.97,e);o*=1-.2*k*np.array([.5,.8,1.2]);ro=mx(ro,.22,k);sb*=1-.55*k
            if ash>0:
                yy=S[3]*.5+(fbm(x*.35+s,z*.35,1.,3)-.5)*S[3]*.16;l=ss(ash*1.1,ash*.35,abs(y-yy)*(1+.8*(fine-.5)))*inside
                for i in range(3): o[i]=mx(o[i],(.065,.07,.08)[i],l*.88)
            if Bits[0]>0 and inside>.5: # seeds, herbs, crystals: size, density, colour, stretch
                aa=1/Bits[0];tw=n3(x*aa*.4,y*aa*.4,z*aa*.4)*6.28;ct=math.cos(tw);sn=math.sin(tw);e,f,m=cell((x*ct+y*sn)*aa*.42,(y*ct-x*sn)*aa*1.25,z*aa);ok=ss(.34,.26,e)*(1. if m<Bits[1] else 0.)*(ss(.5,.8,min(y,S[3]-y)) if S[0]==0 and Bits[0]>.3 else 1.)
                for i in range(3): o[i]=mx(o[i],Bits[2+i]*(.7+.6*fine),ok)
                ro=mx(ro,.8,ok)
        lu=.3*o[0]+.59*o[1]+.11*o[2]
        for i in range(3): o[i]=mx(o[i],lu,.08)*(1.012,.99,1.0)[i]
        for i in range(3): C[q,i]=min(max(o[i],0.),1.)
        C[q,3]=1.;M[q,0]=ro;M[q,1]=sb;M[q,2]=bu;M[q,3]=sh
    return C,M
