/* Табличка множення: інтерфейс. */
(function () {
  'use strict';

  const $ = (sel, el = document) => el.querySelector(sel);
  const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const t = (k, p) => I18n.t(k, p);
  const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const EXAM_SECONDS = 100;
  const MINUTE_SECONDS = 60;
  const TESTS = {
    simple: { count: 10, maxEasy: 1, input: 'choice', timed: false, stopOnError: false },
    manual: { count: 10, maxEasy: 1, input: 'keypad', timed: false, stopOnError: false },
    exam: { count: 20, maxEasy: 0, input: 'keypad', timed: true, seconds: EXAM_SECONDS, stopOnError: true },
    minute: { count: 20, maxEasy: 1, input: 'keypad', timed: true, seconds: MINUTE_SECONDS, stopOnError: false, endless: true }
  };

  const planet = (n, extra = '') => `<div class="planet ${extra}" style="--c:var(--c${n})" data-n="${n}">${n}</div>`;
  const rocketSvg = (style = '') => `<svg viewBox="0 0 64 64" style="${style}" aria-hidden="true"><path d="M32 4c9 8 13 19 13 30v12H19V34C19 23 23 12 32 4z" fill="#eef1ff"/><circle cx="32" cy="26" r="6" fill="#34d6ff"/><path d="M19 38l-8 10h8zM45 38l8 10h-8z" fill="#7c5cff"/><path d="M26 46h12l-6 12z" fill="#ffb347"/></svg>`;
  const dotsHtml = (marks, total, cur) => `<div class="dots">${Array.from({ length: total }, (_, i) => `<i class="${marks[i] || (i === cur ? 'cur' : '')}"></i>`).join('')}</div>`;

  /* ---------- Тема, шапка ---------- */
  function applyTheme(t) {
    document.documentElement.classList.toggle('light', t === 'light');
  }
  $('#theme').addEventListener('click', () => {
    const next = document.documentElement.classList.contains('light') ? 'dark' : 'light';
    Store.theme = next;
    applyTheme(next);
  });
  function refreshHeader() {
    $('#stars').textContent = Store.stars;
    $('#hello').innerHTML = Store.name ? t('hdr.hello', { name: esc(Store.name) }) : t('hdr.askName');
    $('#lang').textContent = I18n.lang === 'uk' ? 'UA' : 'EN';
  }
  $('#hello').addEventListener('click', openSettings);
  $('#gear').addEventListener('click', openSettings);
  $('#lang').addEventListener('click', () => setLang(I18n.lang === 'uk' ? 'en' : 'uk'));

  /** Перемикає мову і перемальовує все, що видно. */
  function setLang(l) {
    Store.lang = l;
    I18n.lang = l;
    I18n.apply();
    refreshHeader();
    renderTable();
    renderTests();
    if (current === 'train') renderTrain();
    else if (current === 'progress') renderProgress();
    else if (current === 'run' && run) renderRun();
    else if (current === 'result') show('tests');
  }

  /* ---------- Навігація ---------- */
  let current = 'table';
  function show(view) {
    if (current === 'run' && view !== 'run' && view !== 'result') stopRun();
    // Інакше Enter повторно «натискає» кнопку, яка щойно мала фокус.
    if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
    current = view;
    document.querySelectorAll('.view').forEach(v => v.classList.toggle('on', v.id === 'view-' + view));
    const navKey = { run: 'tests', result: 'tests' }[view] || view;
    document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('on', a.dataset.view === navKey));
    if (view === 'progress') renderProgress();
    if (view === 'train') renderTrain();
    if (view === 'tests') renderTests();
  }
  document.querySelectorAll('#nav a').forEach(a => a.addEventListener('click', () => show(a.dataset.view)));

  /* ---------- Оверлей ---------- */
  const overlay = $('#overlay');
  let overlayKeys = null;
  function openOverlay(node, keys) {
    overlay.innerHTML = '';
    const dim = h('<div class="dim"></div>');
    dim.appendChild(node);
    dim.addEventListener('mousedown', e => { if (e.target === dim) closeOverlay(); });
    overlay.appendChild(dim);
    overlayKeys = keys || null;
  }
  function closeOverlay() { overlay.innerHTML = ''; overlayKeys = null; }
  const overlayOpen = () => overlay.childElementCount > 0;

  /* ---------- Головна: уся табличка ---------- */
  function renderTable() {
    const v = $('#view-table');
    let html = `<div class="hint">${t('table.hint')}</div><div class="cols">`;
    for (let a = 1; a <= 10; a++) {
      html += `<div class="col" style="--c:var(--c${a})" data-n="${a}">${planet(a)}`;
      for (let b = 1; b <= 10; b++) html += `<div class="row" data-a="${a}" data-b="${b}">${a} × ${b} =<b>${a * b}</b></div>`;
      html += '</div>';
    }
    v.innerHTML = html + '</div>';
    v.querySelectorAll('.col').forEach(c => c.addEventListener('click', () => openNumber(+c.dataset.n)));
    const cols = $('.cols', v);
    cols.addEventListener('mouseover', e => {
      const r = e.target.closest('.row');
      cols.querySelectorAll('.row.hl').forEach(x => x.classList.remove('hl'));
      if (!r) return;
      const { a, b } = r.dataset;
      cols.querySelectorAll(`.row[data-a="${a}"][data-b="${b}"], .row[data-a="${b}"][data-b="${a}"]`).forEach(x => x.classList.add('hl'));
    });
    cols.addEventListener('mouseleave', () => cols.querySelectorAll('.row.hl').forEach(x => x.classList.remove('hl')));
  }

  function openNumber(n) {
    const items = Array.from({ length: 10 }, (_, i) => `<div>${n} × ${i + 1} = <b>${n * (i + 1)}</b></div>`);
    let rows = '';
    for (let i = 0; i < 5; i++) rows += items[i] + items[i + 5];
    const node = h(`<div class="modal" style="--c:var(--c${n})">
      <button class="close" aria-label="${t('close')}">✕</button>
      <h2>${planet(n)} ${t('num.title', { n })}</h2>
      <div class="big-rows">${rows}</div>
      <div class="mbtns"><button class="arrow" data-d="-1" aria-label="${t('num.prev')}">←</button>
      <button class="btn" id="train-n">${t('num.train', { n })}</button>
      <button class="arrow" data-d="1" aria-label="${t('num.next')}">→</button></div></div>`);
    const go = d => openNumber(((n - 1 + d + 10) % 10) + 1);
    node.querySelectorAll('.arrow').forEach(b => b.addEventListener('click', () => go(+b.dataset.d)));
    $('.close', node).addEventListener('click', closeOverlay);
    $('#train-n', node).addEventListener('click', () => { closeOverlay(); train.numbers = new Set([n]); train.custom = null; train.q = null; show('train'); });
    openOverlay(node, e => {
      if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'ArrowRight') go(1);
    });
  }

  /* ---------- Екранна клавіатура ---------- */
  function keypad(onSubmit) {
    const node = h(`<div class="kp"><div class="display"><span class="val"></span><span class="caret"></span></div>
      <div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => `<button class="key" data-k="${d}">${d}</button>`).join('')}
      <button class="key del" data-k="del" aria-label="${t('kp.del')}">⌫</button><button class="key" data-k="0">0</button><button class="key go" data-k="ok" aria-label="${t('kp.ok')}">✓</button></div></div>`);
    let val = '';
    const val$ = $('.val', node);
    const api = {
      node,
      press(k) {
        if (k === 'del') val = val.slice(0, -1);
        else if (k === 'ok') { if (val !== '') onSubmit(Number(val)); return; }
        else if (val.length < 3) val = (val === '0' ? '' : val) + k;
        val$.textContent = val;
      },
      clear() { val = ''; val$.textContent = ''; }
    };
    node.querySelectorAll('.key').forEach(b => b.addEventListener('click', () => api.press(b.dataset.k)));
    return api;
  }

  function choiceButtons(q, onPick) {
    const opts = Gen.choices(q.a, q.b);
    const node = h(`<div class="answers">${opts.map((v, i) => `<button class="ans" data-v="${v}"><small>${i + 1}</small>${v}</button>`).join('')}</div>`);
    const api = {
      node,
      pick(i) { const b = node.children[i]; if (b) onPick(+b.dataset.v, b); }
    };
    [...node.children].forEach((b, i) => b.addEventListener('click', () => api.pick(i)));
    return api;
  }

  /* ---------- Картка з малюнком ---------- */
  function picCard(a, b) {
    // a × b = b груп по a
    const groups = Array.from({ length: b }, () => `<div class="grp">${rocketSvg()}<span>${'<i></i>'.repeat(a)}</span></div>`).join('');
    return `<div class="card-pic"><h3>${t('card.title')}</h3><div class="groups">${groups}</div>
      <div class="tip muted">${t('card.text', { a, b })}</div></div>`;
  }
  const tipFor = (a, b) => t('tip.' + (b === 1 || b === 10 ? b : a === 1 || a === 10 ? a : Math.max(a, b)));

  /* ---------- Тренування ---------- */
  const train = { numbers: new Set([2]), custom: null, mode: 'choice', recent: [], q: null, streak: 0, input: null, locked: false, requeue: [] };

  function nextTrainQ() {
    const due = train.requeue.findIndex(r => r.after <= 0);
    train.requeue.forEach(r => r.after--);
    if (due >= 0) return train.requeue.splice(due, 1)[0].q;
    if (train.custom && train.custom.length) {
      let pool = train.custom.filter(p => !train.recent.includes(p.key));
      if (!pool.length) pool = train.custom;
      return pool[Math.floor(Math.random() * pool.length)];
    }
    return Gen.nextTraining([...train.numbers], train.recent, Store.mistakes());
  }

  function renderTrain() {
    const v = $('#view-train');
    if (!train.q) train.q = nextTrainQ();
    const q = train.q;
    const showCard = Store.isNew(q.a, q.b) || train.showCard;
    const picker = Array.from({ length: 10 }, (_, i) => planet(i + 1, train.custom || !train.numbers.has(i + 1) ? 'off' : '')).join('');
    v.innerHTML = `<div class="quiz"><div class="panel qmain">
        <div class="qtop"><span class="title">${t('train.title')}</span> <span class="streak">${train.streak >= 2 ? t('train.streak', { n: train.streak }) : ''}</span>
          <div class="seg"><span data-m="choice" class="${train.mode === 'choice' ? 'on' : ''}">${t('train.choice')}</span><span data-m="keypad" class="${train.mode === 'keypad' ? 'on' : ''}">${t('train.keypad')}</span></div></div>
        <div class="question" style="${train.mode === 'keypad' ? 'font-size:84px;margin:12px 0' : ''}">${q.a} × ${q.b} = <span class="q">?</span></div>
        <div class="input"></div>
        <div class="feedback"></div>
      </div>
      <div class="panel side"><h3>${train.custom ? t('train.whatMistakes') : t('train.what')}</h3><div class="picker">${picker}</div>
        <div class="tip muted">${train.custom ? t('train.back') : t('train.pick')}</div>
        ${showCard ? picCard(q.a, q.b) : ''}
        <div class="card-pic"><h3>${t('tip.title')}</h3><div class="tip">${tipFor(q.a, q.b)}</div></div>
      </div></div>`;
    v.querySelectorAll('.seg span').forEach(s => s.addEventListener('click', () => { train.mode = s.dataset.m; renderTrain(); }));
    v.querySelectorAll('.picker .planet').forEach(p => p.addEventListener('click', () => {
      const n = +p.dataset.n;
      if (train.custom) { train.custom = null; train.numbers = new Set([n]); }
      else if (train.numbers.has(n)) { if (train.numbers.size > 1) train.numbers.delete(n); }
      else train.numbers.add(n);
      train.recent = []; train.requeue = []; train.q = nextTrainQ(); train.showCard = false;
      renderTrain();
    }));
    train.locked = false;
    const box = $('.input', v);
    if (train.mode === 'choice') {
      train.input = choiceButtons(q, (val, btn) => answerTrain(val, btn));
    } else {
      train.input = keypad(val => answerTrain(val));
    }
    box.appendChild(train.input.node);
  }

  function answerTrain(val, btn) {
    if (train.locked) return;
    train.locked = true;
    const q = train.q;
    const ok = val === q.a * q.b;
    Store.record(q.a, q.b, ok);
    refreshHeader();
    const v = $('#view-train');
    const fb = $('.feedback', v);
    const qEl = $('.question', v);
    train.recent.push(q.key); if (train.recent.length > 4) train.recent.shift();
    if (ok) {
      train.streak++;
      if (btn) btn.classList.add('okk');
      qEl.innerHTML = `${q.a} × ${q.b} = <span class="q">${q.a * q.b}</span>`;
      qEl.classList.add('pop');
      fb.className = 'feedback ok';
      const praise = t('train.praise');
      fb.textContent = praise[Math.floor(Math.random() * praise.length)];
      train.showCard = false;
      setTimeout(() => { if (current === 'train' && train.q === q) { train.q = nextTrainQ(); renderTrain(); } }, 900);
    } else {
      train.streak = 0;
      if (btn) {
        btn.classList.add('nope');
        $('.input', v).querySelectorAll('.ans').forEach(b => { if (+b.dataset.v === q.a * q.b) b.classList.add('okk'); });
      }
      qEl.classList.add('shake');
      train.requeue.push({ q, after: 3 });
      train.showCard = true;
      fb.className = 'feedback bad';
      fb.innerHTML = `${t('train.wrong', { a: q.a, b: q.b, c: q.a * q.b })} <button class="btn" id="tr-next" style="margin-left:14px">${t('train.next')}</button>`;
      const side = $('.side', v);
      if (!$('.groups', side)) side.insertBefore(h(picCard(q.a, q.b)), side.lastElementChild);
      $('#tr-next', v).addEventListener('click', trainNext);
      train.waiting = true;
    }
  }
  function trainNext() {
    train.waiting = false;
    train.q = nextTrainQ();
    train.showCard = Store.isNew(train.q.a, train.q.b);
    renderTrain();
  }

  /* ---------- Тести ---------- */
  function renderTests() {
    const card = (id, icon, lines) => `<div class="panel tcard"><div class="icon">${icon}</div><h2>${t('test.' + id)}</h2><ul>${lines.map(l => `<li>${l}</li>`).join('')}</ul><button class="btn" data-t="${id}">${t('test.start')}</button></div>`;
    $('#view-tests').innerHTML = `<div class="tests">
      ${card('simple', '🪐', [t('test.n', { n: 10 }), t('test.pick4'), t('test.noTime')])}
      ${card('manual', '🛰️', [t('test.n', { n: 10 }), t('test.typeKeypad'), t('test.noTime')])}
      ${card('exam', '🚀', [t('test.n', { n: 20 }), t('test.examTime', { s: EXAM_SECONDS }), t('test.examRule')])}
      ${card('minute', '⏱️', [t('test.minute1'), t('test.minute2'), t('test.record', { n: bestMinute() || '—' })])}
    </div>`;
    $('#view-tests').querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', () => startRun(b.dataset.t)));
  }

  const bestMinute = () => Store.history.filter(r => r.type === 'minute').reduce((m, r) => Math.max(m, r.score), 0);

  let run = null;
  function startRun(type) {
    const cfg = TESTS[type];
    run = { type, cfg, best: bestMinute(), items: Gen.makeTest({ count: cfg.count, maxEasy: cfg.maxEasy, mistakes: Store.mistakes() }), i: 0, marks: [], wrong: [], start: Date.now(), timer: null, locked: false, input: null };
    show('run');
    renderRun();
    if (cfg.timed) run.timer = setInterval(tick, 250);
  }
  function stopRun() { if (run && run.timer) clearInterval(run.timer); if (run) run.timer = null; }
  function secondsLeft() { return Math.max(0, run.cfg.seconds - (Date.now() - run.start) / 1000); }
  function tick() {
    if (!run) return;
    const left = secondsLeft();
    const bar = $('#fuel-bar'), txt = $('#fuel-txt');
    if (bar) bar.style.width = (left / run.cfg.seconds * 100) + '%';
    if (txt) txt.textContent = `${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')}`;
    if (left <= 0) finishRun('timeout');
  }

  function renderRun() {
    const { cfg, items, i } = run;
    const q = items[i];
    const v = $('#view-run');
    const answered = run.marks.length, right = run.marks.filter(m => m === 'ok').length;
    const last = run.last ? `<div class="feedback ${run.last.ok ? 'ok' : 'bad'}">${run.last.a} × ${run.last.b} = ${run.last.val} ${run.last.ok ? '✓' : `✗ (${run.last.a * run.last.b})`}</div>` : '<div class="feedback"></div>';
    const side = run.type === 'minute'
      ? `<h3>${t('test.minute')}</h3><div class="tip">${t('run.minuteText', { s: MINUTE_SECONDS })}</div>
         <div class="card-pic" style="text-align:center"><div class="tip muted">${t('run.correct')}</div><div style="font-size:56px;font-weight:900;color:var(--ok)">${right}</div><div class="tip muted">${t('run.ofAnswers', { n: answered })}</div></div>
         <div class="tip muted">${t('run.record')}: <b style="color:var(--gold)">${run.best || '—'}</b></div>${last}`
      : run.type === 'exam'
      ? `<h3>${t('run.examRules')}</h3><div class="rule">${t('run.examRule', { n: cfg.count, s: EXAM_SECONDS })}</div>
         <div class="tip muted">${t('run.examAvg', { avg: Gen.averageComplexity(items).toLocaleString(I18n.locale(), { maximumFractionDigits: 1, minimumFractionDigits: 1 }) })}</div>
         <div class="card-pic" style="text-align:center"><div style="font-size:44px">🏅</div><div class="tip">${t('run.examBadge')}</div></div>`
      : `<h3>${t('run.how')}</h3><div class="tip">${cfg.input === 'choice' ? t('run.howChoice') : t('run.howKeypad')}</div>
         <div class="tip muted">${t('run.calm')}</div>
         <button class="btn ghost" id="run-quit" style="align-self:flex-start">${t('run.quit')}</button>`;
    v.innerHTML = `<div class="quiz"><div class="panel qmain">
        <div class="qtop"><span class="title">${t('test.' + run.type)}</span> ${cfg.endless ? t('run.progressEndless', { i: i + 1, right }) : `${t('run.progress', { i: i + 1, n: cfg.count })} ${dotsHtml(run.marks, cfg.count, i)}`}</div>
        ${cfg.timed ? `<div class="fuel">${rocketSvg('width:40px;height:40px;transform:rotate(90deg)')}<div class="bar"><i id="fuel-bar" style="width:${secondsLeft() / cfg.seconds * 100}%"></i></div><b id="fuel-txt"></b></div>` : ''}
        <div class="question" style="${cfg.input === 'keypad' ? 'font-size:84px;margin:12px 0' : ''}">${q.a} × ${q.b} = <span class="q">?</span></div>
        <div class="input"></div></div>
      <div class="panel side">${side}</div></div>`;
    run.input = cfg.input === 'choice' ? choiceButtons(q, (val, btn) => answerRun(val, btn)) : keypad(val => answerRun(val));
    $('.input', v).appendChild(run.input.node);
    const quit = $('#run-quit', v);
    if (quit) quit.addEventListener('click', () => finishRun('quit'));
    run.locked = false;
    if (cfg.timed) tick();
  }

  function answerRun(val, btn) {
    if (!run || run.locked) return;
    run.locked = true;
    const q = run.items[run.i];
    const ok = val === q.a * q.b;
    Store.record(q.a, q.b, ok);
    refreshHeader();
    run.marks[run.i] = ok ? 'ok' : 'bad';
    if (!ok) run.wrong.push({ ...q, given: val });
    if (run.cfg.endless) {
      // Без паузи: одразу наступний приклад, нові приклади докидаємо порціями.
      run.last = { a: q.a, b: q.b, val, ok };
      run.i++;
      if (run.i >= run.items.length - 2) {
        const seen = new Set(run.items.slice(-5).map(x => x.key));
        run.items = run.items.concat(Gen.makeTest({ count: 20, maxEasy: 1, mistakes: Store.mistakes() }).filter(x => !seen.has(x.key)));
      }
      renderRun();
      return;
    }
    const qEl = $('#view-run .question');
    qEl.innerHTML = `${q.a} × ${q.b} = <span class="q" style="color:${ok ? 'var(--ok)' : 'var(--bad)'}">${val}</span>`;
    if (btn) btn.classList.add(ok ? 'okk' : 'nope');
    const thisRun = run;
    if (!ok && run.cfg.stopOnError) { setTimeout(() => { if (run === thisRun) finishRun('error'); }, 700); return; }
    setTimeout(() => {
      if (run !== thisRun) return;
      run.i++;
      if (run.i >= run.items.length) finishRun('done'); else renderRun();
    }, ok ? 450 : 900);
  }

  function finishRun(reason) {
    if (!run || run.finished) return;
    run.finished = true;
    stopRun();
    const { cfg, type } = run;
    const correct = run.marks.filter(m => m === 'ok').length;
    const secs = Math.round((Date.now() - run.start) / 1000);
    const passed = type === 'exam' ? reason === 'done' && correct === cfg.count : null;
    const answered = run.marks.length;
    if (reason !== 'quit') Store.addResult({ type, score: correct, total: cfg.endless ? answered : cfg.count, secs, passed });
    const timeStr = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
    let title, medal;
    if (type === 'minute') {
      const record = correct > run.best && correct > 0;
      title = t('res.minuteTitle', { n: correct });
      medal = record ? '🏆' : correct >= 15 ? '⭐' : '⏱️';
      run.sub = record ? t('res.minuteRecord', { best: run.best, n: answered }) : t('res.minuteNoRecord', { best: run.best, n: answered });
    } else if (type === 'exam') {
      if (passed) { title = t('res.examPassed'); medal = '🏅'; }
      else if (reason === 'timeout') { title = t('res.examTimeout'); medal = '⛽'; }
      else { title = t('res.examFailed'); medal = '🛸'; }
    } else {
      const ratio = correct / cfg.count;
      title = t(ratio === 1 ? 'res.perfect' : ratio >= 0.8 ? 'res.great' : ratio >= 0.5 ? 'res.ok' : 'res.more');
      medal = ratio === 1 ? '🌟' : ratio >= 0.8 ? '⭐' : '🌙';
    }
    const sub = type === 'minute' ? run.sub : type === 'exam'
      ? t(passed ? 'res.examPassedSub' : reason === 'timeout' ? 'res.examTimeoutSub' : 'res.examFailedSub', { n: cfg.count, c: correct, time: timeStr })
      : t('res.sub', { c: correct, n: cfg.count, quit: reason === 'quit', time: timeStr });
    const mist = run.wrong.map(w => `<div>${w.a} × ${w.b} = <s>${w.given}</s> <b>${w.a * w.b}</b></div>`).join('');
    const v = $('#view-result');
    v.innerHTML = `<div class="panel result"><div class="medal">${medal}</div><h2>${title}</h2><div class="big">${sub}</div>
      ${mist ? `<div class="muted">${t('res.mistakes')}</div><div class="mist">${mist}</div>` : ''}
      <div class="actions"><button class="btn" id="res-again">${t('res.again')}</button>
      ${mist ? `<button class="btn ghost" id="res-train">${t('res.train')}</button>` : ''}
      <button class="btn ghost" id="res-tests">${t('res.tests')}</button></div></div>`;
    const wrong = run.wrong.map(w => ({ a: w.a, b: w.b, key: w.key }));
    $('#res-again', v).addEventListener('click', () => startRun(type));
    $('#res-tests', v).addEventListener('click', () => show('tests'));
    const rt = $('#res-train', v);
    if (rt) rt.addEventListener('click', () => { train.custom = wrong; train.recent = []; train.requeue = []; train.q = null; show('train'); });
    show('result');
    run = null;
  }

  /* ---------- Прогрес ---------- */
  function renderProgress() {
    let g = '<div class="h">×</div>';
    for (let c = 1; c <= 10; c++) g += `<div class="h" style="color:var(--c${c})">${c}</div>`;
    for (let r = 1; r <= 10; r++) {
      g += `<div class="h" style="color:var(--c${r})">${r}</div>`;
      for (let c = 1; c <= 10; c++) g += `<div class="s ${Store.level(r, c)}">${r * c}</div>`;
    }
    let done = 0, gal = '';
    for (let n = 1; n <= 10; n++) { const d = Store.planetDone(n); if (d) done++; gal += planet(n, d ? '' : 'off'); }
    let learned = 0;
    for (const p of Gen.allPairs()) if (Store.level(p.a, p.b) === 'l3') learned++;

    const day = ts => {
      const d = new Date(ts), now = new Date();
      const diff = Math.round((new Date(now.toDateString()) - new Date(d.toDateString())) / 864e5);
      return diff === 0 ? t('prog.today') : diff === 1 ? t('prog.yesterday') : d.toLocaleDateString(I18n.locale(), { day: 'numeric', month: 'short' });
    };
    const hist = Store.history.slice(0, 6).map(r => `<tr><td>${day(r.date)}</td><td>${t('prog.' + r.type)}</td><td>${r.score}/${r.total}${r.passed ? ` · ${Math.floor(r.secs / 60)}:${String(r.secs % 60).padStart(2, '0')}` : ''}</td><td>${r.type === 'exam' ? `<span class="badge ${r.passed ? 'ok' : 'bad'}">${t(r.passed ? 'prog.passed' : 'prog.failed')}</span>` : ''}</td></tr>`).join('');
    $('#view-progress').innerHTML = `<div class="prog"><div class="panel map"><h3>${t('prog.map', { n: learned })}</h3><div class="sgrid">${g}</div>
      <div class="legend"><span><i class="lg0"></i>${t('prog.l0')}</span><span><i class="lg1"></i>${t('prog.l1')}</span><span><i class="lg2"></i>${t('prog.l2')}</span><span><i class="lg3"></i>${t('prog.l3')}</span></div></div>
      <div class="right"><div class="panel"><h3>${t('prog.galaxy', { n: done })}</h3><div class="galaxy">${gal}</div>
        <div class="tip muted" style="margin-top:10px">${t('prog.galaxyHint')}</div></div>
      <div class="panel"><h3>${t('prog.badges', { n: Store.badges })}</h3>
        ${hist ? `<table class="hist">${hist}</table>` : `<div class="empty-card">${t('prog.empty')}</div>`}</div></div></div>`;
  }

  /* ---------- Профіль ---------- */
  function openSettings(first) {
    const welcome = first === true;
    const node = h(`<div class="modal settings" style="--c:var(--accent)">
      ${welcome ? '' : `<button class="close" aria-label="${t('close')}">✕</button>`}
      <h2>${t(welcome ? 'set.welcome' : 'set.profile')}</h2>
      <div class="field"><label for="nm">${t('set.name')}</label><input id="nm" maxlength="30" autocomplete="off" value="${esc(Store.name)}" placeholder="${t('set.namePh')}"></div>
      <div class="field"><label>${t('set.language')}</label><div class="seg langs">${Object.entries(I18n.LANGS).map(([k, v]) => `<span data-l="${k}" class="${I18n.lang === k ? 'on' : ''}">${v}</span>`).join('')}</div></div>
      <div class="row-btns"><button class="btn" id="nm-save">${t(welcome ? 'set.start' : 'set.save')}</button>
      ${welcome ? '' : `<button class="btn ghost" id="nm-reset">${t('set.reset')}</button>`}</div>
      <div id="reset-box" class="hidden"><p class="warn">${t('set.resetWarn')}</p>
      <div class="row-btns"><button class="btn danger" id="reset-yes">${t('set.resetYes')}</button><button class="btn ghost" id="reset-no">${t('set.resetNo')}</button></div></div></div>`);
    const input = $('#nm', node);
    node.querySelectorAll('.langs span').forEach(sp => sp.addEventListener('click', () => {
      const typed = input.value;
      setLang(sp.dataset.l);
      openSettings(first);
      $('#nm').value = typed;
    }));
    const save = () => { Store.name = input.value; refreshHeader(); closeOverlay(); };
    $('#nm-save', node).addEventListener('click', save);
    input.addEventListener('keydown', e => { if (e.key === 'Enter') save(); });
    const c = $('.close', node); if (c) c.addEventListener('click', closeOverlay);
    const r = $('#nm-reset', node);
    if (r) r.addEventListener('click', () => $('#reset-box', node).classList.remove('hidden'));
    const no = $('#reset-no', node); if (no) no.addEventListener('click', () => $('#reset-box', node).classList.add('hidden'));
    const yes = $('#reset-yes', node);
    if (yes) yes.addEventListener('click', () => {
      Store.resetProfile();
      Object.assign(train, { numbers: new Set([2]), custom: null, recent: [], requeue: [], q: null, streak: 0 });
      refreshHeader(); closeOverlay(); show('table');
      openSettings(true);
    });
    openOverlay(node);
    setTimeout(() => input.focus(), 30);
  }

  /* ---------- Клавіатура ---------- */
  document.addEventListener('keydown', e => {
    if (overlayOpen()) {
      if (e.key === 'Escape') closeOverlay();
      else if (overlayKeys) overlayKeys(e);
      return;
    }
    if (e.target.tagName === 'INPUT') return;
    const ctx0 = current === 'train' || current === 'run';
    if (ctx0 && (e.key === 'Enter' || e.key === ' ') && e.target.tagName === 'BUTTON') e.preventDefault();
    const ctx = current === 'train' ? train : current === 'run' ? run : null;
    if (!ctx || !ctx.input) return;
    if (current === 'train' && train.waiting) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); trainNext(); } return; }
    if (ctx.input.pick) {
      if (e.key >= '1' && e.key <= '4') ctx.input.pick(+e.key - 1);
    } else if (/^[0-9]$/.test(e.key)) ctx.input.press(e.key);
    else if (e.key === 'Backspace') ctx.input.press('del');
    else if (e.key === 'Enter') ctx.input.press('ok');
  });

  /* ---------- Старт ---------- */
  I18n.lang = Store.lang || I18n.detect();
  I18n.apply();
  renderTable();
  renderTests();
  refreshHeader();
  show('table');
  if (!Store.name) openSettings(true);
})();
