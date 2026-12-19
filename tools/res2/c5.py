import json
S={}
S['C5-1']="""function canPromote(c,E,now){const ST=['unit','build','integration','staging-health'];const R=[];const latest={};for(const e of E){if(e.commit!==c.commit)continue;if(!latest[e.stage]||e.at>=latest[e.stage].at)latest[e.stage]=e}
 for(const s of ST)if(!latest[s])R.push('missing '+s);for(const s of ST)if(latest[s]&&latest[s].result==='fail')R.push('failed '+s);
 for(const s of ['build','integration','staging-health'])if(latest[s]&&latest[s].digest!==c.digest)R.push('digest mismatch '+s);
 const h=latest['staging-health'];if(h&&now-h.at>3600e3)R.push('stale staging');return R.length?{ok:false,reasons:R}:{ok:true}}"""
S['C5-2']="""function sli(g,t){return t?g/t:1}
function budgetLeft(slo,g,t){if(!t)return 1;return Math.max(0,1-(t-g)/(t*(1-slo)))}
function burnRate(slo,e){return e/(1-slo)}
function alerts(slo,r){const b=w=>burnRate(slo,r[w]||0),o=[];if(b('1h')>14.4&&b('5m')>14.4)o.push('page-fast');if(b('6h')>6&&b('30m')>6)o.push('page-slow');if(b('3d')>1&&b('6h')>1)o.push('ticket');return o}"""
json.dump(S,open('/tmp/res2/solC5.json','w'))
s=open('/home/claude/relight/rescheck.js').read();s+='window.RESCHECK.c5_4='+json.dumps(open('/tmp/py/c5/check_c5_4.py').read())+';\n';open('/home/claude/relight/rescheck.js','w').write(s)
