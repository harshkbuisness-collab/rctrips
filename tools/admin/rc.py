import sys, os, re, html, requests, http.cookiejar
from html.parser import HTMLParser
SP=os.environ.get('RC_WORKDIR','/tmp/rcwork/')
B='https://rctrips.com/admin/'
class F(HTMLParser):
    """Collect fields of the first multipart/POST form (or form whose action contains `want`)."""
    def __init__(s,want=None): super().__init__(); s.want=want; s.f=[]; s.files=[]; s.ta=None; s.sel=None; s.opts=[]; s.selv=None; s.inform=False; s.done=False; s.action=None; s.selects={}
    def handle_starttag(s,t,a):
        a=dict(a)
        if t=='form' and not s.done and a.get('method','').lower()=='post' and (s.want is None or s.want in (a.get('action') or '')): s.inform=True; s.action=a.get('action')
        if not s.inform: return
        if t=='input' and a.get('name'):
            ty=(a.get('type') or 'text').lower()
            if ty=='file': s.files.append(a['name']); return
            if ty in('button','reset','submit'): return
            if ty in('checkbox','radio') and 'checked' not in a: return
            s.f.append((a['name'],a.get('value') or ('on' if ty in ('checkbox','radio') else '')))
        elif t=='textarea': s.ta=[a.get('name'),'']
        elif t=='select': s.sel=a.get('name'); s.selv=None; s.opts=[]
        elif t=='option' and s.sel is not None:
            s.opts.append(a.get('value'))
            if 'selected' in a: s.selv=a.get('value','')
    def handle_endtag(s,t):
        if t=='form' and s.inform: s.inform=False; s.done=True
        if t=='textarea' and s.ta: s.f.append(tuple(s.ta)); s.ta=None
        if t=='select' and s.sel is not None:
            s.selects[s.sel]=s.opts; s.f.append((s.sel, (s.selv if s.selv is not None else (s.opts[0] if s.opts else '')) or '')); s.sel=None
    def handle_data(s,d):
        if s.ta: s.ta[1]+=d
def sess():
    cj=http.cookiejar.MozillaCookieJar(SP+'cj'); cj.load(ignore_discard=True,ignore_expires=True)
    S=requests.Session(); S.cookies=cj; return S
def form(S,path,want=None):
    t=S.get(B+path).text; p=F(want); p.feed(t); return p,t
if __name__=='__main__':
    S=sess(); p,t=form(S,sys.argv[1], sys.argv[2] if len(sys.argv)>2 else None)
    print('ACTION',p.action,'FILES',p.files)
    for k,v in p.f: print(k,'=',repr(v[:150]))
    for k,o in p.selects.items(): print('SELECT',k,o[:15])
