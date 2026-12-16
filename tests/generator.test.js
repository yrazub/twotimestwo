const test = require('node:test');
const assert = require('node:assert');
const Gen = require('../web/js/generator.js');

test('складність: менший множник, ×1 = 1, ×10 = 2', () => {
  assert.strictEqual(Gen.complexity(7, 8), 7);
  assert.strictEqual(Gen.complexity(9, 5), 5);
  assert.strictEqual(Gen.complexity(1, 9), 1);
  assert.strictEqual(Gen.complexity(10, 1), 1);
  assert.strictEqual(Gen.complexity(10, 10), 2);
  assert.strictEqual(Gen.complexity(7, 10), 2);
});

test('55 пар без повторів', () => {
  const pairs = Gen.allPairs();
  assert.strictEqual(pairs.length, 55);
  assert.strictEqual(new Set(pairs.map(p => p.key)).size, 55);
});

function check(items, { count, maxEasy, target = 5, tol = 0.5 }) {
  assert.strictEqual(items.length, count);
  const keys = items.map(p => Gen.pairKey(p.a, p.b));
  assert.strictEqual(new Set(keys).size, count, 'немає повторів (3×4 і 4×3 теж повтор)');
  const easy = items.filter(p => Gen.complexity(p.a, p.b) <= 2).length;
  assert.ok(easy <= maxEasy, `легких ${easy} > ${maxEasy}`);
  const avg = Gen.averageComplexity(items);
  assert.ok(Math.abs(avg - target) <= tol, `середня складність ${avg}`);
}

test('простий тест: 10 прикладів, середня ~5, не більше 1 легкого', () => {
  for (let i = 0; i < 300; i++) check(Gen.makeTest({ count: 10, maxEasy: 1 }), { count: 10, maxEasy: 1 });
});

test('екзамен: 20 прикладів, середня ~5, жодного легкого', () => {
  for (let i = 0; i < 300; i++) check(Gen.makeTest({ count: 20, maxEasy: 0 }), { count: 20, maxEasy: 0 });
});

test('варіанти відповідей: 4 різні, одна правильна', () => {
  for (const p of Gen.allPairs()) {
    for (const [a, b] of [[p.a, p.b], [p.b, p.a]]) {
      const ch = Gen.choices(a, b);
      assert.strictEqual(ch.length, 4, `${a}×${b}: ${ch}`);
      assert.strictEqual(new Set(ch).size, 4);
      assert.ok(ch.includes(a * b));
      assert.ok(ch.every(v => v > 0));
    }
  }
});

test('тренування: лише вибрані числа і без щойно бачених', () => {
  const recent = [];
  for (let i = 0; i < 200; i++) {
    const q = Gen.nextTraining([4, 6], recent, {});
    assert.ok(q.a === 4 || q.a === 6 || q.b === 4 || q.b === 6);
    assert.ok(!recent.includes(q.key));
    recent.push(q.key); if (recent.length > 3) recent.shift();
  }
});
