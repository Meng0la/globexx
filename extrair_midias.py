#!/usr/bin/env python3
"""Download public Globexx media into this project. No login, no bypass."""
import json, re, hashlib, pathlib, urllib.request, urllib.parse, concurrent.futures, mimetypes
from html.parser import HTMLParser
ROOT=pathlib.Path(__file__).resolve().parent
BASE='https://www.globexxusa.com/'
MEDIA={'.jpg','.jpeg','.png','.webp','.avif','.gif','.svg','.mp4','.webm','.mov','.m4v','.ogv'}
VIDEO={'.mp4','.webm','.mov','.m4v','.ogv'}
HOSTS={'www.globexxusa.com','globexxusa.com','upload.wikimedia.org'}
known=json.loads((ROOT/'media-inventory.json').read_text())
urls={x['url']:x for x in known}; embeds=set(); errors=[]; css=set()
def fetch(url,limit=100_000_000):
    req=urllib.request.Request(url,headers={'User-Agent':'GlobexxMediaMigration/1.0'})
    with urllib.request.urlopen(req,timeout=25) as r:
        if urllib.parse.urlsplit(r.geturl()).hostname not in HOSTS: raise ValueError('Redirect outside Globexx')
        data=r.read(limit+1)
        if len(data)>limit: raise ValueError('File exceeds size limit')
        return data,r.headers.get_content_type()
def add(raw,base=BASE):
    if not raw or raw.startswith(('data:','javascript:','#')):return
    url=urllib.parse.urljoin(base,raw.strip().replace('\\/','/')); p=urllib.parse.urlsplit(url)
    if p.scheme!='https' or p.hostname not in {'www.globexxusa.com','globexxusa.com'}:return
    ext=pathlib.PurePosixPath(p.path).suffix.lower()
    if ext in MEDIA:
        if url not in urls:
            # Avoid collisions across WordPress folders.
            name=pathlib.PurePosixPath(p.path).name
            urls[url]={'name':name,'url':url,'local':'assets/'+hashlib.sha256(url.encode()).hexdigest()[:10]+'-'+re.sub(r'[^a-zA-Z0-9._-]','_',name)}
    elif ext=='.css':css.add(url)
def scan(text,base):
    text=text.replace('\\/','/')
    for u in re.findall(r'url\([\s\'\"]*([^\s\'\"\)]+)',text,re.I):add(u,base)
    for u in re.findall(r'(?:https?://(?:www\.)?globexxusa\.com)?/wp-content/uploads/[^\s\'\"<>),]+',text,re.I):add(u,base)
class Parser(HTMLParser):
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        for k,v in attrs:
            if k in ('src','href','poster','data-src','data-lazy-src','data-background','data-video-url'):add(v)
            if 'srcset' in k and v:
                for part in v.split(','):add(part.strip().split()[0] if part.strip() else '')
            if v and (k=='style' or k.startswith('data-')):scan(v,BASE)
        if tag=='iframe' and a.get('src'):
            u=urllib.parse.urljoin(BASE,a['src']); host=urllib.parse.urlsplit(u).hostname or ''
            if host in {'www.youtube.com','youtube.com','www.youtube-nocookie.com','player.vimeo.com','vimeo.com'}:embeds.add(u)
        for k in ('data-video-url','data-settings'):
            if a.get(k):
                for u in re.findall(r'https?://[^\s\'\"<>]+',a[k].replace('\\/','/')):
                    if urllib.parse.urlsplit(u).hostname in {'www.youtube.com','youtube.com','youtu.be','player.vimeo.com','vimeo.com'}:embeds.add(u)
for route in ['', 'mini-pump/', 'valve-cross-reference/', 'g/', 'locomotive-valves-2/', 'instalation-manual/', 'level-sensor/', 'contact/']:
    page_url=BASE+route
    try:
        html=fetch(page_url,8_000_000)[0].decode('utf-8','replace');Parser().feed(html);scan(html,page_url)
    except Exception as e:errors.append({'url':page_url,'error':str(e)})
for u in sorted(css)[:40]:
    try:scan(fetch(u,4_000_000)[0].decode('utf-8','replace'),u)
    except Exception as e:errors.append({'url':u,'error':str(e)})
# WordPress public REST media catalogue, if enabled.
for page in range(1,11):
    url=BASE+f'wp-json/wp/v2/media?per_page=100&page={page}'
    try:
        items=json.loads(fetch(url,10_000_000)[0]);
        if not isinstance(items,list):break
        for item in items:
            add(item.get('source_url'))
        if len(items)<100:break
    except Exception as e:
        if page==1:errors.append({'url':url,'error':str(e)})
        break

def save(item):
    try:
        data,mime=fetch(item['url']);ext=pathlib.PurePosixPath(urllib.parse.urlsplit(item['url']).path).suffix.lower()
        if not (mime.startswith(('image/','video/')) or mime=='application/octet-stream') or data.lstrip().lower().startswith((b'<!doctype html',b'<html')):raise ValueError('Unexpected media type: '+mime)
        out=ROOT/item['local'];out.parent.mkdir(exist_ok=True);out.write_bytes(data)
        return dict(item,type='video' if ext in VIDEO else 'image',bytes=len(data),sha256=hashlib.sha256(data).hexdigest()),None
    except Exception as e:return None,{'url':item['url'],'error':str(e)}
result=[]
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
    for item,error in pool.map(save,list(urls.values())):
        if item:result.append(item);print('OK',item['local'])
        else:errors.append(error);print('FALHA',error['url'],error['error'])
result.extend({'type':'embed','name':'Video externo','url':url} for url in sorted(embeds))
(ROOT/'assets'/'media-manifest.js').write_text('window.GLOBEXX_MEDIA = '+json.dumps(result,ensure_ascii=True)+';\n',encoding='utf-8')
(ROOT/'relatorio-extracao.json').write_text(json.dumps({'media':result,'errors':errors},indent=2,ensure_ascii=False),encoding='utf-8')
print(f'{len(result)} mídias/referências; {len(errors)} falhas. Abra index.html. Não acessa mídias privadas.')
