global.PARAMS=undefined;const P=require('./game/params.js'),Sim=require('./game/sim.js'),Flow=require('./game/flow.js');
const f=(x,d=2)=>(+x).toFixed(d);const K=P.PRODUCT_KEYS;
const pol=o=>{const p=Sim.zeroPolicy();for(const k in o)p[k]={rate:o[k][0],target:o[k][1]};return p;};
const ALL=r=>({steel:[r,'all'],cars:[r,'all'],electronics:[r,'all'],clothing:[r,'all']});
function play(s){const g=Flow.newGame();for(let y=1;y<=8;y++){const e=Flow.currentEvent(g);const c=s.choices[e.id];if(c&&e.choices.includes(c))Flow.choose(g,c);const p=s.dials(y);if(p)for(const k of K)Flow.setDial(g,k,p[k].rate,p[k].target);Flow.nextYear(g);}return g;}
const S={FREE:{dials:()=>pol({}),choices:{surge:'decline',eastmark:'hold',farmaid:'refuse',election:'keep'}},
FORT:{dials:()=>pol(ALL(.5)),choices:{surge:'protect',eastmark:'hold',farmaid:'pay',election:'keep'}},
FORTNOAID:{dials:()=>pol(ALL(.5)),choices:{surge:'protect',eastmark:'hold',farmaid:'refuse',election:'keep'}},
STEEL:{dials:y=>y>=2?pol({steel:[.25,'all']}):pol({}),choices:{surge:'protect',eastmark:'hold',farmaid:'refuse',election:'keep'}},
DEAL:{dials:y=>y<=2?pol({steel:[.25,'east'],cars:[.25,'east'],electronics:[.25,'east'],clothing:[.25,'east']}):null,choices:{surge:'decline',eastmark:'deal',farmaid:'refuse',election:'keep'}},
MILD:{dials:()=>pol(ALL(.1)),choices:{surge:'decline',eastmark:'hold',farmaid:'refuse',election:'keep'}}};
for(const n in S){const g=play(S[n]),R=g.sim.history;const m=fn=>R.reduce((a,r)=>a+fn(r),0)/R.length,mn=fn=>Math.min(...R.map(fn));
console.log(n.padEnd(10),'steel mean',f(m(r=>r.effect.jobs.steel)),'min',f(mn(r=>r.effect.jobs.steel)),'| cars min',f(mn(r=>r.effect.jobs.cars)),'statuses',[...new Set(R.map(r=>r.households.carworker.status))].join(','),'| farm unpaid yrs',R.filter(r=>r.effect.farmLoss-r.aid>1).length,'paid yrs',R.filter(r=>r.aid>0).length,'| shopper net%',f(m(r=>(r.households.shopper.tariffPart-r.economy.returned))/32000*100),'| squeeze mean',f(m(r=>r.economy.squeeze),0),'| gdp mean',f(m(r=>r.economy.gdpPct),3),'shop min',f(mn(r=>r.economy.shopJobs),0),'| jobsNet(steel yrs)',(()=>{const T=R.filter(r=>r.policy.steel.rate>0);return T.length?f(T.reduce((a,r)=>a+r.effect.jobs.steel+r.effect.jobs.cars+r.economy.shopJobs,0)/T.length):'n/a'})(),'| elec last',f(R[7].effect.jobs.electronics),R[7].actual.prod.electronics.grown?'G':'');}
