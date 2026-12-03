import json, urllib.request, urllib.parse, time, re, html
from PIL import Image, ImageOps
from io import BytesIO
from ..paths import ROOT, CONFIG
OUT=ROOT/'public/images/composers'
OUT.mkdir(parents=True,exist_ok=True)
sources=json.loads((CONFIG/'portrait_sources.json').read_text(encoding='utf-8'))
master=ROOT/'content/composers'
composer_files={p.stem: p for p in master.glob('*.json')}
composers=sorted((json.loads(p.read_text(encoding='utf-8')) for p in composer_files.values()), key=lambda c: c['order'])
credits=OUT/'credits.json'
old=json.loads(credits.read_text(encoding='utf-8')) if credits.exists() else {}
def get(url,params=None):
    if params: url+='?'+urllib.parse.urlencode(params)
    for attempt in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'OpusComposerCatalogue/1.0 (https://github.com/shunpeii/Classical-music-discovery)'}),timeout=45) as response:
                return response.read()
        except Exception:
            if attempt==2: raise
            time.sleep(5*(attempt+1))
def api(host,**params):
    return json.loads(get('https://'+host+'/w/api.php',dict(action='query',format='json',formatversion=2,**params)))['query']['pages'][0]
def plain(value):
    return html.unescape(re.sub('<[^>]*>','',value))
failed=[]
for c in composers:
    key=c['id']
    if key in old and c.get('portrait') and (ROOT/'public'/c['portrait']).exists():
        existing=ROOT/'public'/c['portrait']
        thumb=existing.with_suffix('.thumb.webp')
        if not thumb.exists():
            with Image.open(existing) as im:
                im=ImageOps.exif_transpose(im).convert('RGB')
                im.thumbnail((180,240))
                im.save(thumb,'WEBP',quality=76)
        continue
    try:
        page=api('en.wikipedia.org',titles=sources[key],redirects=1,prop='pageprops')
        qid=page['pageprops']['wikibase_item']
        entity=json.loads(get('https://www.wikidata.org/wiki/Special:EntityData/'+qid+'.json'))['entities'][qid]
        files=[v['mainsnak']['datavalue']['value'] for v in entity['claims']['P18'] if 'datavalue' in v['mainsnak']]
        for file in files:
            info=api('commons.wikimedia.org',titles='File:'+file,redirects=1,prop='imageinfo',iiprop='url|extmetadata|mime',iiurlwidth=400)['imageinfo'][0]
            m=info['extmetadata']
            val=lambda k:plain(m.get(k,{}).get('value',''))
            license=val('LicenseShortName')
            if not (license.startswith(('CC BY ','CC BY-SA ','CC0','Public domain','PDM')) ): continue
            if license.startswith(('CC BY ','CC BY-SA ')) and not (val('Artist') and val('LicenseUrl')): continue
            data=get(info.get('thumburl',info['url']))
            if data.startswith(b'\xff\xd8'): ext='jpg'
            elif data.startswith(b'\x89PNG'): ext='png'
            else: continue
            rel='images/composers/'+key+'.webp'
            with Image.open(BytesIO(data)) as im:
                im=ImageOps.exif_transpose(im).convert('RGB')
                im.thumbnail((400,540))
                im.save(ROOT/'public'/rel,'WEBP',quality=82)
                im.thumbnail((180,240))
                im.save(OUT/(key+'.thumb.webp'),'WEBP',quality=76)
            c['portrait']=rel
            old[key]={'file':file,'source':info['descriptionurl'],'artist':val('Attribution') or val('Artist'),'license':license,'licenseUrl':val('LicenseUrl')}
            print(key,license,flush=True)
            break
        else: raise ValueError('No eligible portrait')
    except Exception as e:
        failed.append(key)
        print(key,str(e),flush=True)
    time.sleep(1)
for composer in composers:
    composer_files[composer['id']].write_text(json.dumps(composer,ensure_ascii=False,indent=2)+'\n', encoding='utf-8')
credits.write_text(json.dumps(old,ensure_ascii=False,indent=2)+'\n', encoding='utf-8')
from html import escape
items=[]
for key,credit in old.items():
    name=next((c['name'] for c in composers if c['id']==key),key)
    items.append('<li id="'+escape(key)+'"><strong>'+escape(name)+'</strong> — '+escape(credit['artist'])+' — <a href="'+escape(credit['source'],quote=True)+'">Original</a> — <a href="'+escape(credit['licenseUrl'] or credit['source'],quote=True)+'">'+escape(credit['license'])+'</a> (resized for display)</li>')
(OUT/'credits.html').write_text('<!doctype html><html lang="ja"><meta charset="utf-8"><title>肖像画の出典</title><h1>肖像画の出典・ライセンス</h1><ul>'+''.join(items)+'</ul></html>', encoding='utf-8')
print('Missing:',failed)
if failed: raise SystemExit(1)
