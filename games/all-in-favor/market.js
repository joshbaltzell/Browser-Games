(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const {homes, tenants} = Market;
  const dialog = $('dialog'), work = $('#work');
  const mobile = matchMedia('(max-width: 820px)');
  const votes = {
    care: ['School childcare', 'Care for Kit and Pip, 7 am to 1 pm.', '$480'],
    bus: ['Earlier bus', 'Arrive before Jo’s 7 am shift.', '$480'],
    save: ['Hold the funds', 'Keep the usual bus and family care.', 'No cost'],
    relief: ['Rent relief', 'Pay old rent bills to Maple Flats.', 'Up to $480']
  };
  const labels = {
    diner:'Dot’s Diner', grocer:'Ray’s Grocery', flats:'Maple Flats', town:'Town funds',
    outside:'Outside the street', hotel:'Bellwick Hotel', directory:'The neighbors', help:'How to play',
    compare:'Two Octobers'
  };
  const owner = {diner:'Dot',grocer:'Ray',flats:'Alma'};
  const profiles = {
    Nora:['Mother and son','My phone buzzes before Mika sees the job board. Can I find someone to watch Kit in time?'],
    Fay:['Mother and daughter','Ray needs me for just one hour. If Nora watches Pip, I can take both kids later.'],
    Jo:['Sister and brother','I can open the hotel kitchen, but the bus gets there fifty minutes late. Sol picks up hours at Dot’s.'],
    Mika:['Laundry worker','I check the job board at home. When Nora has care, she usually gets there first.'],
    Len:['Kit’s grandfather','I can skip gardening club to help Nora. Just give me the next Saturday with my friends.'],
    Dot:['Diner owner','Two tables I can manage. If four groups come for lunch I can pay Sol to help.'],
    Ray:['Grocer','Everyone wants groceries. I can put out three extra baskets if Fay helps unpack.'],
    Alma:['Property owner','The flats and both shops pay me rent. I need to keep $35 in the building account for emergencies.']
  };
  const homesByPerson = {};
  for (const [id,h] of Object.entries(homes)) {
    labels[id] = h.people.join(' & ');
    for (const person of h.people) homesByPerson[person] = id;
  }
  const tile = id => '<span class="tile '+id+'" aria-hidden="true"></span>';
  const faces = ids => '<span class="faces">'+ids.map(tile).join('')+'</span>';
  const count = (n,word) => n+' '+word+(n===1?'':'s');
  const date = i => 'Oct '+(5+7*i);
  const usd = n => (n<0?'−':'')+'$'+Math.abs(n);
  const link = (id,text=labels[id]) => '<button class="text" data-open="'+id+'">'+text+'</button>';
  const total = (array,fn) => array.reduce((sum,item)=>sum+fn(item),0);
  const heading = (eyebrow,title) => '<small class="eyebrow">'+eyebrow+'</small><h2 tabindex="-1">'+title+'</h2>';
  const primary = (id,label,disabled=false) => '<button class="primary" id="'+id+'"'+(disabled?' disabled':'')+'>'+label+' <span aria-hidden="true">→</span></button>';
  const baseline = Market.run('save','save');
  let month, last, index, revealed, choice, mode;
  const week = () => month?.weeks[index];
  const allWeeks = () => mode === 'results' ? month.weeks : week() ? [week()] : [];
  const period = () => mode === 'results' ? 'October totals' : week() ? date(index)+' · Saturday' : 'Before October';

  function households() {
    const w = week();
    return Object.keys(profiles).map(id=>{
      const debt = w?.bills[id]?.left;
      const status = !w ? profiles[id][0] : debt ? usd(debt)+' rent due' : usd(w.cash[id])+' in cash';
      return '<button class="family" data-open="'+id+'">'+faces(homes[id].people)+
        '<span><b>'+labels[id]+'</b><span class="'+(debt?'debt':'')+'">'+status+'</span></span></button>';
    }).join('');
  }

  function calendar() {
    const cal = $('#calendar');
    if (mobile.matches) $('#mobileDates').append(cal);
    else $('.budget').before(cal);
    cal.innerHTML = [0,1,2,3].map(i=>'<button data-week="'+i+'" '+
      (i > revealed ? 'disabled' : '') + (i === index && mode==='week' ? ' aria-current="step"':'')+
      '>'+date(i)+'</button>').join('');
  }
  mobile.addEventListener('change',calendar);

  function show(body, focus=true) {
    const w = week(), days = allWeeks();
    $('#cash').textContent = usd(w ? w.cash.town : Hours.budget);
    $('#people').innerHTML = households();
    $('#aside-note').textContent = w ? 'Balances at close · '+date(index) : '8 households · Tap to hear their stories';
    const street = {
      diner:count(total(days,d=>d.diner.sold.length),'table'),
      grocer:count(total(days,d=>d.grocery.sold.length),'basket'),
      flats:w?.arrears ? usd(w.arrears)+' due' : 'Paid up'
    };
    $('.places').innerHTML = Object.keys(owner).map(id=>
      '<button data-open="'+id+'">'+tile(id)+'<span>'+labels[id]+
      (w ? '<em>'+street[id]+'</em>':'')+'</span></button>').join('');
    calendar();
    work.innerHTML = body;
    if (focus) {
      work.querySelector('h2').focus({preventScroll:true});
      const bottom = work.getBoundingClientRect().bottom+scrollY;
      const top = $('.desk').getBoundingClientRect().top+scrollY;
      window.scrollTo(0,Math.max(0,Math.min(top,bottom-innerHeight+16)));
    }
  }

  function ballot(half=false) {
    mode = half ? 'second' : 'first';
    choice = null;
    if (!half) {
      month = null;
      index = revealed = -1;
    } else index = 1;
    const w = week();
    const options = half ? ['care','bus','relief','save'] : ['care','bus','save'];
    const intro = half ?
      'Households owe '+link('flats',usd(w.arrears)+' in back rent')+'. '+
      (w.broken ? 'Ray’s cooler needs a repair.' : 'Alma fixed Ray’s cooler.')+' Renew or change course.' :
      'The hotel now offers shifts by phone. How should Alderbank help families get to work?';
    const cards = options.map(id=>'<button data-vote="'+id+'" aria-pressed="false">'+
      tile(id==='relief'?'flats':id)+'<span><b>'+votes[id][0]+'</b><span>'+votes[id][1]+
      '</span><strong>'+votes[id][2]+'</strong></span><i aria-hidden="true">✓</i></button>').join('');
    show(heading(half?'Council vote 2 of 2 · Oct 19 & 26':'Alderbank council · October',
      half?'The last two Saturdays':'The first two Saturdays')+
      '<p class="lead">'+intro+'</p><div class="options '+(half?'four':'')+'">'+cards+'</div>'+
      '<div class="actions"><span id="hint">'+(half ? 'Rent relief covers old balances only.' :
      'Vote again after October 12.')+'</span>'+primary('vote','Cast vote',true)+'</div>',half||!!last);
  }

  function select(id) {
    choice = id;
    for (const card of work.querySelectorAll('[data-vote]')) card.setAttribute('aria-pressed',String(card.dataset.vote===id));
    $('#vote').disabled = false;
    $('#hint').textContent = id === 'relief' ? 'Up to $240 per Saturday, unpaid rent only.' :
      id === 'save' ? 'All remaining funds stay in reserve.' : '$240 each Saturday, even if unused.';
  }

  const story = (id,who,title,copy) =>
    '<button class="story" data-open="'+id+'">'+faces(who)+'<span><b>'+title+
    '</b><span>'+copy+'</span></span><em aria-hidden="true">›</em></button>';
  function day(i) {
    mode = 'week';
    index = i;
    revealed = Math.max(revealed,i);
    const w=week(), j=w.hotel, d=w.diner, g=w.grocery;
    const food = month.weeks[i-1]?.broken ?
      (g.staff ? 'Fay helped Ray. ' : 'Ray worked alone. ')+'The broken cooler cost two spaces.' :
      w.exchange ? 'Nora watched Pip. Fay returned the favor this afternoon.' :
      w.pip==='School' ? 'With Pip at school, Fay earned $18 unpacking groceries.' :
      'Fay stayed with Pip. Ray unpacked alone.';
    const report = story('hotel',[j.regular,j.early].filter(Boolean),
      j.regular+(j.early?' and Jo':'')+' worked at the hotel',
      (j.care==='School'?'Kit went to school. ':j.care+' watched Kit. ')+
      (j.early?'Jo arrived in time for the kitchen.':'Jo’s bus arrived too late.'))+
      story('grocer',['Fay','Pip'],g.sold.length+' of 8 baskets bought locally',food)+
      story('diner',['Dot','Sol'],count(d.sold.length,'table')+' at Dot’s',
        d.staff ? 'Sol earned $18 helping Dot. '+(d.requests.length>d.sold.length?'One group missed out.':'They served everyone.') :
        'With '+count(d.requests.length,'request')+', Dot ran lunch without Sol.')+
      story('flats',['Alma'],usd(w.arrears)+' in overdue home rent',
        w.broken ? 'Alma put off the cooler repair. Ray loses two baskets next week.' :
        w.repaired ? 'Alma fixed the cooler at closing. Ray gains two spaces next Saturday.' :
        'Alma collected rent on five homes and two shops.');
    const end = i===1 && !month.second;
    show(heading(date(i)+' · '+votes[w.vote][0], 'Saturday '+(i+1)+' of 4')+
      '<div class="stories">'+report+'</div><div class="actions">'+
      link('town','Town paid '+usd(w.cost)+(w.vote==='relief'?' in relief':''))+
      primary('next',end?'Second vote':i===3?'See October totals':'Next Saturday')+'</div>');
  }
  function results() {
    mode = 'results';
    index = 3;
    const other=last||baseline;
    const value=(r,id)=>r.totals.wages[id]??r.totals[id];
    const metric=(id,title,detail,money=true)=>{
      const n = value(month,id), delta=n-value(other,id);
      const print = v=>money?usd(v):v;
      return '<button class="metric" data-metric="'+id+'" data-value="'+n+'" data-open="'+detail+'">'+
        (homesByPerson[id]?tile(id):'')+'<span>'+title+'</span><b>'+print(n)+'</b><small>'+
        (delta?(delta>0?'+':'−')+print(Math.abs(delta)):'Same')+'</small></button>';
    };
    const pay = ['Nora','Mika','Jo','Fay','Sol'].map(id=>metric(id,id,homesByPerson[id])).join('');
    const path = r=>votes[r.first][0]+' → '+votes[r.second][0];
    const compare = last?'your last vote · '+path(last):'holding the funds all month';
    show(heading('October · '+path(month),'A month on the street')+
      '<p class="lead">Compared with <b>'+compare+'</b> · '+link('compare','Trace the changes')+'</p>'+
      '<div class="report"><div><h3>Shift pay</h3>'+pay+'</div><div><h3>Street life</h3>'+
      metric('help','Care swaps','Fay',false)+metric('club','Club visits','Len',false)+
      metric('lunches','Lunch tables','diner',false)+metric('baskets','Local baskets','grocer',false)+
      metric('arrears','Unpaid rent','flats')+metric('spent','Town spent','town')+'</div></div>'+
      '<div class="actions"><button id="review">Review Saturdays</button>'+primary('again','Try another vote')+'</div>');
  }

  // The books use only the displayed week, or all four weeks on the closing page.
  const kinds = {
    aid:'Rent relief', care:'School care', bus:'Early bus', other:'Other income',
    hotel:'Hotel shift', helper:'Helper shift', basket:'Groceries', outsideBag:'Outside groceries',
    produce:'Produce', ingredients:'Ingredients', rent:'Rent', upkeep:'Building upkeep',
    lunch:'Lunch', draw:'Owner draw', repair:'Cooler repair'
  };
  const pair = (title,value) => '<div class="pair"><span>'+title+'</span><b>'+value+'</b></div>';
  const panel = body=>'<div class="paper">'+body+'</div>';
  const list = names => names.length ? names.map(id=>link(id)).join(', ') : 'None';
  function comparison() {
    const before=last||baseline;
    const first=month.weeks.findIndex((d,i)=>d.vote!==before.weeks[i].vote);
    if (first<0) return '<p>Both councils made the same decisions. Every shift, shopping trip and rent payment matched.</p>';
    const now=month.weeks[first], then=before.weeks[first];
    const cells=(label,a,b)=>pair(label,a+' → '+b);
    const paid=(run,kind)=>usd(total(run.weeks.flatMap(w=>w.transfers),t=>t.kind===kind?t.amount:0));
    const repair=run=>{
      const day=run.weeks.find(w=>w.repaired);
      return day?date(day.index):'Pending';
    };
    return '<p>The vote first changed on <b>'+date(first)+'</b>. You chose <b>'+votes[now.vote][0]+
      '</b> in place of '+votes[then.vote][0]+'. Read each row from the earlier plan to this one.</p>'+
      '<h3>That Saturday</h3>'+panel(
        cells('Watching Kit',then.hotel.care,now.hotel.care)+cells('Watching Pip',then.pip,now.pip)+
        cells('Kitchen',then.hotel.early||'Empty',now.hotel.early||'Empty')+
        cells('Laundry',then.hotel.regular,now.hotel.regular)+cells('Unpaid rent',usd(then.arrears),usd(now.arrears)))+
      '<h3>Across the whole month</h3>'+panel(
        cells(link('hotel','Hotel wages'),paid(before,'hotel'),paid(month,'hotel'))+
        cells('Local helper wages',paid(before,'helper'),paid(month,'helper'))+
        cells(link('diner','Diner sales'),paid(before,'lunch'),paid(month,'lunch'))+
        cells(link('grocer','Grocery sales'),paid(before,'basket'),paid(month,'basket'))+
        cells('Shop owner draws',paid(before,'draw'),paid(month,'draw'))+
        cells('Rent relief',paid(before,'aid'),paid(month,'aid'))+
        cells(link('flats','Cooler fixed'),repair(before),repair(month)))+
      '<p>Wages go home. Sales go into a shop’s till. An owner can take money home only after paying shop rent and keeping $40 in the till.</p>';
  }
  function book(id) {
    const days=allWeeks();
    if (!days.length) return '';
    const start = days[0].index;
    const before = start ? month.weeks[start-1].cash : month.opening;
    const final = days.at(-1);
    const lines = days.map(w=>{
      const items=w.transfers.filter(t=>t.from===id||t.to===id);
      const rows = items.map(t=>{
        const out=t.from===id, account=out?t.to:t.from;
        const other = account==='outside' ? t.kind==='hotel'?link('hotel'):'Outside' :
          id==='flats' && homes[account] ? labels[account] : link(account);
        const name = t.kind==='helper'||t.kind==='aid'?' · '+t.for:'';
        return pair(kinds[t.kind]+name+' · '+other, (out?'−':'+')+usd(t.amount));
      }).join('');
      return (days.length>1?'<h4>'+date(w.index)+'</h4>':'')+(rows||'<p>No payments.</p>');
    }).join('');
    const bill=final.bills[id];
    let debt='';
    if (bill) {
      const aid = total(days,w=>w.bills[id].aid);
      debt = '<h3>'+(id==='flats'?'Upkeep':'Rent')+'</h3>'+panel(
        pair('Carried in',usd(days[0].bills[id].open))+
        pair('New charges',usd(total(days,w=>w.bills[id].charge)))+
        (aid?pair('Town relief to building','−'+usd(aid)):'')+
        pair('Paid from this account','−'+usd(total(days,w=>w.bills[id].paid)))+
        pair('Still owed',usd(bill.left)));
    }
    return debt+'<h3>Cash book</h3>'+panel(pair('Opening cash',usd(before[id]))+
      lines+pair('Closing cash',usd(final.cash[id])));
  }
  function household(id) {
    const h=homes[id], w=week(), days=allWeeks();
    const place=Object.keys(owner).find(k=>owner[k]===id);
    const intro = '<p class="quote">“'+profiles[id][1]+'”</p>';
    const role = place ? '<p>Owns '+link(place)+'. Home and business funds are separate.</p>' :
      '<p>Rents at '+link('flats')+' for '+usd(h.rent)+' a week.</p>';
    if (!w) return intro+role+panel(pair('Available cash',usd(h.cash))+pair('Other weekly income',usd(h.other)));
    const routine = d=>{
      const j=d.hotel;
      const off = j.care==='Nora';
      const care = d.exchange?' Nora watched Pip in the morning and Fay took both children for an hour later.':'';
      switch(id) {
        case 'Nora': return (off?'Len helped last week, so Nora stayed with Kit.':
          'Nora saw the alert first and earned $72. '+(j.care==='Len'?'Len watched Kit.':'Kit went to school.'))+care;
        case 'Mika': return j.regular==='Mika'?'Nora had no care. Mika found the shift on his computer and earned $72.':
          'Nora had care and saw the mobile alert before Mika checked his computer.';
        case 'Len': return j.care==='Len'?'Len watched Kit and skipped gardening club.':
          'Len made it to gardening club while Kit was '+(off?'with Nora.':'at school.');
        case 'Jo': return (j.early?'The early bus got Jo to work for $72.':'The bus missed Jo’s 7 am start.')+
          (d.diner.staff?' Sol earned $18 at Dot’s.':' Dot didn’t hire Sol.');
        case 'Fay': return (d.grocery.staff?'Fay earned $18 at Ray’s.'+(d.pip==='School'?' Pip went to school.':''):
          'Nora was working and school care was closed. Fay stayed with Pip.')+care;
        case 'Dot': return d.diner.staff?'Dot paid Sol $18 and served four groups.':'Dot ran lunch alone for '+count(d.diner.sold.length,'group')+'.';
        case 'Ray': return 'Ray sold '+count(d.grocery.sold.length,'basket')+(d.grocery.staff?' with Fay’s help.':' on his own.');
        case 'Alma': return cooler(d);
      }
    };
    const shopping = d => (d.bags[id]==='grocer'?'Ray’s · $12':d.bags[id]?'Outside · $16':'No groceries')+
      (d.diner.sold.includes(id)?' · Lunch at Dot’s':d.diner.requests.includes(id)?' · No table left':'');
    const journal = days.map(d=>'<p><b>'+date(d.index)+'</b>  '+routine(d)+'</p><small class="trip">'+shopping(d)+'</small>').join('');
    const visits = {Nora:['Fay','Len'],Fay:['Nora','grocer'],Len:['Nora','diner'],Jo:['hotel','diner'],Mika:['Nora','hotel']};
    return journal+role+(visits[id]?'<p>Connected to '+list(visits[id])+'</p>':'')+book(id);
  }

  function cooler(w) {
    if (w.repaired) return 'Alma paid '+usd(w.repairCost)+' to fix the cooler at closing. Capacity returns next Saturday.';
    if (w.broken) return 'Alma needs '+usd(w.repairCost+Market.reserve)+' for the cooler and reserve. She has '+usd(w.cash.flats)+'. Ray loses two baskets next Saturday.';
    return w.index===0?'The cooler is running.':'The cooler is working again.';
  }
  function business(id) {
    const w=week(), days=allWeeks(), dot=id==='diner';
    const intro = {
      flats:'I collect rent from five homes and two shops. I pay $151 for upkeep every week and protect a $35 reserve.',
      diner:'I can serve two groups. Four lunch orders cover an extra pair of hands. I’d love to give Sol the hour.',
      grocer:'I can unpack five baskets myself. Another three would cover Fay’s hour, if she can arrange care.'
    };
    let body='<p>Owned by '+link(owner[id])+'</p>';
    if (!w) return body+'<p class="quote">“'+intro[id]+'”</p>'+
      (id==='flats'?'<h3>Households</h3>'+list(tenants):
        '<p>Shop rent is '+usd(Market.charges[id])+' a week at '+link('flats')+'.</p>');
    if (id==='flats') {
      body+='<p>'+cooler(w)+'</p><h3>Rent still due · '+date(index)+'</h3>'+
        panel([...tenants,'diner','grocer'].map(t=>pair(link(t),usd(w.bills[t].left))).join(''))+
        '<p>Relief goes directly to the building. It reduces a household’s old rent bill.</p>';
    } else {
      const shop=d=>dot?d.diner:d.grocery;
      const volume=total(days,d=>shop(d).sold.length);
      const draws=total(days,d=>total(d.transfers,t=>t.from===id && t.kind==='draw'?t.amount:0));
      body+=panel(pair(dot?'Lunch groups':'Baskets sold',volume)+pair('Sales',usd(volume*(dot?14:12)))+
        pair('Paid to owner',usd(draws)))+
        (dot?'<p>Each $14 lunch costs $4 in ingredients. With four requests, the two extra tables cover '+link('Jo','Sol’s')+' $18 hour. Households need to be current on rent and keep $8 after lunch.</p>':
        '<p>Each $12 basket costs $5 in produce. '+link('Fay')+' can unpack three extra baskets for $18. A broken cooler costs two spaces until '+link('flats','Alma pays for a repair')+'.</p>');
      body+=days.map(d=>{
        const s=shop(d);
        const lost=dot?s.requests.filter(h=>!s.sold.includes(h)):Object.keys(d.bags).filter(h=>d.bags[h]==='outside');
        return '<h4>'+date(d.index)+' · '+s.sold.length+' of '+s.capacity+(dot?' tables':' baskets')+'</h4>'+
          '<p>'+list(s.sold)+'</p>'+(lost.length?'<p>'+(dot?'No table left':'Bought outside for $16')+' · '+list(lost)+'</p>':'');
      }).join('');
      body+='<p>First place rotates each Saturday. After paying '+link('flats','shop rent')+', the owner can take up to $12 while keeping $40 in the till.</p>';
    }
    return body+book(id);
  }
  function details(id) {
    const days=allWeeks();
    if (id==='compare') return comparison();
    if (id==='directory') return '<div class="directory">'+households()+'</div>';
    if (id==='help') return '<p>Guide Alderbank for four Saturdays. Tap a storefront or a household, choose how to spend the town’s $960, then vote again halfway through the month.</p>'+
      '<h3>Follow the money</h3><p>Watch who gets a shift, who can buy locally and who owes rent. Tap a name in a cash book to switch accounts. The dates let you revisit past Saturdays.</p>'+
      '<p>Each household shares cash. Other income covers work outside this street. Shops and the building keep separate accounts. These fictional amounts illustrate choices in this model.</p>'+
      '<h3>Compare two Octobers</h3><p>Your first comparison uses a month with no town spending. Try another vote to compare with the last completed month. Reloading resets both.</p>';
    if (id==='town') return '<p>The town starts with $960. Each service costs $240 per Saturday, even for an unused place. Rent relief pays the largest old household bills first, up to $240 a week.</p>'+
      (days.length?days.map(d=>pair(date(d.index)+' · '+votes[d.vote][0],usd(d.cost))).join('')+book(id):'');
    if (id==='hotel') return '<p>Only '+link('Jo','Jo')+' can open the kitchen at 7 am. The regular bus arrives at 7:50. The early bus arrives at 6:50.</p>'+
      '<p>'+link('Nora','Nora')+' gets the laundry alert on her phone before '+link('Mika')+' checks the board. She can take the 8 am shift if Kit goes to school or '+link('Len')+' can help. Len needs a week off after helping. Each shift pays $72.</p>'+
      days.map(d=>panel(pair(date(d.index)+' · Laundry',d.hotel.regular)+pair('Kitchen',d.hotel.early||'Unfilled')+pair('Watching Kit',d.hotel.care))).join('');
    return homes[id]?household(id):business(id);
  }

  const history = [];
  function open(id) {
    const art = homes[id]?faces(homes[id].people):owner[id]?tile(id):'';
    $('#details').innerHTML = '<div class="subject">'+art+'<h2 id="title">'+labels[id]+'</h2></div>'+details(id);
    $('#when').textContent = period();
    $('#back').hidden = history.length<2;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop=0;
    $('#close').focus({preventScroll:true});
  }
  dialog.addEventListener('click',e=>{
    if (e.target===dialog && (e.clientX < dialog.getBoundingClientRect().left ||
      e.clientX > dialog.getBoundingClientRect().right ||
      e.clientY < dialog.getBoundingClientRect().top || e.clientY > dialog.getBoundingClientRect().bottom)) dialog.close();
  });
  document.addEventListener('click',e=>{
    const btn=e.target.closest('button');
    if (!btn || btn.disabled) return;
    const data=btn.dataset;
    if (data.open) {
      if (!dialog.open) {
        history.length=0;
        btn.focus({preventScroll:true});
      }
      history.push(data.open);
      open(data.open);
    } else if (data.week !== undefined) day(Number(data.week));
    else if (data.vote) select(data.vote);
    else switch(btn.id) {
      case 'close': dialog.close(); break;
      case 'back': history.pop(); open(history.at(-1)); break;
      case 'vote':
        if (mode==='first') {
          month=Market.run(choice);
          day(0);
        } else {
          month=Market.run(month.first,choice);
          day(2);
        }
        break;
      case 'next':
        if (index===1 && !month.second) ballot(true);
        else if (index===3) results();
        else day(index+1);
        break;
      case 'review': day(0); break;
      case 'again': last=month; ballot(); break;
    }
  });
  ballot();
})();
