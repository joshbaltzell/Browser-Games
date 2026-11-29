// Standalone runner for the content tests. The orchestrator merges these into check.js.
const tests = [];
const test = (name, fn) => tests.push([name, fn]);
const ok = (c, m) => { if (!c) throw new Error(m || 'assertion failed'); };
const near = (a, b, e) => { if (!(Math.abs(a - b) <= (e === undefined ? 1e-9 : e))) throw new Error(a + ' !~ ' + b); };

const C = require('../content.js');
test('content: every event variant has text and choice labels', () => { const need = {'pitch.main':[], 'surge.main':['protect','decline'], 'eastmark.standoff':['hold','deal'], 'eastmark.warning':[], 'eastmark.calm':[], 'farmaid.hit':['pay','refuse'], 'farmaid.harvest':[], 'court.struck':[], 'court.nothing':[], 'newlaw.moved':[], 'newlaw.none':[], 'election.main':['keep','drop'], 'final.main':[]}; for (const k in need) { const [id, v] = k.split('.'); const e = C.events[id][v]; ok(e && e.title && e.body && e.teach, k); need[k].forEach(c => ok(e.choices[c], k + ' ' + c)); } });
test('content: every economist reason key has good and bad lines', () => { const keys = {freeTrader:['cost','retal','protection','clean'], strategist:['steelSecure','deal','tooCostly','retal','noIndustry'], labor:['layoffs','steelTown','farm','squeeze','clean'], hawk:['revenue','squeeze','refunds','clean'], realist:['retal','flipflop','messyUnwind','clean']}; for (const a in keys) keys[a].forEach(k => ok(C.economists[a].lines[k].good && C.economists[a].lines[k].bad, a + '.' + k)); });
test('content: lessons, grades and sources', () => { ['passThrough','domesticFollow','downstream','diversion','retaliation','removal','refunds','surge','calm'].forEach(k => ok(C.lessons[k], k)); 'ABCDF'.split('').forEach(g => ok(C.consensus[g], g)); ok(C.sources.length >= 10 && C.sources.every(s => /^https?:\/\//.test(s.url))); });
test('content: every image path exists', () => { const fs = require('fs'), path = require('path'); const imgs = JSON.stringify(C).match(/assets\/[a-z-]+\.jpg/g); ok(imgs.length >= 17); imgs.forEach(p => ok(fs.existsSync(path.join(__dirname, '..', p)), p)); });
test('content: grades are labelled as judgment calls', () => { ok(/judg/i.test(C.gradeNote)); ['consensus','freeTrader','strategist','labor','hawk','realist'].forEach(k => ok(C.howGraded[k], k)); });
test('content: never names the real president', () => { ok(!/trump/i.test(require('fs').readFileSync(__dirname + '/../content.js', 'utf8'))); });

let n = 0, failed = 0;
for (const [name, fn] of tests) { try { fn(); n++; } catch (e) { failed++; console.log('FAIL ' + name + ': ' + e.message); } }
if (failed) process.exit(1);
console.log('ok ' + n + ' tests');
