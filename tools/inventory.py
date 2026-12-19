import os,re,sys,json,collections
root='x'; out={}
def kind(path,text):
    p=path.lower(); h=text[:800].lower()
    if 'mitocw | watch' in h: return 'video transcript'
    if re.search(r'(sol|solution|_s\b|ans)',os.path.basename(p)) and re.search(r'(ps|pset|quiz|exam|final|hw|sol)',p): return 'solutions'
    if re.search(r'(quiz|exam|final|midterm)',p): return 'exam'
    if re.search(r'(ps\d|pset|problem|hw|assign|_lab|lab\d|project|dp)',os.path.basename(p)): return 'assignment / lab / project'
    if re.search(r'(rec|recitation|tut)',os.path.basename(p)): return 'recitation / tutorial'
    if re.search(r'(lec|lecture|notes|slides|l\d\d)',os.path.basename(p)): return 'lecture notes / slides'
    if p.endswith(('.c','.h','.s','.py','.java','.cpp','.go','.txt','.sh','.mk','makefile')) or '/source/' in p and not p.endswith('.md'): return 'source / other'
    if p.endswith('.html.md') or p.endswith('.html'): return 'course web page'
    return 'reading / other'
for c in sorted(os.listdir(root)):
    cnt=collections.Counter(); words=collections.Counter(); thin=[]; pages=0
    for dp,_,fs in os.walk(os.path.join(root,c)):
        for f in fs:
            fp=os.path.join(dp,f)
            try: t=open(fp,encoding='utf-8',errors='replace').read()
            except: continue
            k=kind(fp,t); cnt[k]+=1; w=len(t.split()); words[k]+=w
            np_=len(re.findall(r'^## Page \d+',t,re.M)); pages+=np_
            if np_ and w/np_<40: thin.append((f,np_,w))
    out[c]={'by kind':{k:[cnt[k],words[k]] for k in cnt},'pdf pages':pages,'thin (likely scanned or diagram-only)':thin}
    tw=sum(words.values())
    print(f"\n== 6.{c}: {sum(cnt.values())} files, {tw:,} words, {pages} PDF pages")
    for k in sorted(cnt,key=lambda k:-words[k]): print(f"   {k:28s} {cnt[k]:4d} files {words[k]:>9,} words")
    if thin: print(f"   thin extractions: {len(thin)} files, e.g. {thin[:3]}")
json.dump(out,open('/home/claude/mit/inventory.json','w'),indent=1)
