'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const Hours = require('../sim.js');

for (const [vote, shifts, wages, club, balance] of [
  ['save', { Nora: 2, Mika: 2, Jo: 0 }, 288, 2, 960],
  ['care', { Nora: 4, Mika: 0, Jo: 0 }, 288, 4, 0],
  ['bus',  { Nora: 2, Mika: 2, Jo: 4 }, 576, 2, 0]
]) {
  test(vote + ' reconciles four weeks of hiring, unpaid care and spending', () => {
    const run = Hours.run(vote);
    assert.deepEqual(run.shifts, shifts);
    assert.equal(run.weeks.length, 4);
    assert.equal(run.wages, wages);
    assert.equal(run.club, club);
    assert.equal(run.funds, balance);
    assert.equal(run.spent + balance, 960);
    for (const w of run.weeks) {
      const hired = [w.early, w.regular].filter(Boolean);
      assert.equal(new Set(hired).size, hired.length);
      assert.equal(w.cost, vote === 'save' ? 0 : 240);
      assert.equal(w.early, vote === 'bus' ? 'Jo' : null);
      assert.equal(w.care === 'Nora', w.regular !== 'Nora');
    }
  });
}

test('Len starts rested, takes alternate weeks off and resets on replay', () => {
  const run = Hours.run('save');
  assert.deepEqual(run.weeks.map(w => w.care), ['Len','Nora','Len','Nora']);
  assert.deepEqual(run.weeks.map(w => w.regular), ['Nora','Mika','Nora','Mika']);
  Hours.run('care');
  assert.deepEqual(Hours.run('save'), run);
});

test('the funded school frees Len on every Saturday', () => {
  const run = Hours.run('care');
  assert.deepEqual(run.weeks.map(w => w.care), Array(4).fill('School'));
  assert.deepEqual(run.weeks.map(w => w.funds), [720,480,240,0]);
});

test('earliest feasible applicant wins and unused public care still costs money', () => {
  const run = Hours.run('care', { order: ['Mika', 'Nora'] });
  assert.deepEqual(run.shifts, { Nora: 0, Mika: 4, Jo: 0 });
  assert.deepEqual(run.weeks.map(w => w.care), Array(4).fill('Nora'));
  assert.equal(run.spent, 960);
  assert.equal(run.wages, 288);
  assert.equal(run.club, 4);
});

test('an extra bus that arrives one minute late cannot fill the shift', () => {
  assert.equal(Hours.run('bus', { earlyArrival: 421 }).shifts.Jo, 0);
  assert.equal(Hours.run('bus', { earlyArrival: 420 }).shifts.Jo, 4);
});

test('pickup time must fit inside school hours', () => {
  assert.equal(Hours.run('care', { pickup: 780 }).shifts.Nora, 4);
  assert.equal(Hours.run('care', { pickup: 781 }).shifts.Nora, 2);
});

test('no vote is different from voting to keep the money', () => {
  assert.throws(() => Hours.run(null), /vote/);
});
