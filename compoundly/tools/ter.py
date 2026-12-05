# Download each scheme's yearly fee (TER) from AMFI for this month and last month
import json,sys,datetime as dt,urllib.request,concurrent.futures as cf
D=sys.argv[1];t=dt.date.today();prev=(t.replace(day=1)-dt.timedelta(days=1))
def fy(d): y=d.year if d.month>=4 else d.year-1; return f"{y}-{y+1}"
def get(month,p):
    u=f"https://www.amfiindia.com/api/populate-te-rdata-revised?MF_ID=All&Month={month}&strCat=-1&strType=-1&page={p}&pageSize=100"
    for i in range(4):
        try: return json.load(urllib.request.urlopen(u,timeout=60))
        except Exception: pass
    return {'data':[],'meta':{'pageCount':0}}
out={}
for d in (t,prev):  # current month wins, last month fills gaps
    m=d.strftime('%m-%Y');first=get(m,1);n=first.get('meta',{}).get('pageCount',0);rows=first['data']
    with cf.ThreadPoolExecutor(10) as ex:
        for r in ex.map(lambda p:get(m,p)['data'],range(2,n+1)): rows+=r
    cur={}
    for x in sorted(rows,key=lambda x:x['TER_Date']): cur[x['Scheme_Name']]={'ter':x['D_TER'],'cat':x['SchemeCat_Desc']}
    for k,v in cur.items(): out.setdefault(k,v)
    print(m,len(rows),len(out))
json.dump(out,open(f'{D}/ter_map.json','w'))
