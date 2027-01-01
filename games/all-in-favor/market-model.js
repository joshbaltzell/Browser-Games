// A Saturday-only economy. Dollar transfers and unpaid bills are separate.
const Market = ((hotel) => {
  'use strict';

  const homes = {
    Nora: { people: ['Nora','Kit'], cash: 20, other: 34, rent: 48 },
    Len:  { people: ['Len'],        cash: 36, other: 62, rent: 32 },
    Jo:   { people: ['Jo','Sol'],   cash: 18, other: 36, rent: 52 },
    Mika: { people: ['Mika'],       cash: 14, other: 27, rent: 41 },
    Fay:  { people: ['Fay','Pip'],  cash: 12, other: 37, rent: 45 },
    Dot:  { people: ['Dot'],        cash: 32, other: 16, rent: 0 },
    Ray:  { people: ['Ray'],        cash: 32, other: 16, rent: 0 },
    Alma: { people: ['Alma'],       cash: 32, other: 18, rent: 0 }
  };
  const queue = ['Nora','Len','Jo','Mika','Fay','Dot','Ray','Alma'];
  const tenants = queue.filter(id => homes[id].rent);
  const charges = Object.fromEntries(tenants.map(id => [id,homes[id].rent]));
  Object.assign(charges,{ diner:14, grocer:12, flats:151 });
  const shops = {diner:'Dot',grocer:'Ray'};
  const helperPay = 18, reserve = 35, quote = 134;
  const votes = ['save','care','bus'];
  const sum = (items, value) => items.reduce((s,item) => s + value(item), 0);

  function run(first, second, options = {}) {
    if (!votes.includes(first) || (second !== undefined && ![...votes,'relief'].includes(second))) {
      throw new RangeError('Choose an available proposal');
    }
    const opening = Object.fromEntries(queue.map(id => [id,homes[id].cash]));
    Object.assign(opening,{diner:48, grocer:48, flats:30, outside:100000}, options.cash, {town:hotel.budget});
    const repairCost = options.repairCost ?? quote;
    if ([...Object.values(opening),repairCost].some(n=>!Number.isSafeInteger(n) || n < 0)) {
      throw new RangeError('Invalid opening amounts');
    }
    const weeks = [];
    for (const vote of second === undefined ? [first,first] : [first,first,second,second]) {
      const previous = weeks.at(-1);
      const cash = {...(previous?.cash || opening)};
      const index = weeks.length;
      const transfers = [];
      function pay(from, to, amount, kind, beneficiary) {
        if (amount === 0) return;
        if (!(to in cash) || !(from in cash) || from === to || !Number.isSafeInteger(amount) ||
            amount < 0 || cash[from] < amount) throw new Error('Invalid payment for ' + kind);
        cash[from] -= amount;
        cash[to] += amount;
        transfers.push({id:(index+1)+'-'+(transfers.length+1),from,to,amount,kind,for:beneficiary});
      }
      const bills = {};
      for (const [id,charge] of Object.entries(charges)) {
        bills[id] = { open: previous?.bills[id].left || 0, charge, aid:0, paid:0 };
      }
      function settle(id) {
        const b = bills[id];
        const due = b.open - b.aid + b.charge;
        b.paid = Math.min(due,cash[id]);
        b.left = due - b.paid;
        if (id === 'flats') pay(id,'outside',b.paid,'upkeep');
        else pay(id,'flats',b.paid,'rent');
      }

      // The second council meets before new rent falls due.
      let cost = 0;
      if (vote === 'relief') {
        const priority = [...tenants].sort((a,b) => bills[b].open - bills[a].open || (a < b ? -1 : 1));
        for (const id of priority) {
          const b = bills[id];
          b.aid = Math.min(b.open,hotel.serviceDay - cost);
          pay('town','flats',b.aid,'aid',id);
          cost += b.aid;
        }
      } else if (vote !== 'save') {
        cost = hotel.serviceDay;
        pay('town','outside',cost,vote);
      }
      for (const id of queue) pay('outside',id,homes[id].other,'other');

      const jobs = hotel.assign(vote === 'relief' ? 'save' : vote, previous?.hotel.care, options);
      for (const worker of [jobs.early,jobs.regular]) {
        if (worker) pay('outside',worker,hotel.shiftPay,'hotel',worker);
      }

      // Prepare only when expected extra gross margin covers a helper hour.
      const broken = !!previous?.broken;
      const solo = broken ? 3 : 5;
      const forecast = previous?.grocery.requests ?? queue.length;
      const offer = Math.min(3,forecast - solo) * (12 - 5) >= helperPay && cash.grocer >= helperPay;
      let pip = 'Fay';
      if (offer && vote === 'care') pip = 'School';
      else if (offer && jobs.care === 'Nora' && options.neighbor !== false) pip = 'Nora';
      const exchange = pip === 'Nora';
      const staffed = pip !== 'Fay';
      if (staffed) pay('grocer','Fay',helperPay,'helper','Fay');
      const grocery = {offer,staff:staffed,capacity:solo + (staffed ? 3 : 0),requests:queue.length,sold:[]};
      const bags = {};
      const line = queue.slice(index).concat(queue.slice(0,index));
      for (const id of line) {
        if (grocery.sold.length < grocery.capacity && cash[id] >= 12) {
          pay(id,'grocer',12,'basket');
          pay('grocer','outside',5,'produce');
          grocery.sold.push(id);
          bags[id] = 'grocer';
        } else if (cash[id] >= 16) {
          pay(id,'outside',16,'outsideBag');
          bags[id] = 'outside';
        } else bags[id] = null;
      }
      for (const id of tenants) settle(id);

      // Request lunch from the same pre-service balances. Sol's wages come later.
      const requests = line.filter(id => !['Dot','Ray'].includes(id) &&
        (id !== 'Len' || jobs.care !== 'Len') && !bills[id]?.left && cash[id] >= 14 + 8);
      const extra = Math.min(2,requests.length - 2);
      const hire = extra * (14 - 4) >= helperPay && cash.diner >= helperPay;
      const capacity = hire ? 4 : 2;
      const diner = {requests,staff:hire,capacity,sold:requests.slice(0,capacity)};
      for (const id of diner.sold) {
        pay(id,'diner',14,'lunch');
        pay('diner','outside',4,'ingredients');
      }
      if (hire) pay('diner','Jo',helperPay,'helper','Sol');

      for (const [shop,owner] of Object.entries(shops)) {
        settle(shop);
        pay(shop,owner,Math.min(12,Math.max(0,cash[shop] - 40)),'draw');
      }
      settle('flats');
      const needsRepair = index === 1 || broken;
      const repaired = needsRepair && cash.flats >= repairCost + reserve;
      if (repaired) pay('flats','outside',repairCost,'repair');
      weeks.push({
        index, vote, cost, cash, bills, transfers, hotel:jobs, bags, grocery, diner, pip, exchange,
        repaired, broken:needsRepair && !repaired, repairCost,
        arrears:sum(tenants,id=>bills[id].left)
      });
    }
    const payments = weeks.flatMap(w=>w.transfers);
    const paid = kind => sum(payments.filter(t=>t.kind === kind),t=>t.amount);
    const last = weeks.at(-1);
    const totals = {
      spent:hotel.budget-last.cash.town, hotel:paid('hotel'), local:paid('helper'), aid:paid('aid'),
      help:sum(weeks,w=>Number(w.exchange)), club:sum(weeks,w=>Number(w.hotel.care !== 'Len')),
      lunches:sum(weeks,w=>w.diner.sold.length), baskets:sum(weeks,w=>w.grocery.sold.length),
      missed:sum(weeks,w=>queue.filter(id=>!w.bags[id]).length), arrears:last.arrears,
      wages:Object.fromEntries(['Nora','Jo','Mika','Sol','Fay'].map(id=>[id,
        sum(payments.filter(t=>t.for === id && ['hotel','helper'].includes(t.kind)),t=>t.amount)]))
    };
    return {first,second,opening,weeks,totals};
  }

  return { run, homes, charges, tenants, reserve, quote };
})(typeof module !== 'undefined' ? require('./sim.js') : Hours);
if (typeof module !== 'undefined') module.exports = Market;
