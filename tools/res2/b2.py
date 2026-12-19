import json
S={}
S['B2-1']="""function naiveLoad(db) {
  return db.query('claims', {}).map(c => ({
    id: c.id, title: c.title,
    room: db.query('rooms', { id: c.room_id }).map(r => ({ id: r.id, name: r.name }))[0] || null,
    documents: db.query('documents', { claim_id: c.id }).map(d => ({ id: d.id, name: d.name })).sort((a, b) => a.id - b.id),
  }));
}
function loadClaims(db){const C=db.query('claims',{}).sort((a,b)=>a.id-b.id);if(!C.length)return[];
 const R=new Map(db.query('rooms',{id:{in:[...new Set(C.map(c=>c.room_id).filter(x=>x!=null))]}}).map(r=>[r.id,{id:r.id,name:r.name}]));
 const D=new Map();for(const d of db.query('documents',{claim_id:{in:C.map(c=>c.id)}}).sort((a,b)=>a.id-b.id)){if(!D.has(d.claim_id))D.set(d.claim_id,[]);D.get(d.claim_id).push({id:d.id,name:d.name})}
 return C.map(c=>({id:c.id,title:c.title,room:R.get(c.room_id)||null,documents:D.get(c.id)||[]}))}"""
S['B2-2']="""const cmp=(a,b)=>b.ts-a.ts||b.id-a.id;
function page(rows,cur,size){const s=rows.slice().sort(cmp).filter(r=>!cur||r.ts<cur.ts||(r.ts===cur.ts&&r.id<cur.id));const items=s.slice(0,size);const last=items[items.length-1];return{items,next:s.length>size?{ts:last.ts,id:last.id}:(items.length===size&&s.length===size?null:null)}}
function offsetPage(rows,n,size){return rows.slice().sort(cmp).slice(n*size,n*size+size)}"""
S['B2-5']="""function scoped(store,tenant){const mine=r=>r.tenant===tenant;const strip=({tenant,...r})=>r;
 return{find:w=>store.rows.filter(mine).filter(r=>Object.entries(w||{}).every(([k,v])=>r[k]===v)).map(strip),
  get:id=>{const r=store.rows.find(r=>mine(r)&&r.id===id);return r?strip(r):null},
  insert:row=>{if('tenant' in row&&row.tenant!==tenant)throw new Error('cross-tenant insert');const r={...row,tenant};store.rows.push(r);return strip(r)},
  update:(id,ch)=>{const r=store.rows.find(r=>mine(r)&&r.id===id);if(!r)return false;if('tenant' in ch&&ch.tenant!==tenant)throw new Error('cross-tenant move');Object.assign(r,ch);return true},
  remove:id=>{const i=store.rows.findIndex(r=>mine(r)&&r.id===id);if(i<0)return false;store.rows.splice(i,1);return true}}}"""
json.dump(S,open('/tmp/res2/solB2.json','w'))
s=open('/home/claude/relight/rescheck.js').read()
s+='window.RESCHECK.b2_3='+json.dumps(open('/tmp/py/b2/check_b2_3.py').read())+';\nwindow.RESCHECK.b2_4='+json.dumps(open('/tmp/py/b2/check_b2_4.py').read())+';\n'
open('/home/claude/relight/rescheck.js','w').write(s)
