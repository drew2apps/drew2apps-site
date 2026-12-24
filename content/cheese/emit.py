# Builds desk/js/cheesedata.js.  DATA=<folder> python3 emit.py ../../desk/js/cheesedata.js
# DATA needs dmi.json (the table in github.com/dmi3kno/cheese, MIT), cheeses.csv (TidyTuesday 2024-06-04)
# and papers.json (PubMed records by id). Both cheese tables come from cheese.com; no descriptions are copied.
import json,re,sys,os
from collections import Counter,defaultdict
from merge import rows,fold,DATA
from docs import DOC,NEW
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
    rows['+'+n]=dict(name=n,milk=milk,country=c,region='',family='Blue' if 'blue' in t else 'Pecorino' if 'Pecorino' in n else '',type=t,texture='',rind=r,colour='',flavour='',aroma='',fat='',veg='',syn='',maker='',slug='')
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
KIND=['Blue','White and fluffy','Washed and stinky','Natural rind','Pecorino family','Cheddar family','Gouda family','Swiss style','Parmesan family','Stretchy','Brined','Fresh','Whey','Processed','Made from plants','Everything else']
K={k:i for i,k in enumerate(KIND)}
def kind(r):
    t,f,rd,n=r['type'],r['family'],r['rind'],fold(r['name'])
    if r.get('vegan') or re.search(PLANT,n): return 'Made from plants'
    if 'blue-veined' in t or f in('Blue','Gorgonzola') or re.search(r'\b(blue|bleu|gorgonzola)\b(?!.*(clouds|monday))',n) and not re.search('bluebell|blue clouds|blue monday',n): return 'Blue'
    if 'processed' in t and not re.search('washed|natural|bloomy|mold',rd) and 'unpast' not in r['milk']: return 'Processed'
    if f=='Cheddar' or 'cheddar' in n: return 'Cheddar family'
    if f=='Gouda' or 'gouda' in n: return 'Gouda family'
    if re.search('halloumi|hellim',n): return 'Brined'
    if f in('Pasta filata','Mozzarella') or re.search('mozzarella|caciocavallo|provolone|scamorza|burrata|fior di latte|oaxaca',n): return 'Stretchy'
    if f=='Parmesan' or re.search('parmesan|parmigiano|grana padano',n): return 'Parmesan family'
    if f in('Swiss Cheese','Gruyere') or re.search('emment|gruyere|comte|bergkase|alpkase',n): return 'Swiss style'
    if f=='Pecorino' or 'pecorino' in n: return 'Pecorino family'
    if f=='Feta' or 'brined' in t or re.search('beyaz|\\bfeta\\b|halloumi',n): return 'Brined'
    if t.strip()=='whey' or 'ricotta' in n or ('whey' in t and not rd): return 'Whey'
    if 'washed' in rd or 'smear' in t: return 'Washed and stinky'
    if 'bloomy' in rd or f in('Brie','Camembert') or re.search(r'\b(brie|camembert)\b',n) or 'mold ripened' in rd or ('soft-ripened' in t and 'natural' not in rd): return 'White and fluffy'
    if 'fresh' in t or f=='Cottage' or re.search(r'\bchevre\b|cream cheese',n): return 'Fresh'
    if 'whey' in t: return 'Whey'
    if 'natural' in rd or 'cloth' in rd: return 'Natural rind'
    return 'Everything else'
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
    if 'washed' in rd or 'smear' in t: add('brevi deb geo glut coryn','26082119')
    if 'natural' in rd and not re.search('fresh|brined|whey',t) and k in('Natural rind','Blue','Cheddar family','Swiss style','Pecorino family') and 'waxed' not in rd: add('deb staph penic brevi brachy scop','25036636')
    return m,src
doc={}
for n,ks,x,p in DOC:
    for s in n: doc[s]=(ks.split(),x,p)
papers=[];pi={}
def pid(p):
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
# 0 wheel 1 drum 2 log 3 pyramid 4 ball 5 heart 6 block 7 square 8 pear 9 small round
SHAPES={'Blue':[1,1,0],'White and fluffy':[9,9,1,7],'Washed and stinky':[9,7,0,9],'Natural rind':[0,0,1,2,9],'Pecorino family':[0,1],'Cheddar family':[1,1,6],'Gouda family':[0],'Swiss style':[0],'Parmesan family':[1],'Stretchy':[4,8],'Brined':[6],'Fresh':[4,9,2],'Whey':[1,4],'Processed':[6,7],'Made from plants':[9,2],'Everything else':[0,1,6,9]}
def shape(r,k):
    n=fold(r['name']); h=sum(map(ord,n))
    for w,s in [('pyramid|valencay|pouligny',3),('log|buche|sainte maure|roule|rouleau|bucheron|stick|string',2),('ball|boule|edam|mimolette|mozzarella|burrata|bocconcini|kugel|boerenkaas ball|crottin|button',4),('heart|coeur|neufchatel',5),('brick|block|feta|halloumi|slices|bar$',6),('square|carre|pave|taleggio|robiola|pont l',7)]:
        if re.search(r'\b(%s)'%w,n): return s
    if n in('provolone','caciocavallo','scamorza') or re.search('provolone|caciocavallo|scamorza',n): return 8
    o=SHAPES[k]; return o[h%len(o)]
clist=[];cidx={}
def cid(c):
    if c not in cidx: cidx[c]=len(clist); clist.append(c)
    return cidx[c]
rowsout=[];cnt=Counter();st=Counter()
for s,r in sorted(rows.items(),key=lambda kv:fold(kv[1]['name'])):
    k=kind(r); mk=sum(1<<i for i,(n,p) in enumerate(MILK) if re.search(p,r['milk'].lower())); 
    if k=='Made from plants': mk=32
    cs=countries(r['country']); raw=2 if 'unpasteurized' in r['milk'] and 'or un' not in r['milk'] else 1 if 'pasteurized' in r['milk'] and 'or un' not in r['milk'] else 0
    d=doc.pop(s,None)
    if d: status,co=2,combo(*d)
    else:
        m,src=typical(r,k); status,co=(1,combo(m,'',src)) if m else (0,-1)
    typ=', '.join(x for x in r['type'].split(', ') if x not in('artisan','blue-veined','brined','whey','processed') )
    fat=r['fat'] if re.fullmatch(r'[\d.\-– ]+%',r['fat']) else ''
    rowsout.append([r['name'],s if s[0]!='+' else '',mk,[cid(c) for c in cs],K[k],status,co,shape(r,k),raw,1 if r['veg'] in('yes','true') else 0,typ,r['rind'],r['texture'].replace(' and ',', '),r['colour'],r['flavour'],r['aroma'],r['region'][:60],fat])
    cnt[k]+=1; st[status]+=1
print(len(rowsout),cnt,st,'unused docs',list(doc)); print('combos',len(combos),'papers',len(papers),'countries',len(clist))
print('no area',[c for c in clist if c not in AREA]); print('no milk',sum(1 for r in rowsout if r[2]==0),'no country',sum(1 for r in rowsout if not r[3]))
# the rind time-lapse and oddities cite these too
extra={p:pid(p) for p in ['25036636','26082119','20655414','35984584','34648730','42785314','24670012']}; print(extra)
J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
open(OUT,'w').write('// Written by content/cheese/emit.py. Do not edit by hand.\n// Row: name, cheese.com address, milk bits, countries, kind, microbe status (2 found, 1 usual for the kind, 0 nothing), microbe set, shape, raw milk (2 raw, 1 pasteurised), vegetarian, type, rind, texture, colour, flavour, aroma, region, fat\n'
 f'export const KINDS={J(KIND)};\nexport const COUNTRIES={J(clist)};\nexport const AREAS={J([AREA.get(c,"") for c in clist])};\nexport const PAPERS={J(papers)};\nexport const SETS={J(combos)};\nexport const ROWS=[\n'+',\n'.join(map(J,rowsout))+'\n];\n')
print(os.path.getsize(OUT))
