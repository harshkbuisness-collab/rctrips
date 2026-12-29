import re,sys,os
sys.path.insert(0,os.path.dirname(__file__))
from rc import *
S=sess()
def itin_id(pid):
    t=S.get(B+'itinerary/itinerary_list').text
    for row in re.findall(r'<tr.*?</tr>',t,re.S):
        if re.search(r'>\s*%d\s*<'%pid,row): return re.findall(r'itinerary_update/(\d+)',row)[0]
