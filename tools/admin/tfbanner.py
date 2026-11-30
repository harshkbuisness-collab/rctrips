import sys, re, html, requests, http.cookiejar
from html.parser import HTMLParser
SP='/tmp/claude-0/-home-user/36413d30-39e8-58e9-935b-f68711ce968e/scratchpad/'
class F(HTMLParser):
    def __init__(s): super().__init__(); s.f=[]; s.ta=None; s.sel=None; s.selv=None; s.firstopt=None; s.inform=False
    def handle_starttag(s,t,a):
        a=dict(a)
        if t=='form' and 'tradefair_update' in (a.get('action') or ''): s.inform=True
        if not s.inform: return
        if t=='input' and a.get('name'):
            ty=(a.get('type') or 'text').lower()
            if ty in('file','button','reset'): return
            if ty in('checkbox','radio') and 'checked' not in a: return
            s.f.append((a['name'],a.get('value') or ''))
        elif t=='textarea': s.ta=[a.get('name'),'']
        elif t=='select': s.sel=a.get('name'); s.selv=None; s.firstopt=None
        elif t=='option' and s.sel:
            if s.firstopt is None: s.firstopt=a.get('value','')
            if 'selected' in a: s.selv=a.get('value','')
    def handle_endtag(s,t):
        if t=='form' and s.inform: s.inform=False
        if t=='textarea' and s.ta: s.f.append(tuple(s.ta)); s.ta=None
        if t=='select' and s.sel: s.f.append((s.sel, s.selv if s.selv is not None else s.firstopt)); s.sel=None
    def handle_data(s,d):
        if s.ta: s.ta[1]+=d
    def handle_entityref(s,n):
        if s.ta: s.ta[1]+=html.unescape('&%s;'%n)
    def handle_charref(s,n):
        if s.ta: s.ta[1]+=html.unescape('&#%s;'%n)
cj=http.cookiejar.MozillaCookieJar(SP+'cj'); cj.load(ignore_discard=True,ignore_expires=True)
S=requests.Session(); S.cookies=cj
tid,img=sys.argv[1],sys.argv[2]; dry=len(sys.argv)>3
url=f'https://rctrips.com/admin/tradefair/tradefair_update/{tid}'
p=F(); p.feed(S.get(url).text)
p.f=[(k,{'category_name':'1','subcategory_name':'5'}.get(k,v)) for k,v in p.f]
if dry:
    for k,v in p.f: print(k,'=',repr(v[:70]))
    sys.exit()
r=S.post(url,data=p.f,files={'banner_image':(img.split('/')[-1],open(img,'rb'),'image/jpeg')},allow_redirects=False)
print(tid,r.status_code,r.headers.get('location'))
q=F(); t=S.get(url).text; q.feed(t)
print('banner now:',re.findall(r'assets/banner/[^"\']+',t)[:1])
diff=[(a,b) for a,b in zip(p.f,q.f) if a!=b]
print('changed fields:',[(a[0],a[1][:40],b[1][:40]) for a,b in diff] or 'none', len(p.f),len(q.f))
