import sys,os,re,glob; sys.path.insert(0,os.path.dirname(__file__))
from rc import *
S=sess(); SPD='/tmp/claude-0/-home-user/36413d30-39e8-58e9-935b-f68711ce968e/scratchpad/'
MAP={'Days Inn by Wyndham Guangzhou':'days-inn-guangzhou','Novotel Shanghai Baoshan Jiusi':'novotel-shanghai-baoshan-jiusi','IntercityHotel Zurich Airport':'intercityhotel-zurich-airport','Hotel Bredeney, Essen':'hotel-bredeney-essen','Hotel Caesar Park Banqiao':'caesar-park-banqiao','Regency Art Hotel Macau':'regency-art-hotel-macau','Ramana Saigon Hotel':'ramana-saigon-hotel'}
def run(pid,fid):
    p,t=form(S,f'category/package_update/{pid}'); pname=dict(p.f)['package_name']
    h,t=form(S,f'hotels/update/{pid}')
    names=[v for k,v in h.f if k.endswith('[name]')]
    files=[]
    for i,n in enumerate(names):
        if n in MAP: files+= [(f'hotels[{i}][images][]',(os.path.basename(f),open(f,'rb'),'image/jpeg')) for f in sorted(glob.glob(SPD+f'hotj/{MAP[n]}-official-*.jpg'))]
    if not files: print(pid,'skip',names); return
    o={'category':'1','event_name':str(fid),'destination':f'{pname},{pid}'}
    r=S.post(h.action,data=[(k,o.get(k,v)) for k,v in h.f],files=files,allow_redirects=False)
    h2,t2=form(S,f'hotels/update/{pid}')
    print(pid,r.status_code,names,re.findall(r'assets/hotel/([^"\']+)',t2))
if __name__=='__main__':
    for a in sys.argv[1:]: pid,fid=a.split(':'); run(int(pid),int(fid))
