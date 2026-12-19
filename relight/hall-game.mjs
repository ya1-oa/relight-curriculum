// hall-game.mjs - import { mount } from './hall-game.mjs'; const stop = mount(canvas);
// The engine below is mine. mount() is plumbing from the Relight field book.
const GLYPHS = (() => {
  // Ink of the 95 printable ASCII letters, 8 x 12 each, one digit (0-9) per point.
  const chars = " !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~", w = 8, h = 12;
  const data = "000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000001100000077000000770000007700000077000000450000002200000077000000110000000000000000000000000000020020002922930029229300151151000000000000000000000000000000000000000000000000000000000000000000001001000083480023937610798898500843900479788602683953007529100011110000000000000000000000000000002200000156200039888300694400003998400001579600323487004999830000450000002300000000000000000000000000006850000471830002868114101355410054158710001906500007782000001000000000000000000000000000002310001897700039400000088100007897042392395843950598106989992002320210000000000000000000000000001100000077000000770000004400000000000000000000000000000000000000000000000000000000000000000000000330000029200000770000019500000393000003930000019400000077000000292000000330000000000000000000033000000292000000770000004920000039300000393000004920000077000002920000033000000000000000000000001100002155120037887300378873003155130000220000000000000000000000000000000000000000000000000000000000000000000000450000006700015588551155885510006700000045000000000000000000000000000000000000000000000000000000000000000000000000000000000000005500000088000001940000025000000000000000000000000000000000000000000000000000000444400008998000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000006600000099000000110000000000000000000000000000000011000000660000029100000740000038000000830000057000001920000066000000100000000000000000000000002200001899810069229600880088008866880078008800592296001899810000220000000000000000000000000000001200003999100023691000005910000059100000591000116921005999991012222200000000000000000000000000023200007989820020029500000394000039600003950000495111009999960012222100000000000000000000000000123200006999820011029600014693000389610000019700200187008999930012321000000000000000000000000000000120000029910001889100076591005805910097689610555796100005910000012000000000000000000000000000122220004999930048111000496630004657940000008700100296007999820012320000000000000000000000000000001320000698940049300100784651008975960079106900592078001898930000231000000000000000000000000000122221007999970011149400000780000039400000791000029500000691000001100000000000000000000000000000012210002999920069119600394493001799710068108700780088003998930001331000000000000000000000000000012200003999810088029500970097007957980015758700100295004889710013320000000000000000000000000000000000000000000000110000009900000077000000000000006600000099000000110000000000000000000000000000000000000000000000110000009900000077000000000000006600000099000002950000025000000000000000000000000000000000000000001410014797117964100179631000014797100000141000000000000000000000000000000000000000000000000000000001666666104444441044444411666666100000000000000000000000000000000000000000000000000000000141000001797410000146971001369711797410014100000000000000000000000000000000000000012210002989930012019600000682000078100000950000004200000095000000210000000000000000000000000000000000000256510058436802922559246194492553800824719449219225441048423400025764000000000000000000002200000299300005886000086680002933930059889500883378029500492121000210000000000000000000000000222200008999940087018800883496008988830087006910870179208999960012211000000000000000000000000000001221000599970039711300692000007910000069200000396113000599970000132100000000000000000000000000121000007999610078149700780079007800791078007900781496007999610012100000000000000000000000000000122221006999980069211100694332006999940069100000692111006999980012222100000000000000000000000000122221005999990059211100594332005999950059200000592000005920000012000000000000000000000000000000001320000699960059501300890000008805770089036910595059100799980000232000000000000000000000000000110011007800880078008800793388007988980078008800780088007800880011001100000000000000000000000000122221006999960011881100008800000088000000880000118811006999960012222100000000000000000000000000012220000599930000149300000493000004930000049300510692008999700002320000000000000000000000000000110012108702871087187100888810008999200088288000870495008700792011001210000000000000000000000000021000003940000039400000394000003940000039400000395111003999992002222200000000000000000000000000210012019922991198548911968769119499491194343911940039119400391021001200000000000000000000000000110011008920590089705900879259008666590086197900860699008602990011001100000000000000000000000000002200002899820079229700970079019700691097007900792297002899820000220000000000000000000000000000121100006999940069118910691079106978960069432000691000006910000012000000000000000000000000000000002200002899820079229700970079019700691097007900792297002899820000259300000031000000000000000000121100008999830088029700880197008999710088388100880296008800692011000210000000000000000000000000012210003998940078001200695200001699820000039700410188007989930002321000000000000000000000000000222222019999991011881100008800000088000000880000008800000088000000110000000000000000000000000000210012009700790097007900970079009700790097007900881188003999930001221000000000000000000000000000210012019600591078008800591195002943930008669000068860000499400000220000000000000000000000000001100001159000095391220942928819319498491087767900794498006921970012001100000000000000000000000001210012118800781029559300059950000199100006996000394493018700781121001210000000000000000000000001210002129600692059229500188781000399300000880000008800000088000000110000000000000000000000000000122222007999991011149700002981000188100007920000595111009999992012222200000000000000000000000000015540000196400001940000019400000194000001940000019400000194000001964000015540000000000000000000110000005700000019300000048000000084000000381000000750000002910000006600000001000000000000000000045510000369200000492000004920000049200000492000004920000049200003692000045510000000000000000000001100000399400039449300520025100000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000002333333235555553000000000175000000174000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000013443000476695000344880079658800980198006978880002311100000000000000000000000000340000007900000079143000798795007920790079006910793089007979940011022000000000000000000000000000000000000000000000344100189776004930000069100000494001000698960000232000000000000000000000000000000044000000970003419700597897009701970196009700980297004998970002201100000000000000000000000000000000000000000001442000497695008822791199888810881002003898880000232000000000000000000000000000001443000089640023983200479875000097000000970000009700000097000000110000000000000000000000000000000000000000000003423300598898008801980097008800892398002898880011119700398993000122000000000000351000006910000069243000698894006921960069109600691096006910960012002100000000000000000000000000006910000046100013330000278910000069100000691000006910007999992012222200000000000000000000000000003940000026200003331000178940000039400000394000003940000039400000493000689810002220000000000000351000005910000059103300592693005989200059894000591692005911881012001210000000000000000000000000555200016794000003940000039400000394000003940000039500000079970000012100000000000000000000000000000000000000000032414201978879119367292193672921936729219367292020110200000000000000000000000000000000000000000023143000698894006921960069109600691096006910960012002100000000000000000000000000000000000000000001441000398894008800880097006910881188002899930001331000000000000000000000000000000000000000000023143000798795007920790079006910793089007979950079022000790000002200000000000000000000000000000003413200597897009801970196009700980297004998970002309700000097000000220000000000000000000000000003214400088878200891000008700000087000000870000001100000000000000000000000000000000000000000000002443000396672005952000016898200100296005878930002331000000000000000000000000000000000000284000035963200779875000394000003940000029500000189960000012100000000000000000000000000000000000000000023003200691196006911960069119600691296003997960002202100000000000000000000000000000000000000000032002300880088004922940019559100068870000399300000220000000000000000000000000000000000000000000230000224900008429177192094884900786687005943950012002100000000000000000000000000000000000000000033003300494494000599500001992000188881007922970021001200000000000000000000000000000000000000000132002310880088004932940008769100049950000189100001860000798100002210000000000000000000000000000023333200477897000018810001881000287100006998860012222100000000000000000000000000001443000069530000780000007800002496000037930000008700000078000000692100002774000000000000000000003300000066000000660000006600000066000000660000006600000066000000660000006600000033000000000000344100002596000000770000007700000059420000397400007800000077000012870000477200000000000000000000000000000000000000000000000000005763241153478600000000000000000000000000000000000000000";
  const ink = [...chars].map((_, i) => [...data.slice(i * 96, i * 96 + 96)].map(d => d / 9));
  return { chars, w, h, ink };
})();
function stationKit(G){
  // A practice platform in the same format as the TRIPLE BLACK stations. Invented for the field book.
  const T=new Map(),tex=function(w,h,f){const d=new Uint8ClampedArray(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=f(x,y),i=(y*w+x)*4;d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=255}return{w:w,h:h,d:d}};
  const word=function(s,ink,bg){return tex(s.length*8+8,18,function(x,y){const c=Math.floor((x-4)/8),i=G.chars.indexOf(s[c]||' '),yy=y-3,v=x<4||yy<0||yy>11||c>=s.length?0:G.ink[i][yy*8+(x-4)%8];return[0,1,2].map(function(k){return bg[k]+(ink[k]-bg[k])*v})})};
  T.set('poster',tex(48,64,function(x,y){const r=Math.hypot(x-24,y-24);return x<2||x>45||y<2||y>61?[230,220,200]:r<13?[255,170,60]:y>40?(Math.abs(x-24)<(y-40)*.9+2&&(y%6<3||Math.abs(Math.abs(x-24)-(y-40)*.7)<1.5)?[220,210,190]:[40,30,36]):[120-y,40+y,90]}));
  T.set('map',tex(64,48,function(x,y){const a=Math.abs(y-24-8*Math.sin(x/10))<1.6,b=Math.abs(x-y*.8-12)<1.6,c=Math.abs(y-36)<1.4;return a?[57,255,160]:b?[255,178,36]:c?[255,80,120]:[10,16,20]}));
  T.set('tv',tex(64,48,function(x,y){const v=((x*7+y*13)%17)*4;return[v+20,v+30,v+22]}));T.set('sign',word('PRACTICE',[255,214,150],[14,10,8]));T.set('train',tex(64,32,function(x,y){const w=x%32;return y>6&&y<18&&w>4&&w<28&&Math.abs(w-16)>1?[255,226,160]:y>20&&y<23?[220,60,60]:[70,76,82]}));
  const M=function(c,o){return Object.assign({c:c},o||{})},wall=M([.3,.27,.23],{proc:'tile'}),boxes=[
    {min:[-3.6,-.3,-4],max:[2.2,0,30],mat:M([.22,.21,.2],{proc:'floor',wet:.5})},{min:[-3.6,-.3,-4],max:[-3.3,4.2,30],mat:wall},{min:[6.4,-2,-4],max:[6.7,4.2,30],mat:wall},{min:[2.2,-2,-4],max:[6.4,-1.25,30],mat:M([.09,.08,.07])},{min:[-3.6,4.2,-4],max:[6.7,4.5,30],mat:M([.06,.055,.05])},{min:[-3.6,-2,30],max:[6.7,4.2,30.3],mat:wall},{min:[-3.6,-2,-4.3],max:[6.7,4.2,-4],mat:wall}];
  const lights=[];for(let z=-1;z<30;z+=5){boxes.push({min:[-1.4,4.12,z-.9],max:[.2,4.2,z+.9],mat:M([1,.95,.85],{emit:1.6})});lights.push({x:-.6,y:3.8,z:z,c:[1,.9,.76],i:4.5,r:2.6})}
  for(let z=6;z<29;z+=9)boxes.push({min:[.35,0,z],max:[.75,4.2,z+.4],mat:M([.2,.18,.17])});
  [3,9,16].forEach(function(z){boxes.push({min:[-3.3,.9,z],max:[-3.26,2.8,z+1.43],mat:M([1,1,1],{tex:'poster',face:'+x',tint:[.95,.9,.82]})})});
  boxes.push({min:[-3.3,1,12],max:[-3.26,2.4,13.9],mat:M([1,1,1],{tex:'map',face:'+x',emit:.9,glow:true,hue:.6})},{min:[-2.4,2.7,11],max:[0,3.3,11.06],mat:M([1,1,1],{tex:'sign',face:'-z',glow:true,emit:1,hue:.5}),side:M([.05,.05,.05])});
  boxes.push({min:[-3.2,0,6.2],max:[-2.75,.95,7.5],mat:M([.07,.065,.06])},{min:[-3.2,.95,6.3],max:[-2.8,1.95,7.4],mat:M([.06,.06,.055])},{min:[-2.8,1.03,6.38],max:[-2.78,1.87,7.32],mat:M([1,1,1],{tex:'tv',face:'+x',glow:true,emit:1.3,hue:.8}),act:{type:'obj',id:'tv'},label:'THE TELEVISION'});lights.push({x:-2.3,y:1.4,z:6.85,c:[.6,1,.7],i:1.1,r:1.6});
  boxes.forEach(function(b){if(b.mat.tex==='poster'){b.act={type:'obj',id:'poster'};b.label='A POSTER'}if(b.mat.tex==='map'){b.act={type:'travel'};b.label='THE MAP'}});
  const train={min:[2.6,-.9,0],max:[5.8,2.95,24],mat:M([1,1,1],{tex:'train',face:'-x',rep:[6,1],glow:true,emit:.75}),dyn:true};boxes.push(train);
  const person=function(step){const w=24,h=56,a=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=x-11.5,s=step*(y-32)*.16,on=Math.hypot(u,(y-6)*.9)<5||(y>=12&&y<36&&Math.abs(u)<5+y*.08)||(y>=34&&(Math.abs(u-2.5-s)<2||Math.abs(u+2.5+s)<2));a[y*w+x]=on?255:0}return{w:w,h:h,a:a}},walk=[person(0),person(1),person(0),person(-1)];
  const people=[{id:'keeper',label:'THE KEEPER',x:-2.3,y:0,z:8.2,w:.7,h:1.75,mat:M([.5,.36,.24]),spr:walk[0],npc:true},{id:1,x:-.5,y:0,z:14,w:.7,h:1.7,mat:M([.24,.3,.36]),spr:walk[0],dir:1},{id:2,x:1.4,y:0,z:5,w:.7,h:1.78,mat:M([.36,.22,.24]),spr:walk[0],dir:-1}];
  return{id:'practice',boxes:boxes,lights:lights,people:people,textures:T,amb:[.03,.026,.022],fog:[.008,.006,.005],fogK:.06,driven:false,dim:1,cam:{pos:[-.6,1.6,.5],yaw:-.12,pitch:-.02,zoom:1.15},
    update:function(t,dt){const c=t%24,o=c<4?Math.pow(1-c/4,2)*-60:c<12?0:c<16?Math.pow((c-12)/4,2)*60:999;train.min[2]=o;train.max[2]=24+o;people.forEach(function(p){if(!p.dir)return;p.z+=p.dir*1.1*dt;if(p.z>24){p.z=24;p.dir=-1}if(p.z<2){p.z=2;p.dir=1}p.spr=walk[Math.floor(p.z*2.2)%4];p.flip=p.dir<0})}}}
const STATION = stationKit(GLYPHS);
{ // my pictures, 3 bytes a point
  const PICS = {};
  for (const n in PICS) { const [w, h, s] = PICS[n], raw = atob(s), d = new Uint8ClampedArray(w * h * 4); for (let i = 0; i < w * h; i++) { for (let k = 0; k < 3; k++) d[i * 4 + k] = raw.charCodeAt(i * 3 + k); d[i * 4 + 3] = 255; } STATION.textures.set(n, { w, h, d }); STATION.textures.set('mine', { w, h, d }); }
  const b = STATION.boxes.find(b => b.mat.tex === 'poster'), t = STATION.textures.get('mine'); if (b && t) { b.mat = { ...b.mat, tex: 'mine' }; b.max[2] = b.min[2] + 1.9 * t.w / t.h; }
}
const ENGINE = (() => {
// ---- case 1 ----
const { cellToScreen } = (() => {
function cellToScreen(col,row,cols,rows,cellW,cellH){const a=cols*cellW/(rows*cellH);return [(2*(col+.5)/cols-1)*a,1-2*(row+.5)/rows];}
return { cellToScreen };
})();
// ---- case 2 ----
const { glyphShape, normaliseShapes, pickGlyph } = (() => {
function glyphShape(ink,w,h){const s=[0,0,0,0,0,0],n=[0,0,0,0,0,0];for(let i=0;i<w*h;i++){const c=i%w,r=Math.floor(i/w),z=Math.floor(r*3/h)*2+(c<w/2?0:1);s[z]+=ink[i];n[z]++}return s.map((v,i)=>v/n[i])}
function normaliseShapes(S){const m=[0,0,0,0,0,0];for(const s of S)s.forEach((v,i)=>m[i]=Math.max(m[i],v));return S.map(s=>s.map((v,i)=>m[i]?v/m[i]:0))}
function pickGlyph(S,w){let b=0,l=Infinity;for(let k=0;k<S.length;k++){let d=0;for(let i=0;i<6;i++)d+=(S[k][i]-w[i])**2;if(d<l){l=d;b=k}}return b}
return { glyphShape, normaliseShapes, pickGlyph };
})();
// ---- case 3 ----
const { dot, cross, unit, axes, rayDir } = (() => {
function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]}
function cross(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
function unit(v){const l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l]}
function axes(y,p){const f=[Math.sin(y)*Math.cos(p),Math.sin(p),Math.cos(y)*Math.cos(p)],r=[Math.cos(y),0,-Math.sin(y)];return{right:r,up:cross(f,r),forward:f}}
function rayDir(x,y,yaw,pitch,zoom){const a=axes(yaw,pitch);return unit([0,1,2].map(i=>a.forward[i]+a.right[i]*x/zoom+a.up[i]*y/zoom))}
return { dot, cross, unit, axes, rayDir };
})();
// ---- case 4 ----
const { ball, box, ring, march, slope } = (() => {
function ball(p,c,r){return Math.hypot(p[0]-c[0],p[1]-c[1],p[2]-c[2])-r}
function box(p,c,h){const q=[0,1,2].map(i=>Math.abs(p[i]-c[i])-h[i]);return Math.hypot(...q.map(v=>Math.max(v,0)))+Math.min(0,Math.max(...q))}
function ring(p,c,R,r){return Math.hypot(Math.hypot(p[0]-c[0],p[2]-c[2])-R,p[1]-c[1])-r}
function march(o,d,s){let t=0;for(let i=0;i<160;i++){const h=s([o[0]+d[0]*t,o[1]+d[1]*t,o[2]+d[2]*t]);if(h<.0008)return t;t+=h;if(t>60)return Infinity}return Infinity}
function slope(p,s){const e=.002;return unitN([0,1,2].map(i=>{const a=[...p],b=[...p];a[i]+=e;b[i]-=e;return s(a)-s(b)}))}
function unitN(v){const l=Math.hypot(...v)||1;return v.map(x=>x/l)}
return { ball, box, ring, march, slope };
})();
// ---- case 5 ----
const { surfaces } = (() => {
function surfaces(cols,rows,cw,ch,cam,scene,paint){const n=cols*rows,b={cols,rows,depth:new Float32Array(n),point:new Float32Array(n*3),normal:new Float32Array(n*3),color:new Float32Array(n*3)};for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const k=r*cols+c,[x,y]=cellToScreen(c,r,cols,rows,cw,ch),d=rayDir(x,y,cam.yaw,cam.pitch,cam.zoom),t=march(cam.pos,d,scene);b.depth[k]=t;if(t===Infinity)continue;const p=[0,1,2].map(i=>cam.pos[i]+d[i]*t),m=slope(p,scene);b.point.set(p,k*3);b.normal.set(m,k*3);b.color.set(paint(p,m),k*3)}return b}
return { surfaces };
})();
// ---- case 6 ----
const { facing, fade, shine, relight } = (() => {
function facing(n,l){return Math.max(0,dot(n,l))}
function fade(d,r){return 1/(1+(d/r)**2)}
function shine(n,l,e,p){if(dot(n,l)<=0)return 0;return Math.max(0,dot(n,unit([l[0]+e[0],l[1]+e[1],l[2]+e[2]])))**p}
function relight(b,L,eye,amb){const o=new Float32Array(b.color.length);for(let k=0;k<b.depth.length;k++){if(b.depth[k]===Infinity)continue;const i=k*3,p=[b.point[i],b.point[i+1],b.point[i+2]],n=[b.normal[i],b.normal[i+1],b.normal[i+2]],v=[L.pos[0]-p[0],L.pos[1]-p[1],L.pos[2]-p[2]],D=Math.hypot(...v),l=unit(v),e=unit([eye[0]-p[0],eye[1]-p[1],eye[2]-p[2]]),g=fade(D,L.reach)*L.power,f=facing(n,l)*g,s=.5*shine(n,l,e,32)*g;for(let j=0;j<3;j++)o[i+j]=b.color[i+j]*(amb+f*L.color[j])+s*L.color[j]}return o}
return { facing, fade, shine, relight };
})();
// ---- case 7 ----
const { shadow, softShadow } = (() => {
function shadow(p,n,L,s){return softShadow(p,n,L,s,1e9)>0?1:0}
function softShadow(p,n,L,s,k){const o=[0,1,2].map(i=>p[i]+n[i]*.01),v=[0,1,2].map(i=>L[i]-o[i]),D=Math.hypot(...v);let t=.02,m=1;for(let i=0;i<100&&t<D;i++){const h=s([0,1,2].map(j=>o[j]+v[j]/D*t));if(h<.0005)return 0;m=Math.min(m,k*h/t);t+=Math.max(h,.005)}return m}
return { shadow, softShadow };
})();
// ---- case 8 ----
const { project, edge, fillTriangle } = (() => {
function project(p,cam){const a=axes(cam.yaw,cam.pitch),r=[0,1,2].map(i=>p[i]-cam.pos[i]),z=dot(r,a.forward);if(z<.05)return null;return[dot(r,a.right)/z*cam.zoom,dot(r,a.up)/z*cam.zoom,z]}
function edge(ax,ay,bx,by,px,py){return(bx-ax)*(py-ay)-(by-ay)*(px-ax)}
function fillTriangle(a,b,c,cols,rows,cw,ch,put){let A=a,B=b,C=c,W=edge(a[0],a[1],b[0],b[1],c[0],c[1]),fl=false;if(W===0)return;if(W<0){B=c;C=b;W=-W;fl=true}const own=(p,q)=>{const dx=q[0]-p[0],dy=q[1]-p[1];return dy<0||(dy===0&&dx<0)};const ok=(e,p,q)=>e>0||(e===0&&own(p,q));for(let r=0;r<rows;r++)for(let q=0;q<cols;q++){const[x,y]=cellToScreen(q,r,cols,rows,cw,ch),ea=edge(B[0],B[1],C[0],C[1],x,y),eb=edge(C[0],C[1],A[0],A[1],x,y),ec=edge(A[0],A[1],B[0],B[1],x,y);if(!ok(ea,B,C)||!ok(eb,C,A)||!ok(ec,A,B))continue;const wa=ea/W,w2=eb/W,w3=ec/W,wb=fl?w3:w2,wc=fl?w2:w3;put(q,r,1/(wa/a[2]+wb/b[2]+wc/c[2]),wa,wb,wc)}}
return { project, edge, fillTriangle };
})();
// ---- case 9 ----
const { reflect, fresnel, bounce } = (() => {
function reflect(d,n){const k=2*dot(n,d);return[d[0]-k*n[0],d[1]-k*n[1],d[2]-k*n[2]]}
function fresnel(c,f){return f+(1-f)*(1-c)**5}
function bounce(p,d,n,s){const r=reflect(d,n),o=[0,1,2].map(i=>p[i]+n[i]*.01);return{dir:r,t:march(o,r,s)}}
return { reflect, fresnel, bounce };
})();
// ---- case 10 ----
const { hemisphere, blend } = (() => {
function hemisphere(n,a,b){const z=1-2*a,s=Math.sqrt(Math.max(0,1-z*z)),q=2*Math.PI*b,v=[n[0]+s*Math.cos(q),n[1]+s*Math.sin(q),n[2]+z],l=Math.hypot(...v);return l<1e-6?n:v.map(x=>x/l)}
function blend(o,s,c){return o+(s-o)/c}
return { hemisphere, blend };
})();
// ---- case 11 ----
const { subCells, toneMap, encode, splitColor } = (() => {
function subCells(n){const o=[];for(let r=0;r<n;r++)for(let c=0;c<n;c++)o.push([(c+.5)/n,(r+.5)/n]);return o}
function toneMap(v){return v/(1+v)}
function encode(v){return v**(1/2.2)}
function splitColor(c){const m=Math.max(...c);return m?[m,c[0]/m,c[1]/m,c[2]/m]:[0,0,0,0]}
return { subCells, toneMap, encode, splitColor };
})();
// ---- case 12 ----
const { loudness, bearing, pan, echo } = (() => {
function loudness(d,n){return d<=n?1:n/d}
function bearing(e,y,s){const x=s[0]-e[0],z=s[2]-e[2];return Math.atan2(x*Math.cos(y)-z*Math.sin(y),x*Math.sin(y)+z*Math.cos(y))}
function pan(a){const t=(a+Math.PI/2)/2;return[Math.cos(t),Math.sin(t)]}
function echo(e,s,w){const d=Math.hypot(2*w-s[0]-e[0],s[1]-e[1],s[2]-e[2]);return{distance:d,delay:d/343}}
return { loudness, bearing, pan, echo };
})();
// ---- case 13 ----
const { walk, slide, lookingAt } = (() => {
function walk(k,yaw,sp,dt){dt=Math.min(dt,.1);const f=(k.forward?1:0)-(k.back?1:0),r=(k.right?1:0)-(k.left?1:0),l=Math.hypot(f,r)||1,s=sp*dt/l;return[(f*Math.sin(yaw)+r*Math.cos(yaw))*s,0,(f*Math.cos(yaw)-r*Math.sin(yaw))*s]}
function slide(p,st,rad,s){let q=[p[0]+st[0],p[1]+st[1],p[2]+st[2]];for(let i=0;i<6;i++){const d=s(q);if(d>=rad)break;const n=slope(q,s);q=q.map((v,j)=>v+n[j]*(rad-d))}return q}
function lookingAt(p,d,T,reach){let b=-1,m=.9;T.forEach((t,i)=>{const v=[0,1,2].map(j=>t.pos[j]-p[j]),D=Math.hypot(...v);if(D>reach)return;const c=(v[0]*d[0]+v[1]*d[1]+v[2]*d[2])/D;if(c>m){m=c;b=i}});return b}
return { walk, slide, lookingAt };
})();
// ---- case 14 ----
const { toAnsi } = (() => {
function toAnsi(ch,co,cols,rows){let o='',last='',any=false;for(let r=0;r<rows;r++){if(r)o+='\n';for(let c=0;c<cols;c++){const i=r*cols+c;let s=ch[i];if(!(s>=' '&&s<='~'))s=' ';if(co&&s!==' '){const k=[0,1,2].map(j=>Math.round(Math.max(0,Math.min(1,co[i*3+j]))*255)).join(';');if(k!==last){o+='\x1b[38;2;'+k+'m';last=k;any=true}}o+=s}}return any?o+'\x1b[0m':o}
return { toAnsi };
})();
// ---- case 15 ----
const { faceUV, wrap, sample, tiles } = (() => {
function faceUV(p,n,a,b){const f=i=>(p[i]-a[i])/(b[i]-a[i]);if(Math.abs(n[1])>.5)return[f(0),f(2)];const v=1-f(1);if(Math.abs(n[0])>.5)return[n[0]>0?f(2):1-f(2),v];return[n[2]<0?f(0):1-f(0),v]}
function wrap(u,c){const x=u*c,f=x-Math.floor(x);return f>=1?0:f}
function sample(T,u,v){const x=u*T.w-.5,y=v*T.h-.5,x0=Math.floor(x),y0=Math.floor(y),fx=x-x0,fy=y-y0,cx=i=>Math.max(0,Math.min(T.w-1,i)),cy=i=>Math.max(0,Math.min(T.h-1,i)),g=(i,j,k)=>T.d[(cy(j)*T.w+cx(i))*4+k]/255;return[0,1,2].map(k=>(g(x0,y0,k)*(1-fx)+g(x0+1,y0,k)*fx)*(1-fy)+(g(x0,y0+1,k)*(1-fx)+g(x0+1,y0+1,k)*fx)*fy)}
function tiles(x,y,w,h,g){const r=Math.floor(y/h),u=x/w+(Math.abs(r)%2)*.5,fx=(u-Math.floor(u))*w,fy=y-r*h;return fx<g||fy<g?0:1}
return { faceUV, wrap, sample, tiles };
})();
// ---- case 16 ----
const { billboard, hitSprite, frameAt, signText } = (() => {
function billboard(p,e){const x=e[0]-p[0],z=e[2]-p[2],l=Math.hypot(x,z)||1;return{right:[-z/l,0,x/l],normal:[x/l,0,z/l]}}
function hitSprite(o,d,s){const b=billboard([s.x,s.y,s.z],o),q=d[0]*b.normal[0]+d[2]*b.normal[2];if(Math.abs(q)<1e-9)return null;const t=((s.x-o[0])*b.normal[0]+(s.z-o[2])*b.normal[2])/q;if(t<=0)return null;const u=((o[0]+d[0]*t-s.x)*b.right[0]+(o[2]+d[2]*t-s.z)*b.right[2])/s.w+.5,v=1-(o[1]+d[1]*t-s.y)/s.h;if(u<0||u>=1||v<0||v>=1)return null;const m=s.flip?1-u:u,c=Math.min(s.spr.w-1,Math.floor(m*s.spr.w)),r=Math.floor(v*s.spr.h);return s.spr.a[r*s.spr.w+c]>=128?{t,u,v}:null}
function frameAt(t,p,c){return((Math.floor(t*p)%c)+c)%c}
function signText(w,G){const W=w.length*G.w,d=[];for(let y=0;y<G.h;y++)for(let x=0;x<W;x++){const i=G.chars.indexOf(w[Math.floor(x/G.w)]),v=i<0?0:G.ink[i][y*G.w+x%G.w]*255;d.push(v,v,v,255)}return{w:W,h:G.h,d}}
return { billboard, hitSprite, frameAt, signText };
})();
// ---- case 17 ----
const { fog, mixColor, haze, bright, blur } = (() => {
function fog(d,k){return 1-Math.exp(-k*d)}
function mixColor(a,b,t){return a.map((v,i)=>v*(1-t)+b[i]*t)}
function haze(o,d,D,L){const v=[L[0]-o[0],L[1]-o[1],L[2]-o[2]],s=v[0]*d[0]+v[1]*d[1]+v[2]*d[2],h=Math.max(.05,Math.sqrt(Math.max(0,v[0]**2+v[1]**2+v[2]**2-s*s)));return(Math.atan((D-s)/h)+Math.atan(s/h))/h}
function bright(l,t){const o=new Float32Array(l.length);for(let i=0;i<o.length;i++)o[i]=Math.max(0,l[i]-t);return o}
function blur(l,C,R,r){const go=(a,n,m,at)=>{const o=new Float32Array(l.length);for(let j=0;j<m;j++)for(let i=0;i<n;i++)for(let k=0;k<3;k++){let s=0,c=0;for(let q=Math.max(0,i-r);q<=Math.min(n-1,i+r);q++){s+=a[at(q,j)*3+k];c++}o[at(i,j)*3+k]=s/c}return o};return go(go(l,C,R,(i,j)=>j*C+i),R,C,(i,j)=>i*C+j)}
return { fog, mixColor, haze, bright, blur };
})();
// ---- case 18 ----
const { hitBox, hitWorld, readMap, bucket, ease } = (() => {
function hitBox(o,d,a,b){let t0=-Infinity,t1=Infinity,ax=0;for(let i=0;i<3;i++){const q=d[i]||1e-12;let u=(a[i]-o[i])/q,v=(b[i]-o[i])/q;if(u>v){const w=u;u=v;v=w}if(u>t0){t0=u;ax=i}if(v<t1)t1=v}if(t0>t1||t0<=0)return null;const n=[0,0,0];n[ax]=d[ax]>0?-1:1;return{t:t0,n}}
function hitWorld(o,d,B){let r=null;for(let i=0;i<B.length;i++){const h=hitBox(o,d,B[i].min,B[i].max);if(h&&(!r||h.t<r.t)){r=h;r.i=i}}return r}
function readMap(M,s,H){const boxes=[],things=[];M.forEach((row,r)=>{const z=(M.length-1-r)*s;let st=-1;for(let c=0;c<=row.length;c++){const w=row[c]==='#';if(w&&st<0)st=c;if(!w&&st>=0){boxes.push({min:[st*s,0,z],max:[c*s,H,z+s]});st=-1}if(c<row.length&&!w&&row[c]!=='.'&&row[c]!==' ')things.push({kind:row[c],x:(c+.5)*s,z:z+s/2})}});return{boxes,things}}
function bucket(B,s){const o={};B.forEach((b,i)=>{for(let c=Math.floor(b.min[2]/s);c*s<b.max[2];c++)(o[c]??=[]).push(i)});return o}
function ease(x){x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
return { hitBox, hitWorld, readMap, bucket, ease };
})();
// ---- case 19 ----
const { pressed, makeWorld, add, find, remove, tick, nextLine, freeze, thaw } = (() => {
function pressed(n,b){const o={};for(const k in n)if(n[k]&&!b[k])o[k]=true;return o}
function makeWorld(){return{things:[],next:1}}
function add(w,t){t.id=w.next++;w.things.push(t);return t.id}
function find(w,id){return w.things.find(t=>t.id===id)||null}
function remove(w,id){w.things=w.things.filter(t=>t.id!==id)}
function tick(w,dt){for(const t of[...w.things])if(t.update&&find(w,t.id)===t)t.update(t,w,dt)}
function nextLine(s,a,c){return s[a]?.choices[c]?.[1]??null}
function freeze(w){return JSON.stringify({v:1,...w})}
function thaw(x,K){const w=JSON.parse(x);for(const t of w.things)if(K[t.kind]?.update)t.update=K[t.kind].update;return w}
return { pressed, makeWorld, add, find, remove, tick, nextLine, freeze, thaw };
})();
// ---- case 20 ----
const { frameStats, remember, share, chooseColumns } = (() => {
function frameStats(t){const s=[...t].sort((a,b)=>a-b);return{average:s.reduce((a,b)=>a+b,0)/s.length,worst:s[s.length-1],p95:s[Math.ceil(.95*s.length)-1]}}
function remember(m){let k,v,h=false;return(key,...a)=>{if(!h||key!==k){v=m(...a);k=key;h=true}return v}}
function share(t,f,p){const o=[];for(let i=f%p;i<t;i+=p)o.push(i);return o}
function chooseColumns(c,m,b){if(m>b)return Math.max(40,Math.floor(c*Math.sqrt(b/m)/2)*2);return m<b*.6?Math.min(160,c+8):c}
return { frameStats, remember, share, chooseColumns };
})();
// ---- case 21 ----
const { mirrorPoint, touchPoint, lightTime, follow, roughen } = (() => {
function mirrorPoint(p,q,n){const k=2*((p[0]-q[0])*n[0]+(p[1]-q[1])*n[1]+(p[2]-q[2])*n[2]);return p.map((v,i)=>v-k*n[i])}
function touchPoint(L,E,q,n){const a=dot(E.map((v,i)=>v-q[i]),n),b=dot(L.map((v,i)=>v-q[i]),n);if(a<=0||b<=0)return null;const g=mirrorPoint(L,q,n),t=a/(a+b);return E.map((v,i)=>v+(g[i]-v)*t)}
function lightTime(P){let s=0;for(let i=1;i<P.length;i++)s+=Math.hypot(...P[i].map((v,k)=>v-P[i-1][k]));return s/.299792458}
function follow(o,d,look,N){const c=[0,0,0];let left=1;for(let i=0;i<=N;i++){const h=look(o,d);if(!h)break;for(let k=0;k<3;k++)c[k]+=left*(1-h.mirror)*h.color[k];left*=h.mirror;if(left<.01)break;o=h.p.map((v,k)=>v+h.n[k]*.001);d=reflect(d,h.n)}return c}
function roughen(r,n,a,x,y){const z=1-2*x,s=Math.sqrt(Math.max(0,1-z*z)),q=6.283185307*y;let v=unit([r[0]+a*s*Math.cos(q),r[1]+a*s*Math.sin(q),r[2]+a*z]);return dot(v,n)<0?reflect(v,n):v}
return { mirrorPoint, touchPoint, lightTime, follow, roughen };
})();
// ---- case 22 ----
const { cardBasis, facesLeft, walkPhase, footSkate, sumTable, boxMean } = (() => {
const _u=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},_x=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],_d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function cardBasis(p,c,m){const n=m==='screen'?[-Math.sin(c.yaw),0,-Math.cos(c.yaw)]:_u([c.pos[0]-p[0],m==='full'?c.pos[1]-p[1]:0,c.pos[2]-p[2]]);const f=n.map(v=>-v),right=_u(_x([0,1,0],f));return{right,up:_x(f,right),normal:n}}
function facesLeft(t,r){return _d(t,r)<0}
function walkPhase(d,s){const x=d/s;const f=x-Math.floor(x);return f>=1?0:f}
function footSkate(t,r){return Math.max(0,1-4*r/t)}
function sumTable(a,w,h){const S=new Float64Array((w+1)*(h+1));for(let y=1;y<=h;y++)for(let x=1;x<=w;x++)S[y*(w+1)+x]=a[(y-1)*w+x-1]+S[(y-1)*(w+1)+x]+S[y*(w+1)+x-1]-S[(y-1)*(w+1)+x-1];return S}
function boxMean(S,w,x0,y0,x1,y1){const n=(x1-x0)*(y1-y0);if(n<=0)return 0;const g=(x,y)=>S[y*(w+1)+x];return(g(x1,y1)-g(x0,y1)-g(x1,y0)+g(x0,y0))/n}
return { cardBasis, facesLeft, walkPhase, footSkate, sumTable, boxMean };
})();
// ---- case 23 ----
const { edgeDistance, puff, cardNormal, toWorld, viewIndex } = (() => {
const _u=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},_x=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],_d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function edgeDistance(m,w,h){const D=new Float32Array(w*h),A=.955,B=1.37;const g=(x,y)=>x<0||y<0||x>=w||y>=h?0:D[y*w+x];for(let i=0;i<D.length;i++)D[i]=m[i]>=128?1e6:0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(D[y*w+x])D[y*w+x]=Math.min(D[y*w+x],g(x-1,y)+A,g(x,y-1)+A,g(x-1,y-1)+B,g(x+1,y-1)+B);for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--)if(D[y*w+x])D[y*w+x]=Math.min(D[y*w+x],g(x+1,y)+A,g(x,y+1)+A,g(x+1,y+1)+B,g(x-1,y+1)+B);return D}
function puff(d,r){const q=r-Math.min(d,r);return Math.sqrt(r*r-q*q)}
function cardNormal(H,w,h,x,y){const g=(a,b)=>H[Math.max(0,Math.min(h-1,b))*w+Math.max(0,Math.min(w-1,a))];return _u([-(g(x+1,y)-g(x-1,y))/2,(g(x,y+1)-g(x,y-1))/2,1])}
function toWorld(n,b){return[0,1,2].map(i=>b.right[i]*n[0]+b.up[i]*n[1]+b.normal[i]*n[2])}
function viewIndex(f,e,c){const a=Math.atan2(e[0],e[2])-Math.atan2(f[0],f[2]);return((Math.round(a/(2*Math.PI)*c)%c)+c)%c}
return { edgeDistance, puff, cardNormal, toWorld, viewIndex };
})();
// ---- case 24 ----
const { readObj, vertexNormals, isClosed, tube } = (() => {
const _u=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},_x=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],_d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function readObj(t){const pos=[],idx=[];for(const l of t.split('\n')){const p=l.trim().split(/\s+/);if(p[0]==='v')pos.push(+p[1],+p[2],+p[3]);if(p[0]==='f'){const q=p.slice(1).map(s=>{const i=parseInt(s);return i<0?pos.length/3+i:i-1});for(let i=2;i<q.length;i++)idx.push(q[0],q[i-1],q[i])}}return{pos,idx}}
function vertexNormals(p,ix){const N=new Float64Array(p.length),g=i=>[p[i*3],p[i*3+1],p[i*3+2]];for(let i=0;i<ix.length;i+=3){const a=g(ix[i]),b=g(ix[i+1]),c=g(ix[i+2]),n=_x(b.map((v,k)=>v-a[k]),c.map((v,k)=>v-a[k]));for(let k=0;k<3;k++)for(let j=0;j<3;j++)N[ix[i+k]*3+j]+=n[j]}for(let i=0;i<N.length;i+=3){const l=Math.hypot(N[i],N[i+1],N[i+2])||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l}return N}
function isClosed(ix){const E={};for(let i=0;i<ix.length;i+=3)for(let k=0;k<3;k++){const e=ix[i+k]+'_'+ix[i+(k+1)%3];E[e]=(E[e]||0)+1}return Object.keys(E).every(e=>E[e]===1&&E[e.split('_').reverse().join('_')]===1)}
function tube(R,s){const pos=[],idx=[];for(const r of R)for(let i=0;i<s;i++){const a=i/s*2*Math.PI;pos.push(Math.cos(a)*r.r,r.y,Math.sin(a)*r.r)}for(let j=0;j+1<R.length;j++)for(let i=0;i<s;i++){const a=j*s+i,b=j*s+(i+1)%s,c=a+s,d=b+s;idx.push(a,c,b,b,c,d)}return{pos,idx}}
return { readObj, vertexNormals, isClosed, tube };
})();
// ---- case 25 ----
const { mul4, quatMul, quatRotate, quatToMat, slerp, globalPoses } = (() => {
const _u=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},_x=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],_d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function mul4(a,b){const o=[];for(let r=0;r<4;r++)for(let c=0;c<4;c++){let s=0;for(let k=0;k<4;k++)s+=a[r*4+k]*b[k*4+c];o.push(s)}return o}
function quatMul(a,b){const c=_x(a,b);return[a[3]*b[0]+b[3]*a[0]+c[0],a[3]*b[1]+b[3]*a[1]+c[1],a[3]*b[2]+b[3]*a[2]+c[2],a[3]*b[3]-_d(a,b)]}
function quatRotate(q,v){const t=_x(q,v).map(x=>2*x),c=_x(q,t);return v.map((x,i)=>x+q[3]*t[i]+c[i])}
function quatToMat(q,t){const c=[[1,0,0],[0,1,0],[0,0,1]].map(v=>quatRotate(q,v));return[c[0][0],c[1][0],c[2][0],t[0],c[0][1],c[1][1],c[2][1],t[1],c[0][2],c[1][2],c[2][2],t[2],0,0,0,1]}
function slerp(a,b,t){let d=a.reduce((s,x,i)=>s+x*b[i],0);if(d<0){b=b.map(x=>-x);d=-d}let p=1-t,q=t;if(d<.9999){const f=Math.acos(d),s=Math.sin(f);p=Math.sin((1-t)*f)/s;q=Math.sin(t*f)/s}return _u(a.map((x,i)=>x*p+b[i]*q))}
function globalPoses(P,pose){const G=[];pose.forEach((o,i)=>{const m=quatToMat(o.q,o.t);G.push(P[i]<0?m:mul4(G[P[i]],m))});return G}
return { mul4, quatMul, quatRotate, quatToMat, slerp, globalPoses };
})();
// ---- case 26 ----
const { inverseRigid, palette, skinPoint, skinNormal, tidyWeights } = (() => {
const _u=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},_x=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],_d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function inverseRigid(m){const t=[m[3],m[7],m[11]],r=[0,1,2].map(i=>[m[i],m[4+i],m[8+i]]);return[...r.flatMap(q=>[...q,-(q[0]*t[0]+q[1]*t[1]+q[2]*t[2])]),0,0,0,1]}
function palette(b,c){return c.map((m,i)=>mul4(m,inverseRigid(b[i])))}
function skinPoint(p,K,j,w){const o=[0,0,0];j.forEach((n,k)=>{const m=K[n];for(let r=0;r<3;r++)o[r]+=w[k]*(m[r*4]*p[0]+m[r*4+1]*p[1]+m[r*4+2]*p[2]+m[r*4+3])});return o}
function skinNormal(p,K,j,w){const o=[0,0,0];j.forEach((n,k)=>{const m=K[n];for(let r=0;r<3;r++)o[r]+=w[k]*(m[r*4]*p[0]+m[r*4+1]*p[1]+m[r*4+2]*p[2])});return _u(o)}
function tidyWeights(p,m){const a=p.filter(x=>x[1]>0).sort((x,y)=>y[1]-x[1]).slice(0,m),s=a.reduce((q,x)=>q+x[1],0);return a.map(x=>[x[0],x[1]/s])}
return { inverseRigid, palette, skinPoint, skinNormal, tidyWeights };
})();
// ---- case 27 ----
const { sampleTrack, blendPoses, twoBone, damp } = (() => {
const _u=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},_x=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],_d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function sampleTrack(K,t,L,mix){if(K.length===1)return K[0].v;t=((t%L)+L)%L;let i=K.length-1;for(let k=0;k<K.length;k++)if(K[k].t<=t)i=k;if(t<K[0].t)i=K.length-1;const a=K[i],b=K[(i+1)%K.length],g=((b.t-a.t)+L)%L||L,p=((t-a.t)+L)%L;return mix(a.v,b.v,p/g)}
function blendPoses(a,b,w){return a.map((x,i)=>({q:slerp(x.q,b[i].q,w),t:x.t.map((v,k)=>v+(b[i].t[k]-v)*w)}))}
function twoBone(h,T,P,a,b){const s=(x,y)=>x.map((v,i)=>v-y[i]),D=s(T,h),dir=_u(D),d=Math.max(Math.abs(a-b),Math.min(a+b,Math.hypot(...D))),al=(a*a-b*b+d*d)/(2*d),ou=Math.sqrt(Math.max(0,a*a-al*al)),p=s(P,h),k=_d(p,dir),o=_u(p.map((v,i)=>v-dir[i]*k));return{knee:h.map((v,i)=>v+dir[i]*al+o[i]*ou),foot:h.map((v,i)=>v+dir[i]*d)}}
function damp(x,t,r,dt){return dt===0?x:t+(x-t)*Math.exp(-r*dt)}
return { sampleTrack, blendPoses, twoBone, damp };
})();
// ---- case 28 ----
const { morph, gaze, wrapLight, blinkAt } = (() => {
function morph(b,S,w){const o=Float64Array.from(b);S.forEach((s,k)=>s.i.forEach((v,n)=>{for(let j=0;j<3;j++)o[v*3+j]+=w[k]*s.d[n*3+j]}));return o}
function gaze(e,t,Y,P){const x=t[0]-e[0],y=t[1]-e[1],z=t[2]-e[2],c=(v,m)=>Math.max(-m,Math.min(m,v));return{yaw:c(Math.atan2(x,z),Y),pitch:c(Math.atan2(y,Math.hypot(x,z)),P)}}
function wrapLight(c,w){return Math.max(0,(c+w)/(1+w))/(1+w)}
function blinkAt(t,s){const d=t-s;return d<0||d>.3?0:d<.1?d/.1:1-(d-.1)/.2}
return { morph, gaze, wrapLight, blinkAt };
})();
// ---- case 29 ----
const { lettersTall, pickLod, inView, fitBudget } = (() => {
function lettersTall(h,d,z,r){return r/2*z*h/d}
function pickLod(s,n,L,k){while(n>0&&s>=L[n-1]*(1+k))n--;while(n<L.length&&s<L[n]*(1-k))n++;return n}
function inView(c,r,m,as){const a=axes(m.yaw,m.pitch),d=c.map((v,i)=>v-m.pos[i]),q=b=>d[0]*b[0]+d[1]*b[1]+d[2]*b[2],x=q(a.right),y=q(a.up),z=q(a.forward);if(z<-r)return false;const X=as/m.zoom,Y=1/m.zoom;return(Math.abs(x)-z*X)/Math.hypot(1,X)<=r&&(Math.abs(y)-z*Y)/Math.hypot(1,Y)<=r}
function fitBudget(P,C,L){const l=P.map(p=>p.lod),t=()=>l.reduce((s,x)=>s+C[x],0);while(t()>L+1e-9){let b=-1;P.forEach((p,i)=>{if(l[i]<C.length-1&&(b<0||p.distance>P[b].distance))b=i});if(b<0)break;l[b]++}return l}
return { lettersTall, pickLod, inView, fitBudget };
})();
// ---- case 30 ----
const { edges, edgeLetter, luminance, contrast, rimLight } = (() => {
function edges(I,D,w,h,s){const o=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,t=(X,Y,b)=>{if(X<0||Y<0||X>=w||Y>=h)return;const j=Y*w+X;if(I[j]!==I[i]&&D[i]<D[j]*(1-s))o[i]|=b};t(x-1,y,1);t(x+1,y,2);t(x,y-1,4);t(x,y+1,8)}return o}
function edgeLetter(b){return[' ','|','|','|','-','/','\\','+','_','\\','/','+','=','+','+','+'][b]}
function luminance(c){return .2126*c[0]+.7152*c[1]+.0722*c[2]}
function contrast(a,b){return(Math.max(a,b)+.05)/(Math.min(a,b)+.05)}
function rimLight(n,v,l,p){const d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];return Math.pow(1-Math.max(0,Math.min(1,d(n,v))),p)*Math.max(0,-d(v,l))}
return { edges, edgeLetter, luminance, contrast, rimLight };
})();
// ---- case 31 ----
const { spotAt, nextMode, shortTurn, stepUp, holdTarget } = (() => {
function spotAt(S,u,v,w,h,m){let b=-1,q=m;S.forEach((s,i)=>{const d=Math.hypot((s.u-u)*w,(s.v-v)*h);if(d<q){q=d;b=i}});return b}
function nextMode(m,e){if(e==='cutStart')return'cut';const T={walk:{useBoard:'focus',usePerson:'talk'},focus:{back:'walk',move:'walk'},talk:{back:'walk',move:'walk'},cut:{cutEnd:'walk'}};return T[m][e]??m}
function shortTurn(a,b){const t=2*Math.PI,d=(((b-a)%t)+t)%t;return d>Math.PI?d-t:d}
function stepUp(b,z,a){const tf=1/z,d=Math.max(b.h/2/tf/.8,b.w/2/(tf*a)/.9);return{pos:b.c.map((v,i)=>v+b.n[i]*d),yaw:Math.atan2(-b.n[0],-b.n[2])}}
function holdTarget(f,o,l,k){return f||(l<k?o:null)}
return { spotAt, nextMode, shortTurn, stepUp, holdTarget };
})();
// ---- case 32 ----
const { columns, typeScale, fitSize, wrapText, hang, readableTo } = (() => {
function columns(w,m,g,n){const c=(w-2*m-(n-1)*g)/n;return Array.from({length:n},(_,i)=>[m+i*(c+g),m+i*(c+g)+c])}
function typeScale(b,r,n){return Array.from({length:n},(_,i)=>b*r**i)}
function fitSize(t,m,s,f){return Math.min(s,s*m/f(t,s))}
function wrapText(t,m,f){const o=[];let l='';for(const w of t.split(' ')){if(l&&f(l+' '+w)>m){o.push(l);l=w}else l=l?l+' '+w:w}o.push(l);return o}
function hang(x,s,z,y,h,a){return{min:[s>0?x:x-.04,y,z],max:[s>0?x+.04:x,y+h,z+h*a]}}
function readableTo(h,z,r){return r/2*z*h/5}
return { columns, typeScale, fitSize, wrapText, hang, readableTo };
})();
// ---- case 33 ----
const { part, stagger, held, shotAt, seeded } = (() => {
function part(t,s,l){return l<=0?(t>=s?1:0):Math.max(0,Math.min(1,(t-s)/l))}
function stagger(i,t,s,e,g){return part(t,s+i*g,e)}
function held(t,f,h){return Math.floor(Math.floor(t*f)/h)*h/f}
function shotAt(S,t){let a=0;for(let i=0;i<S.length;i++){if(t<a+S[i])return{i,local:t-a,part:(t-a)/S[i]};a+=S[i]}return{i:S.length-1,local:S[S.length-1],part:1}}
function seeded(n){let a=Math.imul(n+1,2654435761)>>>0;return()=>{a=(a+1831565813)>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
return { part, stagger, held, shotAt, seeded };
})();
// ---- case 34 ----
const { gridFor, posterise, bayer, dither, snapColor } = (() => {
function gridFor(w,h,l){return{cols:Math.max(1,Math.floor(w/(l*.6)+1e-9)),rows:Math.max(1,Math.floor(h/l))}}
function posterise(v,n){return Math.round(Math.max(0,Math.min(1,v))*(n-1))/(n-1)}
function bayer(x,y){return([0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5][(y%4)*4+x%4]+.5)/16-.5}
function dither(v,n,x,y){return posterise(v+bayer(x,y)/(n-1),n)}
function snapColor(c,P){let b=P[0],q=1e9;for(const p of P){const d=p.reduce((s,v,i)=>s+(v-c[i])**2,0);if(d<q){q=d;b=p}}return b}
return { gridFor, posterise, bayer, dither, snapColor };
})();
// ---- case 35 ----
const { adsr, toLevel, speedFor, normalise, seamless, wavBytes } = (() => {
function adsr(t,a,d,s,r,h){if(t<0||t>=h+r)return 0;if(t<a)return t/a;if(t<a+d)return 1+(s-1)*(t-a)/d;if(t<h)return s;return s*(1-(t-h)/r)}
function toLevel(d){return 10**(d/20)}
function speedFor(n){return 2**(n/12)}
function normalise(a,d){let m=0;for(const v of a)m=Math.max(m,Math.abs(v));const k=m?toLevel(d)/m:0;return Float32Array.from(a,v=>v*k)}
function seamless(a,n){const N=a.length,o=new Float32Array(N-n);for(let i=0;i<o.length;i++){if(i<n){const p=(i+.5)/n;o[i]=a[i]*Math.sqrt(p)+a[N-n+i]*Math.sqrt(1-p)}else o[i]=a[i]}return o}
function wavBytes(a,r){const b=new Uint8Array(44+a.length*2),v=new DataView(b.buffer),s=(i,t)=>[...t].forEach((c,k)=>b[i+k]=c.charCodeAt(0));s(0,'RIFF');v.setUint32(4,36+a.length*2,true);s(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,r,true);v.setUint32(28,r*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);s(36,'data');v.setUint32(40,a.length*2,true);for(let i=0;i<a.length;i++)v.setInt16(44+i*2,Math.round(Math.max(-1,Math.min(1,a[i]))*32767),true);return b}
return { adsr, toLevel, speedFor, normalise, seamless, wavBytes };
})();
return (() => {
// ---- station ----
let SH=null,memo={},cam=null,yaw=0,before={},talk=0;
const FACE={'+x':[1,0,0],'-x':[-1,0,0],'+y':[0,1,0],'-y':[0,-1,0],'+z':[0,0,1],'-z':[0,0,-1]};
function look(o,d,st,B){let h=hitWorld(o,d,B),who=null;for(const q of st.people){const k=hitSprite(o,d,q);if(k&&(!h||k.t<h.t)){h=k;who=q}}if(!h)return null;const p=[0,1,2].map(i=>o[i]+d[i]*h.t);let m=who?who.mat:B[h.i].mat,n=h.n;if(who)n=billboard([who.x,0,who.z],o).normal;else if(m.face&&dot(n,FACE[m.face])<.5&&B[h.i].side)m=B[h.i].side;let c=m.c,self=m.emit||0;if(!who&&m.tex&&(!m.face||dot(n,FACE[m.face])>.5)){const T=st.textures.get(m.tex);if(T){let[u,v]=faceUV(p,n,B[h.i].min,B[h.i].max);if(m.rep){u=wrap(u,m.rep[0]);v=wrap(v,m.rep[1])}if(m.sub){u=m.sub[0]+u*m.sub[2];v=m.sub[1]+v*m.sub[3]}c=sample(T,u,v);if(m.tint)c=c.map((x,i)=>x*m.tint[i]);if(m.glow)self=self||1}}if(m.proc==='tile'){const k=tiles(Math.abs(n[0])>.5?p[2]:p[0],p[1],.3,.15,.012)?1:.7;c=c.map(x=>x*k)}return{t:h.t,p,n,c,self,wet:m.wet||0,skip:who}}
function lit(h,eye,d,st,sh){let c=h.self?h.c.map(x=>x*h.self):h.c.map((x,i)=>x*st.amb[i]);if(!h.self)for(const L of st.lights){const v=[L.x-h.p[0],L.y-h.p[1],L.z-h.p[2]],D=Math.hypot(...v);if(D>L.r*4||!L.i)continue;const l=unit(v),f=facing(h.n,l)*fade(D,L.r)**2*L.i;if(f<.03)continue;if(sh){const o=h.p.map((x,i)=>x+h.n[i]*.01),b=hitWorld(o,l,st.solid);if(b&&b.t<D-.5)continue}c=c.map((x,i)=>x+h.c[i]*L.c[i]*f)}return mixColor(c,st.fog,fog(h.t,st.fogK))}
function frame(s){const st=s.station;if(!SH)SH=normaliseShapes(s.glyphs.ink.map(k=>glyphShape(k,s.glyphs.w,s.glyphs.h)));if(!cam)cam={...st.cam,pos:[...st.cam.pos]};if(st.driven)cam=st.cam;else{cam.yaw+=((s.keys.turnRight?1:0)-(s.keys.turnLeft?1:0))*s.dt*1.5;const w=walk(s.keys,cam.yaw,2.2,s.dt);cam.pos=slide(cam.pos,w,.3,p=>Math.min(p[0]+3.3,2.1-p[0],p[2]+3,29-p[2]))}
const steps=pressed(s.keys,before).forward;before=s.keys;
const z0=cam.pos[2]-30,z1=cam.pos[2]+30,B=st.boxes.filter(b=>b.max[2]>z0&&b.min[2]<z1);st.solid=B.filter(b=>!b.mat.emit&&!b.mat.tex);
const SX=s.cols>110?1:2,SY=SX===1?1:3,C=s.cols*SX,R=s.rows*SY,a=new Float32Array(C*R*3);for(let r=0;r<R;r++)for(let c=0;c<C;c++){const[x,y]=cellToScreen(c,r,C,R,s.cellW/SX,s.cellH/SY),d=rayDir(x,y,cam.yaw,cam.pitch,cam.zoom),h=look(cam.pos,d,st,B);let v=st.fog;if(h){v=lit(h,cam.pos,d,st,true);if(h.wet&&h.n[1]>.5){const q=look(h.p.map((x,i)=>x+(i===1?.01:0)),reflect(d,h.n),st,B);if(q){const k=lit(q,h.p,d,st,false),w=h.wet*(.3+.7*fresnel(-d[1],.04));v=v.map((x,i)=>x+k[i]*w)}}}let g=0;for(const L of st.lights)if(L.i&&Math.abs(L.z-cam.pos[2])<20)g+=haze(cam.pos,d,h?h.t:40,[L.x,L.y,L.z])*.0012*L.i;a.set(v.map((x,i)=>x+g*[1,.85,.62][i]),(r*C+c)*3)}
const b=blur(bright(a,.8),C,R,3);let chars='';const colors=new Float32Array(s.cols*s.rows*3);for(let y=0;y<s.rows;y++)for(let x=0;x<s.cols;x++){const w=[],c=[0,0,0];for(let z=0;z<6;z++){const i=((y*SY+(SY===1?0:z>>1))*C+x*SX+(SX===1?0:z&1))*3;let m=0;for(let j=0;j<3;j++){const q=Math.max(0,(encode(toneMap((a[i+j]+b[i+j])*2.4))-.3)/.62);c[j]+=q/6;if(q>m)m=q}w.push(m)}const m=Math.max(...w),u=w.map(v=>Math.round(m?(v/m)**2*m*7:0)/7),g=u.join();memo[g]??=pickGlyph(SH,u);chars+=s.glyphs.chars[memo[g]];const q=splitColor(c);colors.set([1,2,3].map(j=>q[j]*(.35+.65*q[0])),(y*s.cols+x)*3)}
const tr=st.boxes.find(b=>b.dyn),tz=tr?(tr.min[2]+tr.max[2])/2:0,src=[4,1,tz],an=Math.max(-1.57,Math.min(1.57,bearing(cam.pos,cam.yaw,src))),P=pan(an),l=loudness(Math.hypot(4-cam.pos[0],tz-cam.pos[2]),4);
return{chars,colors,voices:l>.05?{train:{kind:'noise',freq:300,left:P[0]*l*.5,right:P[1]*l*.5}}:{},sounds:steps?[{kind:'noise',freq:500,length:.08,left:.2,right:.2}]:[],room:.4,save:JSON.stringify({z:Math.round(cam.pos[2])})}}
return { frame, toAnsi: typeof toAnsi === 'function' ? toAnsi : null };
})();
})();
function paintLetters(x,cw,ch,f,font){
  const cols=f.cols,rows=f.rows,chars=f.chars,colors=f.colors;
  x.font='600 '+ch*.86+'px '+font;x.textBaseline='alphabetic';x.textAlign='left';
  const k=cw/x.measureText('M').width,g=function(q){return Math.round(Math.max(0,Math.min(1,colors[q]))*31)*8};
  for(let r=0;r<rows;r++){x.setTransform(k,0,0,1,0,(r+.76)*ch);let i=0;
    while(i<cols){const p=r*cols+i;let j=i+1,st='#ffd9a0';
      if(colors){const a=g(p*3),b=g(p*3+1),c=g(p*3+2);while(j<cols){const n=r*cols+j,q=n*3;if(chars[n]!==' '&&(g(q)!==a||g(q+1)!==b||g(q+2)!==c))break;j++}st='rgb('+a+','+b+','+c+')'}else j=cols;
      const s=chars.slice(p,r*cols+j).replace(/[^ -~]/g,' ');if(s.trim()){x.fillStyle=st;x.fillText(s,i*cw/k,0)}i=j}}
  x.setTransform(1,0,0,1,0,0)}
function makeAudio(ac,bank){
  // sounds: [{kind:'tone'|'noise', freq, length, left, right, delay}]   voices: {name:{kind, freq, left, right, muffle}}   room: 0..1
  const ok=function(v,d){return Number.isFinite(v)?v:d},lim=function(v,a,b){return Math.max(a,Math.min(b,v))};
  const out=ac.createGain(),wet=ac.createGain(),rev=ac.createConvolver();out.gain.value=.5;wet.gain.value=0;out.connect(ac.destination);out.connect(rev);rev.connect(wet);wet.connect(ac.destination);
  const n=Math.floor(ac.sampleRate*1.6),ir=ac.createBuffer(2,n,ac.sampleRate),noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3)}rev.buffer=ir;
  {const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  bank=bank||{};const source=function(s){const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=12000;let o;if(s.kind==='sample'&&bank[s.name]){o=ac.createBufferSource();o.buffer=bank[s.name];o.playbackRate.value=lim(ok(s.speed,1),.1,8);o.loop=!!s.loop}else if(s.kind==='noise'){o=ac.createBufferSource();o.buffer=noise;o.loop=true;f.frequency.value=lim(ok(s.freq,1200),40,12000)}else{o=ac.createOscillator();o.type='triangle';o.frequency.value=lim(ok(s.freq,440),20,12000)}
    const l=ac.createGain(),r=ac.createGain(),m=ac.createChannelMerger(2);l.gain.value=r.gain.value=0;o.connect(f);f.connect(l);f.connect(r);l.connect(m,0,0);r.connect(m,0,1);m.connect(out);o.start();return{o:o,f:f,l:l,r:r,m:m,base:f.frequency.value}};
  const live={};
  return{play:function(r){const now=ac.currentTime;
      (r.sounds||[]).slice(0,24).forEach(function(s){const smp=s.kind==='sample';if(smp&&!bank[s.name])return;const v=source(s),at=now+lim(ok(s.delay,0),0,5),len=smp?bank[s.name].duration/lim(ok(s.speed,1),.1,8):lim(ok(s.length,.15),.02,4);if(smp){v.o.stop();v.f.disconnect();const o=ac.createBufferSource();o.buffer=bank[s.name];o.playbackRate.value=lim(ok(s.speed,1),.1,8);const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=Math.max(150,16000*Math.pow(.02,lim(ok(s.muffle,0),0,1)));o.connect(f);f.connect(v.l);f.connect(v.r);v.l.gain.value=lim(ok(s.left,.5),0,1);v.r.gain.value=lim(ok(s.right,.5),0,1);o.start(at);o.onended=function(){v.m.disconnect()};return}[[v.l,s.left],[v.r,s.right]].forEach(function(p){const g=lim(ok(p[1],.5),0,1);p[0].gain.setValueAtTime(0,at);p[0].gain.linearRampToValueAtTime(g,at+.008);p[0].gain.exponentialRampToValueAtTime(.0005,at+len)});v.o.stop(at+len+.05);v.o.onended=function(){v.m.disconnect()}});
      const want=r.voices||{};for(const k in want){const s=want[k];if(s.kind==='sample'&&!bank[s.name])continue;const v=live[k]||(live[k]=source(s.kind==='sample'?Object.assign({loop:true},s):s));v.l.gain.setTargetAtTime(lim(ok(s.left,0),0,1),now,.05);v.r.gain.setTargetAtTime(lim(ok(s.right,0),0,1),now,.05);if(v.o.frequency&&Number.isFinite(s.freq))v.o.frequency.setTargetAtTime(lim(s.freq,20,12000),now,.05);v.f.frequency.setTargetAtTime(Math.max(120,v.base*Math.pow(.03,lim(ok(s.muffle,0),0,1))),now,.08)}
      for(const k in live)if(!want[k]){const v=live[k];v.l.gain.setTargetAtTime(0,now,.05);v.r.gain.setTargetAtTime(0,now,.05);v.o.stop(now+.4);delete live[k]}
      if(Number.isFinite(r.room))wet.gain.setTargetAtTime(lim(r.room,0,1)*.6,now,.2)},
    stop:function(){for(const k in live){try{live[k].o.stop()}catch(e){}delete live[k]}out.disconnect();wet.disconnect()}}}
export const frame = ENGINE.frame;
// Recordings: put them beside this file and pass mount(canvas, { sounds: { 'step 1': './sounds/step-1.wav' } }).
export function mount(canvas, { cols = 100, saveKey = 'hall-save', sounds = {} } = {}) {
  const bank = {};
  const x = canvas.getContext('2d'), keys = {}, t0 = performance.now(); let last = t0, on = true, ac = null, audio = null, saved = '';
  try { saved = localStorage.getItem(saveKey) || ''; } catch {}
  let kept = saved;
  const MAP = { w: 'forward', s: 'back', a: 'left', d: 'right', e: 'use', ArrowUp: 'forward', ArrowDown: 'back', ArrowLeft: 'turnLeft', ArrowRight: 'turnRight' };
  const wake = () => { try { if (!ac) { ac = new AudioContext(); for (const n in sounds) fetch(sounds[n]).then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).then(b => bank[n] = b).catch(() => {}); } ac.resume(); audio ??= makeAudio(ac, bank); } catch {} };
  const down = e => { if (MAP[e.key]) { keys[MAP[e.key]] = true; wake(); } }, up = e => { if (MAP[e.key]) keys[MAP[e.key]] = false; };
  addEventListener('keydown', down); addEventListener('keyup', up); canvas.addEventListener('pointerdown', wake);
  function tick(now) {
    if (!on) return;
    const d = Math.min(devicePixelRatio || 1, 2), W = Math.round(canvas.clientWidth * d), H = Math.round(canvas.clientHeight * d);
    if (W && H) {
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
      const cw = W / cols, ch = cw / 0.6, rows = Math.max(1, Math.floor(H / ch)), dt = Math.max(0, now - last) / 1000;
      last = now; STATION?.update((now - t0) / 1000, Math.min(dt, 0.1));
      const r = ENGINE.frame({ t: (now - t0) / 1000, dt, cols, rows, cellW: 3, cellH: 5, keys: { ...keys }, glyphs: GLYPHS, station: STATION, saved });
      x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
      paintLetters(x, cw, ch, { cols, rows, chars: typeof r.chars === 'string' ? r.chars : [...r.chars].join(''), colors: r.colors }, '"Geist Mono", ui-monospace, monospace');
      audio?.play(r);
      if (typeof r.save === 'string' && r.save !== kept) { kept = r.save; try { localStorage.setItem(saveKey, kept); } catch {} }
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  return () => { on = false; audio?.stop(); removeEventListener('keydown', down); removeEventListener('keyup', up); };
}
