"""Site SEO crawler for rctrips.com -> CSV + summary.
Usage: python3 tools/seo/crawl.py [max_pages]
Checks: status, redirects, canonical, robots meta, title, meta description, H1, word count, in-sitemap, inlinks."""
import re, sys, csv, json, urllib.request, urllib.parse, collections, ssl, html
BASE='https://rctrips.com'; MAX=int(sys.argv[1]) if len(sys.argv)>1 else 1500
UA={'User-Agent':'Mozilla/5.0 (compatible; RCTripsSEOAudit/1.0)'}
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*a,**k): return None
op=urllib.request.build_opener(NoRedirect)
def fetch(u):
    chain=[]; cur=u
    for _ in range(8):
        try:
            r=op.open(urllib.request.Request(cur,headers=UA),timeout=30); body=r.read().decode('utf-8','ignore'); return r.status,cur,chain,body,dict(r.headers)
        except urllib.error.HTTPError as e:
            if e.code in (301,302,303,307,308):
                loc=urllib.parse.urljoin(cur,e.headers.get('Location','')); chain.append((e.code,cur));
                if loc==cur or any(c[1]==loc for c in chain): return 'LOOP',loc,chain,'',{}
                cur=loc; continue
            return e.code,cur,chain,e.read().decode('utf-8','ignore') if e.fp else '',dict(e.headers or {})
        except Exception as e: return 'ERR:'+str(e)[:60],cur,chain,'',{}
    return 'TOO_MANY',cur,chain,'',{}
def norm(u):
    u=urllib.parse.urljoin(BASE+'/',u.strip()); p=urllib.parse.urlsplit(u)
    if p.netloc not in ('rctrips.com','www.rctrips.com'): return None
    if re.search(r'\.(jpg|jpeg|png|webp|gif|svg|pdf|css|js|avif|ico|mp4|xml|txt)$',p.path,re.I): return None
    if re.search(r'/(admin|OnlineBooking|login|assets)/',p.path,re.I): return None
    return urllib.parse.urlunsplit(('https','rctrips.com',p.path or '/',p.query,''))
def tag(body,pat):
    m=re.search(pat,body,re.I|re.S); return html.unescape(re.sub(r'\s+',' ',m.group(1)).strip()) if m else ''
# sitemap
s,_,_,sm,_=fetch(BASE+'/sitemap.xml'); sitemap=set(filter(None,(norm(x) for x in re.findall(r'<loc>(.*?)</loc>',sm))))
queue=collections.deque([BASE+'/']+sorted(sitemap)); seen=set(queue); inl=collections.Counter(); rows=[]
while queue and len(rows)<MAX:
    u=queue.popleft(); st,final,chain,body,hd=fetch(u)
    title=tag(body,r'<title[^>]*>(.*?)</title>'); desc=tag(body,r'<meta[^>]+name=["\']description["\'][^>]*content=["\'](.*?)["\']')
    canon=tag(body,r'<link[^>]+rel=["\']canonical["\'][^>]*href=["\'](.*?)["\']'); robots=tag(body,r'<meta[^>]+name=["\']robots["\'][^>]*content=["\'](.*?)["\']')
    h1=len(re.findall(r'<h1[\s>]',body,re.I)); text=re.sub(r'<script.*?</script>|<style.*?</style>|<[^>]+>',' ',body,flags=re.S|re.I); words=len(re.findall(r'\w+',text))
    is404=bool(re.search(r'Error 404|page you are looking for was moved|not found',title+' '+body[:4000],re.I))
    rows.append(dict(url=u,status=st,final=final if final!=u else '',redirects=len(chain),in_sitemap=u in sitemap,title=title,title_len=len(title),
        meta_desc_len=len(desc),h1=h1,canonical=canon,robots=robots,xrobots=hd.get('X-Robots-Tag',''),words=words,soft404=is404 and st==200))
    if st==200 and body:
        for h in re.findall(r'href=["\']([^"\'#]+)',body):
            n=norm(h)
            if n: inl[n]+=1
            if n and n not in seen: seen.add(n); queue.append(n)
for r in rows: r['inlinks']=inl[r['url']]
with open('seo_crawl.csv','w',newline='') as f:
    w=csv.DictWriter(f,fieldnames=list(rows[0].keys())); w.writeheader(); w.writerows(rows)
print(json.dumps(dict(crawled=len(rows),sitemap=len(sitemap),queued_left=len(queue)),indent=0))
