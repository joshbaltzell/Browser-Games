'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const Hours = require('../sim.js');
const Market = require('../market-model.js');
const votes = ['care','bus','save'];
const sum = rows => rows.reduce((s, t) => s + t.amount, 0);

test('all 12 paths reconcile every purse, lease, city payment and receipt', () => {
  for (const first of votes) for (const second of [...votes,'relief']) {
    const run = Market.run(first,second);
    assert.deepEqual(run.weeks.slice(0,2), Market.run(first).weeks);
    assert.equal(run.weeks.length,4);
    assert.deepEqual(run,Market.run(first,second));
    const ids = new Set();
    let last = run.opening;
    let old = {};
    for (const w of run.weeks) {
      for (const t of w.transfers) {
        assert.ok(!ids.has(t.id));
        ids.add(t.id);
        assert.ok(t.from in last && t.to in last && t.from !== t.to);
        assert.ok(Number.isSafeInteger(t.amount) && t.amount > 0);
      }
      for (const [id, amount] of Object.entries(w.cash)) {
        assert.ok(Number.isSafeInteger(amount) && amount >= 0);
        const incoming = sum(w.transfers.filter(t => t.to === id));
        const outgoing = sum(w.transfers.filter(t => t.from === id));
        assert.equal(amount, last[id] + incoming - outgoing);
      }
      for (const [id,bill] of Object.entries(w.bills)) {
        assert.equal(bill.open, old[id]?.left || 0);
        assert.equal(bill.charge, Market.charges[id]);
        const rent = w.transfers.filter(t => t.from === id && ['rent','upkeep'].includes(t.kind));
        assert.equal(sum(rent),bill.paid);
        assert.equal(bill.open + bill.charge - bill.paid - bill.aid, bill.left);
        assert.ok(bill.aid <= bill.open && bill.left >= 0);
      }
      assert.equal(w.cost, last.town - w.cash.town);
      assert.ok(w.cost <= 240);
      if (w.vote !== 'relief') assert.equal(w.cost, w.vote === 'save' ? 0 : 240);
      assert.equal(Object.keys(w.bags).length,8);
      assert.ok(w.grocery.sold.length <= w.grocery.capacity);
      assert.ok(w.diner.sold.length <= w.diner.capacity);
      assert.equal(w.grocery.sold.length, w.transfers.filter(t => t.kind === 'basket').length);
      assert.equal(w.diner.sold.length, w.transfers.filter(t => t.kind === 'lunch').length);
      assert.equal(w.transfers.filter(t => t.kind === 'helper').length, +w.diner.staff + +w.grocery.staff);
      old = w.bills;
      last = w.cash;
    }
    assert.equal(run.totals.spent + last.town,960);
  }
});

test('upkeep and a hard reserve can shift a repair by a week on a one-dollar difference', () => {
  const cheap=Market.run('save','save',{repairCost:133});
  const dear=Market.run('save','save',{repairCost:134});
  assert.equal(cheap.weeks[1].cash.flats,35);
  assert.equal(cheap.weeks[1].repaired,true);
  assert.equal(dear.weeks[1].cash.flats,168);
  assert.equal(dear.weeks[1].repaired,false);
  assert.equal(cheap.totals.baskets - dear.totals.baskets,2);
  assert.equal(cheap.totals.arrears,dear.totals.arrears);
});

test('the one-day resolver carries a caregiver commitment across any change of service', () => {
  assert.equal(Hours.assign('bus','Len').regular,'Mika');
  assert.equal(Hours.assign('bus','Nora').regular,'Nora');
  assert.equal(Hours.assign('care','Len').care,'School');
});

test('hotel answers and Len’s rest agree with the original, including a midmonth switch', () => {
  for (const vote of votes) {
    const run = Market.run(vote,vote);
    const family = Hours.run(vote);
    assert.equal(run.totals.hotel, family.wages);
    assert.deepEqual(run.weeks.map(w=>w.hotel.care),family.weeks.map(w=>w.care));
  }
  const run = Market.run('care','bus');
  assert.deepEqual(run.weeks.map(w => w.hotel.care),['School','School','Len','Nora']);
  assert.deepEqual(Market.run('save','bus',{order:['Mika','Nora']}).weeks.map(w=>w.hotel.care),Array(4).fill('Nora'));
  assert.equal(Market.run('bus','bus',{earlyArrival:421}).totals.hotel,288);
  assert.throws(()=>Market.run('relief','save'));
  assert.throws(()=>Market.run('bus','invalid'));
});

test('Fay can accept only with care, with a return visit after each favor', () => {
  const base = Market.run('save','save');
  assert.deepEqual(base.weeks.map(w => w.pip),['Fay','Nora','Fay','Nora']);
  assert.equal(base.totals.help,2);
  assert.equal(base.weeks[1].grocery.capacity,8);
  assert.equal(base.weeks[0].grocery.capacity,5);
  const noHelp = Market.run('save','save',{neighbor:false});
  assert.equal(noHelp.totals.help,0);
  assert.equal(noHelp.weeks[1].grocery.capacity,5);
  const school = Market.run('care','care',{neighbor:false});
  assert.ok(school.weeks.every(w=>w.pip === 'School' && w.grocery.staff && !w.exchange));
  assert.equal(Market.run('care','care',{cash:{grocer:0}}).weeks[0].grocery.staff,false);
});

test('relief clears old household debt once and unspent appropriations stay in reserve', () => {
  const w = Market.run('care','relief').weeks[2];
  const paid = w.transfers.filter(t=>t.kind==='aid');
  assert.ok(paid.length && sum(paid)<240);
  assert.equal(sum(paid),w.cost);
  for (const t of paid) {
    assert.equal(t.from,'town');
    assert.equal(t.to,'flats');
    assert.ok(Market.homes[t.for]);
    assert.equal(t.amount,w.bills[t.for].aid);
  }
  const rich = Object.fromEntries(Object.keys(Market.homes).map(id=>[id,500]));
  assert.equal(Market.run('bus','relief',{cash:rich}).weeks[2].cost,0);
});

test('property cash and last night’s repair affect real stock and fallback shopping', () => {
  const fixed = Market.run('care','care',{repairCost:1});
  const broken = Market.run('care','care',{repairCost:10000});
  assert.equal(fixed.weeks[1].repaired,true);
  assert.equal(broken.weeks[1].repaired,false);
  assert.equal(broken.weeks[1].grocery.capacity,8);
  assert.equal(broken.weeks[2].grocery.capacity,6);
  assert.equal(fixed.weeks[2].grocery.sold.length,8);
  assert.equal(broken.weeks[2].grocery.sold.length,6);
  assert.equal(broken.weeks[2].transfers.filter(t=>t.kind==='outsideBag').length,2);
  assert.equal(fixed.weeks.flatMap(w=>w.transfers).filter(t=>t.kind==='repair').length,1);
});

test('neither owner can hire out of expected sales and lunch money reaches Sol’s home', () => {
  const cash = {grocer:0,diner:0,Nora:150,Jo:150,Mika:150,Fay:150};
  const w = Market.run('care','bus',{cash}).weeks[0];
  assert.ok(!w.diner.staff && !w.grocery.staff);
  assert.equal(w.diner.sold.length,2);
  const busy=Market.run('care','bus',{cash:{...cash,diner:50}}).weeks[0];
  assert.equal(busy.diner.staff,true);
  assert.equal(busy.diner.sold.length,4);
  assert.equal(busy.transfers.find(t=>t.from==='diner' && t.kind==='helper' && t.to==='Jo').amount,18);
});
