import sys,re;sys.path.insert(0,'/home/user/harshkbuisness-collab/rctrips/tools/admin')
from rc import *
S=sess()
NEW={1165:(22500,29500),1166:(24500,31500),1168:(22500,29000),1169:(22500,31500)}
names={}
for pid in [int(x) for x in sys.argv[1].split(',')]:
  pp,_=form(S,f'category/package_update/{pid}'); nm=dict(pp.f)['package_name']
  q,u=form(S,f'hotels/update/{pid}')
  before=len(re.findall(r'hotel[^"\']*\.(?:jpg|png|webp)',S.get(B+f'hotels/view/{pid}').text))
  o={'category':'1','event_name':'44','destination':f'{nm},{pid}','hotels[0][rooms][1][charges]':str(NEW[pid][0]),'hotels[1][rooms][1][charges]':str(NEW[pid][1])}
  r=S.post(q.action,data=[(k,o.get(k,v)) for k,v in q.f],allow_redirects=False)
  q2,_=form(S,f'hotels/update/{pid}')
  after=len(re.findall(r'hotel[^"\']*\.(?:jpg|png|webp)',S.get(B+f'hotels/view/{pid}').text))
  print(pid,r.status_code,[(k,v) for k,v in q2.f if k.endswith('[1][charges]')],'imgs',before,after)
