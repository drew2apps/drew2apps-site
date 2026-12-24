import json,csv,re,unicodedata,difflib,os
from collections import Counter,defaultdict
DATA=os.environ['DATA']
D=json.load(open(os.path.join(DATA,'dmi.json'))); T=list(csv.DictReader(open(os.path.join(DATA,'cheeses.csv'))))
slug=lambda u:u.rstrip('/').split('/')[-1].lower()
fold=lambda s:re.sub(r'[^a-z0-9]+',' ',unicodedata.normalize('NFKD',s.replace('ø','o').replace('ł','l').replace('ß','ss')).encode('ascii','ignore').decode().lower()).strip()
na=lambda s:'' if s in (None,'NA','') else s.strip()
rows={}
for x in D:
    rows[slug(x['href'])]=dict(name=x['title'] or x['name'],milk=na(x['made_from']),country=na(x['country_of_origin']),region=na(x['region']),family=na(x['family']),type=na(x['type']),texture=na(x['texture']),rind=na(x['rind']),colour=na(x['colour']),flavour=na(x['flavour']),aroma=na(x['aroma']),fat=na(x['fat_content_in_dry_matter_'] or x['fat_content']),veg=na(x['vegetarian']),syn=', '.join(filter(None,[na(x['synonyms']),na(x['alternative_spellings'])])),maker=na(x['producers']))
for x in T:
    s=slug(x['url']); r=dict(name=x['cheese'],milk=na(x['milk']),country=na(x['country']),region=na(x['region']),family=na(x['family']),type=na(x['type']),texture=na(x['texture']),rind=na(x['rind']),colour=na(x['color']),flavour=na(x['flavor']),aroma=na(x['aroma']),fat=na(x['fat_content']),veg=na(x['vegetarian']).lower().replace('true','yes').replace('false','no'),syn=', '.join(filter(None,[na(x['synonyms']),na(x['alt_spellings'])])),maker=na(x['producers']))
    if s in rows:
        for k,v in r.items():
            if v and not rows[s][k]: rows[s][k]=v
        if x['vegan']=='TRUE': rows[s]['vegan']=1
    else: rows[s]=r; r['vegan']=x['vegan']=='TRUE'
for s,r in rows.items(): r['slug']=s; r['name']=re.sub(r'\s+',' ',r['name'].replace("'",'’')).strip()
if __name__=='__main__':
    R=list(rows.values()); print(len(R))
    key=lambda n:re.sub(r'\b(dop|aoc|aop|pdo|pgi|igp|cheese|the|do|de|du|di|la|le|d|l)\b','',fold(n)).replace(' ','')
    g=defaultdict(list)
    for r in R: g[key(r['name'])].append(r)
    print('EXACT');
    for k,v in g.items():
        if len(v)>1: print('  ',[(r['name'],r['country'],r['slug']) for r in v])
    ks=sorted((k,v[0]) for k,v in g.items() if len(k)>5)
    print('FUZZY')
    for i,(a,x) in enumerate(ks):
        for b,y in ks[i+1:i+400]:
            if abs(len(a)-len(b))<=2 and difflib.SequenceMatcher(None,a,b).quick_ratio()>.93 and difflib.SequenceMatcher(None,a,b).ratio()>.92: print('  ',x['name'],'|',y['name'],'|',x['country'],'|',y['country'],'|',x['slug'],y['slug'])
