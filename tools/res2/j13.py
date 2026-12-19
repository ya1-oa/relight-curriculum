import json
S={}
S['J1-1']="""function makeCaster({mana,gcd}){const events=[],ready={};let g=-Infinity;return{use(d,now,target){if(now<g||now<(ready[d.id]??-Infinity))return'cooldown';if(mana<d.cost)return'mana';mana-=d.cost;ready[d.id]=now+d.cooldown;g=now+gcd;events.push({type:'damage',id:d.id,target,amount:d.damage});events.push({type:'vfx',id:d.id,target});return'ok'},get mana(){return mana},events}}"""
S['J3-1']="""function makeServer({cooldown,range,tolerance,rate,burst}){const B={},last={};return{handle(p,m,now){let b=B[p.id];if(!b)b=B[p.id]={t:burst,at:now};b.t=Math.min(burst,b.t+(now-b.at)*rate);b.at=now;if(b.t<1)return{ok:false,reason:'rate'};b.t-=1;
 if(!p.alive)return{ok:false,reason:'dead'};if(!p.weapons.includes(m.weapon))return{ok:false,reason:'weapon'};if(last[p.id]!==undefined&&now-last[p.id]<cooldown)return{ok:false,reason:'cooldown'};
 const d=Math.hypot(m.targetPos[0]-p.pos[0],m.targetPos[1]-p.pos[1]);if(d>range+tolerance)return{ok:false,reason:'range'};last[p.id]=now;return{ok:true}}}}"""
json.dump(S,open('/tmp/res2/solJ13.json','w'))
