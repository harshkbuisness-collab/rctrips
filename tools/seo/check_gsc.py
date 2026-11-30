"""Check every URL from GSC drilldown exports against the live site.
Usage: python3 tools/seo/check_gsc.py <folder with dd_*/Table.csv + Metadata.csv> <out.csv>
Adds: live status, final URL after redirects, soft-404 flag, canonical, title, year in URL, url type."""
import sys, os, csv, re, glob, html, urllib.request, urllib.parse, concurrent.futures as cf
UA={'User-Agent':'Mozilla/5.0 (compatible; RCTripsSEOAudit/1.0)'}
class NR(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*a,**k): return None
op=urllib.request.build_opener(NR)
def fetch(u):
    chain=[]; cur=u
    for _ in range(8):
        try:
            r=op.open(urllib.request.Request(cur,headers=UA),timeout=30); return str(r.status),cur,chain,r.read(200000).decode('utf-8','ignore')
        except urllib.error.HTTPError as e:
            if e.code in (301,302,303,307,308):
                loc=urllib.parse.urljoin(cur,e.headers.get('Location',''))
                if loc==cur or loc in chain: return 'LOOP',loc,chain,''
                chain.append(cur); cur=loc; continue
            return str(e.code),cur,chain,''
        except Exception as e: return 'ERR',cur,chain,''
    return 'TOO_MANY',cur,chain,''
def tag(b,p):
    m=re.search(p,b,re.I|re.S); return html.unescape(re.sub(r'\s+',' ',m.group(1)).strip()) if m else ''
def utype(u):
    p=urllib.parse.urlsplit(u)
    if p.netloc.startswith('www.') or p.scheme=='http': return 'host-variant'
    if p.query: return 'query-param'
    s=p.path
    for k,pat in [('image/file',r'\.(jpg|jpeg|png|webp|pdf|avif|gif)$'),('fair-itinerary','^/tradefair/itinerary/'),('fair-group','^/tradefair/package/'),('booking','OnlineBooking'),
                  ('blog','^/blog'),('international','^/international'),('honeymoon','^/honeymoon'),('domestic','^/domestic'),('mice','^/mice'),('home','^/$')]:
        if re.search(pat,s,re.I): return k
    return 'slug-page' if s.count('/')==1 else 'other'
def check(row):
    u=row['URL']; st,final,chain,b=fetch(u)
    title=tag(b,r'<title[^>]*>(.*?)</title>'); canon=tag(b,r'<link[^>]+rel=["\']canonical["\'][^>]*href=["\'](.*?)["\']')
    soft=bool(re.search(r'Error 404|page you are looking for was moved|might never existed',title+' '+b[:6000],re.I)) and st=='200'
    yr=re.findall(r'20(2[0-9])',u); return dict(row, type=utype(u), year=('20'+max(yr)) if yr else '', live_status=st, redirects=len(chain), final_url=final if final!=u else '',
        soft404_now=soft, title=title[:90], canonical=canon)
src=sys.argv[1]; rows=[]
for d in sorted(glob.glob(os.path.join(src,'dd_*'))):
    meta=open(os.path.join(d,'Metadata.csv')).read(); reason=re.search(r'Issue,"?([^"\n]+)',meta).group(1).strip()
    for r in csv.DictReader(open(os.path.join(d,'Table.csv'))): rows.append(dict(reason=reason, URL=r.get('URL') or list(r.values())[0], last_crawled=r.get('Last crawled','')))
with cf.ThreadPoolExecutor(8) as ex: out=list(ex.map(check,rows))
with open(sys.argv[2],'w',newline='') as f:
    w=csv.DictWriter(f,fieldnames=list(out[0].keys())); w.writeheader(); w.writerows(out)
print(len(out),'urls checked')
