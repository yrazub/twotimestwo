/*
 * Тексти інтерфейсу українською та англійською.
 * t('key', params) повертає рядок поточною мовою. Значення може бути рядком
 * з {плейсхолдерами} або функцією (для множини та складних фраз).
 */
(function (root) {
  'use strict';

  // Українська множина: 1 ракета, 2 ракети, 5 ракет.
  const ukPl = (n, one, few, many) => {
    const m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
    return many;
  };
  const enPl = (n, one, many) => (n === 1 ? one : many);

  const STR = {
    uk: {
      'app.title': 'Табличка множення',
      'nav.table': 'Таблиця', 'nav.train': 'Тренування', 'nav.tests': 'Тести', 'nav.progress': 'Прогрес',
      'hdr.stars': 'Зірки за правильні відповіді', 'hdr.theme': 'Темна або світла тема', 'hdr.profile': 'Профіль',
      'hdr.lang': 'Мова: українська', 'hdr.rename': "Змінити ім'я",
      'hdr.hello': p => `Привіт, <b>${p.name}</b>!`, 'hdr.askName': 'Як тебе звати?',

      'table.hint': 'Натисни на колонку, щоб відкрити табличку на це число більшим шрифтом',
      'num.title': p => `Табличка множення на ${p.n}`, 'num.train': p => `▶ Тренувати множення на ${p.n}`,
      'num.prev': 'Попереднє число', 'num.next': 'Наступне число', 'close': 'Закрити',
      'kp.del': 'Стерти', 'kp.ok': 'Готово',

      'card.title': 'Картка-підказка',
      'card.text': p => `${p.b} ${ukPl(p.b, 'ракета', 'ракети', 'ракет')}, у кожної по ${p.a} ${ukPl(p.a, 'вогник', 'вогники', 'вогників')}. Скільки всього вогників?`,
      'tip.title': 'Хитрість',
      'tip.1': 'Будь-яке число, помножене на 1, не змінюється: 7 × 1 = 7.',
      'tip.2': 'Множити на 2 означає подвоїти: 7 × 2 = 7 + 7 = 14.',
      'tip.3': 'На 3: подвоїти й додати ще раз. 6 × 3 = 12 + 6 = 18.',
      'tip.4': 'На 4: подвоїти двічі. 7 × 4: спочатку 14, потім 28.',
      'tip.5': 'На 5: половина від множення на 10. 8 × 5 = 80 : 2 = 40.',
      'tip.6': 'На 6: на 5 і ще раз число. 7 × 6 = 35 + 7 = 42.',
      'tip.7': 'На 7: на 5 і ще на 2. 8 × 7 = 40 + 16 = 56.',
      'tip.8': 'На 8: подвоїти тричі. 6 × 8: 12, 24, 48.',
      'tip.9': 'На 9: на 10 і відняти число. 7 × 9 = 70 − 7 = 63.',
      'tip.10': 'На 10: допиши нуль. 7 × 10 = 70.',

      'train.title': 'Тренування', 'train.streak': p => `🔥 ${p.n} правильно поспіль`,
      'train.choice': '4 варіанти', 'train.keypad': 'Клавіатура',
      'train.what': 'Що тренуємо', 'train.whatMistakes': 'Тренуємо помилки з тесту',
      'train.pick': 'Обери одне чи кілька чисел.', 'train.back': 'Натисни на число, щоб повернутися до звичайного тренування.',
      'train.praise': ['Правильно!', 'Чудово!', 'Так тримати!', 'Супер!'],
      'train.wrong': p => `Не зовсім: ${p.a} × ${p.b} = ${p.c}`, 'train.next': 'Далі →',

      'test.simple': 'Простий тест', 'test.manual': 'Тест з власною відповіддю', 'test.exam': 'Екзамен', 'test.minute': 'Хвилина',
      'test.start': 'Почати',
      'test.n': p => `${p.n} прикладів`, 'test.pick4': 'обери відповідь з 4 варіантів', 'test.noTime': 'час не рахуємо',
      'test.typeKeypad': 'набери відповідь на екранній клавіатурі',
      'test.examTime': p => `${p.s} секунд на все`, 'test.examRule': 'перша ж помилка означає, що екзамен не складено',
      'test.minute1': 'розв\'яжи якомога більше прикладів за 1 хвилину', 'test.minute2': 'після кожної відповіді одразу наступний приклад',
      'test.record': p => `рекорд: ${p.n}`,

      'run.minuteText': p => `Розв'яжи якомога більше прикладів за ${p.s} секунд. Після кожної відповіді одразу йде наступний приклад, навіть якщо відповідь неправильна.`,
      'run.correct': 'Правильно', 'run.ofAnswers': p => `з ${p.n} ${ukPl(p.n, 'відповіді', 'відповідей', 'відповідей')}`,
      'run.record': 'Рекорд',
      'run.examRules': 'Правила екзамену',
      'run.examRule': p => `${p.n} прикладів, ${p.s} секунд. Будь-яка помилка означає, що екзамен не складено.`,
      'run.examAvg': p => `Середня складність цього екзамену: <b style="color:var(--text)">${p.avg}</b>. Без повторів і без множення на 1.`,
      'run.examBadge': 'За складений екзамен отримаєш значок <b>«Космонавт»</b>',
      'run.how': 'Як відповідати', 'run.howChoice': 'Натискай на правильну відповідь мишкою або клавішами 1–4.',
      'run.howKeypad': 'Натискай великі кнопки з цифрами. <b>⌫</b> стирає останню цифру, <b>✓</b> відповідає.',
      'run.calm': 'Час не рахуємо, думай спокійно.', 'run.quit': 'Завершити тест',
      'run.progressEndless': p => `Приклад ${p.i} · правильно <b style="color:var(--ok)">${p.right}</b>`,
      'run.progress': p => `Приклад ${p.i} з ${p.n}`,

      'res.minuteTitle': p => `${p.n} ${ukPl(p.n, 'правильна відповідь', 'правильні відповіді', 'правильних відповідей')} за хвилину`,
      'res.minuteRecord': p => `Новий рекорд! Попередній: ${p.best || 'ще не було'}. Усього відповідей: ${p.n}.`,
      'res.minuteNoRecord': p => `Усього відповідей: ${p.n}. Рекорд: ${p.best}.`,
      'res.examPassed': 'Екзамен складено!', 'res.examTimeout': 'Паливо закінчилося', 'res.examFailed': 'Екзамен не складено',
      'res.perfect': 'Ідеально!', 'res.great': 'Дуже добре!', 'res.ok': 'Непогано!', 'res.more': 'Треба ще потренуватися',
      'res.examPassedSub': p => `Усі ${p.n} прикладів за ${p.time}. Ти отримуєш значок «Космонавт»!`,
      'res.examTimeoutSub': p => `Встиг ${p.c} з ${p.n}. Спробуй ще раз, трохи швидше.`,
      'res.examFailedSub': p => `Правильно ${p.c} з ${p.n}, до першої помилки.`,
      'res.sub': p => `Правильно ${p.c} з ${p.n}${p.quit ? ' (тест завершено раніше)' : ''} · час ${p.time}`,
      'res.mistakes': 'Помилки:', 'res.again': 'Ще раз', 'res.train': 'Потренувати ці приклади', 'res.tests': 'До тестів',

      'prog.map': p => `Зоряна карта: вивчено ${p.n} з 55`,
      'prog.l0': 'ще не було', 'prog.l1': 'часто помилки', 'prog.l2': 'майже', 'prog.l3': 'вивчено',
      'prog.galaxy': p => `Галактика: ${p.n} з 10 ${ukPl(p.n, 'планети', 'планет', 'планет')}`,
      'prog.galaxyHint': 'Планета відкривається, коли всі 10 прикладів числа вивчені (3 правильні відповіді поспіль).',
      'prog.badges': p => `Значків «Космонавт»: ${p.n}`,
      'prog.empty': 'Тут з\'являться результати тестів.',
      'prog.today': 'Сьогодні', 'prog.yesterday': 'Вчора',
      'prog.simple': 'Простий', 'prog.manual': 'Своя відповідь', 'prog.exam': 'Екзамен', 'prog.minute': 'Хвилина',
      'prog.passed': 'складено', 'prog.failed': 'не складено',

      'set.welcome': 'Привіт, космонавте!', 'set.profile': 'Профіль', 'set.name': 'Як тебе звати?', 'set.namePh': "Ім'я",
      'set.start': 'Почати', 'set.save': 'Зберегти', 'set.reset': 'Очистити профіль', 'set.language': 'Мова',
      'set.resetWarn': "Ім'я, зірки, прогрес та історія тестів буде видалено. Скасувати це не можна.",
      'set.resetYes': 'Так, очистити', 'set.resetNo': 'Ні'
    },

    en: {
      'app.title': 'Times Tables',
      'nav.table': 'Table', 'nav.train': 'Practice', 'nav.tests': 'Tests', 'nav.progress': 'Progress',
      'hdr.stars': 'Stars for correct answers', 'hdr.theme': 'Dark or light theme', 'hdr.profile': 'Profile',
      'hdr.lang': 'Language: English', 'hdr.rename': 'Change name',
      'hdr.hello': p => `Hi, <b>${p.name}</b>!`, 'hdr.askName': "What's your name?",

      'table.hint': 'Click a column to open the table for that number in big print',
      'num.title': p => `${p.n} times table`, 'num.train': p => `▶ Practise the ${p.n} times table`,
      'num.prev': 'Previous number', 'num.next': 'Next number', 'close': 'Close',
      'kp.del': 'Delete', 'kp.ok': 'Done',

      'card.title': 'Picture card',
      'card.text': p => `${p.b} ${enPl(p.b, 'rocket', 'rockets')} with ${p.a} ${enPl(p.a, 'light', 'lights')} each. How many lights in total?`,
      'tip.title': 'Trick',
      'tip.1': 'Any number times 1 stays the same: 7 × 1 = 7.',
      'tip.2': 'Times 2 means double it: 7 × 2 = 7 + 7 = 14.',
      'tip.3': 'Times 3: double it, then add one more. 6 × 3 = 12 + 6 = 18.',
      'tip.4': 'Times 4: double it twice. 7 × 4: first 14, then 28.',
      'tip.5': 'Times 5: half of times 10. 8 × 5 = 80 ÷ 2 = 40.',
      'tip.6': 'Times 6: times 5, plus the number once more. 7 × 6 = 35 + 7 = 42.',
      'tip.7': 'Times 7: times 5, plus times 2. 8 × 7 = 40 + 16 = 56.',
      'tip.8': 'Times 8: double it three times. 6 × 8: 12, 24, 48.',
      'tip.9': 'Times 9: times 10, minus the number. 7 × 9 = 70 − 7 = 63.',
      'tip.10': 'Times 10: add a zero. 7 × 10 = 70.',

      'train.title': 'Practice', 'train.streak': p => `🔥 ${p.n} right in a row`,
      'train.choice': '4 options', 'train.keypad': 'Keypad',
      'train.what': 'What we practise', 'train.whatMistakes': 'Practising test mistakes',
      'train.pick': 'Pick one or more numbers.', 'train.back': 'Click a number to go back to normal practice.',
      'train.praise': ['Correct!', 'Great!', 'Keep it up!', 'Super!'],
      'train.wrong': p => `Not quite: ${p.a} × ${p.b} = ${p.c}`, 'train.next': 'Next →',

      'test.simple': 'Simple test', 'test.manual': 'Typed-answer test', 'test.exam': 'Exam', 'test.minute': 'One minute',
      'test.start': 'Start',
      'test.n': p => `${p.n} problems`, 'test.pick4': 'pick the answer from 4 options', 'test.noTime': 'no time limit',
      'test.typeKeypad': 'type the answer on the on-screen keypad',
      'test.examTime': p => `${p.s} seconds in total`, 'test.examRule': 'the first mistake fails the exam',
      'test.minute1': 'solve as many problems as you can in 1 minute', 'test.minute2': 'every answer moves straight to the next problem',
      'test.record': p => `record: ${p.n}`,

      'run.minuteText': p => `Solve as many problems as you can in ${p.s} seconds. After every answer the next problem comes straight away, even if the answer was wrong.`,
      'run.correct': 'Correct', 'run.ofAnswers': p => `of ${p.n} ${enPl(p.n, 'answer', 'answers')}`,
      'run.record': 'Record',
      'run.examRules': 'Exam rules',
      'run.examRule': p => `${p.n} problems, ${p.s} seconds. Any mistake fails the exam.`,
      'run.examAvg': p => `Average difficulty of this exam: <b style="color:var(--text)">${p.avg}</b>. No repeats and no times 1.`,
      'run.examBadge': 'Pass the exam to earn the <b>Cosmonaut</b> badge',
      'run.how': 'How to answer', 'run.howChoice': 'Click the right answer, or press keys 1–4.',
      'run.howKeypad': 'Press the big number buttons. <b>⌫</b> deletes the last digit, <b>✓</b> answers.',
      'run.calm': 'No time limit, take your time.', 'run.quit': 'End test',
      'run.progressEndless': p => `Problem ${p.i} · correct <b style="color:var(--ok)">${p.right}</b>`,
      'run.progress': p => `Problem ${p.i} of ${p.n}`,

      'res.minuteTitle': p => `${p.n} correct ${enPl(p.n, 'answer', 'answers')} in a minute`,
      'res.minuteRecord': p => `New record! Previous: ${p.best || 'none yet'}. Total answers: ${p.n}.`,
      'res.minuteNoRecord': p => `Total answers: ${p.n}. Record: ${p.best}.`,
      'res.examPassed': 'Exam passed!', 'res.examTimeout': 'Out of fuel', 'res.examFailed': 'Exam not passed',
      'res.perfect': 'Perfect!', 'res.great': 'Very good!', 'res.ok': 'Not bad!', 'res.more': 'Needs more practice',
      'res.examPassedSub': p => `All ${p.n} problems in ${p.time}. You earn the Cosmonaut badge!`,
      'res.examTimeoutSub': p => `You got ${p.c} of ${p.n}. Try again, a little faster.`,
      'res.examFailedSub': p => `${p.c} of ${p.n} correct before the first mistake.`,
      'res.sub': p => `${p.c} of ${p.n} correct${p.quit ? ' (test ended early)' : ''} · time ${p.time}`,
      'res.mistakes': 'Mistakes:', 'res.again': 'Again', 'res.train': 'Practise these', 'res.tests': 'Back to tests',

      'prog.map': p => `Star map: ${p.n} of 55 learned`,
      'prog.l0': 'not yet', 'prog.l1': 'often wrong', 'prog.l2': 'almost', 'prog.l3': 'learned',
      'prog.galaxy': p => `Galaxy: ${p.n} of 10 planets`,
      'prog.galaxyHint': 'A planet opens when all 10 facts for that number are learned (3 right answers in a row).',
      'prog.badges': p => `Cosmonaut badges: ${p.n}`,
      'prog.empty': 'Your test results will appear here.',
      'prog.today': 'Today', 'prog.yesterday': 'Yesterday',
      'prog.simple': 'Simple', 'prog.manual': 'Typed answer', 'prog.exam': 'Exam', 'prog.minute': 'One minute',
      'prog.passed': 'passed', 'prog.failed': 'not passed',

      'set.welcome': 'Hi, cosmonaut!', 'set.profile': 'Profile', 'set.name': "What's your name?", 'set.namePh': 'Name',
      'set.start': 'Start', 'set.save': 'Save', 'set.reset': 'Clear profile', 'set.language': 'Language',
      'set.resetWarn': 'Your name, stars, progress and test history will be deleted. This cannot be undone.',
      'set.resetYes': 'Yes, clear it', 'set.resetNo': 'No'
    }
  };

  const LANGS = { uk: 'Українська', en: 'English' };
  let lang = 'uk';

  const I18n = {
    LANGS,
    get lang() { return lang; },
    set lang(v) { lang = STR[v] ? v : 'uk'; document.documentElement.lang = lang; },
    /** Мова за замовчуванням: англійська, якщо система не українська/російська. */
    detect() {
      const l = (navigator.language || 'uk').toLowerCase();
      return l.startsWith('uk') || l.startsWith('ru') ? 'uk' : 'en';
    },
    locale() { return lang === 'uk' ? 'uk-UA' : 'en-GB'; },
    t(key, params) {
      const v = STR[lang][key] ?? STR.uk[key];
      if (v === undefined) return key;
      return typeof v === 'function' ? v(params || {}) : v;
    },
    /** Застосовує переклад до статичних елементів з data-i18n / data-i18n-title. */
    apply(rootEl = document) {
      rootEl.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = I18n.t(el.dataset.i18n); });
      rootEl.querySelectorAll('[data-i18n-title]').forEach(el => {
        el.title = I18n.t(el.dataset.i18nTitle);
        el.setAttribute('aria-label', el.title);
      });
      document.title = I18n.t('app.title');
    },
    _strings: STR
  };

  root.I18n = I18n;
})(typeof self !== 'undefined' ? self : this);
