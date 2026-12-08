"""Coming-soon 2027 fairs (no packages yet): CMEF, China Glass, CPHI & PMEC China. Images in scratchpad cs27/."""
import sys,os; sys.path.insert(0,os.path.join(os.path.dirname(__file__),'..')); sys.path.insert(0,os.path.dirname(__file__))
from newfair import create,fair_desc
from comingsoon import block
I='/tmp/claude-0/-home-user/36413d30-39e8-58e9-935b-f68711ce968e/scratchpad/cs27/'
def intro(p1,p2): return f'<p>{p1}</p><p>{p2}</p>'
FAIRS=[
 dict(name='CMEF China 2027',slug='cmef-china-2027',industry='Healthcare & Medical Equipment',venue='National Exhibition and Convention Center (NECC), Shanghai',country='China',date='2027-04-07',dates='07 - 10 April 2027',
  i1='<strong>CMEF 2027 (China International Medical Equipment Fair, Spring edition)</strong> will be held from <strong>7–10 April 2027</strong> at the <strong>National Exhibition and Convention Center (NECC), Shanghai</strong>. Organised by Reed Sinopharm, CMEF is one of the largest medical equipment exhibitions in the Asia-Pacific region.',
  i2='Doctors, hospital buyers, distributors and medical device manufacturers visit CMEF to see the latest products, meet Chinese and international suppliers and build long-term sourcing partnerships.',
  rows=[('Edition','CMEF Spring 2027'),('Dates','7 – 10 April 2027'),('Venue','National Exhibition and Convention Center (NECC)'),('Location','Shanghai, China'),('Organiser','Reed Sinopharm')],
  hl=['Medical imaging & diagnostic equipment','In-vitro diagnostics (IVD) & laboratory','Surgical & operating room equipment','Medical electronics, IT & AI','Rehabilitation & home healthcare','Hospital construction & consumables'],
  city='Shanghai',seo='CMEF China 2027 (7–10 April 2027, NECC Shanghai) business tour package from India by Red Carpet Tours: flights, hotel, visa, Indian dinners and fair transfers. Enquire now.',
  kw='CMEF 2027, CMEF China 2027, CMEF Shanghai 2027, CMEF Spring 2027, China International Medical Equipment Fair 2027, CMEF 2027 tour package, CMEF 2027 from India',
  amount='0',thumb=I+'cmef-2027-thumb.jpg',banner=I+'cmef-2027-banner.jpg',logo=I+'cmef-logo.jpg'),
 dict(name='China Glass 2027',slug='china-glass-2027',industry='Glass, interior design, construction',venue='China International Exhibition Center (Shunyi Hall), Beijing',country='China',date='2027-05-24',dates='24 - 27 May 2027',
  i1='<strong>China Glass 2027</strong>, the 36th China International Glass Industrial Technical Exhibition, will be held from <strong>24–27 May 2027</strong> at the <strong>China International Exhibition Center (Shunyi Hall), Beijing</strong>. Organised by the Chinese Ceramic Society, it is one of the world\'s leading exhibitions for the glass industry.',
  i2='Glass processors, architects, façade and window makers, automotive and solar glass buyers visit China Glass to see new machinery live, compare suppliers and source equipment and materials directly from manufacturers.',
  rows=[('Edition','36th China Glass'),('Dates','24 – 27 May 2027'),('Venue','China International Exhibition Center (Shunyi Hall)'),('Location','Beijing, China'),('Organiser','The Chinese Ceramic Society')],
  hl=['Glass processing & tempering machinery','Float & flat glass production','Architectural, façade & window glass','Automotive & solar (PV) glass','Raw materials & refractories','Insulating & coated glass technology'],
  city='Beijing',seo='China Glass 2027 (24–27 May 2027, CIEC Shunyi, Beijing) business tour package from India by Red Carpet Tours: flights, hotel, visa, Indian dinners and fair transfers. Enquire now.',
  kw='China Glass 2027, China Glass Beijing 2027, China Glass exhibition 2027, glass expo China 2027, China Glass 2027 tour package, China Glass 2027 from India',
  amount='0',thumb=I+'chinaglass-2027-thumb.jpg',banner=I+'chinaglass-2027-banner.jpg',logo=I+'chinaglass-logo.jpg'),
 dict(name='CPHI & PMEC China 2027',slug='cphi-china-pmec-china-2027',industry='Pharmaceutical & Biotechnology',venue='National Exhibition and Convention Center (NECC), Shanghai',country='China',date='2027-06-16',dates='16 - 18 June 2027',
  i1='<strong>CPHI & PMEC China 2027</strong> will be held from <strong>16–18 June 2027</strong> at the <strong>National Exhibition and Convention Center (NECC), Shanghai</strong>. Organised by Informa Markets, it is Asia\'s leading pharmaceutical exhibition, covering the full supply chain from ingredients to machinery and packaging.',
  i2='Pharma manufacturers, API and excipient buyers, contract manufacturers and machinery buyers visit CPHI China to meet thousands of suppliers, compare prices and build sourcing partnerships in one place.',
  rows=[('Edition','CPHI & PMEC China 2027'),('Dates','16 – 18 June 2027'),('Venue','National Exhibition and Convention Center (NECC)'),('Location','Shanghai, China'),('Organiser','Informa Markets')],
  hl=['APIs & intermediates','Excipients & fine chemicals','Finished dosage & contract manufacturing','Biopharma & natural extracts','Pharma machinery & packaging (PMEC)','Laboratory & cleanroom equipment'],
  city='Shanghai',seo='CPHI & PMEC China 2027 (16–18 June 2027, NECC Shanghai) business tour package from India by Red Carpet Tours: flights, hotel, visa, Indian dinners and fair transfers. Enquire now.',
  kw='CPHI China 2027, CPHI & PMEC China 2027, CPHI Shanghai 2027, PMEC China 2027, pharma exhibition Shanghai 2027, CPHI China 2027 tour package, CPHI China 2027 from India',
  amount='0',thumb=I+'cphi-2027-thumb.jpg',banner=I+'cphi-2027-banner.jpg',logo=I+'cphi-logo.jpg'),
]
def run():
    out={}
    for f in FAIRS:
        f['desc']=('<div class="exhibition-info">\n  <div class="intro-text">'+intro(f['i1'],f['i2'])+'</div>\n'+block(f['name'],f['city'],'China visa assistance')+'</div>\n'+fair_desc(f['name'],'',f['rows'],f['hl']))
        f['seo']=f['seo'] if len(f['seo'])<=165 else f['seo'].replace(' Enquire now.','')
        out[f['name']]=create(f)
    print(out); return out
if __name__=='__main__': run()
