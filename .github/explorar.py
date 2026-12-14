import json,urllib.request,urllib.parse,os
UA={"User-Agent":"TecWorldPulseMonitor/1.0"}
def g(u,h=None):
    hh=dict(UA);hh.update(h or {})
    try:
        with urllib.request.urlopen(urllib.request.Request(u,headers=hh),timeout=30) as r: return r.status, r.read().decode()[:200000]
    except urllib.error.HTTPError as e: return e.code, e.read().decode()[:500]
    except Exception as e: return 0,str(e)
for u in ["https://www.metaculus.com/api/posts/3479/","https://www.metaculus.com/api2/questions/3479/"]:
    st,b=g(u);print("==",u,st,b[:300])
for q in ["recession","artificial general intelligence"]:
    st,b=g("https://www.metaculus.com/api/posts/?"+urllib.parse.urlencode({"search":q,"statuses":"open","limit":8}))
    print("== MET",q,st)
    try:
        for p in json.loads(b)["results"]: print(p["id"],p["title"][:120], p.get("nr_forecasters"))
    except Exception as e: print(b[:300])
for q in ["recession","AGI","Mexico"]:
    st,b=g("https://gamma-api.polymarket.com/public-search?"+urllib.parse.urlencode({"q":q,"limit_per_type":8,"events_status":"active"}))
    print("== PM",q,st)
    try:
        for e in json.loads(b).get("events",[]):
            print(e.get("slug"),"|",e.get("title"),"| vol",e.get("volume"))
            for m in e.get("markets",[])[:4]: print("   ",m.get("slug"),"|",m.get("question"),"|",m.get("outcomePrices"),m.get("closed"))
    except Exception as ex: print(b[:300])
