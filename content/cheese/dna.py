# Measured DNA shares for named cheeses, from MetaCheeseDB (github.com/magliulo/metacheesedb, folder data/).
# Shares are of the DNA the database could put a name to, averaged over a cheese's samples.
import csv,os,re,sys
from collections import defaultdict,Counter
csv.field_size_limit(10**9)
SOURCE=['https://magliulo.github.io/metacheesedb','MetaCheeseDB: DNA readings from 1,593 cheese samples','Magliulo and colleagues, 2026']
# their name(s) -> our cheese. Left out: brand names, farm names, vague names, and cheddar samples from lab trials.
MAP={'Cheddar':'cheddar','Water_buffalo_mozzarella':'mozzarella-di-bufala','Parmigiano_Reggiano':'parmesan','Caciocavallo_Silano Caciocavallo_Silano_1M Caciocavallo_Silano_2M':'+Caciocavallo Silano','Caciocavallo':'caciocavallo','Noord_Hollandse_Gouda':'gouda','Asiago':'asiago',
'Tomme':'tomme','Provolone_del_Monaco Provolone_del_Monaco_DOP':'provolone-del-monaco','Taleggio':'taleggio','Pecorino_Romano Pecorino_Romano_DOP':'pecorino-romano','Gorgonzola Gorgonzola_dolce':'gorgonzola','Brie':'brie','Fontina Fontina_Valdostana Fontina_DOP_Alpeggio':'fontina-val-daosta','Montasio':'montasio','Mozzarella':'mozzarella','Maasdam':'maasdam',
'Fiore_Sardo_DOP Fiore_Sardo Fiore_Sardo_18_M':'fiore-sardo','Pecorino_Sardo Pecorino_Sardo_maturo_DOP Pecorino_Sardo_12_M Pecorino_Sardo_24_M':'+Pecorino Sardo','Toma_Piemontese':'toma-piemontese','Pecorino_Toscano Pecorino_Toscano_DOP Pecorino_Toscano_DOP_stagionato':'+Pecorino Toscano','Marzolina_fresca Marzolina_stagionata':'+Marzolina','Castelmagno Castelmagno_fresco':'castelmagno','Canestrato_Pugliese':'canestrato','Feta':'feta','Monte_Veronese':'+Monte Veronese','Los_beyos':'+Los Beyos',
'Fourme_d_Ambert':'+Fourme d’Ambert','Abondance':'abondance','Edam':'edam','Jibneh':'jibneh-arabieh','Roquefort':'roquefort','Pecorino_Bagnolese Pecorino_Bagnolese_classico':'+Pecorino Bagnolese','Valtellina_Casera':'+Valtellina Casera','Provolone_Valpadana Provolone_Valpadana_DOP':'provolone-valpadana','Fossa':'infossato','Queso_Mahon':'mahon','Puzzone_di_Moena':'+Puzzone di Moena',
'Tarentaise':'tarentaise','Camembert':'camembert','Stichelton':'stichelton','Stawley':'stawley','Garrotxa':'garrotxa','Challerhocker':'challerhocker','Bonne_bouche':'bonne-bouche','Rush_creek_reserve':'+Rush Creek Reserve','Double_Gloucester':'double-gloucester','Red_Leicester':'red-leicester','Wensleydale_Cranberry':'wensleydale-cranberries','Bitto':'+Bitto','Scamorza':'scamorza','Caciotta':'caciotta',
'Chabichou_du_Poitou':'chabichou-du-poitou','Crottin_de_Chavignol_Chavignol':'crottin-de-chavignol','Pouligny_Saint_Pierre':'pouligny-saint-pierre','Sainte_Maure_de_Touraine':'sainte-maure-de-touraine-aoc','Beaufort':'beaufort','Brocciu_Corse_Passu':'brocciu','Valencay':'valencay','Salers':'salers','Cantal_Forme_de_Cantal_Cantalet':'cantal','Emmental_francais_est_central_PGI':'emmental','Comté':'comte','Bleu_des_Causses':'bleu-des-causses','Epoisses_de_Bourgogne':'epoisses-de-bourgogne','Selles_sur_Cher':'selles-sur-cher','Tomme_de_Savoie':'tomme-de-savoie','Tomme_des_Pyrénées':'+Tomme des Pyrénées','Langres':'langres','Neufchatel':'neufchatel','Camembert_de_Normandie':'camembert-de-normandie','Chaource':'chaource','Maroilles_Marolles':'maroilles','Pont_l_Eveque':'pont-leveque','Reblochon_Reblochon_de_Savoie':'reblochon','Bleu_d_Auvergne':'bleu-dauvergne','Brie_de_Meaux':'brie-de-meaux','Ossau_Iraty':'+Ossau-Iraty','Livarot':'livarot','Brie_de_Melun':'brie-de-melun','Morbier':'morbier','Rocamadour':'rocamadour','Saint_Marcellin':'saint-marcellin','Saint_Nectaire':'saint-nectaire','Picodon_de_I_Ardeche':'picodon-de-chevre','Fourme_de_Montbrison':'fourme-de-montbrison',
'Havarti_PGI':'original-havarti','Danablu':'danablu-danish-blue','Idiazábal':'idiazabal','Queso_Zamorano':'zamorano','Queso_Manchego':'manchego','Queso_Castellano_PGI':'+Queso Castellano','Queso_Majorero':'majorero','Queso_Nata_de_Cantabria':'+Queso Nata de Cantabria','Gamoneu_Gamonedo Gamoneu':'gamoneu','Afuega_l_Pitu':'queso-de-afuegal-pitu','Queso_Tetilla':'tetilla','Arzúa_Ulloa':'+Arzúa-Ulloa','Blue_Stilton':'stilton','Queso_de_la_Serena':'la-serena','Queso_de_Murcia':'queso-de-murcia','Queso_Palmero':'+Queso Palmero','Queso_Ibores':'+Queso Ibores','Queso_San_Simón':'san-simon','Queso_Camerano':'+Queso Camerano','Queso_Cebreiro':'+Cebreiro','Queso_Urgélia':'+Queso Urgèlia','Queso_Acehucheno':'+Queso de Acehúche','Quesucos_de_Liébana':'+Quesucos de Liébana','Queso_Valdeón':'+Queso de Valdeón','Picon_Bejes_Tresviso':'+Picón Bejes-Tresviso','Cotija':'cotija'}
PLAIN=lambda x:re.sub(r'[^ -~]+','?',x)  # their file has lost its accents
def target(n):
    if n.startswith('Grana_Padano'): return 'grana-padano'
    if n.startswith('Trentingrana'): return '+Trentingrana'
    for k,v in MAP.items():
        if PLAIN(n) in PLAIN(k).split(): return v
KEY=[('lactis','Lactococcus lactis'),('cremoris','Lactococcus cremoris'),('garv','Lactococcus (garvieae|petauri)'),('thermo','Streptococcus thermophilus'),('helv','Lactobacillus helveticus'),('delb','Lactobacillus delbrueckii'),('casei','Lacticaseibacillus'),('plant','Lactiplantibacillus plantarum'),('brevis','Levilactobacillus brevis'),('lacto',r'\w*lactobacillus'),('leuco','Leuconostoc'),('entero','Enterococcus'),('carno','Carnobacterium'),('tetra','Tetragenococcus'),('propi','Propionibacterium freud'),('brevi','Brevibacterium'),('coryn','Corynebacterium'),('glut','Glutamicibacter|Arthrobacter'),('micro','Microbacterium'),('brachy','Brachybacterium'),('staph','Staphylococcus'),('psych','Psychrobacter'),('marine','Halomonas|Vibrio|Pseudoalteromonas|Marinomonas|Chromohalobacter|Marinobacter'),('deb','Debaryomyces'),('geo','Geotrichum|Galactomyces'),('kluy','Kluyveromyces'),('yarrow','Yarrowia'),('cand','Candida'),('roq','Penicillium roqueforti'),('cam','Penicillium camemberti'),('penic','Penicillium'),('scop','Scopulariopsis'),('mucor','Mucor')]
def key(s): return next((k for k,p in KEY if re.match('(?:'+p+')',s)),'')
def label(s):
    if re.match(r'GGB|SGB|\w+_unclassified',s): return 'Species without a name'
    g=s.split('_')
    if re.search(r'_(sp|SGB\d+)(_|$)',s): return g[0]+' species'
    return ' '.join(x for x in g[:2])
def read(folder):
    meta={}
    raw=open(folder+'/MetaCheeseDB_metadata.tsv','rb').read()
    text='\n'.join(l.decode('utf-8') if ok(l) else l.decode('latin-1') for l in raw.split(b'\n'))
    for x in csv.DictReader(text.splitlines(),delimiter='\t'): meta[x['']]=x
    got=defaultdict(list); unused=Counter()
    R=csv.reader(open(folder+'/MetaCheeseDB_taxonomy.tsv',encoding='latin-1'),delimiter='\t'); h=next(R)
    for r in R:
        x=meta[r[0]]; n=x['Commercial_name']; t=target(n)
        if n=='NA': continue
        if not t: unused[n]+=1; continue
        if t=='cheddar' and x['Dataset']!='WalshAM_2020': continue # the other two sets are lab trials
        v=Counter()
        for i,c in enumerate(r):
            if i and c not in('','0','NA') and float(c)>0: v[label(h[i])]+=float(c)
        tot=sum(v.values())
        if tot<5: continue # next to nothing could be named
        got[t].append((x['Part_of_cheese'],{a:b/tot*100 for a,b in v.items()}))
    out={}
    for t,l in got.items():
        parts={p for p,_ in l}; part='w' if len(parts)>1 or 'Core_AND_rind' in parts else 'r' if 'Rind' in parts else 'c'
        m=Counter()
        for _,v in l:
            for a,b in v.items(): m[a]+=b/len(l)
        out[t]=(len(l),part,[(a,round(b,1)) for a,b in m.most_common() if b>=.5])
    return out,unused
def ok(l):
    try: l.decode('utf-8'); return True
    except UnicodeDecodeError: return False
if __name__=='__main__':
    o,u=read(sys.argv[1]); print(len(o),'left out',dict(u))
    from merge import rows
    print('missing',[k for k in o if k[0]!='+' and k not in rows],'not read',[v for v in list(MAP.values())+['+Trentingrana','grana-padano'] if v not in o])
    for k,(n,p,l) in o.items(): print(k,n,p,'; '.join(f'{a} {b}' for a,b in l[:7]))
