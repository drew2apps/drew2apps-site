"""Moves finished drawings into the site: the pictures, the sheet of small ones for the board, and desk/js/cheesepics.js.
  python pack.py LOOKS.json DRAWINGS_DIR SITE_DIR"""
import sys,os,json,shutil;import numpy as np;from PIL import Image
J=json.load(open(sys.argv[1]));D,S=sys.argv[2:4];A=f'{S}/assets/cheese';BACK='#6b1b41'
full=sorted(f[:-5] for f in os.listdir(f'{D}/turn') if f.endswith('.webp') and os.path.exists(f'{D}/still/{f}') and os.path.exists(f'{D}/close/{f}'));F=set(full)
def soften(src,dst,cols=1,rows=1,q=84):
    """The table's shadow runs off the picture. Fade it out before the edge, and leave the cheese alone."""
    a=np.array(Image.open(src).convert('RGBA'));H,W=a.shape[0]//rows,a.shape[1]//cols;t=lambda n:np.clip(np.minimum(np.arange(n),n-1-np.arange(n))/(n*.2),0,1);f=lambda x:x*x*(3-2*x)
    m=np.tile(np.minimum(f(t(H))[:,None],f(t(W))[None]),(rows,cols));sh=(a[...,3]<246)&(a[...,:3].max(2)<70);a[...,3]=np.where(sh,a[...,3]*m,a[...,3]).astype(np.uint8);Image.fromarray(a).save(dst,quality=q,method=4,alpha_quality=80)
for d in('still','turn','close'): shutil.rmtree(f'{A}/{d}',ignore_errors=True);os.makedirs(f'{A}/{d}')
for k in full:
    soften(f'{D}/still/{k}.webp',f'{A}/still/{k}.webp');soften(f'{D}/turn/{k}.webp',f'{A}/turn/{k}.webp',5,4,76);soften(f'{D}/close/{k}.webp',f'{A}/close/{k}.webp',q=78)
of={};cells=[];missing=[]
for i,l in enumerate(J['looks']):
    if all(k in F for k in l['ids']): continue
    p=f'{D}/big/{i}.webp';p=p if os.path.exists(p) else f'{D}/rest/{i}.webp'
    if not os.path.exists(p): missing.append(i);continue
    soften(p,f'{A}/still/{i}.webp')
    for k in l['ids']: of[k]=i
CW,CH,COLS=92,69,44;src=[f'still/{k}' for k in full]+sorted({f'still/{of[k]}' for k in J['order'] if k not in F and k in of},key=lambda s:int(s[6:]));cell={s:i for i,s in enumerate(src)}
rows=-(-len(src)//COLS);m=Image.new('RGBA',(CW*COLS,CH*rows))
for s,i in cell.items(): m.paste(Image.open(f'{A}/{s}.webp').convert('RGBA').resize((CW,CH),Image.LANCZOS),(i%COLS*CW,i//COLS*CH))
m.save(f'{A}/sheet.webp',quality=72,method=6,alpha_quality=70)
pic=[0 if k in F else of.get(k,0) for k in J['order']];cel=[cell.get(f'still/{k}' if k in F else f'still/{of.get(k)}',0) for k in J['order']]
d=lambda o:json.dumps(o,separators=(',',':'))
open(f'{S}/desk/js/cheesepics.js','w').write('// Written by content/cheese/render/pack.py. Do not edit by hand.\n// FULL: cheeses with their own turning pictures. PIC: picture number for each of the rest. SHEET: columns and rows of the small ones; CELL: which is whose.\n'
 f'export const FULL={d(full)};\nexport const PIC={d(pic)};\nexport const SHEET=[{COLS},{rows}];\nexport const CELL={d(cel)};\n')
for k in J['paged']: # the picture on each cheese's own page and in shared links
    a=Image.open(f'{A}/still/{k if k in F else of.get(k,0)}.webp').convert('RGBA').resize((800,600),Image.LANCZOS);b=Image.new('RGB',a.size,BACK);b.paste(a,(0,0),a);b.save(f'{A}/{k}.jpg',quality=86,progressive=True)
size=lambda p:sum(os.path.getsize(f'{A}/{p}/{f}') for f in os.listdir(f'{A}/{p}'))//1024
print('full',len(full),'small',len(src),'missing',len(missing),missing[:20],{p:size(p) for p in('still','turn','close')},'sheet KB',os.path.getsize(f'{A}/sheet.webp')//1024,m.size)
