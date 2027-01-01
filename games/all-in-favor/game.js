(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const sheet = $('#sheet'), dialog = $('dialog'), detail = $('#detail');
  const { budget, serviceDay, shiftPay, saturdays } = Hours;
  const votes = {
    care: { title: 'Saturday childcare', text: 'Care at school, 7 am to 1 pm.' },
    bus: { title: 'Earlier bus', text: 'Reach Bellwick by 6:50 am.' },
    save: { title: 'Keep the funds', text: 'Leave the budget in reserve.' }
  };
  const people = {
    Nora: ['Kit’s mother', '“The hotel sends shifts to my phone now. I see them right away, but I still need someone to watch Kit.”'],
    Kit: ['Nora’s son', '“Mum makes pancakes. Grandpa lets me water his tomatoes. I wonder who’s at school on Saturdays?”'],
    Len: ['Kit’s grandfather', '“I love my mornings with Kit. But if I miss gardening club one week, I need the next one to catch up.”'],
    Jo: ['Early shift applicant', '“I’m the only one trained to open the hotel kitchen. My shift starts at 7 am. The bus gets there fifty minutes late.”'],
    Mika: ['Hotel shift worker', '“I check the hotel board on my computer. Nora gets the alert first, so I usually work the Saturdays she can’t.”']
  };
  const paths = {
    cup: '<path d="M3 9h14v5a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zM17 10h2a3 3 0 0 1 0 6h-2M6 3v2m4-2v2m4-2v2"/>',
    bus: '<rect x="4" y="3" width="16" height="16" rx="4"/><path d="M4 12h16M4.5 6h15M7 19v2m10-2v2M8 15.5h.25m7.5 0H16"/>',
    school: '<path d="M2 10 12 3l10 7m-18 0v11h16V10M10 21v-6h4v6"/><circle cx="12" cy="10" r="1.4"/>',
    help: '<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 4 2.8q-1 .4-1 2M12 17h.01"/>',
    mute: '<path d="M3 9h4l5-5v16l-5-5H3zM17 10l5 5m0-5-5 5"/>',
    sound: '<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    vote: '<path d="M5 11H4l-2 5v5h20v-5l-2-5h-1M2 16h20M6 13V3h12v10M4 13h16M9 8l2 2 4-4"/>',
    coins: '<ellipse cx="9" cy="6" rx="7" ry="3"/><path d="M2 6v9c0 2 3 3 7 3M2 10c0 2 3 3 6 3M16 6v3"/><circle cx="16" cy="15" r="6"/>',
    talk: '<path d="M5 18 3 22l6-2h8a5 5 0 0 0 5-5V9a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v5q0 3 3 4Z"/><path d="M7 12h.1M12 12h.1m5 0h.1"/>',
    arrow: '<path d="M3 12h18m-7-7 7 7-7 7"/>',
    check: '<path d="m4 12 5 5L20 6" stroke-width="3"/>',
    replay: '<path d="M4 4v6h6M4 10a8.5 8.5 0 1 1 1 7"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 11h18M8 15h2m4 0h2"/>'
  };
  const icon = name => '<svg viewBox="0 0 24 24" aria-hidden="true">' + paths[name] + '</svg>';
  document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
  const art = id => '<span aria-hidden="true" class="art ' + id + '"></span>';
  const face = id => '<span class="face">' + art(id) + '</span>';
  const button = (id, label, symbol) => '<button class="action" id="' + id + '">' + icon(symbol) + label + '</button>';
  const title = (kicker, heading) => '<div class="eyebrow">' + kicker + '</div><h2 tabindex="-1">' + heading + '</h2>';
  const portraitList = attr => Object.keys(people).map(name =>
    '<button data-' + attr + '="' + name + '">' + face(name) + '<span>' + name + '</span></button>').join('');

  let run, previous, target, selection, week, revealed, receipt;
  let audio, sound = false;
  function chime(notes) {
    if (!sound) return;
    notes.forEach((frequency, i) => {
      const tone = audio.createOscillator(), volume = audio.createGain();
      const t = audio.currentTime + i * 0.095;
      tone.frequency.value = frequency;
      volume.gain.setValueAtTime(0, t);
      volume.gain.linearRampToValueAtTime(0.055, t + 0.012);
      volume.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
      tone.connect(volume).connect(audio.destination);
      tone.start(t);
      tone.stop(t + 0.52);
    });
  }

  function showSheet(html, announcement) {
    sheet.innerHTML = html;
    sheet.scrollTop = 0;
    if (announcement) {
      sheet.querySelector('h2').focus({preventScroll:true});
      $('#status').textContent = announcement;
      if (matchMedia('(max-width: 900px), (aspect-ratio < 11/10)').matches) {
        window.scrollTo(0, Math.max(0, sheet.offsetTop + sheet.offsetHeight - window.innerHeight));
      }
    }
  }

  function updateNeighbors() {
    $('#roster-label').textContent = run ? 'Check in on residents' : 'Meet the residents';
    $('#neighbors').innerHTML = portraitList('person');
    for (const btn of $('#neighbors').children) {
      const name = btn.dataset.person;
      if (name === target) btn.classList.add('pinned');
      if (!run) continue;
      const w = run.weeks[week];
      const routine = receipt ? monthNote(name) : dayNote(name, w);
      btn.title = routine;
      const tag = document.createElement('small');
      const atWork = [w.early,w.regular].includes(name);
      tag.textContent = receipt ? monthCount(name) : atWork ? 'Hotel'
        : name === 'Len' ? w.care === 'Len' ? 'With Kit' : 'Club'
        : name === 'Kit' ? w.care === 'School' ? 'School' : 'With ' + w.care
        : name === 'Nora' ? 'With Kit' : 'Home';
      btn.append(tag);
    }
  }

  function ballot() {
    run = selection = target = null;
    receipt = false;
    week = revealed = 0;
    updateNeighbors();
    const rows = Object.entries(votes).map(([id,v]) =>
      '<input class="sr" type="radio" name="proposal" id="choose-' + id + '" value="' + id + '">' +
      '<label for="choose-' + id + '">' + art(id) +
        '<span><strong>' + v.title + '</strong><span class="description">' + v.text + '</span>' +
        '<b>' + (id === 'save' ? 'No spending' : '$' + serviceDay + ' per Saturday') + '</b></span>' +
        '<span class="radio">' + icon('check') + '</span></label>').join('');
    showSheet('<div class="page ballot">' + title('Alderbank council', 'The Saturday vote') +
      '<p class="intro">The Bellwick Hotel now offers shifts by phone. How should Alderbank help its residents?</p>' +
      '<div class="funds"><span>' + icon('coins') + 'Town budget</span><b>$' + budget + '</b><span>4 Saturdays</span></div>' +
      '<fieldset><legend class="sr">Choose one proposal</legend>' + rows + '</fieldset>' +
      '<button id="hear" class="link">' + icon('talk') + 'Hear from the residents</button>' +
      '<button class="action" id="review" disabled>' + icon('vote') + 'Cast your vote</button></div>',
      previous ? 'Choose another proposal to compare the same four Saturdays.' : '');
  }

  function select(vote) {
    selection = vote;
    $('#choose-' + vote).checked = true;
    $('#review').disabled = false;
    chime([523]);
  }

  function openDetail(heading, content) {
    detail.innerHTML = '<h2 id="detail-title">' + heading + '</h2>' + content;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    $('#close').focus({preventScroll:true});
  }

  function confirmVote() {
    target = null;
    openDetail(votes[selection].title,
      '<p>' + (selection === 'save' ? 'All $960 will stay in reserve.' : 'Four Saturdays at $240 will use the full $960.') +
      ' Your vote lasts all month.</p><h3>Who do you hope to help?</h3>' +
      '<p>Pick someone to follow through October.</p><div class="picks">' + portraitList('target') +
      '</div>' + button('confirm', 'Confirm vote', 'vote'));
    $('#confirm').disabled = true;
  }

  function place(id) {
    if (id === 'diner') {
      const requests = ['Nora','Len','Jo'].map(name =>
        '<button class="request" data-person="' + name + '">' + face(name) +
        '<span><b>' + name + '</b> ' + people[name][1] + '</span></button>').join('');
      openDetail('Breakfast at Dot’s', '<img class="breakfast" src="assets/dots.webp" alt="Nora waves to Kit and Len at the bus stop.">' +
        (run ? '<p>What the residents asked for at the meeting</p>' : '') + requests +
        '<button class="link" data-person="Mika">Who covers Nora’s shifts? ' + icon('arrow') + '</button>');
      return;
    }
    const isBus = id === 'bus';
    const vote = isBus ? 'bus' : 'care';
    const info = isBus
      ? '<h3>Alderbank to Bellwick</h3><p>The regular bus reaches the hotel at <b>7:50 am</b>. The extra bus gets there at <b>6:50 am</b>, in time for Jo’s 7 am shift.</p><p>Only Jo can open the kitchen. Nora and Mika can both reach the 8 am shift on the regular bus.</p>'
      : '<h3>Saturday hours</h3><p>The school can watch Kit from <b>7 am to 1 pm</b>. Nora can make the regular bus after drop-off and return by 12:40 pm.</p><p>Without the room, she needs Len’s help. He won’t miss gardening club twice in a row.</p>';
    const action = run ? '<p class="policy">' + (vote === run.vote ? 'Funded' : 'Unfunded') + ' this month</p>' :
      '<button class="action" data-select="' + vote + '">Select this proposal ' + icon('arrow') + '</button>';
    openDetail(votes[vote].title, art(vote) + info + '<p>$240 each Saturday · $960 for October</p>' + action);
  }

  // Pick the next line for an experience only after it actually happens.
  // A week can be revisited without advancing anyone's story.
  const diaries = {
    Nora: {
      School: ['My phone buzzed first. I dropped Kit at school and made the eight o’clock shift.',
        'Kit ran right in today. I got to the hotel ten minutes early.',
        'Another shift! I can finally count on my Saturday wages.',
        'I worked every Saturday. Dad didn’t have to miss a single club meeting.'],
      Len: ['Dad took Kit so I could catch the bus. He missed gardening club.',
        'Dad offered again. I took the shift and left him my garden gloves.'],
      Nora: ['Dad had Kit last week. I let the alert go by and made pancakes.',
        'Dad’s back at his club. Kit and I waved to Mika on the bus.']
    },
    Len: {
      School: ['Kit went to school. I got to help plant the garlic at the club.',
        'Another free morning. I promised to tend the seedlings next week.',
        'I kept my promise. Kit came home from school to a pot of sprouts.',
        'First full month at the club in ages. I saved a patch for Kit.'],
      Len: ['I missed gardening club, but Kit and I planted a tomato together.',
        'My turn to watch Kit again. He remembered which pot was his.'],
      Nora: ['Nora kept Kit today. I caught up with the club over coffee.',
        'Back at the club! I brought a picture of Kit’s seedling.']
    },
    Kit: {
      School: ['We painted at school. Mum came to get me at 12:40.',
        'I drew a big red bus at school and showed Mum at pickup.',
        'My school friends and I built a bus out of chairs.',
        'Mum put all four of my Saturday pictures on the fridge.'],
      Len: ['Grandpa let me plant a tomato while Mum worked.',
        'Grandpa and I checked our tomato. It’s got two little leaves!'],
      Nora: ['Mum stayed home with me. We made pancakes!',
        'Mum and I went to Dot’s. We got a seat by the bus stop.']
    },
    Jo: {
      hired: ['The early bus got me there at 6:50. I opened the kitchen at seven.',
        'My second early run. I had the coffee ready before breakfast.',
        'The driver knows my stop now. Another morning in the kitchen.',
        'Four opening shifts this month, all because of that bus.'],
      missed: ['The first bus arrives at 7:50. I need to be there by seven.',
        'The kitchen shift came up again. Still no way to get there.',
        'I checked the timetable at Dot’s. Still fifty minutes too late.',
        'Every Saturday the hotel needed me. I couldn’t get there for any of them.']
    },
    Mika: {
      hired: ['Nora couldn’t go. I found the shift on my computer and took the bus.',
        'Another opening on the board. I got four more hours in the laundry.'],
      missed: ['By the time I checked the board, Nora had the shift.',
        'Nora got there first again. I wish I could get those phone alerts.',
        'Another blank square on my work calendar. Nora had care again.',
        'I used to cover for Nora. This month I didn’t get a single Saturday.']
    }
  };
  function dayNote(name, w) {
    const experience = day => {
      if (name === 'Mika' || name === 'Jo') return [day.regular, day.early].includes(name) ? 'hired' : 'missed';
      return day.care;
    };
    const key = experience(w);
    const before = run.weeks.slice(0, week).filter(day => experience(day) === key).length;
    const lines = diaries[name][key];
    return lines[before % lines.length];
  }

  const times = (n, unit) => n + ' ' + unit + (n === 1 ? '' : 's');
  const clubVisits = result => times(result.club, 'club visit');
  const schoolDays = result => result.weeks.filter(w => w.care === 'School').length;
  const monthCount = name => name === 'Kit' ? times(schoolDays(run),'class day')
    : name === 'Len' ? clubVisits(run) : times(run.shifts[name], 'shift');
  function monthNote(name) {
    if (name === 'Len') return run.club === saturdays ? 'School care gave Len every Saturday at gardening club.' :
      'Len made ' + clubVisits(run) + ' and watched Kit on ' + times(saturdays - run.club, 'Saturday') + '.';
    if (name === 'Kit') return schoolDays(run) ? 'Kit spent all four mornings at school. Nora picked him up after work.'
      : 'Kit alternated between mornings with Len and mornings with Nora.';
    const why = {
      Mika: run.shifts.Mika ? 'Nora couldn’t take those shifts.' : 'Nora could accept every alert.',
      Nora: schoolDays(run) ? 'School care covered every shift.' : 'Len helped every other week.',
      Jo: run.shifts.Jo ? 'The early bus arrived in time.' : 'The regular bus arrived too late.'
    };
    return name + ' earned $' + run.shifts[name] * shiftPay + ' at the hotel. ' + why[name];
  }

  function resident(name) {
    let body = '<p class="quote">' + people[name][1] + '</p>';
    if (run) body = receipt ? '<p>' + monthNote(name) + '</p>' :
      '<h3>Saturday ' + (week + 1) + '</h3><p class="quote">“' + dayNote(name, run.weeks[week]) + '”</p>';
    openDetail(name, face(name) + '<h3>' + people[name][0] + '</h3>' + body +
      '<button class="link" data-place="diner">' + icon('cup') + 'Visit Dot’s Diner</button>');
  }

  function row(symbol, label, main, text) {
    return '<div class="event">' + icon(symbol) + '<div><span>' + label + '</span><strong>' +
      main + '</strong><p>' + text + '</p></div></div>';
  }

  function saturday(index) {
    week = index;
    revealed = Math.max(week, revealed);
    receipt = false;
    updateNeighbors();
    const w = run.weeks[week];
    const dates = run.weeks.map((_,i) =>
      '<button data-week="' + (i+1) + '" ' + (i > revealed ? 'disabled' : '') +
      (week === i ? ' aria-current="step"' : '') + '>Oct ' + (5 + i*7) + '</button>').join('');
    const school = w.care === 'School';
    const caregiver = school ? 'School care' : 'Home with ' + w.care;
    const dayPay = (w.early ? 2 : 1) * shiftPay;
    showSheet('<div class="page saturday">' + title(votes[run.vote].title, 'Saturday ' + (week+1) + ' of 4') +
      '<div class="dates" aria-label="Past Saturdays">' + dates + '</div>' +
      '<button class="request featured" data-person="' + target + '">' + face(target) +
      '<span><b>' + target + '</b> “' + dayNote(target, w) + '”</span></button>' +
      '<div class="events">' +
      row('school','Kit’s morning', caregiver, w.care === 'Len' ? 'Len missed gardening club.' : 'Len went to gardening club.') +
      row('bus','7 am · Kitchen', w.early ? w.early + ' earned $' + shiftPay : 'Shift unfilled', w.early ? 'Jo rode the early bus, arriving at 6:50.' : 'Jo’s bus was 50 minutes too late.') +
      row('calendar','8 am · Laundry', w.regular + ' earned $' + shiftPay, w.regular === 'Mika' ?
        'Mika took the bus. Nora had no childcare.' : 'Nora got the alert first and rode the regular bus.') +
      '</div><div class="day-bill"><span>Hotel wages today <b>$' + dayPay + '</b></span>' +
      '<span>Town paid <b>$' + w.cost + '</b> · Left <b>$' + w.funds + '</b></span></div>' +
      button('next', week + 1 === saturdays ? 'See the month’s results' : 'Next Saturday', 'arrow') +
      '</div>', 'Saturday ' + (week + 1) + '. ' + caregiver + '. Laundry shift for ' + w.regular + '.');
    chime([392, 523, 659]);
  }

  function difference(n, dollars) {
    return '<small class="delta">' + (n === 0 ? 'No change' : (n > 0 ? '+' : '−') +
      (dollars ? '$' : '') + Math.abs(n)) + '</small>';
  }
  function results() {
    receipt = true;
    updateNeighbors();
    const compare = previous || Hours.run('save');
    const showDiff = previous || run.vote !== 'save';
    const change = (value, prior, money) => showDiff ? difference(value-prior, money) : '';
    const jobs = ['Nora', 'Mika', 'Jo'];
    const metric = (name, result) => name === 'Len' ? result.club : name === 'Kit' ?
      schoolDays(result) : result.shifts[name] * shiftPay;
    const rows = [...jobs,'Len','Kit'].map(name => {
      const pay = jobs.includes(name);
      const value = metric(name, run);
      return '<button class="person-row" data-person="' + name + '">' + face(name) +
        '<b>' + name + '</b><span>' + (pay ? monthCount(name) : name === 'Len' ? 'Club visits' : 'School days') +
        '</span><strong>' + (pay ? '$' : '') + value + '</strong>' + change(value, metric(name,compare), pay) + '</button>';
    }).join('');
    const note = previous ? votes[previous.vote].title : '';
    const line = (label, key) => '<div><span>' + label + '</span><b>$' + run[key] + '</b>' +
      change(run[key], compare[key], true) + '</div>';
    showSheet('<div class="page" id="receipt">' + title('October · ' + votes[run.vote].title, 'Four Saturdays later') +
      '<p class="intro">' + monthNote(target) + '</p>' +
      '<p class="compare">' + (previous ? 'Compared with last vote · ' + note :
        showDiff ? 'Compared with keeping the funds' : 'Keeping the funds · October totals') + '</p>' +
      '<div class="people-summary">' + rows + '</div><div class="totals">' +
      line('Hotel wages', 'wages') + line('Town spending','spent') + line('Funds left','funds') +
      '</div><button class="link" id="rewind">Review Saturdays</button>' +
      button('again', 'Try another vote', 'replay') + '</div>', 'October results. ' + monthNote(target));
    chime([392,494,587,784]);
  }

  function help() {
    openDetail('Four Saturdays', '<p>One month, five residents and one council vote. Tap a place or a portrait to learn what’s at stake.</p>' +
      '<h3>How hiring works</h3><p>The hotel offers two four-hour shifts at $18 an hour. Jo can open the kitchen. Nora and Mika compete for laundry. The first person who can get there and arrange care gets the job.</p>' +
      '<h3>Follow the month</h3><p>Choose a proposal and someone to follow. Advance one Saturday at a time, then try a different vote. The town pays $240 per service day, even for unused places. Hotel wages are separate.</p>' +
      '<p>This fictional trial resets when you reload.</p>' + $('#back').innerHTML);
  }

  $('#sound').hidden = !window.AudioContext;
  $('#sound').onclick = e => {
    audio ||= new AudioContext();
    sound = !sound;
    if (sound) audio.resume();
    e.currentTarget.innerHTML = icon(sound ? 'sound' : 'mute');
    e.currentTarget.title = sound ? 'Mute sound' : 'Turn sound on';
    e.currentTarget.setAttribute('aria-pressed', String(sound));
    chime([440, 659]);
  };
  $('#close').onclick = () => dialog.close();
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  sheet.addEventListener('change', e => {
    if (e.target.name === 'proposal') select(e.target.value);
  });
  document.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn || btn.disabled) return;
    const d = btn.dataset;
    // WebKit doesn't focus pointer-activated buttons. Give the dialog a return target.
    if (!dialog.open && (d.place || d.person || ['hear','help','review'].includes(btn.id))) {
      btn.focus({preventScroll:true});
    }
    if (d.place) place(d.place);
    if (d.person) resident(d.person);
    if (d.select) {
      dialog.close();
      select(d.select);
      $('#review').focus();
    }
    if (d.week) saturday(Number(d.week)-1);
    if (d.target) {
      target = d.target;
      for (const b of detail.querySelectorAll('[data-target]')) b.setAttribute('aria-pressed', String(b === btn));
      $('#confirm').disabled = false;
    }
    switch (btn.id) {
      case 'help': help(); break;
      case 'hear': place('diner'); break;
      case 'review': confirmVote(); break;
      case 'confirm':
        dialog.close();
        run = Hours.run(selection);
        saturday(0);
        break;
      case 'next': week + 1 === saturdays ? results() : saturday(week+1); break;
      case 'rewind': saturday(0); break;
      case 'again': previous = run; ballot(); break;
    }
  });
  ballot();
})();
