"""Draws the cheeses. Skips anything already drawn, so it can be stopped and started.
  python make.py OUT turn|still|close|rest [ids...]"""
import sys,os,json,time,zlib;from cheese import *;from PIL import Image
OUT,job=sys.argv[1:3];only=sys.argv[3:]
HOME=-18;SWING=[HOME+7*i for i in range(-6,9)];OPEN=[0,14,34,56]
def draw(path,s): s.render.filepath=path;bpy.ops.render.render(write_still=True);return Image.open(path).convert('RGBA')
def setup(o,w,h,spp):
    b=build(o);c=b[4];s,co=scene(w,h,spp);sc=frame(co,c,w/h);e=place(c,sc,b,material());e.rotation_euler[2]=math.radians(HOME+c.get('spin',0));return s,co,c,sc,e
T='/tmp/mk_%d.png'%os.getpid()
def out(name): os.makedirs(os.path.dirname(f'{OUT}/{name}'),exist_ok=True);return f'{OUT}/{name}'
if job in('rest','big'): # big: the same, larger, for cheeses with a page of their own
    big=job=='big';BIG=set(only);only=[]
    from generic import spec;from specs import SP
    L=json.load(open('looks.json'));N=int(os.environ.get('PART','0')),int(os.environ.get('PARTS','1'))
    for i,l in enumerate(L):
        p=out(f'{job}/{i}.webp')
        if big and str(i) not in BIG: continue
        if all(q in SP for q in l['ids']) or os.path.exists(p) or i%N[1]!=N[0] or (only and str(i) not in only): continue
        t=time.time()
        try: s,co,c,sc,e=setup({**spec(l,zlib.crc32(l['ids'][0].encode())),'res':300 if big else 190},*((800,600,16) if big else (400,300,10)));draw(T,s).save(p,quality=82,method=6);print('##',i,l['ids'][0],round(time.time()-t,1),flush=True)
        except Exception as x: print('## FAILED',i,l['ids'][0],repr(x)[:200],flush=True)
else:
    from specs import SP
    for k in only or SP:
        o=SP[k];t=time.time();p=out(f'{job}/{k}.webp')
        if os.path.exists(p): continue
        if job=='still': s,co,c,sc,e=setup(o,800,600,22);draw(T,s).save(p,quality=86,method=6)
        if job=='close': # right up to the cut
            s,co,c,sc,e=setup({**o,'res':420},900,675,20)
            from mathutils import Vector
            H=size(c)[1]*sc;co.data.lens=85;v=co.location.copy();yaw=math.radians(HOME+c.get('spin',0))
            wedge=c['edgecut']==1;to=Vector((-.34,-.12,H*.5)) if wedge else Vector((.2,-.1,H*.55))
            if not c['edgecut']: to=Vector((0,-.25,H*.75))
            co.location=to+(v-Vector((0,0,H*.46)))*.42;draw(T,s).save(p,quality=80,method=6)
        if job=='turn':
            w,h=480,360;S=Image.new('RGBA',(w*5,h*4));fr=[]
            whole=o.get('edgecut',1)
            for a in OPEN:
                if whole==1: q={**o,'open':a if a else 78,'edgecut':1 if a else 0,**({} if a else {'props':tuple(p for p in o.get('props',()) if p[0]!='pool')})}
                elif whole==2: q={**o,'edgecut':0 if a<30 else 2,**({'extra':()} if a<30 else {})}
                else: q=o
                if fr and whole!=1 and a!=34: fr.append(fr[-1]);continue
                if whole!=1 and a==34 and whole==0: fr.append(fr[-1]);continue
                s,co,c,sc,e=setup(q,w,h,10);fr.append(draw(T,s))
            s,co,c,sc,e=setup(o,w,h,10)
            for y in SWING: e.rotation_euler[2]=math.radians(y+c.get('spin',0));fr.append(draw(T,s))
            fr.append(Image.new('RGBA',(w,h)))
            for i,f in enumerate(fr[:20]): S.paste(f,(i%5*w,i//5*h))
            S.save(p,quality=78,method=6,alpha_quality=80)
        print('##',job,k,round(time.time()-t,1),flush=True)
