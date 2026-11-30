import sys,os,re,html; sys.path.insert(0,os.path.dirname(__file__))
from rc import *
S=sess()
def fair_desc(name,intro2,rows,hl):
    li=''.join(f'<li><strong>{a}:</strong> {b}</li>' for a,b in rows)
    h=''.join(f'<li>{x}</li>' for x in hl)
    return (f'<div class="exhibition-info"><div class="intro-text">{intro2}</div>'
            f'<div class="card exhibition-card mb-4"><div class="card-body"><div class="row g-4">'
            f'<div class="col-md-6"><h5><i class="bi bi-info-circle me-2"></i>Event Details</h5><ul class="list-unstyled">{li}</ul></div>'
            f'<div class="col-md-6"><h5><i class="bi bi-stars me-2"></i>Highlights</h5><ul>{h}</ul></div></div></div></div></div>')
def create(f):
    t=S.get(B+'tradefair/list').text
    m=re.search(r'tradefair_update/(\d+)"[^<]*</a>',t)
    for r in re.findall(r'<tr.*?</tr>',t,re.S):
        t=' '.join(html.unescape(re.sub(r'<[^>]+>',' ',r)).split())
        if re.match(r'\d+\.\s+'+re.escape(f['name'])+r'\s+(Active|Inactive)\b',t):
            print('EXISTS',re.findall(r'tradefair_update/(\d+)',r)[:1]); return int(re.findall(r'tradefair_update/(\d+)',r)[0])
    data=[('name',f['name']),('category_name','1'),('subcategory_name','5'),('priority','3'),('industry_type',f['industry']),('location',f['venue']),('date',f['date']),('duration',f['dates']),('country',f['country']),('currency[]','INR'),('amount[]',f['amount']),('discount',''),('parent_name',f['slug']),('description',f['desc']),('faqs','<p><br></p>'),('terms_condition',''),('seo_description',f['seo']),('keywords',f['kw'])]
    fo=lambda p:(os.path.basename(p),open(p,'rb'),'image/jpeg')
    r=S.post(B+'tradefair/tradefair_add',data=data,files=[('thumb_image',fo(f['thumb'])),('banner_image',fo(f['banner'])),('logo',fo(f['logo']))],allow_redirects=False)
    t=S.get(B+'tradefair/list').text
    ids=[int(x) for x in re.findall(r'tradefair_update/(\d+)',t)]; nid=max(ids)
    S.post(B+'tradefair/updateStatus',data={'id':str(nid),'newStatus':'1'})
    print('FAIR',r.status_code,nid,f['name'])
    return nid
