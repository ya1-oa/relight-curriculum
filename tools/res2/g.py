import json
HS="""function hitSphere(o,d,c,r){const m=[o[0]-c[0],o[1]-c[1],o[2]-c[2]];const b=m[0]*d[0]+m[1]*d[1]+m[2]*d[2],cc=m[0]*m[0]+m[1]*m[1]+m[2]*m[2]-r*r;if(cc>0&&b>0)return null;const disc=b*b-cc;if(disc<0)return null;const s=Math.sqrt(disc);let t=-b-s;if(t<0)t=-b+s;if(t<0)return null;const p=[o[0]+d[0]*t,o[1]+d[1]*t,o[2]+d[2]*t];return{t,n:[(p[0]-c[0])/r+0,(p[1]-c[1])/r+0,(p[2]-c[2])/r+0]}}
function slab(o,d,min,max){let tn=-Infinity,tf=Infinity,an=-1,af=-1,sn=0,sf=0;for(let a=0;a<3;a++){if(d[a]===0){if(o[a]<min[a]||o[a]>max[a])return null;continue}let t1=(min[a]-o[a])/d[a],t2=(max[a]-o[a])/d[a],s1=-1,s2=1;if(t1>t2){[t1,t2]=[t2,t1];[s1,s2]=[s2,s1]}if(t1>tn){tn=t1;an=a;sn=s1}if(t2<tf){tf=t2;af=a;sf=s2}}if(tn>tf||tf<0)return null;return{tn,tf,an,af,sn,sf}}
function hitBox(o,d,min,max){const s=slab(o,d,min,max);if(!s)return null;const n=[0,0,0];if(s.tn>=0){n[s.an]=s.sn;return{t:s.tn,n}}n[s.af]=s.sf;return{t:s.tf,n}}
"""
S={}
S['G1-1']=HS
S['G2-1']="""function E(a,b,p){return(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])}
function bary(a,b,c,p){const A=E(a,b,c);if(A===0)return null;return[E(b,c,p)/A,E(c,a,p)/A,E(a,b,p)/A]}
function winding(a,b,c){const A=E(a,b,c);return A>0?'ccw':A<0?'cw':'degenerate'}
function inside(w){return w.every(x=>x>=-1e-12)}
function uvAt(a,b,c,p,uv,ws){const w=bary(a,b,c,p);let iw=0,u=0,v=0;for(let i=0;i<3;i++){iw+=w[i]/ws[i];u+=w[i]*uv[i][0]/ws[i];v+=w[i]*uv[i][1]/ws[i]}return[u/iw,v/iw]}"""
S['G2-2']=HS+"""function build(S,leaf=4){const mn=[Infinity,Infinity,Infinity],mx=[-Infinity,-Infinity,-Infinity];for(const s of S)for(let a=0;a<3;a++){mn[a]=Math.min(mn[a],s.c[a]-s.r);mx[a]=Math.max(mx[a],s.c[a]+s.r)}
 if(S.length<=leaf)return{min:mn,max:mx,items:S};let ax=0;for(let a=1;a<3;a++)if(mx[a]-mn[a]>mx[ax]-mn[ax])ax=a;const sorted=[...S].sort((p,q)=>p.c[ax]-q.c[ax]);const h=sorted.length>>1;return{min:mn,max:mx,left:build(sorted.slice(0,h),leaf),right:build(sorted.slice(h),leaf)}}
function nearest(T,o,d,st){let best=null;const stack=[T];while(stack.length){const n=stack.pop();st.boxes++;const s=slab(o,d,n.min,n.max);if(!s)continue;const entry=Math.max(s.tn,0);if(best&&entry>best.t)continue;
 if(n.items){for(const sp of n.items){st.prims++;const h=hitSphere(o,d,sp.c,sp.r);if(h&&(!best||h.t<best.t))best={t:h.t,id:sp.id}}continue}
 const L=slab(o,d,n.left.min,n.left.max),R=slab(o,d,n.right.min,n.right.max);const lt=L?Math.max(L.tn,0):Infinity,rt=R?Math.max(R.tn,0):Infinity;if(lt<rt){stack.push(n.right,n.left)}else{stack.push(n.left,n.right)}}return best}
function bruteForce(S,o,d,st){let best=null;for(const sp of S){st.prims++;const h=hitSphere(o,d,sp.c,sp.r);if(h&&(!best||h.t<best.t))best={t:h.t,id:sp.id}}return best}"""
json.dump(S,open('/tmp/res2/solG.json','w'))
