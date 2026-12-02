// Standalone runner for Task 2 text tests. Prints "ok <n> tests" or "FAIL <name>: <msg>".
var tests = [];
function test(name, fn) { tests.push({ name: name, fn: fn }); }
function ok(cond, msg) { if (!cond) throw new Error(msg === undefined ? 'assertion failed' : String(msg)); }

const C = require('../content.js');
test('content2: chapters', () => { ['whoPays','savingMill','oneCountry','hitBack','takingAway'].forEach(id => { const c = C.chapters[id]; ok(c && c.title && c.short && c.coach && c.takeaway && c.takeawayDetail, id); }); ok(C.chapters.yourPlan.recap.includes('{cost}') && /never set a tariff/.test(C.chapters.yourPlan.recap)); ok(C.chapters.whoPays.takeawayDetail.includes('{foreignCents}') && C.chapters.savingMill.takeawayDetail.includes('{carJobs}')); });
test('content2: promises', () => { ['foreignPays','jobsBack','factoriesHome','theyFold','treasuryBillions'].forEach(id => { const p = C.promises[id]; ok(p && p.promise && p.economists && p.howChecked, id); ['kept','partly','broken','untried'].forEach(s => ok(p.happened[s], id + '.' + s)); }); ok(/43/.test(C.promises.jobsBack.economists) && /90/.test(C.promises.foreignPays.economists)); ['kept','partly','broken','untried'].forEach(s => ok(C.promises.stamps[s], s)); });
test('content2: clarity and sources note', () => { ['tariffCost','allPrices','toggleNote','chapterYear','nextChapter','backToChapters','whatIfLead','courtLocked'].forEach(k => ok(C.clarity[k], k)); ['bar','people','jobs','trade','grain','treasury','prices'].forEach(k => ok(C.clarity.sections[k], k)); ok(/2018/.test(C.promiseSourceNote)); });
test('content2: STOP ends clauses and newlaw frees the dials', () => { const bodies = []; for (const id in C.events) for (const v in C.events[id]) bodies.push(C.events[id][v].body); ok(bodies.every(b => !/(^|\n)\s*STOP\./.test(b) && !/^STOP/.test(b)), 'no line starts with STOP'); ok(/dial|tariff/i.test(C.events.newlaw.moved.body) && /again/i.test(C.events.newlaw.none.body + C.events.newlaw.moved.body)); });
test('content2: fixed outcomes are disclosed', () => { ok(/always|no plan|every plan/i.test(C.promises.foreignPays.howChecked)); ok(/best|at most|cannot/i.test(C.promises.theyFold.howChecked)); });
test('content2: still never names the real president', () => { ok(!/trump/i.test(require('fs').readFileSync(__dirname + '/../content.js', 'utf8'))); });

var failed = 0;
tests.forEach(function (t) { try { t.fn(); } catch (e) { failed++; console.log('FAIL ' + t.name + ': ' + e.message); } });
if (failed) process.exit(1);
console.log('ok ' + tests.length + ' tests');
