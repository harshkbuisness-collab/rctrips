import sys,os,re,json; sys.path.insert(0,os.path.dirname(__file__))
from rc import *
S=sess(); SPD='/tmp/claude-0/-home-user/36413d30-39e8-58e9-935b-f68711ce968e/scratchpad/'
FID={**{p:31 for p in [1160,1161,1162,1163]},**{p:35 for p in [1015,1016,1017,1018,1164]},**{p:44 for p in [1165,1166,1168,1169,1170,1171,1172,1220,1221]},**{p:70 for p in [1184,1185,1186,1188,1189,1190]},1173:38,**{p:47 for p in [1174,1175,1176,1177,1178]},1191:119,1192:120,**{p:111 for p in [1193,1194,1195,1196]}}
def run(pid,iid,keys,fid=None):
    q,t=form(S,f'itinerary/itinerary_update/{iid}')
    nd=sum(1 for k,v in q.f if k=='day[]')
    assert nd==len(keys),(nd,len(keys))
    o={'category_name':'1','package_name':str(pid),'event':str(fid or FID[pid])}
    files=[('image[]',(f'{k}-{pid}-d{i+1}.jpg',open(SPD+f'itj/{k}.jpg','rb'),'image/jpeg')) for i,k in enumerate(keys)]
    r=S.post(q.action,data=[(k,o.get(k,v)) for k,v in q.f],files=files,allow_redirects=False)
    q2,t2=form(S,f'itinerary/itinerary_update/{iid}')
    imgs=re.findall(r'assets/itinerary/([^"\' ]+)',t2)
    print(pid,iid,r.status_code,[x.split('-'+str(pid))[0] for x in imgs][:len(keys)+2])
if __name__=='__main__':
    m=json.load(open(SPD+'daymap.json'))
    for pid in sys.argv[1:]: iid,keys=m[pid]; run(int(pid),iid,keys)
