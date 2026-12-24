"""The cheeses nobody measured: a sound example of their type, from the listed shape, rind, colour and extras."""
import colorsys,math
from field import SMOOTH,BLOOM,WASHED,ROUGH,CLOTH,BRAIN,WAX,CRUST,NONE,LEAF,WET
import art
rgb=lambda h:[int(h[i:i+2],16)/255 for i in(1,3,5)]
hx=lambda c:'#'+''.join('%02x'%int(max(0,min(1,v))*255+.5) for v in c)
def mix(a,b,t): a,b=rgb(a),rgb(b);return hx([x+(y-x)*t for x,y in zip(a,b)])
def real(h,k=.8): # the listing's colours are poster colours: bring them down to cheese
    l=colorsys.rgb_to_hls(*rgb(h));return hx(colorsys.hls_to_rgb(l[0],min(l[1],.95),min(l[2],.98)*k))
def dark(h,t): return mix(h,'#3a2614',t)
WHEEL=dict(shape=0)
def spec(L,seed):
    if L['skin']=='#d4231c': L={**L,'skin':'#a3181a'} # red wax is deeper than poster red
    k,sh=L['kind'],L['shape'];v=(seed%97)/97;w=(seed%53)/53
    skin,ins=real(L['skin'],.78),mix(real(L['inside'],.72),'#eccd98' if k not in(0,1,9,10,11,12,14) else '#f4ecd6',.3);plain=k in(10,11,12,14) or L['skin']==L['inside']
    pale=sum(rgb(L['skin']))/3;pat=L['pattern']
    form={0:dict(a=14,H=8.5+2*v,edge=1.3,bulge=.5),1:dict(a=9,H=11.5+3*v,edge=.7,bulge=.15),2:dict(shape=3,a=2.6,b=8,H=5.2,taper=.03,edge=.45,edgecut=2,cutat=(3.,0),gap=2.4,spin=-26),3:dict(shape=4,a=3.8,H=6.2,taper=.38,corner=.3,edge=.3),
     4:dict(a=5.5,H=9.6,edge=0,prof=[max(.35,(1-abs(2*i/14-1)**2.2)**(1/2.2)) for i in range(15)]),5:dict(shape=2,a=9,H=3.3,edge=.5,corner=.6,edgecut=2,cutat=(2.4,0),gap=2.2,spin=-26,up=40,fit=(8.2,3.2)),
     6:dict(shape=1,a=8,b=4.6,H=6.+v,edge=.35,corner=.45,edgecut=2,cutat=(2.8,0),gap=1.8,spin=26),7:dict(shape=1,a=7,b=7,H=3.6+v,edge=.6,corner=.8),
     8:dict(a=5.5,H=15,edge=0,prof=[.35,.72,.92,1.,1.,.96,.88,.76,.6,.43,.33,.42,.52,.5,.36,.1],props=(('cord',.665,.12,3),('tail',.67))),9:dict(a=5.8,H=3.7+.8*v,edge=.7,bulge=.12),
     10:dict(a=5,H=8.5,edge=0,prof=[.9,.97,1.,.97,.92,.85,.76,.66,.55,.43,.31,.2,.12]),11:dict(a=13,H=3.,edge=.9,bulge=.15),12:dict(shape=6,a=5.35,H=6.2,edgecut=0,props=(('bowl',6,4.6),),fit=(6,6.2),up=36),13:dict(a=13,H=17.5,edge=1.,bulge=.6)}[sh]
    s=dict(form);small=s['a']<7
    if plain: rk,rel=(WET if k in(9,10) else NONE),.04
    elif pat==4: rk,rel=BRAIN,.055
    elif pat==1 or 'cloth' in L['rind']: rk,rel=CLOTH,.11
    elif k==0: rk,rel=(ROUGH,.18) if pale<.78 else (WET,.07)
    elif k==1 or 'bloomy' in L['rind'] : rk,rel=(BLOOM,.07) if pale>.72 else (BRAIN,.055)
    elif k==2 or 'washed' in L['rind']: rk,rel=WASHED,.1
    elif L['blot']<.2 or k==6 or 'wax' in L['rind']: rk,rel=WAX,.06
    elif k in(7,8): rk,rel=SMOOTH,.16
    elif k in(9,15,16,13): rk,rel=SMOOTH,.07
    else: rk,rel=ROUGH,.18
    if small: rel*=.75
    if rk==BRAIN: rel=.032
    big=s['a']>12;s.update(rind=rk,relief=rel,th=.35 if big else .12 if rk in(BLOOM,WASHED,BRAIN,WET,NONE) else .2,near=1.6 if big else .7,seed=1+seed%83*.37)
    if rk==WASHED: skin=mix(skin,'#b06a34',.4)
    rc=[skin,mix(skin,'#6b4a28',.2),mix(skin,'#efe6d2',.35),mix(skin,'#8a5a34',.35)]
    if rk==BLOOM: rc=[mix(skin,'#f1ece0',.6),mix(skin,'#e2d8c0',.6),'#d2b68c','#b98a5c']
    if rk in(NONE,WET,WAX): rc=[skin,mix(skin,'#c9a868',.1),mix(skin,'#ffffff',.25),mix(skin,'#a5783e',.14)]
    if rk==WASHED: rc=[skin,mix(skin,'#8f4a22',.3),mix(skin,'#ecc794',.4),mix(skin,'#8a3f20',.45)]
    s.update(rc=rc,pc=[ins,mix(ins,'#c8923f' if k not in(1,11,12) else '#e0c078',.28 if not plain else .06)])
    cr=1 if any(t in L['tex'] for t in('crumbl','flaky','grainy','brittle')) else 3 if any(t in L['tex'] for t in('creamy','runny','spread','soft')) else 0
    if k==8: cr=2
    if k==9: cr=4
    s.update(cut=cr,cutrough={0:.07,1:.2,2:.45,3:.06,4:.1}[cr]*(.5 if small else 1),crk=.4 if cr==1 else 0)
    if cr==3 and k in(1,2) and sh in(0,1,7,9,11): s['ooze']=.25
    if L['vein']: s.update(vein=[.42+.35*w,.7+.25*v,1+(seed%2),2.2,.5],vc=[['#4f6e78','#2f4a50'],['#5f7f78','#3f5f5c'],['#4a6480','#33475f']][seed%3],crk=.5)
    if L['extra']==1: s['ash']=.03*s['H']
    if L['extra']==2: r=.05*s['H'];s['holes']=(r*.5,r*2.1,24,1.1)
    elif k in(3,5,6,7,15,16) and not L['vein'] and sh!=12: s['holes']=(.04,.05+.015*s['H'],10+seed%14,1.4)
    if L['bit']:
        if L['bit']==1: s['bits']=(.3 if s['a']>7 else .17,.38,real(L['bitColor'],.85))
        else: s['coat']=real(L['bitColor'],.85)
    if pat==1: s.update(weave=.045,pitch=9 if big else 12)
    if pat==2: s.update(stamp=art.zigzag(bands=5),st=.13 if big else .09,sc=(mix(skin,'#d8c090',.4),.3),face=art.flower(),ft=.1,fc=0)
    if pat==3: s.update(stamp=art.leaves(1500,int(1500*s['H']/6.283/s['a']),190,seed%9,wrap=True),st=.05,face=art.leaves(700,700,230,seed%7,rings=True),ft=.05,fc=.5,rind=SMOOTH,relief=.05,rc=[mix(skin,'#3a3a20',.35),mix(skin,'#2d2c18',.5),skin,mix(skin,'#8d8a68',.4)],sc=(mix(skin,'#c9c6a2',.55),.6)) if s.get('shape',0)==0 else s.update(rind=LEAF)
    if pat==5: s['props']=(*s.get('props',()),('reeds',5,.42 if small else .9,.15))
    if pat==6 and sh in(0,1,13): s['stamp']='dots';s.update(st=.12,sc=('#7d5626',.35))
    if sh==5: s.update(a=8.3,yaw=90,cutat=(0,1.9),gap=1.1,spin=14,up=42,fit=(6.4,3.2))
    if sh==4: s.update(prof=[max(.14,(1-abs(2*i/26-1)**2.3)**(1/2.3)) for i in range(27)],edge=.6)
    if sh==12 or k==13: s['pits']=0
    return s
