import json
S={}
S['G5-1']="""function xorshift32(s){s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;return s>>>0}
function makeRng(seed){let s=(seed>>>0)||2463534242;return{next(){s=xorshift32(s);return s},float(){return this.next()/4294967296},int(n){return Math.floor(this.float()*n)},state:()=>s}}"""
S['G5-2']="""function makeLoop(dt,step,maxSteps=5){let acc=0;return{frame(e){acc+=e;let n=0;while(acc>=dt&&n<maxSteps){step(dt);acc-=dt;n++}if(acc>=dt)acc%=dt;return{steps:n,alpha:acc/dt}}}}"""
AC="""function applyCommand(w,c){const no=e=>({world:w,error:e});const pos=(x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<w.w&&y<w.h;const at=(x,y,skip)=>Object.entries(w.lamps).some(([k,l])=>k!==skip&&l.x===x&&l.y===y);const L=w.lamps;
 switch(c&&c.op){case'place':if(!pos(c.x,c.y))return no('bad position');if(c.id in L)return no('exists');if(at(c.x,c.y))return no('occupied');return{world:{...w,lamps:{...L,[c.id]:{x:c.x,y:c.y,on:false}}},error:null};
 case'toggle':if(!(c.id in L))return no('no such lamp');return{world:{...w,lamps:{...L,[c.id]:{...L[c.id],on:!L[c.id].on}}},error:null};
 case'move':if(!pos(c.x,c.y))return no('bad position');if(!(c.id in L))return no('no such lamp');if(at(c.x,c.y,c.id))return no('occupied');return{world:{...w,lamps:{...L,[c.id]:{...L[c.id],x:c.x,y:c.y}}},error:null};
 case'remove':if(!(c.id in L))return no('no such lamp');{const n={...L};delete n[c.id];return{world:{...w,lamps:n},error:null}}
 default:return no('unknown command')}}
"""
S['G5-3']=AC
S['G5-4']=AC+"""function canonical(v){if(Array.isArray(v))return'['+v.map(canonical).join(',')+']';if(v&&typeof v==='object')return'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical(v[k])).join(',')+'}';return JSON.stringify(v)}
function fnv1a(s){let h=0x811c9dc5;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(16).padStart(8,'0')}
function replay(w,log){const errors=[];for(const{tick,cmd}of log){w={...w,tick};const r=applyCommand(w,cmd);if(r.error)errors.push([tick,r.error]);w=r.world}return{world:w,hash:fnv1a(canonical(w)),errors}}"""
json.dump(S,open('/tmp/res2/solG5.json','w'))
