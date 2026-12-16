const test = require('node:test');
const assert = require('node:assert');

global.self = global;
global.document = { documentElement: {}, querySelectorAll: () => [] };
require('../web/js/i18n.js');
const { I18n } = global;
const STR = I18n._strings;

test('англійська й українська мають однакові ключі', () => {
  const uk = Object.keys(STR.uk).sort();
  const en = Object.keys(STR.en).sort();
  assert.deepStrictEqual(en, uk);
});

test('кожен рядок обчислюється без помилок і не порожній', () => {
  const params = { n: 3, a: 4, b: 7, c: 28, s: 60, i: 2, right: 1, best: 5, time: '0:42', avg: '5,0', name: 'X', quit: true };
  for (const lang of ['uk', 'en']) {
    I18n.lang = lang;
    for (const k of Object.keys(STR[lang])) {
      const v = I18n.t(k, params);
      assert.ok(Array.isArray(v) ? v.length : String(v).length, `${lang}:${k}`);
      assert.ok(!String(v).includes('undefined'), `${lang}:${k} -> ${v}`);
    }
  }
});

test('множина українською', () => {
  I18n.lang = 'uk';
  assert.match(I18n.t('card.text', { a: 1, b: 1 }), /^1 ракета, у кожної по 1 вогник/);
  assert.match(I18n.t('card.text', { a: 3, b: 2 }), /^2 ракети, у кожної по 3 вогники/);
  assert.match(I18n.t('card.text', { a: 5, b: 11 }), /^11 ракет, у кожної по 5 вогників/);
  I18n.lang = 'en';
  assert.match(I18n.t('card.text', { a: 1, b: 2 }), /^2 rockets with 1 light each/);
});
