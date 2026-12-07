import sys,os,re,json,html as H; sys.path.insert(0,os.path.dirname(__file__))
from rc import *
from regroup import itin_id
S=sess()
IND={**{p:'printing' for p in [1160,1161,1162,1163,1174,1175,1176,1177,1178]},**{p:'agro' for p in [1015,1016,1017,1018,1164]},
 **{p:'plastics' for p in [1165,1166,1168,1169,1170,1171,1172,1220,1221]},**{p:'electronics' for p in [1184,1185,1186,1188,1189,1190]},
 1173:'food',1191:'machine',1192:'sign',**{p:'health' for p in [1193,1194,1195,1196]}}
CITY=[('macau to shenzhen','it-coach'),('macau to guangzhou','it-coach'),('huangpu','it-city-shanghai'),('mekong','it-city-hcmc'),('cu chi','it-city-hcmc'),('pearl river','it-pearl-river-cruise'),('huaqiangbei','it-shenzhen-market'),('market tour','it-shenzhen-market'),('macau','it-city-macau'),('kuala','it-city-kl'),('vietnam','it-city-hcmc'),('ho chi minh','it-city-hcmc'),('saigon','it-city-hcmc'),('taipei 101','it-city-taipei'),('hong kong city','it-city-hongkong'),('hongkong city','it-city-hongkong'),('shenzhen city','it-city-shenzhen'),('dubai city','it-city-dubai'),('kuala lumpur city','it-city-kl'),('ho chi minh city tour','it-city-hcmc'),('shanghai city','it-city-shanghai')]
def classify(pid,days):
    ind=IND[pid]; out=[]; ex=0
    for i,dh in enumerate(days):
        t=' '.join(H.unescape(re.sub(r'<[^>]+>',' ',dh)).lower().split())
        m_=re.search(r'20\d\d – (.*)',t); title=m_.group(1) if m_ else t[:60]
        k=None
        if i==len(days)-1 and ('departure' in title or 'airport' in t) and 'visit' not in title and 'city tour' not in title: k='it-departure'
        if not k:
            for kw,v in CITY:
                if kw in t: k=v; break
        if not k and ('visit' in title or 'expo' in title or 'fair' in title or 'chinaplas' in title):
            fi=ind
            if 'canton fair' in title and ind!='electronics': fi='electronics'
            if 'dpes' in title: fi='printing'
            cyc={'electronics':['1','b2b','2'],'sign':['1','2']}.get(fi,['1','2','coach'])
            c=cyc[ex%len(cyc)]; ex+=1
            k='it-b2b-meeting' if c=='b2b' else ('it-coach' if c=='coach' else f'it-expo-{fi}-{c}')
            if fi=='sign' and c=='2': k='it-expo-printing-2'
        if not k and ('arriv' in title):
            k='it-hotel-checkin'
        if not k and 'transfer' in title: k='it-coach'
        if not k and ('city tour' in t or 'shopping' in t): k={'health':'it-city-dubai','food':'it-city-dubai','machine':'it-city-taipei','agro':'it-city-shanghai','printing':'it-city-shanghai'}.get(ind,'it-shopping')
        out.append(k or 'it-indian-dinner')
    # avoid same image twice in a row
    for i in range(1,len(out)):
        if out[i]==out[i-1]: out[i]={'it-hotel-checkin':'it-hotel-room','it-coach':'it-indian-dinner'}.get(out[i],out[i])
    return out
if __name__=='__main__':
    res={}
    for pid in map(int,sys.argv[1:]):
        iid=itin_id(pid); q,_=form(S,f'itinerary/itinerary_update/{iid}')
        days=[v for k,v in q.f if k=='day[]']; m=classify(pid,days); res[pid]=(iid,m)
        print(pid,iid,[ (re.sub(r'<[^>]+>',' ',d).split('–')[1][:28].strip() if '–' in d else re.sub(r'<[^>]+>',' ',d)[:28].strip(),k) for d,k in zip(days,m)])
    json.dump(res,open(SP+'daymap.json','w'))
