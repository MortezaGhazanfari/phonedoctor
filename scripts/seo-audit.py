import os,re,json,html,collections,sys
root=sys.argv[1]
pages={}
for d,_,fs in os.walk(root):
    for f in fs:
        if f=='index.html':
            p=os.path.join(d,f); rel='/'+os.path.relpath(d,root).replace('.','',1) if d!=root else '/'
            rel=('/'+os.path.relpath(d,root)+'/') if d!=root else '/'
            pages[rel]=open(p,encoding='utf-8').read()
print('Seiten:',len(pages))
titles=collections.defaultdict(list); descs=collections.defaultdict(list)
issues=collections.defaultdict(list); schematypes=collections.Counter(); alle_links=set()
for u,s in pages.items():
    t=re.search(r'<title>(.*?)</title>',s,re.S); t=html.unescape(t.group(1)) if t else None
    d=re.search(r'<meta name="description" content="([^"]*)"',s); d=html.unescape(d.group(1)) if d else None
    if not t: issues['kein title'].append(u)
    else:
        titles[t].append(u)
        if len(t)>65: issues['title >65 Zeichen'].append((u,len(t)))
    if not d: issues['keine description'].append(u)
    else:
        descs[d].append(u)
        if len(d)>160: issues['description >160'].append((u,len(d)))
        if len(d)<70: issues['description <70'].append((u,len(d)))
    c=re.search(r'<link rel="canonical" href="([^"]*)"',s)
    if not c: issues['kein canonical'].append(u)
    elif c.group(1)!='https://phonedoctorffm.de'+u: issues['canonical nicht selbst'].append((u,c.group(1)))
    if 'noindex' in s: issues['noindex'].append(u)
    h1=re.findall(r'<h1[\s>]',s)
    if len(h1)!=1: issues['H1-Anzahl != 1'].append((u,len(h1)))
    for k in ['og:title','og:description','og:image','og:url','twitter:card']:
        if f'"{k}"' not in s: issues[f'fehlt {k}'].append(u)
    for blk in re.findall(r'<script[^>]*application/ld\+json[^>]*>(.*?)</script>',s,re.S):
        try:
            j=json.loads(blk)
        except Exception as e:
            issues['JSON-LD ungültig'].append(u); continue
        def walk(x):
            if isinstance(x,dict):
                t=x.get('@type')
                if t: schematypes[str(t)]+=1
                for v in x.values(): walk(v)
            elif isinstance(x,list):
                for v in x: walk(v)
        walk(j)
    for img in re.findall(r'<img\b[^>]*>',s):
        if 'alt=' not in img: issues['img ohne alt'].append((u,img[:80]))
    for h in re.findall(r'href="(/[^"#?]*)',s):
        alle_links.add((h,u))
    if '<html lang="de"' not in s: issues['lang != de'].append(u)
dups={t:us for t,us in titles.items() if len(us)>1}
ddups={t:us for t,us in descs.items() if len(us)>1}
print('Doppelte Titles:',len(dups)); [print('  ',t,us[:3]) for t,us in list(dups.items())[:8]]
print('Doppelte Descriptions:',len(ddups)); [print('  ',t[:80],us[:3]) for t,us in list(ddups.items())[:8]]
kaputt=collections.defaultdict(list)
for h,u in alle_links:
    norm=h if h.endswith('/') else h+'/'
    datei=os.path.join(root,h.lstrip('/'))
    if norm in pages or os.path.isfile(datei): continue
    kaputt[h].append(u)
print('Kaputte interne Links:',len(kaputt)); [print('  ',h,'von',us[:2]) for h,us in list(kaputt.items())[:15]]
for k,v in issues.items(): print(k,len(v),v[:3])
print('Schema-Typen:',schematypes.most_common(30))
