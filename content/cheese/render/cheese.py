import sys,time,math,json,os
import numpy as np
from field import *; from paint import paint
from skimage.measure import marching_cubes
from PIL import Image,ImageDraw,ImageFont
import bpy
def lin(h):
    c=np.array([int(h[i:i+2],16)/255 for i in(1,3,5)]);return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def lettering(txt,w,h,rows,size,dot):
    big=Image.new('L',(w,h),0);d=ImageDraw.Draw(big);f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',size);tw=d.textlength(txt,font=f)
    for r in range(rows):
        x=-(r%2)*tw/2
        while x<w: d.text((x,h*(r+.5)/rows),txt,255,font=f,anchor='lm');x+=tw
    a=np.asarray(big)/255.;yy,xx=np.mgrid[0:h,0:w];g=np.hypot((xx%dot)-dot/2,(yy%dot)-dot/2)<dot*.36
    return (a*g).astype(np.float32)
D=dict(shape=0,a=15,b=15,H=10,edge=.6,bulge=0,dome=0,sag=0,corner=1.,taper=0,prof=[1,1,1,1],rind=ROUGH,relief=.12,cut=0,cutrough=.1,th=.3,near=1.5,rc=['#a58562','#8a6b4c','#c9bba2','#b98a5a'],pc=['#f3ead0','#ddc08c'],
 open=78,yaw=0,holes=None,vein=None,vc=['#4f6e78','#2f4a50'],bits=None,ash=0,wrap=0,stamp=None,st=0,crk=0,seed=1.7,res=300,edgecut=1,bumpk=1,char=0,weave=0,ooze=0,stack=0,shift=.5,face=None,ft=0,fc=0,pitch=9.,sc=('#5a3d20',.28),gap=0,belly=0,fold=0,pits=.05,pitk=0,extra=(),coat=None,props=(),pile=None,up=29)
def build(o):
    c={**D,**o}
    if isinstance(c['stamp'],str): c['stamp']=lettering('· ◆ · ▪ ··  ▪ · ◆ ',2400,460,5,80,9)
    S=np.array([c['shape'],c['a'],c['b'],c['H'],c['edge'],c['taper'] if c['shape'] in(3,4) else c['bulge'],c['dome'],c['sag'],c['corner']],float);P=np.array(c['prof'],float);s=float(c['seed'])
    pad=.6+c['relief']*2+max(c['bulge'],0)+max(c['sag'],0)
    X=c['b'] if c['shape']==3 else c['a']*max(P.max(),1);Z=c['a'] if c['shape'] in(0,3,4) else c['b'] if c['shape']==1 else c['a']*1.25
    if c['shape']==0: Z=c['a']*P.max()
    H=(2*c['a'] if c['shape']==3 else c['H'])+c['dome'];ext=np.array([2*(X+pad),H+2*pad*.5+.3,2*(Z+pad)]);h=ext.max()/c['res'];n=np.ceil(ext/h).astype(int)+2;org=np.array([-X-pad,-pad*.5-.15,-Z-pad])
    yaw=math.radians(c['yaw']);A=math.radians(c['open']);mid=math.pi/2+yaw;a1=mid-A/2;a2=mid+A/2
    cx,cz=c['cutat'] if isinstance(c.get('cutat'),tuple) else (0,0)
    if c['edgecut']==2: cut=np.array([math.cos(yaw),math.sin(yaw),0,0,0,cx,cz,2.0 if not c['gap'] else 2.0001+c['gap']])
    elif c['edgecut']==0: cut=np.zeros(8)
    elif c['edgecut']==4: cut=np.array([0,0,0,0,0,0,0,-c['cutat']*c['H']],float)
    else: cut=np.array([math.cos(a1),math.sin(a1),math.cos(a2),math.sin(a2),0,cx,cz,1.]); cut[0],cut[1],cut[2],cut[3]=-math.cos(a1),-math.sin(a1),-math.cos(a2),-math.sin(a2)
    hs=np.zeros((0,5))
    if c['holes']:
        r0,r1,num,flat=c['holes'];rng=np.random.default_rng(int(s*100));L=[]
        for t in range(9000):
            if len(L)>=num: break
            r=r0+(r1-r0)*rng.random()**1.4;p=np.array([rng.uniform(-X,X),rng.uniform(0,c['H']),rng.uniform(-Z,Z)])
            if base(*p,S,P)>-r*1.25-c['th']-.2: continue
            if c['edgecut']==1:
                w=min((p[0]-cx)*cut[1]-(p[2]-cz)*cut[0],-(p[0]-cx)*cut[3]+(p[2]-cz)*cut[2])
                if abs(w)>r*.8: continue
            if any(np.linalg.norm(p-q[:3])<(r+q[3])*1.12 for q in L): continue
            L.append([*p,r,flat*(.9+.25*rng.random())])
        hs=np.array(L) if L else hs
    V=np.array(c['vein'] or [0,1,0,2,0],float);st=c['stamp'] if c['stamp'] is not None else np.zeros((1,1),np.float32)
    E=np.array([c['char'],c['weave'],c['ooze'],c['stack'],c['ft'],c['pitch'],c['shift'],1. if c['coat'] else 0.,c['belly']*c['H'],c['fold'],c['pits'],c['pitk'] or 9/min(c['H'],2*c['a'])],float);face=c['face'] if c['face'] is not None else np.zeros((1,1),np.float32);Sc=np.array([*lin(c['sc'][0]),c['sc'][1]])
    f=field(org,h,*n,S,P,c['rind'],c['relief'],c['cut'],c['cutrough'],s,cut,hs,V,st,float(c['st']),E,float(c['crk']),face)
    v,t,nn,_=marching_cubes(f,0.);v=v*h+org
    Bt=np.array([0,0,0,0,0],float) if not c['bits'] else np.array([c['bits'][0],c['bits'][1],*lin(c['bits'][2])],float)
    rc=[lin(k) for k in (c['rc']+[c['rc'][-1]]*4)[:4]];pc=[lin(k) for k in (c['pc']+[c['pc'][-1]])[:2]]
    C,M=paint(v,S,P,c['rind'],c['relief'],s,np.array(rc),np.array(pc),c['th'],c['near'],V,np.array([lin(k) for k in c['vc']]),Bt,np.array(lin(c['coat'])) if c['coat'] else np.array([-1.,0.,0.]),c['cut'],st,float(c['ash']),float(c['wrap']),E,face,float(c['fc']),hs,Sc)
    return v,t,C,M,c
def scene(w,h,spp):
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';cy=s.cycles;cy.samples=spp;cy.use_denoising=True;cy.use_adaptive_sampling=True;cy.adaptive_threshold=.06;cy.denoising_prefilter='FAST';cy.denoising_quality='BALANCED';cy.max_bounces=6;cy.caustics_reflective=cy.caustics_refractive=False
    s.render.resolution_x=w;s.render.resolution_y=h;s.render.film_transparent=True;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.view_settings.view_transform='Khronos PBR Neutral';s.view_settings.exposure=-.04
    s.render.use_persistent_data=True
    W=bpy.data.worlds.new('w');s.world=W;W.use_nodes=True;nt=W.node_tree;nt.nodes.clear();ou=nt.nodes.new('ShaderNodeOutputWorld');bg=nt.nodes.new('ShaderNodeBackground');bg.inputs[0].default_value=(1,.95,.88,1);bg.inputs[1].default_value=.38;nt.links.new(bg.outputs[0],ou.inputs[0])
    def area(loc,size,power,col,to=(0,0,.2)):
        l=bpy.data.lights.new('a','AREA');l.energy=power;l.size=size;l.color=col;o=bpy.data.objects.new('a',l);o.location=loc;from mathutils import Vector;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();s.collection.objects.link(o)
    area((-2.6,-1.0,2.6),2.1,178,(1,.965,.91));area((2.6,-2.6,1.4),2.4,28,(1,.97,.94));area((1.2,2.6,2.0),1.2,60,(1,.97,.92))
    m=bpy.data.meshes.new('f');m.from_pydata([(-6,-6,0),(6,-6,0),(6,6,0),(-6,6,0)],[],[(0,1,2,3)]);fl=bpy.data.objects.new('f',m);fl.is_shadow_catcher=True;s.collection.objects.link(fl)
    cam=bpy.data.cameras.new('c');cam.lens=85;co=bpy.data.objects.new('c',cam);s.collection.objects.link(co);s.camera=co
    return s,co
def material():
    m=bpy.data.materials.new('cheese');m.use_nodes=True;nt=m.node_tree;N=nt.nodes;L=nt.links;b=N['Principled BSDF'];b.subsurface_method='BURLEY';a=N.new('ShaderNodeVertexColor');a.layer_name='Col';L.new(a.outputs[0],b.inputs['Base Color'])
    k=N.new('ShaderNodeVertexColor');k.layer_name='Mat';sp=N.new('ShaderNodeSeparateColor');L.new(k.outputs[0],sp.inputs[0]);L.new(sp.outputs[0],b.inputs['Roughness']);L.new(sp.outputs[1],b.inputs['Subsurface Weight'])
    b.inputs['Subsurface Radius'].default_value=(1,.72,.5);b.inputs['Subsurface Scale'].default_value=.028;b.inputs['Specular IOR Level'].default_value=.42
    tc=N.new('ShaderNodeTexCoord');mp=N.new('ShaderNodeMapping');mp.name='cm';L.new(tc.outputs['Object'],mp.inputs[0]);n1=N.new('ShaderNodeTexNoise');n1.inputs['Scale'].default_value=7;n1.inputs['Detail'].default_value=6;n1.inputs['Roughness'].default_value=.62;L.new(mp.outputs[0],n1.inputs['Vector'])
    bp=N.new('ShaderNodeBump');bp.name='bump';bp.inputs['Distance'].default_value=.012;L.new(n1.outputs[0],bp.inputs['Height']);L.new(sp.outputs[2],bp.inputs['Strength']);L.new(bp.outputs[0],b.inputs['Normal'])
    L.new(k.outputs[1],b.inputs['Sheen Weight']);b.inputs['Sheen Roughness'].default_value=.6
    return m
def mesh(built,scale,mat):
    v,t,C,M,c=built;p=np.stack([v[:,0],-v[:,2],v[:,1]],1)*scale;me=bpy.data.meshes.new('m');nv=len(p);nt=len(t)
    me.vertices.add(nv);me.vertices.foreach_set('co',p.astype(np.float32).ravel());me.loops.add(nt*3);me.loops.foreach_set('vertex_index',t[:,::-1].astype(np.int32).ravel());me.polygons.add(nt);me.polygons.foreach_set('loop_start',np.arange(0,nt*3,3,dtype=np.int32))
    me.update();me.polygons.foreach_set('use_smooth',np.ones(nt,bool))
    for n,a in(('Col',C),('Mat',M)): at=me.color_attributes.new(n,'FLOAT_COLOR','POINT');at.data.foreach_set('color',a.astype(np.float32).ravel())
    me.materials.append(mat);o=bpy.data.objects.new('cheese',me);bpy.context.scene.collection.objects.link(o)
    mat.node_tree.nodes['cm'].inputs['Scale'].default_value=(1/scale,)*3;mat.node_tree.nodes['bump'].inputs['Distance'].default_value=.02*scale*c['bumpk']
    return o
def aim(co,hgt,dist=5.6,up=29,fov=None,look=None):
    from mathutils import Vector
    a=math.radians(up);to=Vector(look or (0,0,hgt*.42));co.location=to+Vector((0,-math.cos(a)*dist,math.sin(a)*dist));co.rotation_euler=(to-co.location).to_track_quat('-Z','Y').to_euler()

def simple(name,col,rough=.6,sss=0,bump=0,scale=40,stretch=(1,1,1),con=1):
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=rough;b.inputs['Subsurface Weight'].default_value=sss;b.inputs['Subsurface Scale'].default_value=.02;b.inputs['Subsurface Radius'].default_value=(1,.72,.5)
    N=nt.nodes;L=nt.links;tc=N.new('ShaderNodeTexCoord');mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=stretch;L.new(tc.outputs['Object'],mp.inputs[0]);n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=5;L.new(mp.outputs[0],n.inputs['Vector'])
    r=N.new('ShaderNodeMix');r.data_type='RGBA';k=lin(col);r.inputs[6].default_value=(*(k*(1-.45*con)),1);r.inputs[7].default_value=(*np.minimum(k*(1+.35*con),1),1);L.new(n.outputs[0],r.inputs[0]);L.new(r.outputs[2],b.inputs['Base Color'])
    if bump: q=N.new('ShaderNodeBump');q.inputs['Strength'].default_value=bump;q.inputs['Distance'].default_value=.01;L.new(n.outputs[0],q.inputs['Height']);L.new(q.outputs[0],b.inputs['Normal'])
    return m
def tube(pts,rad,mat,flat=1.):
    cu=bpy.data.curves.new('t','CURVE');cu.dimensions='3D';cu.bevel_depth=rad;cu.bevel_resolution=3;sp=cu.splines.new('POLY');sp.points.add(len(pts)-1)
    for p,q in zip(sp.points,pts): p.co=(*q,1)
    cu.materials.append(mat);o=bpy.data.objects.new('t',cu);bpy.context.scene.collection.objects.link(o);return o
def ribbon(pts,ups,wid,mat,thick=.01):
    n=len(pts);v=[];f=[]
    for p,u in zip(pts,ups): v+=[tuple(np.array(p)-np.array(u)*wid/2),tuple(np.array(p)+np.array(u)*wid/2)]
    for i in range(n-1): f.append((2*i,2*i+1,2*i+3,2*i+2))
    me=bpy.data.meshes.new('r');me.from_pydata(v,[],f);me.materials.append(mat);o=bpy.data.objects.new('r',me);bpy.context.scene.collection.objects.link(o);m=o.modifiers.new('s','SOLIDIFY');m.thickness=thick;m.offset=1
    me.polygons.foreach_set('use_smooth',np.ones(len(f),bool));return o
def lathe(prof,mat,n=96):
    v=[];f=[];m=len(prof)
    for i in range(n):
        a=2*math.pi*i/n
        for r,z in prof: v.append((r*math.cos(a),r*math.sin(a),z))
    for i in range(n):
        for j in range(m-1): f.append((i*m+j,((i+1)%n)*m+j,((i+1)%n)*m+j+1,i*m+j+1))
    me=bpy.data.meshes.new('l');me.from_pydata(v,[],f);me.materials.append(mat);me.polygons.foreach_set('use_smooth',np.ones(len(f),bool));o=bpy.data.objects.new('l',me);bpy.context.scene.collection.objects.link(o);return o
def radius(c,t): P=np.array(c['prof'],float);return c['a']*prof(P,len(P),t)+c['bulge']*(1-(2*t-1)**2)+c['sag']*(1-t)**3
def props(c,sc,A):
    out=[];rng=np.random.default_rng(3);A=math.radians(A)/2 if A else 0;a0=-math.pi/2+A;a1=1.5*math.pi-A # world: the gap faces -y
    for p in c['props']:
        k=p[0]
        if k=='reeds': # n narrow strips of dried sedge round the side
            m=simple('reed','#b39a6c',.85,0,.5,30,(1,1,14))
            for i in range(p[1]):
                y=.5+(i-(p[1]-1)/2)*p[3]+rng.uniform(-.012,.012);tilt=rng.uniform(-.012,.012);an=np.linspace(a0+.012,a1-.012,140);R=[radius(c,y)+c['relief']*.5+.035+.02*math.sin(g*7+i) for g in an]
                out.append(ribbon([(r*math.cos(g)*sc,r*math.sin(g)*sc,(y*c['H']+c['H']*tilt*math.sin(g+i))*sc) for r,g in zip(R,an)],[(0,0,1)]*140,p[2]*sc,m,.045*sc))
        if k in('cord','band'): # string or cloth round the cheese at a height
            m=simple('cord',p[4] if len(p)>4 else '#d8c39a',.85,0,.7,60 if k=='cord' else 90);n=160;m=simple('cloth',p[4],.9,.1,.25,30,(1,1,1),.18) if k=='band' else m
            whole=not A or c['belly']>0;an=np.linspace(0,2*math.pi,n) if whole else np.linspace(a0+.01,a1-.01,n)
            if k=='cord':
                for i in range(p[3]): out.append(tube([((radius(c,p[1])+p[2]*.5+.03*math.sin(g*11+i*2))*math.cos(g)*sc,(radius(c,p[1])+p[2]*.5)*math.sin(g)*sc,(p[1]*c['H']+(i-(p[3]-1)/2)*p[2]*1.7+.06*math.sin(g*2+i))*sc) for g in an],p[2]*sc,m))
            else: # a strip of cotton lying against the cheese, with a few creases
                an=np.linspace(a0+.004,a1-.004,420);nr=15;v=[]
                for g in an:
                    for j in range(nr):
                        u=j/(nr-1)-.5;y=p[1]*c['H']+u*p[2]+.05*math.sin(g*3+u);r=radius(c,y/c['H'])+c['relief']*.45+.03+.035*max(0,math.sin(g*11+u*5+3*math.sin(g*2.3)))**6+.006*math.sin(g*420)*(1 if j%2 else -1);v.append((r*math.cos(g)*sc,r*math.sin(g)*sc,y*sc))
                me=bpy.data.meshes.new('b');me.from_pydata(v,[],[(i*nr+j,(i+1)*nr+j,(i+1)*nr+j+1,i*nr+j+1) for i in range(len(an)-1) for j in range(nr-1)]);me.materials.append(m);me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool));o=bpy.data.objects.new('b',me);bpy.context.scene.collection.objects.link(o);q=o.modifiers.new('s','SOLIDIFY');q.thickness=.07*sc;out.append(o)
        if k=='tail': # loose ends and a hanging loop above the neck
            m=simple('cord',p[2] if len(p)>2 else '#d8c39a',.85,0,.7,60);r=radius(c,p[1]);z=p[1]*c['H']
            for s,(dx,dz) in enumerate(((.9,-.9),(.4,-1.5))): out.append(tube([((r+.1+dx*u)*sc,(-.4*r-.2*u*s)*sc,(z+.5*math.sin(u*2.6)+dz*u*u)*sc) for u in np.linspace(0,1.5,16)],p[3]*sc if len(p)>3 else .09*sc,m))
        if k=='strands': # raffia over the top, tied in the middle
            m=simple('raffia','#d9c08a',.7,0,.6,50);H=c['H'];n=p[1];SS=np.array([c['shape'],c['a'],c['b'],H,c['edge'],c['bulge'],c['dome'],c['sag'],c['corner']],float);PP=np.array(c['prof'],float)
            for i in range(n):
                g=math.pi*2*i/n+rng.uniform(-.08,.08)
                if A and abs((g+math.pi/2+math.pi)%(2*math.pi)-math.pi)<A+.1: continue
                pts=[]
                for u in np.linspace(0,1,40): # pulled tight: walk in from outside until it touches
                    w=math.pi/2-u*(math.pi/2+math.atan2(H*.46,c['a']*.86));q=c['a']+H;cs,sn=math.cos(w),math.sin(w)
                    while q>.1 and base(q*cs*math.cos(g),H*.5+q*sn,-q*cs*math.sin(g),SS,PP)>c['relief']*.5+c['ft']+c['st']*.7+.02: q-=.02
                    r,z=q*cs,max(.03,H*.5+q*sn);pts.append((r*math.cos(g+.03*math.sin(u*5+i))*sc,r*math.sin(g+.03*math.sin(u*5+i))*sc,z*sc))
                out.append(ribbon(pts,[(-math.sin(g),math.cos(g),0)]*40,.2*sc,m,.05*sc))
            for i in range(5): g=i*1.3;out.append(tube([((.35+.9*u)*math.cos(g+u)*u*sc,(.35+.9*u)*math.sin(g+u)*u*sc,(H+c['dome']+.1+.3*math.sin(u*3.1))*sc) for u in np.linspace(0,1,14)],.07*sc,m))
        if k=='bowl':
            R,H=p[1],p[2];m=simple('bowl','#cfc8ba',.22,0,0,6,con=0);t=.35
            q=[(0,.12),(R*.42,.12),(R*.45,0),(R*.52,0),(R*.54,.3)]+[(R*(.54+.46*math.sin(u*math.pi/2)),.3+(H-.3)*(1-math.cos(u*math.pi/2))) for u in np.linspace(.08,1,16)]+[(R+.05,H+.12),(R-t*.6,H+.12)]+[((R-t)*(math.sin(u*math.pi/2)),.75+(H-.75)*(1-math.cos(u*math.pi/2))) for u in np.linspace(1,0,20)]
            out.append(lathe([(r*sc,z*sc) for r,z in q],m))
        if k=='rosette': # shaved, not cut: a thin frill gathered at the middle, with a line of rind along its edge
            m=simple('shave','#f8eabf',.5,.25,0,8,con=.15);me2=simple('shaverind','#94643c',.7,.2,0,20,con=.3);nt,nr=640,22;v=[];fa=[];turns=2.75;q0=rng.uniform(0,50)
            for i in range(nt):
                t=i/nt*2*math.pi*turns;lay=i/nt
                for j in range(nr):
                    u=j/(nr-1);R=p[3]*(.74+.26*lay)*(.88+.24*n3(t*1.3+q0,0.,0.));fr=(n3(t*3.1+q0,4.,0.)-.5)*2.4+.9*math.sin(t*14+4*n3(t*.8,q0,1.));tt=t+.10*u*math.sin(t*14+1.3+4*n3(t*.8,q0,1.))
                    r=R*(.015+.985*u**.9);v.append(((p[1]+r*math.cos(tt))*sc,(p[2]+r*math.sin(tt))*sc,(.12+p[3]*(.62*(1-lay)*u**.8*(1-.35*u)+.13*u**1.3*(fr+1.4)+.05*(1-u)))*sc))
            for i in range(nt-1):
                for j in range(nr-1): fa.append((i*nr+j,(i+1)*nr+j,(i+1)*nr+j+1,i*nr+j+1))
            me=bpy.data.meshes.new('ro');me.from_pydata(v,[],fa);me.materials.append(m);me.materials.append(me2);me.polygons.foreach_set('material_index',[1 if f[0]%nr==nr-2 else 0 for f in fa]);me.polygons.foreach_set('use_smooth',np.ones(len(fa),bool));o=bpy.data.objects.new('ro',me);bpy.context.scene.collection.objects.link(o);q=o.modifiers.new('s','SOLIDIFY');q.thickness=.035*sc;out.append(o)
        if k=='pool': # cream that has run out
            m=simple('cream','#ece6d3',.16,.3,0,4,con=.04);n=120;v=[];fa=[];nr=10
            for i in range(n):
                g=i/n*2*math.pi;R=p[3]*(1+.7*(n3(math.cos(g)*.9+5,math.sin(g)*.9+5,p[1])-.5))
                for j in range(nr): u=j/(nr-1);v.append(((p[1]+R*u*math.cos(g)*1.25)*sc,(p[2]+R*u*math.sin(g))*sc,p[4]*math.sqrt(max(0,1-u**5))*sc))
            for i in range(n):
                for j in range(nr-1): fa.append((i*nr+j,((i+1)%n)*nr+j,((i+1)%n)*nr+j+1,i*nr+j+1))
            me=bpy.data.meshes.new('po');me.from_pydata(v,[],fa);me.materials.append(m);me.polygons.foreach_set('use_smooth',np.ones(len(fa),bool));o=bpy.data.objects.new('po',me);bpy.context.scene.collection.objects.link(o);out.append(o)
        if k=='larvae':
            m=simple('larva','#efe6cd',.35,.5,0,5,con=.1)
            for i in range(p[1]):
                r=c['a']*.82*math.sqrt(rng.random());t=rng.uniform(0,6.28);g=rng.uniform(0,6.28);x,y=r*math.cos(t),r*math.sin(t);z=p[2]+rng.uniform(-.05,.12);out.append(tube([((x+.36*u*math.cos(g+u*.8))*sc,(y+.36*u*math.sin(g+u*.8))*sc,(z+.05*math.sin(u*4+i))*sc) for u in np.linspace(-1,1,7)],.085*sc,m))
        if k=='straw': m=simple('straw','#d8b765',.6,0,.4,50);L=p[1];out.append(tube([(u*L*sc,0,c['a']*sc) for u in (-1,-.5,0,.5,1)],.09*sc,m))
    if c['cut'] in(1,2) and c['edgecut'] and c['cutrough']>=.2 and c['shape'] not in(2,5) and not c['belly']: # what the knife leaves behind
        import bmesh
        m=simple('crumb',c['pc'][0],.7,.6,.6,30);rng=np.random.default_rng(int(c['seed']*1000)+int(c['a']*10));n=int(rng.integers(12,30));g=min(c['a'],c['H'])
        for i in range(n):
            bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1);q=rng.uniform(-9,9,3)
            for v in bm.verts: v.co*=.65+.8*n3(v.co.x*1.4+q[0],v.co.y*1.4+q[1],v.co.z*1.4+q[2])
            me=bpy.data.meshes.new('c');bm.to_mesh(me);bm.free();me.materials.append(m);o=bpy.data.objects.new('c',me);bpy.context.scene.collection.objects.link(o)
            w=(.012+.03*rng.random()**2.5)*g*(1.4 if c['cutrough']>.4 else 1);o.scale=(w*sc*rng.uniform(.8,1.4),w*sc,w*sc*.8)
            if c['edgecut']==1: r=c['a']*rng.uniform(.25,1.02);t=-math.pi/2+rng.uniform(-.8,.8)*(A or .6);x,y=r*math.cos(t),r*math.sin(t)
            else: x=c['cutat'][0]+rng.uniform(.1,.9)*c['gap'];y=rng.uniform(-1.1,1)*(c['b'] if c['shape']==1 else c['a'])*(.5 if c['shape']==2 else 1)
            o.location=(x*sc,y*sc,w*sc*.5);out.append(o)
    return out
def place(c,sc,built,mat,A=None):
    """Put the cheese (and anything tied round it) on the table under one handle that turns it."""
    e=bpy.data.objects.new('turn',None);s=bpy.context.scene.collection;s.objects.link(e);o=mesh(built,sc,mat);L=[o]
    if c['pile']:
        o.location=(c['pile'][0][0]*sc,c['pile'][0][1]*sc,c['pile'][0][2]*sc);o.rotation_euler=c['pile'][0][3]
        for x,y,z,r in c['pile'][1:]: q=bpy.data.objects.new('p',o.data);s.objects.link(q);q.location=(x*sc,y*sc,z*sc);q.rotation_euler=r;L.append(q)
    if c.get('lift'): o.location.z=c['lift']*sc
    L+=props(c,sc,c['open'] if c['edgecut']==1 else 0)
    for i,(o2,loc,rot) in enumerate(c['extra']): # a second piece on the table
        b2=build({**{k:v for k,v in c.items() if k not in('extra','props','fit','pile')},**o2});q=mesh(b2,sc,mat);q.location=[t*sc for t in loc];q.rotation_euler=rot;L.append(q);L+=[]
    for q in L: q.parent=e
    return e
def size(c):
    """Half-width at any turn, and height, in cm."""
    if c.get('fit'): return c['fit']
    P=np.array(c['prof'],float);k=c['shape'];r=c['a']*P.max()+c['bulge']+c['sag']*.5 if k==0 else math.hypot(c['a'],c['b'])*.93 if k==1 else c['b'] if k==3 else c['a']*1.2 if k==4 else c['a']*1.0
    return r,(2*c['a'] if k==3 else c['H'])+c['dome']
def frame(co,c,ratio):
    """Camera that fits this cheese the same way whichever way it is turned. World unit = its half-width."""
    r,H=size(c);h=H/r;up=math.radians(c['up']);v=h*math.cos(up)+2*math.sin(up);w=2.0;need=max(w,v*ratio)/.87;half=math.atan(18/85) # sensor 36mm, lens 85mm
    d=need/2/math.tan(half)+.55;aim(co,h,d,c['up'],look=(0,0,h*.46));return 1/r
