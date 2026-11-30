"""Build one package end-to-end from a spec (python dict in a .py file passed as argv[1])."""
import sys,re,json,os,mimetypes,time
sys.path.insert(0,os.path.dirname(__file__))
from rc import *
from gen import *
S=sess(); TPL=json.load(open(SP+'tpl.json'))
def fobj(path): return (os.path.basename(path),open(path,'rb'),mimetypes.guess_type(path)[0] or 'image/jpeg')
def pkg_ids(name):
    t=S.get(B+'category/list').text; out=[]
    for r in re.findall(r'<tr.*?</tr>',t,re.S):
        cells=[' '.join(html.unescape(re.sub(r'<[^>]+>',' ',c)).split()) for c in re.findall(r'<td.*?</td>',r,re.S)]
        if name in cells:
            m=re.findall(r'package_update/(\d+)',r); out+=m[:1]
    return [int(x) for x in out]
def build(sp,dry=False):
    fair=sp['fair']; name=sp['name']
    ex=pkg_ids(name)
    if ex: print('EXISTS',name,ex); pid=max(ex)
    else:
        ov=dict(package_name=name,category_name='1',subcategory_name='5',event=f"{fair['id']},{fair['name']}",
            industry_type=fair['industry'],location=fair['venue'],travel_date=sp['start'],check_out=sp['end'],
            duration=fair['dates'],price=sp['price'],discount=sp['price'],continent='',pax='0',validity='',
            parent_name=fair['slug'],country=fair['country'],departure_city=sp['from'],arrival_city=fair['city'],
            trending_destination='0',description=sp['desc_fair'],sdescription=sp['desc_pkg'],
            seo_title=name+' Tour Package',seo_sub_title=fair['city']+' | Book Now',seo_description=sp['seo'],seo_keywords=sp['kw'])
        data=[(k,ov.get(k,v)) for k,v in TPL['pkg'] if k not in('id',)]
        for k in ['tour_manager','hotel','meals','transport','sightseeing','visa','flight','travel_insurance']:
            data=[x for x in data if x[0]!=k]
            if k in sp['icons']: data.append((k,'1'))
        if dry: print('PKG',[(k,v[:40]) for k,v in data]); return
        r=S.post(B+'category/package_add',data=data,files=[('image',fobj(sp['banner'])),('thumb_image',fobj(sp['thumb']))],allow_redirects=False)
        pid=max(pkg_ids(name)); print('PKG',r.status_code,pid)
    # itinerary
    t=S.get(B+'itinerary/itinerary_list').text
    if re.search(r'>\s*%d\s*<'%pid,t): print('IT exists')
    else:
        base=dict(TPL['it'])
        it=[('title',name),('category_name','1'),('package_name',str(pid)),('event',str(fair['id'])),('duration',sp['duration']),
            ('start_point',sp.get('point',sp['from'])),('end_point',sp.get('point',sp['from'])),('route',''),('travel_date',''),('description',sp['desc_pkg']),
            ('fact_and_figures',sp['facts']),('booking_process',base['booking_process']),('visa',sp['visa']),('youtube_link',''),
            ('inclusion',sp['inc']),('exclusion',sp['exc']),('terms',base['terms'])]
        files=[]
        for d,img in sp['days']: it+=[('day[]',d),('route[]','')]; files.append(('image[]',fobj(img)))
        it+=[('seo_title',name),('seo_sub_title',fair['city']+' Tour Package'),('seo_description',sp['seo']),('seo_keywords',sp['kw'])]
        r=S.post(B+'itinerary/itinerary_add',data=it,files=files,allow_redirects=False); print('IT',r.status_code)
        t=S.get(B+'itinerary/itinerary_list').text
        m=re.search(r'itinerary_update/(\d+)[^<]*?(?:.(?!</tr>))*?',t)
        for row in re.findall(r'<tr.*?</tr>',t,re.S):
            if re.search(r'>\s*%d\s*<'%pid,row):
                iid=re.findall(r'itinerary_update/(\d+)',row)[0]
                S.post(B+'itinerary/updateStatus',data={'id':iid,'newStatus':'1'}); print('IT id',iid,'activated')
    # hotels
    t=S.get(B+'hotels/list').text
    if '<td>%d</td>'%pid in t: print('HOTEL exists')
    else:
        h=[('category','1'),('event_name',str(fair['id'])),('destination',f'{name},{pid}')]; files=[]
        for i,ho in enumerate(sp['hotels']):
            h+=[(f'hotels[{i}][name]',ho['name']),(f'hotels[{i}][stars]',str(ho['stars'])),(f'hotels[{i}][description]',ho['desc'])]
            for j,(ty,oc,ch) in enumerate(ho['rooms']): h+=[(f'hotels[{i}][rooms][{j}][type]',ty),(f'hotels[{i}][rooms][{j}][occupancy]',oc),(f'hotels[{i}][rooms][{j}][charges]',str(ch))]
            files+=[(f'hotels[{i}][images][]',fobj(p)) for p in ho['images']]
        r=S.post(B+'hotels/saving',data=h,files=files,allow_redirects=False); print('HOTEL',r.status_code)
        t=S.get(B+'hotels/list').text; i=t.find('<td>%d</td>'%pid)
        m=re.search(r'changeStatus\(this.value, (\d+)\)',t[i:]) if i>=0 else None
        if m:
            for k in range(len(sp['hotels'])): S.post(B+'hotels/status',data={'id':str(int(m.group(1))+k),'newStatus':'1'})
            print('HOTEL id',m.group(1),'activated x',len(sp['hotels']))
    # flight
    if sp.get('flight'):
        t=S.get(B+'flight/list').text
        if 'Package Id = %d.'%pid in t: print('FLIGHT exists')
        else:
            f=sp['flight']; d=[('category','1'),('event_name',str(fair['id'])),('destination',f'{name},{pid}'),('airline_name',f['airline']),('fair_price','00'),('airline_class','3'),('cabin_weight','0'),('checkin_weight','0')]
            for a,dt,dp,ar in f['legs']: d+=[('airline[]',a),('date[]',dt),('depart[]',dp),('arrive[]',ar)]
            d.append(('description',f['desc']))
            r=S.post(B+'flight/add',data=d,files=[('logo',fobj(f['logo']))],allow_redirects=False); print('FLIGHT',r.status_code)
    return pid
if __name__=='__main__':
    ns={}; exec(open(sys.argv[1]).read(),ns)
    for sp in ns['SPECS']: build(sp,dry='dry' in sys.argv)
