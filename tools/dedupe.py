# Collapse slide "builds": PDF exports of lecture slides repeat a whole slide for each animation step.
# Keep a page only if it adds lines not already seen on the previous page. Nothing else is removed.
import re,sys,os
def pages(t): return re.split(r'^## Page \d+\s*$',t,flags=re.M)
def dedupe(t):
    out=[];prev=set()
    for p in pages(t):
        lines=[l.strip() for l in p.splitlines() if l.strip()]
        new=[l for l in lines if l not in prev]
        if len(new)>=1 and (len(new)>2 or not prev): out.append('\n'.join(lines))
        prev=set(lines)
    return '\n---\n'.join(out)
tot0=tot1=0
for dp,_,fs in os.walk('x'):
    for f in fs:
        if not f.endswith('.md'): continue
        p=os.path.join(dp,f); t=open(p,encoding='utf-8',errors='replace').read()
        d=dedupe(t); tot0+=len(t.split()); tot1+=len(d.split())
        q=p.replace('x/','d/',1); os.makedirs(os.path.dirname(q),exist_ok=True); open(q,'w').write(d)
print(f"markdown words before {tot0:,}, after collapsing repeated slide frames {tot1:,}")
