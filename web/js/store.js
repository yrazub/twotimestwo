/* Збереження профілю, прогресу та історії в localStorage. */
(function (root) {
  'use strict';
  const KEY = 'twotimestwo-v1';

  const empty = () => ({
    name: '',
    theme: null, // null = як у системі
    lang: null, // null = за мовою системи
    stars: 0,
    pairs: {}, // { "3x4": { ok, bad, streak } }
    history: [], // { date, type, score, total, secs, passed }
    badges: 0
  });

  let state;
  try {
    state = Object.assign(empty(), JSON.parse(localStorage.getItem(KEY) || '{}'));
  } catch (e) {
    state = empty();
  }
  const save = () => localStorage.setItem(KEY, JSON.stringify(state));

  const Store = {
    get name() { return state.name; },
    set name(v) { state.name = String(v || '').trim().slice(0, 30); save(); },
    get lang() { return state.lang; },
    set lang(v) { state.lang = v; save(); },
    get theme() { return state.theme; },
    set theme(v) { state.theme = v; save(); },
    get stars() { return state.stars; },
    get badges() { return state.badges; },
    get history() { return state.history; },

    record(a, b, correct) {
      const k = Gen.pairKey(a, b);
      const p = state.pairs[k] || { ok: 0, bad: 0, streak: 0 };
      if (correct) { p.ok++; p.streak++; state.stars++; } else { p.bad++; p.streak = 0; }
      state.pairs[k] = p;
      save();
    },

    /** Вага помилок для генератора: чим більше нещодавніх помилок, тим частіше. */
    mistakes() {
      const m = {};
      for (const [k, p] of Object.entries(state.pairs)) {
        if (p.bad && p.streak < 3) m[k] = Math.max(1, p.bad - p.streak);
      }
      return m;
    },

    /** '' ще не було, 'l1' часто помилки, 'l2' майже, 'l3' вивчено */
    level(a, b) {
      const p = state.pairs[Gen.pairKey(a, b)];
      if (!p) return '';
      if (p.streak >= 3) return 'l3';
      if (p.ok > p.bad && p.streak > 0) return 'l2';
      return 'l1';
    },

    isNew(a, b) { return !state.pairs[Gen.pairKey(a, b)]; },

    planetDone(n) {
      for (let m = 1; m <= 10; m++) if (this.level(n, m) !== 'l3') return false;
      return true;
    },

    addResult(r) {
      state.history.unshift(Object.assign({ date: Date.now() }, r));
      state.history = state.history.slice(0, 50);
      if (r.type === 'exam' && r.passed) state.badges++;
      save();
    },

    /** Очищає профіль: ім'я, прогрес, історію. Тема й мова лишаються. */
    resetProfile() {
      state = Object.assign(empty(), { theme: state.theme, lang: state.lang });
      save();
    }
  };

  root.Store = Store;
})(typeof self !== 'undefined' ? self : this);
