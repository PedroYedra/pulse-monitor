import json,os,urllib.request
T=os.environ.get("METACULUS_TOKEN","")
print("token len",len(T))
def g(u,auth=True):
    h={"User-Agent":"TecWorldPulseMonitor/1.0"}
    if auth: h["Authorization"]="Token "+T
    try:
        with urllib.request.urlopen(urllib.request.Request(u,headers=h),timeout=30) as r: return r.status,json.loads(r.read())
    except urllib.error.HTTPError as e: return e.code,e.read().decode()[:300]
for u in ["https://www.metaculus.com/api/posts/3479/?with_cp=true","https://www.metaculus.com/api/posts/?ids=3479&with_cp=true","https://www.metaculus.com/api2/questions/3479/","https://www.metaculus.com/api/posts/3479/?with_cp=true&include_cp_history=false","https://www.metaculus.com/api/users/me/"]:
    st,b=g(u)
    if isinstance(b,dict):
        if "results" in b: b=b["results"][0] if b["results"] else {}
        q=b.get("question") or b
        ag=q.get("aggregations") if isinstance(q,dict) else None
        print("==",u,st,"agg:",json.dumps(ag)[:400] if ag is not None else list(b.keys())[:15], "cp_reveal", q.get("cp_reveal_time") if isinstance(q,dict) else "")
    else: print("==",u,st,b)
_,me=g("https://www.metaculus.com/api/users/me/");print("== is_bot",me.get("is_bot") if isinstance(me,dict) else me)
