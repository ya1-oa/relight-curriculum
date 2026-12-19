// Readings in real code: one page listing every excerpt, plus links from cases and Residency modules.
{
const {$,el}=RB,Rd=window.READINGS||[];
const html=(t,h,p={})=>{const e=el(t,p);e.innerHTML=h;return e};
function item(r,open){const d=el('details',{className:'reading',id:'rd-'+r.id,open:!!open});
  const num=r.code.split('\n').map((l,i)=>String(r.a+i).padStart(5)+'  '+l).join('\n');
  d.append(el('summary',{},el('span',{className:'k',textContent:r.area}),el('b',{textContent:r.title}),el('span',{className:'src',textContent:` ${r.repo}`})),
    el('p',{className:'src'},el('a',{href:r.url,target:'_blank',rel:'noopener',textContent:`${r.path}, lines ${r.a}–${r.b}`}),` · commit ${r.sha} · ${r.lic}`),
    r.note?el('p',{className:'warn',textContent:r.note}):'',html('p',r.why),el('pre',{className:'realcode',textContent:num}),
    el('h4',{textContent:'What to look at'}),el('ul',{},...r.look.map(x=>html('li',x))),el('h4',{textContent:'Questions'}),el('ol',{},...r.ask.map(x=>html('li',x))),
    (r.cases.length||r.res.length)?el('p',{className:'src'},'Goes with ',...[...r.cases.map(n=>n>35?['C++ case '+n,'#cpp-'+n]:['case '+n,'#case-'+n]),...r.res.map(m=>[m,'#res-'+m])].flatMap(([t,h],i)=>[i?', ':'',el('a',{href:h,textContent:t})])):'');return d}
function page(focus){const box=$('rdbox'),areas=[...new Set(Rd.map(r=>r.area))];
  box.replaceChildren(el('p',{},`Short excerpts from open-source projects, each pinned to the exact commit and lines so the link never drifts. Read the code first, then the notes. The licence is given for each one: most allow reuse with credit; two are for study only.`),
    ...areas.flatMap(a=>[el('h3',{textContent:a}),...Rd.filter(r=>r.area===a).map(r=>item(r,r.id===focus))]));
  if(focus){const t=$('rd-'+focus);t&&setTimeout(()=>t.scrollIntoView({block:'start'}),50)}}
RB.readings=page;
RB.readingsFor=(kind,id)=>Rd.filter(r=>kind==='case'?r.cases.includes(id):r.res.includes(id));
RB.readingLinks=(kind,id)=>{const L=RB.readingsFor(kind,id);if(!L.length)return null;return el('div',{className:'rlinks'},el('h3',{textContent:'Real code'}),el('ul',{},...L.map(r=>el('li',{},el('a',{href:'#real-'+r.id,textContent:r.title}),el('span',{className:'src',textContent:` · ${r.repo}`})))))};
{const h=location.hash.match(/^#real(?:-([\w-]+))?$/);if(h)page(h[1])}
}
