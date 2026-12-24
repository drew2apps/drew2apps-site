# Builds desk/js/cheesedata.js.  DATA=<folder> python3 emit.py ../../desk/js/cheesedata.js
# DATA needs dmi.json (the table in github.com/dmi3kno/cheese, MIT), cheeses.csv (TidyTuesday 2024-06-04)
# papers.json (PubMed records by id) and metacheesedb/ (the data folder of github.com/magliulo/metacheesedb). Both cheese tables come from cheese.com; no descriptions are copied.
import json,re,sys,os
from collections import Counter,defaultdict
from merge import rows,fold,DATA
from docs import DOC,NEW
import traits as T
import dna
DESC={x['href'].rstrip('/').split('/')[-1].lower():x['description'] or '' for x in json.load(open(os.path.join(DATA,'dmi.json')))}
P=json.load(open(os.path.join(DATA,'papers.json')))
OUT=sys.argv[1]
for a,b in [('serra-da-estrela-dop','serra-da-estrela'),('crottin-du-chavignol','crottin-de-chavignol'),('le-roule','roule'),('le-brin','brin'),('sraffordshire-organic','staffordshire-organic'),('gruyere','le-gruyere-aop'),('comte-12-months','comte'),('comte-18-months','comte')]:
    x,y=rows.pop(a),rows[b]
    for k,v in x.items():
        if v and not y.get(k): y[k]=v
dropped=['airag'] # fermented milk, not cheese
for d in dropped: rows.pop(d,None)
rows['le-gruyere-aop']['name']='Gruyère'; rows['comte']['name']='Comté'
rows['niolo'].update(family='',type='soft') # listed as a cheddar; it is a washed Corsican sheep's cheese
fixname={'oro-itlaiano':'Oro Italiano'}
for k,v in fixname.items():
    if k in rows: rows[k]['name']=v
for n,(milk,c,t,r) in NEW.items():
    rows['+'+n]=dict(name=n,milk=milk,country=c,region='',family='Blue' if 'blue' in t else 'Pecorino' if 'Pecorino' in n else 'Parmesan' if n=='Trentingrana' else 'Pasta filata' if 'Caciocavallo' in n else '',type=t,texture='',rind=r,colour='',flavour='',aroma='',fat='',veg='',syn='',maker='',slug='')
# ---- countries
NATION={'Holland':'Netherlands','Middle East':None,'countries throughout the world':None,'Great Britain':'United Kingdom','Swaziland':'Eswatini','Tibet':'Tibet','Macedonia':'North Macedonia','Eastern Mediterranean':None,'Caribbean':None}
def countries(s):
    o=[]
    for c in re.split(r', | and ',s):
        c=c.strip()
        if not c: continue
        c=NATION.get(c,c)
        if c and c not in o: o.append(c)
    if 'United Kingdom' in o and any(x in o for x in('England','Scotland','Wales','Isle of Man','Northern Ireland')): o.remove('United Kingdom')
    return o
AREA=dict.fromkeys(['England','Scotland','Wales','United Kingdom','Isle of Man','Northern Ireland'],'Britain')
for a,cs in {'Rest of Europe':'Belgium|Portugal|Greece|Finland|Norway|Croatia|Hungary|Romania|Russia|Czech Republic|Iceland|Bulgaria|North Macedonia|Serbia|Poland|Lithuania|Georgia|Armenia|Albania|Slovakia|Andorra|Montenegro|Ukraine|Belarus|Slovenia|Estonia|Latvia|Bosnia and Herzegovina|Kosovo|Malta|Luxembourg',
 'Middle East & Cyprus':'Cyprus|Lebanon|Israel|Jordan|Turkey|Syria|Palestine|Iraq|Iran|Egypt|Azerbaijan','Asia & Africa':'India|China|Nepal|Tibet|Mongolia|Afghanistan|Bangladesh|Pakistan|Japan|Mauritania|Eswatini|Kazakhstan|Morocco|Ethiopia|Philippines|Bhutan',
 'Latin America':'Mexico|Brazil|Argentina|Chile|Colombia|El Salvador|Nicaragua|Venezuela|Uruguay|Honduras|Peru|Cuba'}.items():
    for c in cs.split('|'): AREA[c]=a
# ---- milk
MILK=[('cow',r'\bcow'),('goat','goat'),('sheep','sheep|ewe'),('buffalo','buffalo'),('other','yak|camel|mare|donkey|moose|reindeer')]
PLANT=r'cashew|macadamia|\bnut cheese|\bbliss\b|blissful|slices of bliss'
KIND=['Blue','White and fluffy','Washed and stinky','Natural rind','Pecorino family','Cheddar family','Gouda family','Swiss style','Parmesan family','Stretchy','Brined','Fresh','Whey','Processed','Made from plants','Soft and plain','Firm and plain']
K={k:i for i,k in enumerate(KIND)}
def kind(r):
    t,f,rd,n,s=r['type'],r['family'],r['rind'],fold(r['name']),r['slug']
    if s in T.HAND and T.HAND[s][0] in K: return T.HAND[s][0]
    if r.get('vegan') or re.search(PLANT,n): return 'Made from plants'
    if s not in T.NOT_BLUE and ('blue-veined' in t or f in('Blue','Gorgonzola') or re.search(r'\b(blue|bleu|gorgonzola)\b',n) and not re.search('bluebell|blue clouds|blue monday',n)): return 'Blue'
    if 'processed' in n or s in('kiri','cold-pack','marbled-cheeses','amul-cheese-spread','pasteurized-processed','catupiry'): return 'Processed'
    if f=='Cheddar' and 'bierkase' not in n or 'cheddar' in n: return 'Cheddar family'
    if f=='Gouda' or re.search(r'gouda|\bedam\b|babybel',n): return 'Gouda family'
    if re.search('halloumi|hellim',n): return 'Brined'
    if f in('Pasta filata','Mozzarella') or re.search('mozzarella|caciocavallo|provolone|scamorza|burrata|fior di latte|oaxaca',n): return 'Stretchy'
    if f=='Parmesan' or re.search('parmesan|parmigiano|grana padano',n): return 'Parmesan family'
    if f in('Swiss Cheese','Gruyere') or re.search('emment|gruyere|comte|bergkase|alpkase',n): return 'Swiss style'
    if f=='Pecorino' or 'pecorino' in n: return 'Pecorino family'
    if f=='Feta' or re.search('beyaz|\\bfett?a\\b',n): return 'Brined'
    if 'washed' in rd or 'smear' in t: return 'Washed and stinky'
    if 'ricotta' in n or t.strip()=='whey' or ('whey' in t and not rd): return 'Whey'
    if 'bloomy' in rd or f in('Brie','Camembert') or re.search(r'\b(brie|camembert)\b',n) or 'mold ripened' in rd or ('soft-ripened' in t and 'natural' not in rd): return 'White and fluffy'
    if 'brined' in t: return 'Brined'
    if 'fresh' in t or f=='Cottage' or re.search(r'\bchevre\b|cream cheese',n): return 'Fresh'
    if 'whey' in t: return 'Whey'
    if 'natural' in rd or 'cloth' in rd: return 'Natural rind'
    if 'processed' in t: return 'Processed'
    return 'Soft and plain' if re.search('soft',t) and not re.search('hard|firm',t) else 'Firm and plain'
def typical(r,k):
    t,rd,f=r['type'],r['rind'],r['family']; m=[]; src=[]
    def add(ks,*p):
        for x in ks.split():
            if x not in m: m.append(x)
        for x in p:
            if x not in src: src.append(x)
    if k in('Made from plants','Processed','Whey'): return m,src
    if k=='Blue': add('roq','26091176')
    if k=='Cheddar family': add('cremoris casei','37630612')
    if k=='Gouda family': add('cremoris lactis casei','38237418')
    if k=='Swiss style': add('thermo delb propi' if (f=='Swiss Cheese' or 'emment' in fold(r['name'])) else 'thermo delb','34363005',*(['26275229'] if (f=='Swiss Cheese' or 'emment' in fold(r['name'])) else []))
    if k=='Parmesan family': add('thermo helv delb','38567075')
    if k=='Stretchy': add('thermo','30621867')
    if k=='Brined' and (f=='Feta' or 'feta' in fold(r['name'])): add('lactis thermo delb','35630516')
    if k=='Pecorino family': add('lactis thermo casei','20227601')
    if k=='Fresh' and f=='Cottage': add('thermo lactis','34208094')
    if 'bloomy' in rd or k=='White and fluffy': add('cam geo','24670012')
    if ('washed' in rd or 'smear' in t) and k!='Swiss style': add('brevi deb geo glut coryn','26082119')
    if 'natural' in rd and not re.search('fresh|brined|whey',t) and k in('Natural rind','Blue','Cheddar family','Swiss style','Pecorino family') and 'waxed' not in rd: add('deb staph penic brevi brachy scop','25036636')
    return m,src
doc={}
for n,ks,x,p in DOC:
    for s in n: doc[s]=(ks.split(),x,p)
papers=[];pi={}
DNA,_=dna.read(os.path.join(DATA,'metacheesedb')); species=[];si={};shares={}
def sp(n):
    if n not in si: si[n]=len(species); species.append([n,dna.key(n)])
    return si[n]
def pid(p):
    if p=='dna':
        if p not in pi: pi[p]=len(papers); papers.append(dna.SOURCE)
        return pi[p]
    if p=='natgeo':
        if p not in pi: pi[p]=len(papers); papers.append(['https://www.nationalgeographic.com/culture/article/maggot-cheese-casu-marzu-sardinia-italy','The maggot cheese of Sardinia','National Geographic'])
        return pi[p]
    if p not in pi:
        q=P[p]; pi[p]=len(papers); papers.append([q['doi'],q['t'].rstrip('.').replace('^',''),f"{q['au']}{' et al.' if q['n']>1 else ''}, {q['j']} {q['y']}"])
    return pi[p]
combos=[];ci={}
def combo(ks,x,ps):
    k=(tuple(ks),x,tuple(ps))
    if k not in ci: ci[k]=len(combos); combos.append([' '.join(ks),x,[pid(p) for p in ps]])
    return ci[k]
def words(x): return ', '.join(w.strip() for w in re.split(', | and ',x) if w.strip())
def short(s): return s if len(s)<=95 else ', '.join(s[:80].split(', ')[:-1])+' and others'
SYNDROP=re.compile(r'lactose|soy|gluten',re.I)
def alias(r):
    o=[]
    for a in re.split(r',|;|/',r['syn']):
        a=a.strip(' ()'); f=fold(a)
        if 2<len(a)<40 and f and f not in fold(r['name']) and not SYNDROP.search(a) and f not in map(fold,o): o.append(a)
    if T.ALSO.get(r['slug']): o.insert(0,T.ALSO[r['slug']])
    return ', '.join(o[:8])
def traits(r,k):
    s,text=r['slug'],DESC.get(r['slug'],''); h=T.HAND.get(s); bit,wrap=T.extras_from(r['name'],r['syn'],r['rind'],text)
    if h: sh,size,skin,ins,pat,ex=h[1:]; sh=sh; bit=bit if s in() else None; wrap=None
    else:
        sh=T.shape_from(r['name'],text); d=T.PLAIN[k]
        size=T.SIZE[sh] if sh else d[1]
        if sh=='wheel' and k in('Swiss style','Gouda family'): size=1.1
        if sh in('drum','wheel') and k in('White and fluffy','Washed and stinky') : size=.75; sh='round' if sh=='wheel' else 'drum'
        if not sh: sh=d[0]
        if k=='Cheddar family' and not T.shape_from(r['name'],text) and 'cloth' in r['rind']: sh,size='drum',1
        if re.search(r'\b(baby|mini|petit|petite|button|small)\b',fold(r['name'])): size*=.65
        skin=ins=pat=ex=''
        if 'wax' in r['rind'] or 'wax' in text:
            for _,p,c in T.WAX:
                if re.search(p,text,re.I): skin=c; break
        if wrap and not skin: skin,pat=wrap[1],wrap[2]
        if re.search(r'line of (?:edible |vegetable )?ash|layer of (?:edible |vegetable |\w+ )?ash|ash (?:line|layer|vein|ribbon|running|through)',text,re.I): ex='ash line'
        if re.search(r'(?:large|big|small|irregular|round|many|tiny|characteristic|with|walnut)[^.]{0,25}\b(?:holes|eyes)\b',text,re.I) and k!='Blue': ex='holes'
        if re.search(r'baskets?[- ]?(?:weave|pattern|mark|impress)|herringbone|zig-?zag|woven pattern',text,re.I): pat='zigzag'
    lo,hi=T.AGE.get(s) or T.age_from(text)
    if k in('Fresh','Whey') and lo>60 and 'salata' not in s: lo=hi=0
    star=T.STARS.index(s if s in T.STARS else '+')+1 if s in T.STARS else 0
    return T.S[sh],round(size,2),skin,ins,['','cloth','zigzag','leaf','wrinkle','stripes','dots'].index(pat),['','ash line','holes'].index(ex),[bit[0],bit[1],bit[2]] if bit else 0,wrap[0] if wrap else '',lo,hi,star
clist=[];cidx={}
def cid(c):
    if c not in cidx: cidx[c]=len(clist); clist.append(c)
    return cidx[c]
rowsout=[];cnt=Counter();st=Counter()
for s,r in sorted(rows.items(),key=lambda kv:fold(kv[1]['name'])):
    r.update(T.FIX.get(s,{})); r.update({a:b for a,b in T.FILL.get(s,{}).items() if not r[a] or s=='casu-marzu'}); k=kind(r); home=T.HOME.get(s); mk=sum(1<<i for i,(n,p) in enumerate(MILK) if re.search(p,r['milk'].lower())); 
    if k=='Made from plants': mk=32
    cs=countries(r['country'])
    if home: cs=[home]+[c for c in cs if c!=home]
    if 'Canada' in cs and r['region']=='Lombardy': cs=['Canada']
    raw=2 if 'unpasteurized' in r['milk'] and 'or un' not in r['milk'] else 1 if 'pasteurized' in r['milk'] and 'or un' not in r['milk'] else 0
    d=doc.pop(s,None)
    if s in DNA:
        n,part,l=DNA[s]; shares[s.lstrip('+')]=[n,part]+[[sp(a),b] for a,b in l]
        by=Counter()
        for a,b in l: by[dna.key(a)]+=b
        ks,x,ps=d or ([],'',[]); known={q.rstrip('~') for q in ks}
        d=([q for q,b in by.most_common() if q and b>=1 and q not in known and not (q=='cremoris' and 'lactis~' in ks)]+list(ks),x,list(ps)+['dna'])
    if d: status,co=2,combo(*d)
    else:
        m,src=typical(r,k); status,co=(1,combo(m,'',src)) if m else (0,-1)
    typ=', '.join(x for x in r['type'].split(', ') if x not in('artisan','blue-veined','brined','whey','processed') )
    sh,size,skin,ins,pat,ex,bit,wrap,lo,hi,star=traits(r,k)
    rowsout.append([r['name'],s if s[0]!='+' else '',mk,[cid(c) for c in cs],K[k],status,co,raw,typ,r['rind'],words(r['texture']),words(r['colour']),words(r['flavour']),words(r['aroma']),short(r['region']) if r['region']!='Lombardy' or 'Italy' in cs else '',alias(r),[sh,size,skin,ins,pat,ex],bit,wrap,lo,hi,star])
    cnt[k]+=1; st[status]+=1
print(len(rowsout),cnt,st,'unused docs',list(doc)); print('combos',len(combos),'papers',len(papers),'countries',len(clist))
print('no area',[c for c in clist if c not in AREA]); print('no milk',sum(1 for r in rowsout if r[2]==0),'no country',sum(1 for r in rowsout if not r[3]))
# the rind time-lapse and oddities cite these too
extra={p:pid(p) for p in ['25036636','26082119','20655414','35984584','34648730','42785314','24670012']}; print(extra)
J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
open(OUT,'w').write('// Written by content/cheese/emit.py. Do not edit by hand.\n// Row: name, cheese.com address, milk bits, countries, kind, microbe status (2 found, 1 usual for the kind, 0 nothing), microbe set, raw milk (2 raw, 1 pasteurised), type, rind, texture, colour, flavour, aroma, region, other names, look [shape, size, rind colour, inside colour, pattern, 1 ash line 2 holes], bits [name, 1 inside 2 outside, colour], wrap, youngest and oldest age in days, fame\n'
 f'export const KINDS={J(KIND)};\nexport const COUNTRIES={J(clist)};\nexport const AREAS={J([AREA.get(c,"") for c in clist])};\nexport const PAPERS={J(papers)};\nexport const SETS={J(combos)};\nexport const ROWS=[\n'+',\n'.join(map(J,rowsout))+'\n];\n')
print(os.path.getsize(OUT))
J2=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
ident=lambda s:s if s in rows else re.sub(' ','-',fold(s))
open(OUT.replace('cheesedata','cheesedna'),'w').write('// Written by content/cheese/emit.py from MetaCheeseDB (github.com/magliulo/metacheesedb). Do not edit by hand.\n// SPECIES: name, key in cheesecast.js. DNA: cheese id: samples, part tested (c inside, r rind, w both), then [species, share of the DNA that could be named, in %].\n'
 f'export const SPECIES={J2(species)};\nexport const DNA={{\n'+',\n'.join(f'{J2(ident(k))}:{J2(v)}' for k,v in shares.items())+'\n};\n')
print('dna',len(shares),'species',len(species),'not used',[k for k in DNA if k.lstrip('+') not in shares])
from collections import Counter as _C
if os.environ.get('SHOW'):
    inv={v:k for k,v in T.S.items()}
    print('shapes',_C(inv[r[16][0]] for r in rowsout),'aged',sum(1 for r in rowsout if r[19]),'bits',_C(r[17][0] for r in rowsout if r[17]),'wraps',_C(r[18] for r in rowsout if r[18]),'alias',sum(1 for r in rowsout if r[15]),'lookalikes',max(_C(json.dumps([r[16],r[17],r[11],r[9]]) for r in rowsout).values()))
    print('hand missing',[k for k in T.HAND if k not in rows],'star missing',[k for k in T.STARS if k not in rows],'home missing',[k for k in T.HOME if k not in rows])
