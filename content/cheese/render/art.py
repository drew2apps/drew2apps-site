"""Pressed-in marks, weaves and leaves, drawn as grey pictures that push the rind in or out."""
import numpy as np, math
from PIL import Image,ImageDraw,ImageFont,ImageFilter
FONT='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
A=lambda im,b=0:(np.asarray(im.filter(ImageFilter.GaussianBlur(b)) if b else im)/255.).astype(np.float32)
def zigzag(w=1600,h=360,n=36,bands=5):
    im=Image.new('L',(w,h),0);d=ImageDraw.Draw(im);H=h/bands
    for b in range(bands):
        for i in range(n*2):
            x=i*w/n/2
            for k in range(4): # plaited grass: bundles leaning one way, then the other
                s=1 if (b%2==0) else -1;d.line([(x+k*3-H*.5*s,b*H+H*.06),(x+k*3+H*.5*s,b*H+H*.94)],fill=150+k*30,width=4)
    return A(im,1.2)
def flower(n=600):
    im=Image.new('L',(n,n),0);d=ImageDraw.Draw(im);c=n/2
    for r in range(4):
        for i in range(24):
            a=(i+(r%2)*.5)*math.pi/12;q=c*(.22+r*.2);x,y=c+q*math.cos(a),c+q*math.sin(a);t=c*.085
            for z in range(-2,3): d.line([(x-t*math.cos(a+.6*(1 if r%2 else -1)),y-t*math.sin(a+.6*(1 if r%2 else -1))+z*4),(x+t*math.cos(a+.6*(1 if r%2 else -1)),y+t*math.sin(a+.6*(1 if r%2 else -1))+z*4)],fill=200,width=3)
    return A(im,1.4)
def mat(n=700,k=46,both=False):
    y=(np.sin(np.arange(n)/n*k*2*math.pi)*.5+.5)**3;m=np.repeat(y[:,None],n,1)
    if both: m=np.maximum(m,np.repeat(y[None],n,0))
    return m.astype(np.float32)
def grid(w=1500,h=200,k=90): return np.tile(((np.sin(np.arange(w)/w*k*2*math.pi)*.5+.5)**3)[None],(h,1)).astype(np.float32)*(.6+.4*((np.sin(np.arange(h)/h*12*math.pi)>0)[:,None])).astype(np.float32)
def circles(n=500,letters='TTT4'):
    im=Image.new('L',(n,n),0);d=ImageDraw.Draw(im);f=ImageFont.truetype(FONT,int(n*.13));r=n*.17
    for i,(a,b) in enumerate(((.31,.31),(.69,.31),(.31,.69),(.69,.69))): d.ellipse([a*n-r,b*n-r,a*n+r,b*n+r],outline=230,width=9);d.text((a*n,b*n),letters[i],230,font=f,anchor='mm')
    return A(im,1.2)
def ring_text(txt,n=700,keys=True):
    im=Image.new('L',(n,n),0);f=ImageFont.truetype(FONT,int(n*.062));c=n/2
    for i,ch in enumerate(txt):
        t=Image.new('L',(80,80),0);ImageDraw.Draw(t).text((40,40),ch,230,font=f,anchor='mm');a=i/len(txt)*360;t=t.rotate(-a);q=c*.52;im.paste(t,(int(c+q*math.sin(math.radians(a))-40),int(c-q*math.cos(math.radians(a))-40)),t)
    d=ImageDraw.Draw(im)
    if keys:
        for s in(-1,1): # two crossed keys
            d.line([(c-s*c*.24,c+c*.24),(c+s*c*.2,c-c*.2)],fill=230,width=12);x,y=c-s*c*.27,c+c*.27;d.ellipse([x-26,y-26,x+26,y+26],outline=230,width=10);d.line([(c+s*c*.2,c-c*.2),(c+s*c*.1,c-c*.29)],fill=230,width=12)
    return A(im,1.2)
def leaves(w,h,size,seed=1,rings=False,toothed=True,wrap=False):
    """Overlapping leaves: each is lighter to its middle rib and side veins, dark at its shadowed edge."""
    rng=np.random.default_rng(seed);im=Image.new('L',(w,h),70);L=int(size)
    def leaf(b):
        n=L*2;t=Image.new('L',(n,n),0);m=Image.new('L',(n,n),0);d=ImageDraw.Draw(t);e=ImageDraw.Draw(m);pts=[]
        for k in range(61):
            u=k/60;r=math.sin(math.pi*u**.8)*n*.23*(1+(.07*((k%4)/3) if toothed else 0));pts.append((u*n*.96+n*.02,r))
        p=[(x,n/2-r) for x,r in pts]+[(x,n/2+r) for x,r in pts[::-1]];e.polygon(p,fill=255);d.polygon(p,fill=b)
        for k in range(3,17):
            x=k/18*n;r=math.sin(math.pi*(k/18)**.8)*n*.21
            for s in(-1,1): d.line([(x,n/2),(x+n*.07,n/2+s*r)],fill=min(255,b+60),width=max(1,L//50))
        d.line([(n*.02,n/2),(n*.98,n/2)],fill=min(255,b+95),width=max(2,L//26))
        return t,m.filter(ImageFilter.GaussianBlur(1))
    spots=[]
    if rings:
        for q,k in((.93,17),(.66,12),(.4,8),(.12,3)):
            for i in range(k): a=(i+rng.random()*.3)/k*2*math.pi;spots.append((w/2+w/2*q*math.cos(a),h/2+h/2*q*math.sin(a),math.degrees(-a)+90+rng.uniform(-25,25)))
    else:
        for i in range(int(w*h/(L*L*.3))): spots.append((rng.uniform(0,w),rng.uniform(0,h),rng.uniform(-35,35)+(180 if rng.random()<.5 else 0)))
    for x,y,a in spots:
        t,m=leaf(int(rng.uniform(70,150)));t=t.rotate(a);m=m.rotate(a);sh=m.filter(ImageFilter.GaussianBlur(L//18))
        for ox in ((-w,0,w) if wrap else (0,)):
            c=(int(x-L+ox),int(y-L));im.paste(20,(c[0]+2,c[1]+3),sh.point(lambda v:v//2));im.paste(t,c,m)
    return A(im,.6)

def label(word,n=700):
    """A round paper label: solid disc with the name and a ring cut out of it."""
    im=Image.new('L',(n,n),0);d=ImageDraw.Draw(im);c=n/2;r=n*.27;d.ellipse([c-r,c-r,c+r,c+r],fill=235);d.ellipse([c-r*.9,c-r*.9,c+r*.9,c+r*.9],outline=120,width=6);f=ImageFont.truetype(FONT,int(n*.09))
    for y in(-.62,.62): d.text((c,c+r*y),word,90,font=f,anchor='mm')
    return A(im,.6)
def petals(n=900):
    """The flower on top of a Manchego: rings of slanted strokes, each ring leaning the other way."""
    yy,xx=np.mgrid[0:n,0:n];x=(xx/n-.5)*2;y=(yy/n-.5)*2;r=np.hypot(x,y);t=np.arctan2(y,x);k=np.floor(r*5.2);w=np.where(k%2==0,1,-1)*(r*5.2-k)*1.1
    s=np.sin((t*np.maximum(10,k*11)+w*4));return ((np.clip(s*.8+.5,0,1)*np.clip((.5-np.abs(r*5.2-k-.5))*6,0,1))*(r<.94)).astype(np.float32)

def needles(n=900,k=11,seed=4):
    """Rows of small holes, where the needles went in to let the blue mould breathe."""
    rng=np.random.default_rng(seed);im=Image.new('L',(n,n),0);d=ImageDraw.Draw(im)
    for i in range(k):
        for j in range(k):
            x=(i+.5+rng.uniform(-.12,.12))/k*n;y=(j+.5+rng.uniform(-.12,.12))/k*n;r=n*rng.uniform(.0035,.006)
            if math.hypot(x-n/2,y-n/2)<n*.43 and rng.random()<.93: d.ellipse([x-r,y-r,x+r,y+r],fill=255)
    return A(im,1.1)
