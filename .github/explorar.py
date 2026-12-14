import json,urllib.request
def g(u):
    with urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"TecWorldPulseMonitor/1.0"}),timeout=30) as r: return json.loads(r.read())
p=g("https://www.metaculus.com/api/posts/3479/")
q=p["question"];print("KEYS",list(q.keys()))
print("SCALING",q.get("scaling"))
ag=q.get("aggregations",{});print("AGG",list(ag.keys()))
for k,v in ag.items():
    lt=(v or {}).get("latest");print(k, None if not lt else {kk:(vv if not isinstance(vv,list) or len(vv)<6 else str(vv[:3])+'...') for kk,vv in lt.items()})
p=g("https://www.metaculus.com/api/posts/24021/")
print("POSTKEYS",list(p.keys()))
gq=p.get("group_of_questions") or {}
for sq in gq.get("questions",[])[:10]:
    lt=((sq.get("aggregations") or {}).get("recency_weighted") or {}).get("latest") or {}
    print(sq.get("id"),sq.get("label"),sq.get("status"),sq.get("type"),lt.get("centers"),lt.get("forecaster_count"))
