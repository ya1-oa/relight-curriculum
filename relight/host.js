// Shared plumbing. These functions run in the workshop and are also copied, as source, into the exports.
window.HOST={
paintLetters:function paintLetters(x,cw,ch,f,font){
  const cols=f.cols,rows=f.rows,chars=f.chars,colors=f.colors;
  x.font='600 '+ch*.86+'px '+font;x.textBaseline='alphabetic';x.textAlign='left';
  const k=cw/x.measureText('M').width,g=function(q){return Math.round(Math.max(0,Math.min(1,colors[q]))*31)*8};
  for(let r=0;r<rows;r++){x.setTransform(k,0,0,1,0,(r+.76)*ch);let i=0;
    while(i<cols){const p=r*cols+i;let j=i+1,st='#ffd9a0';
      if(colors){const a=g(p*3),b=g(p*3+1),c=g(p*3+2);while(j<cols){const n=r*cols+j,q=n*3;if(chars[n]!==' '&&(g(q)!==a||g(q+1)!==b||g(q+2)!==c))break;j++}st='rgb('+a+','+b+','+c+')'}else j=cols;
      const s=chars.slice(p,r*cols+j).replace(/[^ -~]/g,' ');if(s.trim()){x.fillStyle=st;x.fillText(s,i*cw/k,0)}i=j}}
  x.setTransform(1,0,0,1,0,0)},
makeAudio:function makeAudio(ac,bank){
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
    stop:function(){for(const k in live){try{live[k].o.stop()}catch(e){}delete live[k]}out.disconnect();wet.disconnect()}}},
stationKit:function stationKit(G){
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
};
