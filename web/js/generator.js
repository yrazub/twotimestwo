/*
 * Генератор прикладів для таблички множення.
 * Працює і в браузері (window.Gen), і в Node (module.exports) для тестів.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Gen = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const MIN = 1;
  const MAX = 10;

  /** Ключ пари без урахування порядку: 3×4 і 4×3 це одна пара "3x4". */
  function pairKey(a, b) {
    return a <= b ? `${a}x${b}` : `${b}x${a}`;
  }

  /**
   * Складність = менший множник. Множення на 1 має складність 1,
   * будь-яке інше множення на 10 вважається легким (складність 2).
   */
  function complexity(a, b) {
    const lo = Math.min(a, b);
    if (lo === 1) return 1;
    if (a === 10 || b === 10) return 2;
    return lo;
  }

  /** Усі 55 пар a ≤ b. */
  function allPairs() {
    const out = [];
    for (let a = MIN; a <= MAX; a++) {
      for (let b = a; b <= MAX; b++) out.push({ a, b, key: pairKey(a, b), c: complexity(a, b) });
    }
    return out;
  }

  function shuffle(arr, rnd = Math.random) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function pickWeighted(items, weights, rnd) {
    let total = 0;
    for (const w of weights) total += w;
    let r = rnd() * total;
    for (let i = 0; i < items.length; i++) {
      r -= weights[i];
      if (r <= 0) return i;
    }
    return items.length - 1;
  }

  /** Випадково міняє місцями множники, щоб показувати і 3 × 7, і 7 × 3. */
  function orient(p, rnd) {
    return rnd() < 0.5 ? { a: p.a, b: p.b, key: p.key, c: p.c } : { a: p.b, b: p.a, key: p.key, c: p.c };
  }

  /**
   * Складає набір прикладів для тесту.
   * opts.count       кількість прикладів
   * opts.target      цільова середня складність (за замовчуванням 5)
   * opts.tolerance   допустиме відхилення середнього (0.5)
   * opts.maxEasy     максимум прикладів складності 1–2
   * opts.mistakes    { [key]: вага } пари, у яких були помилки, з'являються частіше
   * opts.rnd         генератор випадкових чисел (для тестів)
   */
  function makeTest(opts) {
    const count = opts.count;
    const target = opts.target ?? 5;
    const tolerance = opts.tolerance ?? 0.5;
    const maxEasy = opts.maxEasy ?? 1;
    const mistakes = opts.mistakes || {};
    const rnd = opts.rnd || Math.random;

    const pool = allPairs().filter(p => maxEasy > 0 || p.c > 2);
    if (pool.length < count) throw new Error('Замало прикладів для тесту');

    const sigma = 2.2;
    const baseWeight = p => Math.exp(-((p.c - target) ** 2) / (2 * sigma * sigma)) * (1 + Math.min(mistakes[p.key] || 0, 4) * 0.5);

    let best = null;
    let bestScore = Infinity;
    for (let attempt = 0; attempt < 3000; attempt++) {
      const items = pool.slice();
      const weights = items.map(baseWeight);
      const chosen = [];
      let easy = 0;
      while (chosen.length < count && items.length) {
        const i = pickWeighted(items, weights, rnd);
        const p = items[i];
        items.splice(i, 1);
        weights.splice(i, 1);
        if (p.c <= 2) {
          if (easy >= maxEasy) continue;
          easy++;
        }
        chosen.push(p);
      }
      if (chosen.length < count) continue;
      const avg = chosen.reduce((s, p) => s + p.c, 0) / count;
      const score = Math.abs(avg - target);
      if (score < bestScore) {
        best = chosen;
        bestScore = score;
      }
      if (score <= tolerance) break;
    }
    return shuffle(best, rnd).map(p => orient(p, rnd));
  }

  function averageComplexity(items) {
    return items.reduce((s, p) => s + complexity(p.a, p.b), 0) / items.length;
  }

  /** Три неправильні, але «підступні» варіанти відповіді. */
  function distractors(a, b, rnd = Math.random) {
    const answer = a * b;
    const near = new Set();
    const add = v => { if (v > 0 && v !== answer && v <= 100) near.add(v); };
    // сусіди в таблиці
    add(a * (b + 1)); add(a * (b - 1)); add((a + 1) * b); add((a - 1) * b);
    // переставлені цифри
    if (answer >= 10) {
      const s = String(answer);
      const swapped = Number(s.split('').reverse().join(''));
      if (s[0] !== s[1]) add(swapped);
    }
    const far = new Set();
    for (const d of [1, 2, -1, -2, 10, -10]) if (!near.has(answer + d)) { const v = answer + d; if (v > 0 && v !== answer && v <= 100) far.add(v); }
    // спершу сусіди з таблиці, далі близькі числа
    const picked = shuffle([...near], rnd).slice(0, 3);
    for (const v of shuffle([...far], rnd)) { if (picked.length >= 3) break; if (!picked.includes(v)) picked.push(v); }
    return picked;
  }

  /** Перемішані 4 варіанти: правильна відповідь і 3 підступні. */
  function choices(a, b, rnd = Math.random) {
    return shuffle([a * b, ...distractors(a, b, rnd)], rnd);
  }

  /**
   * Наступний приклад для тренування.
   * numbers   множники, які тренуємо (масив 1..10)
   * recent    ключі останніх прикладів (щоб не повторювати одразу)
   * mistakes  { [key]: вага }
   */
  function nextTraining(numbers, recent, mistakes, rnd = Math.random) {
    const cands = [];
    for (const n of numbers) for (let m = MIN; m <= MAX; m++) cands.push({ a: n, b: m, key: pairKey(n, m) });
    const unique = [];
    const seen = new Set();
    for (const c of cands) { const k = c.a + 'x' + c.b; if (!seen.has(k)) { seen.add(k); unique.push(c); } }
    let pool = unique.filter(c => !recent.includes(c.key));
    if (!pool.length) pool = unique;
    const weights = pool.map(c => 1 + Math.min((mistakes && mistakes[c.key]) || 0, 4));
    const c = pool[pickWeighted(pool, weights, rnd)];
    return rnd() < 0.3 && c.a !== c.b ? { a: c.b, b: c.a, key: c.key } : c;
  }

  return { MIN, MAX, pairKey, complexity, allPairs, makeTest, averageComplexity, distractors, choices, nextTraining, shuffle };
});
