"""Phase 3 hub card on fair 70 (lists Delhi 1229 & Chennai 1231) + combined header for all 3 phase hubs."""
import sys; sys.path.insert(0,'/home/user/harshkbuisness-collab/rctrips/tools/admin'); sys.argv=[sys.argv[0],'hdr-skip']
src=open('/home/user/harshkbuisness-collab/rctrips/tools/admin/specs/canton_hubs.py').read()
g={}; exec(src[:src.find('c1=load')],g)
mk,set_block,post_pkg=g['mk'],g['set_block'],g['post_pkg']
c3=g['load']('specs/canton_p3.py')
P3=g['hubspec'](c3,(False,'Delhi','Cathay Pacific & China Southern','cxcz.png','1,17,000',[],'2027-04-29','2027-05-06','x',[(f'From {a}',b) for a,b in c3['ALLP']]),'Canton Fair 2027 Phase 3','1,17,000','2027-04-29','2027-05-06',['Delhi','Chennai'])
hub=mk.build(P3); print('HUB',hub)
print('parent',post_pkg(hub,70,'Canton Fair China 2027',{'parent_name':'canton-fair-china-2027'}))
set_block(hub,70,g['hubblock']('Canton Fair 2027 Phase 3',[g['item'](1229),g['item'](1231)])); print('block set')
from gen import desc
intro='<strong style="color:#111">CANTON FAIR 2027</strong>, the 141st China Import and Export Fair, is held at the <strong style="color:#111">China Import and Export Fair Complex (Pazhou), Guangzhou</strong>. Join Red Carpet Tours for <strong style="color:#111">Phase 1 (15 – 19 April 2027)</strong>, <strong style="color:#111">Phase 2 (23 – 27 April 2027)</strong> or <strong style="color:#111">Phase 3 (1 – 5 May 2027)</strong> – choose your phase below to see departure cities, flights and prices.'
DET=[('Edition','141st Canton Fair'),('Phase 1','15 – 19 April 2027'),('Phase 2','23 – 27 April 2027'),('Phase 3','1 – 5 May 2027'),('Venue','China Import and Export Fair Complex (Pazhou)'),('Location','Guangzhou, China')]
FOC=['Phase 1: Consumer electronics & household appliances','Phase 1: Lighting, hardware & tools','Phase 2: Ceramics, kitchenware & household items','Phase 2: Gifts, home decor, building materials & furniture','Phase 3: Home textiles, garments, shoes & bags','Phase 3: Food, medical devices, toys & office supplies']
h=desc(intro,'CANTON FAIR 2027',('INDIA','Delhi • Mumbai • Chennai • Ahmedabad'),('CAN','Guangzhou, China'),[('Phase 1 from','₹1,11,000*'),('Phase 2 from','₹1,10,000*'),('Phase 3 from','₹1,17,000*')],'₹1,10,000*','Phase 1, 2 & 3 • April – May 2027',DET,FOC)
for pid in (1217,1218,hub): print('HDR',pid,post_pkg(pid,70,'Canton Fair China 2027',{'description':h}))
