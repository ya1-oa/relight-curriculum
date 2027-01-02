global.window={};global.document={};
require(require('path').join(__dirname,'../relight/resplan.js'));
const rd=f=>require('fs').readFileSync(require('path').join(__dirname,'../relight/'+f+'.js'),'utf8');
// hardware.js adds modules to the plan, so both run in one context.
const src=rd('resplan')+';'+rd('residency')+';'+rd('hardware')+';'+rd('projects')+';'+rd('build')+';'+rd('data')+';'+rd('algo3')+';'+rd('machine')+';'+rd('chance')+';'+rd('proof')+';'+rd('start')+';'+rd('first')+';'+rd('hood')+';'+rd('struct')+';'+rd('graphs')+';'+rd('deeper')+';'+rd('grow')+';'+rd('tools1')+';'+rd('tools2')+';'+rd('tools3')+';'+rd('db1')+';'+rd('db2')+';'+rd('db3')+';'+rd('svc1')+';'+rd('svc2')+';'+rd('svc3')+';'+rd('ai1')+';'+rd('code1')+';'+rd('code2')+';'+rd('rust1')+';'+rd('rust2')+';'+rd('native1')+';'+rd('gfx1')+';'+rd('game1')+';'+rd('examples1')+';'+rd('examples2')+';'+rd('tasks1')+';'+rd('tasks2')+';'+rd('lastq')+';'+rd('psq')+';'+rd('atwork')+';'+rd('atwork1')+';'+rd('atwork2')+';'+rd('atwork3')+';'+rd('atwork4')+';'+rd('atwork5')+';'+rd('atwork6')+';'+rd('atwork7')+';'+rd('atwork8')+';'+rd('atwork9')+';'+rd('atwork10')+';'+rd('atwork11')+';'+rd('book1')+';'+rd('book2')+';'+rd('book3')+';'+rd('book4')+';'+rd('book5')+';'+rd('book6')+';'+rd('book7')+';'+rd('book8')+';'+rd('book9')+';'+rd('book10')+';'+rd('book11')+';'+rd('book12')+';'+rd('book13')+';'+rd('book14')+';'+rd('book15')+';'+rd('book16')+';'+rd('book17')+';'+rd('book18')+';'+rd('book19')+';'+rd('book20')+';'+rd('book21')+';'+rd('book22')+';'+rd('book23')+';'+rd('book24')+';'+rd('book25')+';'+rd('book26')+';'+rd('book27')+';'+rd('book28')+';'+rd('book29')+';'+rd('book30')+';'+rd('book31')+';'+rd('book32')+';'+rd('book33')+';'+rd('book34')+';'+rd('book35')+';'+rd('book36')+';'+rd('book37')+';'+rd('book38')+';'+rd('book39')+';'+rd('book40')+';'+rd('book41')+';'+rd('book42')+';'+rd('book43')+';'+rd('book44')+';'+rd('book45')+';'+rd('book46')+';'+rd('book47')+';'+rd('book48')+';'+rd('book49')+';'+rd('book50')+';'+rd('book51')+';'+rd('book52')+';'+rd('book53')+';'+rd('book54')+';'+rd('book55')+';'+rd('project');
// evaluate residency in a sandbox without running tests
const vm=require('vm');const ctx={window:{},console};vm.createContext(ctx);ctx.window=ctx;
try{vm.runInContext(src+';this.RES=window.RES',ctx)}catch(e){console.log('eval err',e.message)}
const R=ctx.RES,P=ctx.RESPLAN;
const strip=s=>(s||'').replace(/<[^>]+>/g,' ');
const rows=[];
for(const m of P.modules){const r=R[m.id];if(!r){rows.push([m.id,m.staged?'planned':'MISSING']);continue}
 const ex=r.ex||[];const code=ex.filter(e=>e.code),tests=code.reduce((a,e)=>a+e.code.tests.length,0),rub=ex.filter(e=>e.rubric).length,scr=ex.filter(e=>e.script).length,pred=ex.filter(e=>e.predict).length,ps=ex.filter(e=>e.pset).length,none=ex.filter(e=>!e.code&&!e.rubric&&!e.script&&!e.predict&&!e.pset).length;
 const lw=strip(r.lesson).split(/\s+/).filter(Boolean).length;
 const nums=(strip(r.lesson+r.example).match(/\d+(\.\d+)?\s?(ms|MB|GB|KB|s|%|bytes|pages|ns|µs)/g)||[]).length;
 rows.push([m.level,m.id,lw,ex.length,code.length,tests,scr,pred,ps,rub,none,nums,(r.reads||[]).join(',')]);}
console.log('lvl id lessonWords ex code tests script predict pset rubric selfReport quantTokens reads');
for(const x of rows)console.log(x.join('\t'));
