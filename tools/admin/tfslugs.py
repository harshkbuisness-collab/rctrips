# Add previous slugs (301 to current fair slug) via 'redirect_old_slugs'. Usage: python3 tfslugs.py <fid> slug1 slug2 ...
import sys,os,re; sys.path.insert(0,os.path.dirname(__file__))
from rc import *
def old(t):
    tb=t[t.find('Existing SEO redirects'):]; tb=tb[:tb.find('</table>')]
    return re.findall(r'<tr>\s*<td>([^<]*)</td>',tb)
S=sess(); tid=sys.argv[1]
p,t=form(S,f'tradefair/tradefair_update/{tid}','tradefair_update')
have=old(t); new=[s for s in sys.argv[2:] if s not in have]
if not new: print(tid,'nothing new',have); sys.exit()
ov={'category_name':'1','subcategory_name':'5'}
data=[(k,ov.get(k,v)) for k,v in p.f if k!='redirect_old_slugs']+[('redirect_old_slugs','\n'.join(new))]
r=S.post(p.action,data=data,allow_redirects=False)
q,t2=form(S,f'tradefair/tradefair_update/{tid}','tradefair_update')
ch=[(a[0],a[1][:40],b[1][:40]) for a,b in zip(p.f,q.f) if a!=b and a[0]!='redirect_old_slugs']
print(tid,r.status_code,'redirects now:',old(t2),'other changes:',ch)
