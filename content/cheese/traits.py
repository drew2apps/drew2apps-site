# What each cheese looks like, how old it gets and which family it is in.
# First choice: the hand-checked table below. Then facts named in its listing. Then one plain shape per family.
import re
S=dict(wheel=0,drum=1,log=2,pyramid=3,ball=4,heart=5,block=6,square=7,pear=8,round=9,cone=10,disc=11,bowl=12,barrel=13)
# slug: family, shape, size (1 = a dinner plate), rind colour, inside colour, pattern, extras
# patterns: cloth weave, zigzag (pressed in a woven belt), leaf, wrinkle, stripes (reed bands), dots (stamped rind). extras: ash line, holes, no-vein
HAND={
 'brie':('White and fluffy','disc',1.1,'','#fbe9b5','',''),'brie-de-meaux':('White and fluffy','disc',1.15,'','#fbe3a0','',''),'brie-de-melun':('White and fluffy','disc',1,'#eadfc8','#f8dc92','',''),
 'camembert':('White and fluffy','round',.8,'','#fbe7ae','',''),'camembert-de-normandie':('White and fluffy','round',.8,'#f1e6cf','#fae09a','',''),
 'stilton':('Blue','drum',1,'#a98c62','#fbf1d3','',''),'roquefort':('Blue','drum',.85,'#f3eeda','#fbf8ea','',''),'gorgonzola':('Blue','drum',1,'#c9a37a','#fdf4d8','',''),
 'cabrales':('Blue','drum',.9,'#8d8562','#efe9d2','leaf',''),'danablu-danish-blue':('Blue','drum',.85,'#f1ecd9','#fdfaf0','',''),'shropshire-blue':('Blue','drum',.95,'#b5834a','#f49a35','',''),'bleu-dauvergne':('Blue','drum',.85,'#cfc7a8','#faf2d6','',''),'fourme-de-montbrison':('Blue','drum',.85,'#d9853a','#fbf0cf','',''),
 'emmental':('Swiss style','wheel',1.25,'#d9a650','#ffe07a','','holes'),'kaltbach-emmentaler-aop':('Swiss style','wheel',1.25,'#4d3f34','#fbd66a','','holes'),'leerdammer':('Swiss style','wheel',1,'#f2bd2c','#ffe48c','','holes'),'maasdam':('Swiss style','wheel',1,'#f2bd2c','#ffe48c','','holes'),'jarlsberg':('Swiss style','wheel',1,'#f0b428','#ffe693','','holes'),'swiss':('Swiss style','block',1,'#ffe79c','#ffe79c','','holes'),
 'le-gruyere-aop':('Swiss style','wheel',1.2,'#a8743a','#fbdb85','',''),'comte':('Swiss style','wheel',1.2,'#b07a3c','#f9d678','',''),'beaufort':('Swiss style','wheel',1.2,'#b98347','#fbe296','',''),'abondance':('Washed and stinky','wheel',1,'#b9743a','#f8dc92','',''),'appenzeller':('Washed and stinky','wheel',1,'#9c6a3a','#f9dd8c','',''),
 'parmesan':('Parmesan family','barrel',1.15,'#e3b052','#f8dc97','dots',''),'grana-padano':('Parmesan family','barrel',1.1,'#e0ac50','#f9e0a2','dots',''),'cravero-parmigiano-reggiano':('Parmesan family','barrel',1.15,'#e3b052','#f8dc97','dots',''),'zanetti-parmigiano-reggiano':('Parmesan family','barrel',1.15,'#e3b052','#f8dc97','dots',''),'zanetti-grana-padano':('Parmesan family','barrel',1.1,'#e0ac50','#f9e0a2','dots',''),'sbrinz':('Parmesan family','wheel',1.1,'#cf9a45','#f8dc92','',''),
 'cheddar':('Cheddar family','drum',1.05,'#c7ab79','#f9cf6b','cloth',''),'montgomerys-cheddar':('Cheddar family','drum',1.05,'#b89a68','#f4cb6e','cloth',''),'red-leicester':('Cheddar family','wheel',1,'#c98a50','#f0701c','cloth',''),'double-gloucester':('Natural rind','wheel',1,'#c79a58','#f6b04a','cloth',''),'cheshire':('Natural rind','drum',.95,'#cdb083','#fbe9b8','cloth',''),'caerphilly':('Natural rind','wheel',.95,'#dcd2b8','#fdf6e0','',''),'wensleydale':('Natural rind','drum',.95,'#d3bd90','#fdf5dd','cloth',''),'cotherstone':('Natural rind','wheel',.8,'#dcb878','#fdf0cb','',''),
 'gouda':('Gouda family','wheel',1,'#f0b01e','#ffdf86','',''),'edam':('Gouda family','ball',.8,'#d4231c','#ffdf80','',''),'babybel':('Gouda family','round',.45,'#d4231c','#fdf0c4','',''),'leyden':('Gouda family','wheel',1,'#c9622c','#f9e09a','',''),'mimolette-boule-de-lille':('Gouda family','ball',.95,'#a58a68','#f07a14','',''),
 'manchego':('Natural rind','wheel',.9,'#5b4a35','#fbeec4','zigzag',''),'don-bernardo-manchego':('Natural rind','wheel',.9,'#6a5436','#fbeec4','zigzag',''),'el-trigal-manchego':('Natural rind','wheel',.9,'#6a5436','#fbeec4','zigzag',''),'idiazabal':('Natural rind','wheel',.85,'#a5652c','#f9e3a4','',''),'mahon':('Natural rind','square',.9,'#df7a28','#f9dc8e','',''),'tetilla':('Soft and plain','cone',.75,'#f7dc8a','#fdf0c2','',''),
 'morbier':('Washed and stinky','wheel',1,'#c98f55','#fbe7ae','','ash line'),'humboldt-fog':('White and fluffy','round',.85,'','#fffaf0','','ash line'),
 'valencay':('White and fluffy','pyramid',.75,'#8d8f95','#fffaf0','wrinkle',''),'pouligny-saint-pierre':('White and fluffy','pyramid',.7,'#e8d9b0','#fffaf0','wrinkle',''),'selles-sur-cher':('White and fluffy','round',.6,'#6f7278','#fffaf0','wrinkle',''),'sainte-maure':('White and fluffy','log',.8,'#8b8d92','#fffaf0','wrinkle',''),'sainte-maure-de-touraine-aoc':('White and fluffy','log',.8,'#8b8d92','#fffaf0','wrinkle',''),'crottin-de-chavignol':('White and fluffy','round',.42,'#e6d6ab','#fffaf0','wrinkle',''),'chabichou-du-poitou':('White and fluffy','drum',.5,'#efe4c6','#fffaf0','wrinkle',''),'macconais':('White and fluffy','drum',.4,'#eee0ba','#fffaf0','wrinkle',''),'frinault':('White and fluffy','round',.65,'#a3a19a','#fbeecb','',''),
 'neufchatel':('White and fluffy','heart',.75,'','#fdf0cc','',''),'chaource':('White and fluffy','drum',.65,'','#fffaf0','',''),'brillat-savarin':('White and fluffy','round',.75,'','#fffaf0','',''),'saint-andre':('White and fluffy','drum',.8,'','#fffaf0','',''),'saint-marcellin':('White and fluffy','round',.5,'#eeddb0','#fdf0cc','wrinkle',''),
 'livarot':('Washed and stinky','round',.75,'#c9662a','#fbdf8f','stripes',''),'epoisses-de-bourgogne':('Washed and stinky','round',.65,'#e0752c','#fdeabb','wrinkle',''),'langres':('Washed and stinky','round',.6,'#ec9238','#fdf0cc','wrinkle',''),'munster':('Washed and stinky','round',.85,'#ea8f42','#fbe9b0','',''),'muenster':('Washed and stinky','round',.9,'#f0782a','#fdf0cc','',''),'limburger':('Washed and stinky','block',.6,'#db8f3e','#fbe7a8','',''),'taleggio':('Washed and stinky','square',.95,'#e09a68','#fbeecb','',''),'reblochon':('Washed and stinky','round',.75,'#eab06a','#fdf0cc','',''),'pont-leveque':('Washed and stinky','square',.7,'#e8b56e','#fbe9b0','',''),'maroilles':('Washed and stinky','square',.75,'#cf5f2c','#fbeab8','',''),'tete-de-moine':('Washed and stinky','drum',.6,'#a96c3c','#fbe6a8','',''),'gubbeen':('Washed and stinky','wheel',.85,'#e8a878','#fbeab8','',''),'port-salut':('Washed and stinky','wheel',.85,'#f0791e','#fdf0c4','',''),'vacherin-fribourgeois':('Washed and stinky','wheel',.95,'#c98a50','#fbe6a4','',''),
 'ami-du-chambertin':('Washed and stinky','round',.6,'#e0752c','#fdeabb','wrinkle',''),
 'banon':('White and fluffy','round',.55,'#7a5f2e','#fdf4d8','leaf',''),'cornish-yarg':('Natural rind','wheel',.95,'#7f8a68','#fdf3d2','leaf',''),
 'saint-nectaire':('Natural rind','wheel',.85,'#a39480','#fbe9b0','',''),'cantal':('Natural rind','barrel',1.1,'#b89a6a','#fae3a0','',''),'salers':('Natural rind','barrel',1.1,'#a07c4c','#f7d888','',''),'tomme-de-savoie':('Natural rind','wheel',.9,'#8f8574','#fbeab4','',''),'fontina-val-daosta':('Washed and stinky','wheel',1.05,'#b06a38','#fbe39c','',''),'castelmagno':('Natural rind','drum',.9,'#b7a07c','#fdf5dc','',''),'ragusano':('Stretchy','block',1.15,'#d9a44e','#fbe08e','',''),'asiago':('Natural rind','wheel',1,'#cfa25c','#fbe6a4','',''),'piave':('Natural rind','wheel',.95,'#cf9d50','#f9dd92','',''),
 'serra-da-estrela':('Natural rind','wheel',.8,'#ecc06a','#fdf3cf','cloth',''),'azeitao':('Natural rind','round',.5,'#e8bd6a','#fdf3cf','',''),'torta-del-casar':('Natural rind','round',.75,'#d8a65a','#fdf3cf','cloth',''),
 'pecorino-romano':('Pecorino family','barrel',1.1,'#e8dcc0','#fffaf0','',''),'fiore-sardo':('Pecorino family','barrel',.8,'#7c5a38','#fbeec8','',''),
 'mozzarella':('Stretchy','ball',.55,'#fffdf7','#fffdf7','',''),'fresh-mozzarella':('Stretchy','ball',.5,'#fffdf7','#fffdf7','',''),'mozzarella-di-bufala':('Stretchy','ball',.6,'#fffdf9','#fffdf9','',''),'burrata':('Stretchy','ball',.6,'#fffdf7','#fffaf0','',''),'provolone':('Stretchy','pear',1.1,'#e0a848','#fbeab4','',''),'provolone-del-monaco':('Stretchy','pear',1,'#d59a42','#fae2a0','',''),'scamorza':('Stretchy','pear',.6,'#f3dfa8','#fdf6e0','',''),'caciocavallo':('Stretchy','pear',.9,'#d9a24a','#fbe6a8','',''),'oaxaca':('Stretchy','ball',.7,'#fdf6e0','#fdf6e0','',''),
 'feta':('Brined','block',.8,'#fffef9','#fffef9','',''),'halloumi':('Brined','block',.6,'#fdf8ea','#fdf8ea','',''),'beyaz-peynir':('Brined','block',.75,'#fffef9','#fffef9','',''),
 'brunost':('Whey','block',.7,'#a5642c','#b06c30','',''),'casu-marzu':('Pecorino family','wheel',.85,'#a67c46','#f5e2a8','',''),'milbenkase':('Firm and plain','ball',.35,'#7a5a34','#d9b070','',''),
 'cottage-cheese':('Fresh','bowl',.7,'#fffdf7','#fffdf7','',''),'cream-cheese':('Fresh','block',.55,'#fffdf7','#fffdf7','',''),'mascarpone':('Fresh','bowl',.7,'#fffaf0','#fffaf0','',''),'mascarpone-australian':('Fresh','bowl',.7,'#fffaf0','#fffaf0','',''),'cello-thick-smooth-mascarpone':('Fresh','bowl',.7,'#fffaf0','#fffaf0','',''),'quark':('Fresh','bowl',.7,'#fffdf7','#fffdf7','',''),'labneh':('Fresh','bowl',.65,'#fffdf7','#fffdf7','',''),'paneer':('Fresh','block',.7,'#fffcf2','#fffcf2','',''),'fresh-ricotta':('Whey','bowl',.7,'#fffefa','#fffefa','',''),'boursin':('Fresh','round',.5,'#fffdf5','#fffdf5','',''),'murazzano-dop':('Fresh','round',.6,'#fffdf5','#fffdf5','',''),'gourmandise':('Processed','round',.7,'#fbeecb','#fdf5dc','',''),
 'monterey-jack':('Natural rind','block',.9,'#fbeec4','#fbeec4','',''),'colby':('Cheddar family','barrel',.8,'#f4a13c','#f7ab48','',''),'american-cheese':('Processed','square',.7,'#ffb52a','#ffb52a','',''),'cream-havarti':('Soft and plain','block',.8,'#fdedbd','#fdedbd','',''),'cougar-gold':('Cheddar family','drum',.75,'#fbe7ae','#fbe7ae','',''),
 'sap-sago':('Firm and plain','cone',.4,'#a3b98a','#a9bf8f','',''),'monte-enebro':('White and fluffy','log',.8,'#7f8a8c','#fffaf0','wrinkle',''),'garrotxa':('Natural rind','wheel',.75,'#8d8b88','#fffaf0','',''),'durrus':('Washed and stinky','wheel',.75,'#dfa06a','#fbeab8','',''),
 'niolo':('Washed and stinky','square',.65,'#e6b87a','#fdf5dc','',''),'la-vache-qui-rit':('Processed','round',.6,'#fdf0c8','#fdf0c8','',''),'provel':('Processed','block',.8,'','','',''),'saanenkaese':('Swiss style','wheel',1,'#c58f48','#f6cf74','',''),'swaledale':('Natural rind','wheel',.8,'','','',''),
}
NOT_BLUE='valencay selles-sur-cher wensleydale cotherstone frinault macconais monte-enebro flashback-goat-disks mine-gabhar toma-di-vacca-alle-vinacce'.split()
# where the listing gives several countries in alphabetical order, the one it comes from
HOME={'monterey-jack':'United States','brunost':'Norway','quark':'Germany','paneer':'India','labneh':'Lebanon','kefalotyri':'Greece','sirene':'Bulgaria','urda':'Romania','limburger':'Belgium','lamb-chopper':'Netherlands','midnight-moon':'Netherlands','chhurpi':'Nepal','chura-kampo':'Tibet','sosha':'Tibet','tibet':'Tibet','bryndza':'Slovakia','tupi':'Spain','requeson':'Portugal','seriously-strong-cheddar':'Scotland','fromage-a-raclette':'Switzerland','holzhofer-latte-crudo':'Switzerland','butterkase':'Germany','shanklish':'Lebanon','le-conquerant-demi-pont-leveque':'France','monastery-cheeses':'France','danish-feta':'Denmark','cheese-curds':'Canada','kadchgall':'Afghanistan','airag':'Mongolia','armenian-string-cheese':'Armenia','kashkaval':'Bulgaria','beemster-2-milk':'Netherlands'}
STARS='brie-de-meaux camembert-de-normandie stilton roquefort gorgonzola emmental le-gruyere-aop comte parmesan cheddar gouda edam manchego mozzarella-di-bufala burrata feta halloumi epoisses-de-bourgogne livarot limburger munster taleggio reblochon morbier tete-de-moine valencay sainte-maure-de-touraine-aoc humboldt-fog neufchatel crottin-de-chavignol brillat-savarin mimolette-boule-de-lille cornish-yarg banon pecorino-romano provolone grana-padano red-leicester wensleydale monterey-jack brunost ricotta fresh-ricotta cottage-cheese mascarpone cream-cheese paneer cabrales danablu-danish-blue serra-da-estrela idiazabal mahon tetilla asiago fontina-val-daosta cantal beaufort raclette-du-valais casu-marzu milbenkase babybel jarlsberg cotija oaxaca queso-fresco-adobera appenzeller pont-leveque saint-nectaire american-cheese boursin leyden caciocavallo scamorza tomme-de-savoie pouligny-saint-pierre chaource swiss danbo canastra-cheese graviera bryndza chhurpi'.split()
# shortest ripening the rules for each name allow, in days
AGE={'parmesan':(365,0),'cravero-parmigiano-reggiano':(365,0),'zanetti-parmigiano-reggiano':(365,0),'grana-padano':(270,0),'zanetti-grana-padano':(270,0),'comte':(120,0),'le-gruyere-aop':(150,0),'emmental':(120,0),'roquefort':(90,0),'stilton':(63,0),'reblochon':(18,35),'camembert-de-normandie':(21,0),'brie-de-meaux':(28,56),'epoisses-de-bourgogne':(28,0),'livarot':(21,0),'taleggio':(35,0),'pecorino-romano':(150,0),'manchego':(30,730),'cabrales':(60,0),'fontina-val-daosta':(80,0),'gorgonzola':(50,0),'feta':(60,0),'salers':(90,0),'idiazabal':(60,0),'beaufort':(150,0),'montasio':(60,0),'cantal':(30,0),'gouda':(28,0),'cheddar':(90,0)}
AGE.update({'brillat-savarin':(5,14),'livarot':(35,0),'manchego':(30,730),'neufchatel':(10,0),'provolone':(10,240),'stilton':(42,84),'tetilla':(8,0),'wensleydale':(14,365),'chhurpi':(10,15)})
AGE={k:(a,b or -1) for k,(a,b) in AGE.items()}  # -1: this long or longer
FOLDED={k:v for k,v in {'ball':r'\bballs?\b|spher','pyramid':r'pyramid','log':r'\blogs?\b|log[- ]shaped|\bb[uû]che\b','drum':r'\bdrums?\b|truckle|\bcylind(?:er|rical)\b','wheel':r'\bwheels?\b|\bdis[ck]s?\b|millstone','heart':r'heart[- ]shaped|shape of (?:a|the) heart','square':r'square[- ]shap|\ba square\b|shaped (?:in )?squares|square (?:cheese|form)','block':r'\bblocks?\b|rectang|brick[- ]shaped|loaf[- ]shaped|\bin bricks','pear':r'pear[- ]shaped|gourd','cone':r'cone[- ]|conical'}.items()}
ALSO={'brunost':'Gudbrandsdalsost, gjetost','parmesan':'Parmigiano','brie-de-meaux':'','feta':'fetta','monterey-jack':'Jack'}  # other names the listing leaves out
# Listing mistakes, corrected from each cheese's own specification or maker (checked December 2026). 'raw or pasteurised' means both are sold.
FIX={
 'brie':dict(milk="cow's, pasteurized or unpasteurized"),'camembert':dict(milk="cow's, pasteurized"),
 'brillat-savarin':dict(type='soft',region="Burgundy, with parts of Aube and Seine-et-Marne"),
 'brunost':dict(rind=''),'burrata':dict(milk="cow's",rind=''),
 'chhurpi':dict(milk="cow's, yak",region='The Himalayas'),
 'feta':dict(region='Macedonia, Thrace, Epirus, Thessaly, Central Greece, the Peloponnese and Lesbos'),
 'halloumi':dict(region='All of Cyprus'),
 'milbenkase':dict(type='hard',rind='mite-ripened'),
 'neufchatel':dict(type='soft',texture='soft, smooth, creamy'),
 'pecorino-romano':dict(milk="sheep's",region='Lazio, Sardinia and Grosseto in Tuscany'),
 'red-leicester':dict(milk="cow's, pasteurized"),'manchego':dict(milk="sheep's, pasteurized or unpasteurized"),
 'taleggio':dict(region='Lombardy, with parts of Piedmont and Treviso'),
 'tete-de-moine':dict(region='Bernese Jura and the Canton of Jura'),
 'wensleydale':dict(milk="cow's"),
}
# taste words the listing leaves blank or only says in its text
FILL={'emmental':dict(flavour='fruity, nutty, sweet',texture='firm, open, springy',aroma='sweet, grassy'),'casu-marzu':dict(flavour='strong, spicy',texture='runny'),'sainte-maure-de-touraine-aoc':dict(flavour='nutty, tangy',aroma='goaty'),'serra-da-estrela':dict(flavour='buttery, tangy',texture='creamy, runny'),'tete-de-moine':dict(flavour='nutty, spicy',texture='firm, compact',aroma='strong'),'graviera':dict(flavour='nutty, sweet',texture='firm, oily'),'canastra-cheese':dict(texture='firm')}
def shape_from(name,text):
    for s,p in (('pyramid','pyramid'),('log',r'\blogs?\b|b[uû]che|bucheron|roul(?:e|ade)'),('heart',r'\bheart|c(?:oe|œ)ur'),('ball',r'\bballs?\b|\bboule|bocconcini|kugel'),('square',r'\bsquare\b|\bcarr[eé]\b|\bpav[eé]\b'),('drum',r'\bdrum\b|truckle')):
        if re.search(p,name,re.I): return s
    text=re.sub(r'wheels? of|barrels?|cheese boards?','',text)
    h=[s for s,p in FOLDED.items() if re.search(p,text,re.I)]
    if h==['drum','wheel'] or h==['wheel','drum']: return 'wheel'
    return h[0] if len(h)==1 else None
PLAIN={'Blue':('drum',.9),'White and fluffy':('round',.75),'Washed and stinky':('round',.85),'Natural rind':('wheel',.9),'Pecorino family':('drum',.8),'Cheddar family':('block',.85),'Gouda family':('wheel',1),'Swiss style':('wheel',1.1),'Parmesan family':('barrel',1),'Stretchy':('ball',.6),'Brined':('block',.75),'Fresh':('bowl',.7),'Whey':('bowl',.7),'Processed':('block',.75),'Made from plants':('round',.65),'Soft and plain':('round',.7),'Firm and plain':('wheel',.85)}
SIZE={'ball':.65,'pyramid':.72,'log':.8,'heart':.72,'square':.8,'block':.85,'pear':.85,'cone':.55,'drum':.8,'wheel':.95}
WAX=[('black',r'black wax|wax(?:ed)?[^.]{0,30}\bblack\b|\bblack[- ](?:wax|coat|rind)','#2a2226'),('red',r'red wax|\bred[- ](?:wax|coat)|wax(?:ed)?[^.]{0,20}\bred\b','#d4231c'),('yellow',r'yellow wax|wax(?:ed)?[^.]{0,20}\byellow\b','#f2b01e'),('green',r'green wax|wax(?:ed)?[^.]{0,20}\bgreen\b','#2f7a3c'),('orange',r'orange wax','#ee7a1c'),('brown',r'brown wax','#7a4a26'),('blue',r'\bblue wax','#2f5f9c'),('purple',r'(?:purple|burgundy) wax','#7a2350'),('white',r'(?:white|clear|cream(?:y)?) wax','#f4e8cc')]
COAT=r'(?:coated|rolled|covered|wrapped|rubbed|dusted|crusted|dressed|encrusted|washed|bathed|soaked|marinated)\s+(?:\w+\s+){0,3}?(?:in|with|by)\s+([^.;]{3,90})'
IN=r'(?:infused|flavou?red|studded|speckled|laced|spiced|flecked|enriched|filled|stuffed)\s+(?:\w+\s+){0,2}?(?:with|by)\s+([^.;]{3,90})'
BITS=[('truffles','truffle','#2b211c'),('peppercorns',r'pepper(?!oni|mint)|\bpepe\b|poivre','#2f2a26'),('chillies',r'chil(?:l)?i|chile|jalap|habanero|chipotle|cayenne|scotch bonnet|ghost pepper|peperoncino|sriracha','#d42a1c'),('cumin',r'cumin|caraway|komijn','#6d4a22'),('chives',r'chive|onion|scallion|leek','#4f8f3a'),('herbs',r'herb|thyme|rosemary|basil|oregano|sage\b|parsley|\bdill|tarragon|savory leaves|nettle|lavender|mint\b|fennel|garlic','#4c7a34'),('cranberries',r'cranberr|cherr|raspberr|strawberr|redcurrant','#b3183c'),('fruit',r'apricot|mango|papaya|pineapple|\bfigs?\b|\bdates?\b(?! back)|raisin|blueberr|orange peel|citrus peel|ginger|\bapple\b','#ee8a1c'),('nuts',r'walnut|hazelnut|pistachio|almond|pecan','#8a5a2c'),('mustard',r'mustard','#c9971c'),('olives',r'\bolives\b','#4a4a2c'),('tomato',r'sun[- ]?dried tomato|tomato','#cc3a1c'),('bacon',r'bacon|\bham\b|salami|prosciutto','#a8342c'),('saffron',r'saffron|zafferano','#f0a010'),('seaweed',r'seaweed|dulse|\balgae|\bkelp','#2c4a34')]
WRAPS=[('ash',r'\bash(?:es|ed)?\b|charcoal|cenere','#77757a',''),('leaves',r'\blea(?:f|ves)\b|foglie','#6f7436','leaf'),('hay',r'\bhay\b|\bstraw\b|\bfieno\b','#b79a4a','stripes'),('cloth',r'cloth|bandage|muslin','#c9ae7e','cloth'),('wine',r'\bwine\b|\bmarc\b|\bmust\b|vinacce|ubriac|grape skins','#6d2440',''),('beer',r'\bbeer\b|\bale\b|stout|porter|\bcider\b','#a8682c',''),('coffee',r'coffee|espresso|cocoa','#4a2c1c',''),('paprika',r'paprika|piment','#c9421c',''),('honey',r'\bhoney\b','#e0a030',''),('olive oil',r'olive oil','#b59a4c',''),('bark',r'\bbark\b|spruce|birch','#8a5a34','stripes')]
NUM={w:i for i,w in enumerate('zero one two three four five six seven eight nine ten eleven twelve'.split())}; NUM.update(eighteen=18,sixty=60,ninety=90,thirty=30,twenty=20)
AGED=r'\b(?:aged|ages|ageing|aging|matur\w+|ripen\w*|cured|affinage)\b'
N=r'(\d+(?:\.\d+)?|'+'|'.join(sorted(NUM,key=len,reverse=True))+')'
def age_from(text):
    U={'d':1,'w':7,'m':30.4,'y':365}
    for sen in re.split(r'(?<=[.!?])\s+',text):
        for a in re.finditer(AGED,sen,re.I):
            m=re.match(r'[^.]{0,55}?\b'+N+r'(?:[- ]*(days?|weeks?|months?|years?))?(?:\s*(?:-|–|to|and|or)\s*'+N+r')?[- ]*(days?|weeks?|months?|years?)\b(?! (?:ago|old tradition|history))',sen[a.end():],re.I)
            if not m: continue
            if re.search(r'since|century|founded|award|for over|ago|temperature|every|per ',m.group(0),re.I): continue
            f=lambda s:float(s) if s[0].isdigit() else NUM[s.lower()]
            u=U[m.group(4)[0].lower()]; lo=f(m.group(1))*(U[m.group(2)[0].lower()] if m.group(2) else u); hi=f(m.group(3))*u if m.group(3) else 0
            if hi and hi<lo: hi=0
            if 1<=lo<=3650 and hi<=5500: return round(lo),round(hi)
    return 0,0
def extras_from(name,syn,rind,text):
    """(bits stirred in or stuck on, where 1 in 2 on, colour), (wrap, colour, pattern)"""
    text=' '.join(x for x in re.split(r'(?<=[.!?])\s+',text) if not re.search(r'\bcan be\b|\bserv|\bpair|goes well|also (?:available|comes)|variet|recipe|salad|sandwich|such as|perfect (?:with|on)',x,re.I))
    outs=' '.join(m.group(1) for m in re.finditer(COAT,text,re.I)); ins=' '.join(m.group(1) for m in re.finditer(IN,text,re.I))
    bit=None
    for w,p,c in BITS:
        if re.search(p,name,re.I): bit=(w,2 if re.search(p,outs,re.I) else 1,c); break
    if 'pepper jack' in name.lower(): bit=('chillies',1,'#d42a1c')
    if not bit:
        for w,p,c in BITS:
            if re.search(p,outs,re.I): bit=(w,2,c); break
            if re.search(p,ins,re.I): bit=(w,1,c); break
    wrap=None
    for w,p,c,pt in WRAPS:
        if re.search(p,outs,re.I) or (w in('ash','wine','hay','leaves') and re.search(p,name,re.I)) or (w=='ash' and 'ash' in rind.replace('washed','')) or (w=='leaves' and 'leaf' in rind) or (w=='cloth' and 'cloth' in rind): wrap=(w,c,pt); break
    return bit,wrap
