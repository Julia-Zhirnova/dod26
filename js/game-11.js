'use strict';
/* ================== C3-L1 «Мастерская функций» ================== */
const FN_QS = [
  { code: 'def f(x):\n    return x * 2 + 1\n\nprint(f(4))', ask: 'Что напечатает программа?', num: 9, e: 'x = 4, значит 4 × 2 + 1 = 9.' },
  { code: 'def g(a, b):\n    return a - b\n\nprint(g(3, 10))', ask: 'Что напечатает программа?', num: -7, e: 'Аргументы встают в параметры по порядку: a = 3, b = 10. 3 − 10 = −7.' },
  { code: 'def area(w, h):\n    return w * h\n\nprint(area(3, area(2, 2)))', ask: 'Что напечатает программа?', num: 12, e: 'Сначала внутренний вызов: area(2, 2) = 4. Потом area(3, 4) = 12.' },
  { code: 'f(1) = 3\nf(2) = 5\nf(5) = 11', ask: 'Какая функция так себя ведёт?', o: ['return 2 * x + 1', 'return x + 2', 'return x * 3'], a: 0, e: '2·1+1 = 3, 2·2+1 = 5, 2·5+1 = 11. x + 2 подходит только к первой паре.' },
  { code: 'def double(x):\n    print(x * 2)\n\ny = double(3)', ask: 'Чему равно y?', o: ['None', '6', 'ошибка'], a: 0, e: 'print только показывает число на экране. Без return функция возвращает None — «ничего».' }];
const FM = { D: ['double(x)', 'x × 2', x => x * 2], A: ['add3(x)', 'x + 3', x => x + 3], Q: ['square(x)', 'x²', x => x * x] }, FM_START = 2, FM_GOAL = 49;
function fmVal() { return S.flags.c3val ?? FM_START; }
async function useMachine(k) {
  if (S.flags.c3fm) return say([{ who: 'iron', text: 'Машина отдыхает. 49 мы уже получили.' }]);
  if (k === 'R') { S.flags.c3val = FM_START; save(); sfx('blip'); return tip('Сброс: значение снова 2'); }
  const old = fmVal(), v = FM[k][2](old); S.flags.c3val = v > 9999 ? FM_START : v; save(); sfx('blip');
  if (v > 9999) return tip('Переполнение! Значение сброшено в 2');
  tip(`${FM[k][0].replace('x', old)} → ${v}`);
  if (v === FM_GOAL) { S.flags.c3fm = true; gain(25, 20); topic('funcs', true); award('composer'); save(); sfx('win');
    cut(async () => { await say([{ who: 'fnbot', text: '49! square(add3(double(2))): 2 → 4 → 7 → 49. Функции можно вкладывать друг в друга, как матрёшки.' }]); fmGoal(); }); }
}
function fmGoal() {
  const f = S.flags;
  if (!f.c3l1in) { W.marker = { r: 5, c: 10 }; setHint('Поговори с роботом Функцием Параметровичем'); return; }
  if (!f.c3conv) { W.marker = { r: 5, c: 10 }; setHint('Пройди «Конвейер функций» у Функция Параметровича'); return; }
  W.marker = { r: 6, c: 0 }; setHint(f.c3fm ? 'Мастерская работает! К порталу — на запад' : 'Мастерская работает! Есть загадка: машины функций у стены. Или к порталу — на запад');
}
async function talkFn() {
  const f = S.flags;
  if (!f.c3l1in) {
    await say([{ who: 'fnbot', text: 'Вход: посетитель. Обработка… Выход: «Здравствуйте».' },
      { who: 'iron', text: 'Функций Параметрович. Он работает как функция: получает что-то на вход и возвращает результат.' },
      { who: 'fnbot', text: 'Зависон сломал мне конвейер. Детали приходят, а что из них делать — я забыл. Проверь мои функции: что они вернут?' }]);
    f.c3l1in = true; save(); findFile('funcs');
  }
  if (!f.c3conv) {
    await withExit(seriesGame('Конвейер функций', NOVICE() ? FN_QS.filter((q, i) => i !== 2) : FN_QS, 'funcs', [50, 30]), 'conv'); closePanel();
    f.c3conv = true; f.c3l1done = true; save();
    await say([{ who: 'fnbot', text: 'Конвейер работает. Вход — деталь. Выход — благодарность.' },
      { who: 'iron', text: 'Главное: def описывает функцию, параметры получают значения по порядку, return отдаёт результат обратно.' },
      { who: 'fnbot', text: 'Следующая остановка — Библиотека алгоритмов. Там пропал путь к ядру: его спрятали среди тысяч книг.' }]);
    toast('Ядро: ' + c3Load() + '%', 'Мастерская функций пройдена', 'lvl'); fmGoal(); return;
  }
  await stageSay('fnbot', [{ who: 'fnbot', text: 'Ввод: «привет». Вывод: «привет, Курсор».' }]);
}
const FNSHOP_MAP = (() => { const g = []; for (let r = 0; r < 13; r++) { let row = ''; for (let c = 0; c < 21; c++) row += r === 0 || r === 12 || c === 20 || (c === 0 && r !== 6) ? 'x' : 'g'; g.push(row); }
  const put = (r, c) => { g[r] = g[r].slice(0, c) + 't' + g[r].slice(c + 1); }; [].forEach(([r, c]) => put(r, c)); return g; })();
function drawMetalTile(c, r, q, x, y, ty, h, tint) {
  const put = k => { const im = hubIm(k); if (!im) return false; c.imageSmoothingEnabled = false; c.drawImage(im, x, y, TS, TS); return true; };
  if (LEVEL === 'fnshop' && hubIm('fn2_fl0')) { if (ty === 'x') { put(h % 13 === 0 ? 'fn2_w3' : h % 7 === 0 ? 'fn2_w2' : h % 3 === 0 ? 'fn2_w1' : 'fn2_w0'); return darkWall(c, r, q, x, y, 0.12); } put(h % 23 === 0 ? 'fn2_fl2' : h % 17 === 0 ? 'fn2_fl3' : h % 5 === 0 ? 'fn2_fl1' : 'fn2_fl0'); if (ty === 't') tileSpr(c, 'f2_psu', x, y, 1.1); return true; }
  if (hubIm('f2_plain')) { if (ty === 'x') { if (hubIm('wl_steel')) { put('wl_steel'); return darkWall(c, r, q, x, y, 0.15); } put('f2_plain'); return darkWall(c, r, q, x, y); } put(h % 23 === 0 ? 'f2_chan' : 'f2_plain'); if (ty === 't') tileSpr(c, 'f2_psu', x, y, 1.1); return true; }
  if (hubIm('mf_fld')) return put(ty === 'x' ? (h % 4 ? 'mf_wallp' : 'mf_wallc') : ty === 't' ? 'mf_crate' : (h % 9 === 0 ? 'mf_flx' : 'mf_fld'));
  const ok = ty === 'x' ? put(h % 2 ? 'bt_rack0' : 'bt_rack1') : ty === 't' ? put('a_crate') : put(h % 11 === 0 ? 'bt_data' : 'bt_fl0');
  if (tint) { c.fillStyle = tint; c.fillRect(x, y, TS, TS); } return ok;
}
function drawFnObj(c, o, t) {
  if (LEVEL !== 'fnshop') return false;
  const x = o.c * TS, y = o.r * TS, cx = x + 16, by = y + TS;
  if (o.id === 'fnbot') return drawGlyph(c, 'fnbot', cx, by, 30, t);
  if (o.id.startsWith('fm')) { const k = o.id.slice(2), R = (a, b, w, h, col) => { c.fillStyle = col; c.fillRect(x + a, y + b, w, h); };
    if (k === 'B' && hubIm('f2_board')) { drawH(c, 'f2_board', cx, y + 30, 1.15); c.save(); c.font = '800 8px "JetBrains Mono", monospace'; c.textAlign = 'center'; c.fillStyle = '#1d3a12'; c.font = '800 6px "JetBrains Mono", monospace'; c.fillText('цель 49', cx, y - 5); c.font = '800 11px "JetBrains Mono", monospace'; c.fillStyle = '#0b1410'; c.fillText(`${fmVal()}→${FM_GOAL}`, cx, y + 7); c.restore(); return true; }
    if (k === 'B' && hubIm('fm_board')) { drawH(c, 'fm_board', cx, y + 26, 1.0); c.save(); c.font = '800 8px "JetBrains Mono", monospace'; c.textAlign = 'center'; c.fillStyle = '#8fb0a3'; c.fillText('сейчас    цель', cx, y + 4); c.font = '800 13px "JetBrains Mono", monospace'; c.fillStyle = '#ffd36b'; c.fillText(`${fmVal()}   →  ${FM_GOAL}`, cx, y + 18); c.restore(); return true; }
    if (k === 'B') { R(-14, -10, 60, 34, '#0b1410'); R(-12, -8, 56, 30, '#0a1622'); c.save(); c.font = '800 9px "JetBrains Mono", monospace'; c.textAlign = 'center'; c.fillStyle = '#8fb0a3'; c.fillText('сейчас    цель', cx, y + 3); c.font = '800 13px "JetBrains Mono", monospace'; c.fillStyle = '#ffd36b'; c.fillText(`${fmVal()}   →  ${FM_GOAL}`, cx, y + 17); c.restore(); return true; }
    if (hubIm('f2_m' + k) || hubIm('fm_' + k)) { drawH(c, hubIm('f2_m' + k) ? 'f2_m' + k : 'fm_' + k, cx, by + 2, 1.15); plaque(c, k === 'R' ? 'reset()' : FM[k][0], cx, by + 8, 'green', true, 7); return true; }
    const col = { D: '#5a8ad6', A: '#5ab06b', Q: '#b05ad6', R: '#8a909c' }[k];
    R(0, -6, 32, 34, '#0b1410'); R(2, -4, 28, 30, col); R(6, 0, 20, 10, '#0a1622'); R(10, 18, 12, 6, '#0b1410');
    c.save(); c.font = '800 7px "JetBrains Mono", monospace'; c.textAlign = 'center'; c.fillStyle = '#ffd36b'; c.fillText(k === 'R' ? 'сброс' : FM[k][1], cx, y + 8);
    c.restore(); plaque(c, k === 'R' ? 'reset()' : FM[k][0], cx, by + 7, 'green', true, 7); return true; }
  return false;
}
async function sceneC3L1() {
  enterLevel('fnshop'); placePlayer(6, 1, 6, 0); camUpdate(true);
  W.objs = [
    { id: 'fnbot', r: 5, c: 10, vis: true, on: () => talkFn() },
    { id: 'fmB', r: 2, c: 13, vis: true, soft: () => true, on: () => say([{ who: 'sys', text: `Табло: «Сейчас ${fmVal()}. Цель — 49. Нажимай машины функций по очереди: каждая берёт текущее число и возвращает новое».` }]) },
    { id: 'fmD', r: 2, c: 9, vis: true, soft: () => true, on: () => useMachine('D') },
    { id: 'fmA', r: 2, c: 7, vis: true, soft: () => true, on: () => useMachine('A') },
    { id: 'fmQ', r: 2, c: 11, vis: true, soft: () => true, on: () => useMachine('Q') },
    { id: 'fmR', r: 2, c: 16, vis: true, soft: () => true, on: () => useMachine('R') },
    ...[['p_lamp', 5, 4], ['p_lamp', 5, 16], ['p_barrel', 11, 8], ['p_basket', 11, 12]].map(([spr, r, c]) => ({ id: 'deco', spr, r, c, vis: true }))];
  W.triggers = [{ repeat: true, test: (r, c) => r === 6 && c === 0, run: async () => { sceneHub('c2'); } }];
  W.mobs = spawnMobs('thief', [[8, 12], [10, 9]]);
  W.bytes = S.flags.c3l1bytes ? [] : [{ r: 4, c: 3 }, { r: 11, c: 18 }, { r: 8, c: 6 }];
  W.onByte = () => { if (!W.bytes.length) S.flags.c3l1bytes = true; };
  addProps(PROPS.fnshop); addZNotes(); checkpoint('C3-L1'); hud(); fmGoal();
}
/* ================== C3-L2 «Библиотека алгоритмов» ================== */
function bubbleGame() {
  return new Promise(resolve => {
    const start = NOVICE() ? [3, 1, 4, 2] : [5, 2, 8, 1, 4, 7]; let a = [...start], swaps = 0, msg = '';
    const inv = start.reduce((s, x, i) => s + start.slice(i + 1).filter(y => y < x).length, 0);
    function render() {
      openPanel(`<div class="wrap"><div class="phead"><h2>Расставь книги</h2><span class="pchip">обменов: ${swaps} · минимум: ${inv}</span></div>
        <p class="ctask">Расставь тома по возрастанию номера. Менять можно только соседей (кнопка ⇄ между ними) — как в сортировке пузырьком.</p>
        <div class="books">${a.map((n, i) => `<div class="book" style="height:${40 + n * 12}px;--h:${(n * 47) % 360}"><b>${n}</b></div>${i < a.length - 1 ? `<button class="btn small sw" data-i="${i}" type="button">⇄</button>` : ''}`).join('')}</div>
        <div>${msg}</div></div>`);
      document.querySelectorAll('.sw').forEach(b => b.onclick = () => { const i = +b.dataset.i; [a[i], a[i + 1]] = [a[i + 1], a[i]]; swaps++; sfx('blip');
        if (a.every((x, k) => !k || a[k - 1] <= x)) { topic('algo', true); if (swaps <= inv) award('noswap'); msg = `<div class="info good"><p><b>Отсортировано за ${swaps} ${swaps === inv ? '— ровно минимум!' : `(минимум ${inv})`}</b> Пузырёк меняет только «неправильные» пары соседей — столько, сколько пар стоит не по порядку.</p></div>`; render(); document.querySelectorAll('.sw').forEach(x => x.disabled = true); setTimeout(() => { panelKeys = null; gain(30, 20); resolve({ swaps }); }, 1800); return; }
        msg = a[i] > a[i + 1] ? '<div class="info tip"><p>Эта пара теперь стоит неправильно — лишний обмен.</p></div>' : ''; render(); });
    }
    render();
  });
}
function guessGame(opts = {}) {
  return new Promise(resolve => {
    const N = 100, lim = opts.lim || (NOVICE() ? 10 : 7); let secret = 1 + Math.floor(Math.random() * N), tries = 0, lo = 1, hi = N, log = [];
    const head = opts.head ? opts.head() : `<div class="phead"><h2>Угадай том</h2><span class="pchip">попыток: ${lim}</span></div>`;
    let show = msg => numPanel(head, `<p class="ctask">${opts.text || 'Библиотекарь загадала номер тома от 1 до 100. Называй номер — она скажет «больше» или «меньше».'}</p>
      <div class="glog">${log.map(([g, s]) => `<span class="${s}">${g} ${s === 'up' ? '↑ больше' : s === 'down' ? '↓ меньше' : '✓'}</span>`).join('')}</div><p class="small muted">Сейчас число где-то между ${lo} и ${hi}. Попытка ${tries + 1} из ${lim}.</p>`, async g => {
        tries++; if (g === secret) { log.push([g, 'ok']); topic('algo', true); sfx('win'); panelKeys = null; resolve({ tries, ok: true }); return; }
        if (g < secret) { log.push([g, 'up']); lo = Math.max(lo, g + 1); } else { log.push([g, 'down']); hi = Math.min(hi, g - 1); } sfx('blip');
        if (tries >= lim) { topic('algo', false); const s = secret; secret = 1 + Math.floor(Math.random() * N); tries = 0; lo = 1; hi = N; log = []; show(`<div class="info badb"><p>Попытки кончились, было ${s}. Совет: всегда называй середину оставшегося отрезка.</p></div>`); if (!NOVICE()) await hurt(); opts.onFail && opts.onFail(); return; }
        show(); }, msg);
    const show0 = show; show = m => { show0(m); opts.onShow && opts.onShow(); };
    show();
  });
}
const BK_N = 15;
function bkSecret() { if (S.flags.c3bk == null) { S.flags.c3bk = Math.floor(Math.random() * BK_N); save(); } return S.flags.c3bk; }
async function openShelf(i) {
  if (S.flags.c3shelf) return say([{ who: 'iron', text: 'Мы уже нашли нужную книгу.' }]);
  const s = bkSecret(), st = W.bkLog || (W.bkLog = []);
  if (!S.flags.c3l2in) return say([{ who: 'iron', text: 'Шкафы с номерами 1–15. Сначала поговорим с библиотекарем.' }]);
  st.push(i); sfx('blip');
  if (i === s) { const n = st.length; W.bkLog = []; S.flags.c3shelf = true; gain(n <= 4 ? 30 : 15, n <= 4 ? 25 : 10); topic('algo', n <= 4); save(); sfx('win');
    return cut(async () => { await say([{ who: 'iron', text: n <= 4 ? `Нашли за ${n}! Двоичный поиск: 15 шкафов — хватает 4 попыток. Приз — двадцать пять байт.` : `Нашли за ${n}. Работает, но двоичным поиском хватило бы 4: открывай средний шкаф и отбрасывай половину.` }]); libGoal(); }); }
  tip(`Шкаф ${i + 1}: «Нужная книга ${i < s ? 'правее →' : '← левее'}»`);
}
function libGoal() {
  const f = S.flags;
  if (!f.c3l2in) { W.marker = { r: 7, c: 10 }; setHint('Поговори с Сортировщицей Пузырьковой'); return; }
  if (!f.c3sort) { W.marker = { r: 7, c: 10 }; setHint('Помоги расставить книги: «Пузырёк»'); return; }
  if (!f.c3guess) { W.marker = { r: 7, c: 10 }; setHint('Найди том с путём к ядру: «Угадай том»'); return; }
  W.marker = { r: 6, c: 0 }; setHint(f.c3shelf ? 'Путь к ядру найден! К порталу — на запад' : 'Путь к ядру найден! Загадка: найди книгу среди 15 шкафов. Или к порталу — на запад');
}
async function talkPuz() {
  const f = S.flags;
  if (!f.c3l2in) {
    await say([{ who: 'puz', text: 'Тише, это библиотека! …Ах, это вы. Тогда можно громко: ПОМОГИТЕ!' },
      { who: 'puz', text: 'Зависон перемешал все тома. А в одном из них — карта пути к ядру процессора. Искать её перебором — до пенсии.' },
      { who: 'iron', text: 'Значит, сначала наведём порядок, а потом будем искать умно. Это и есть алгоритмы: сортировка и поиск.' }]);
    f.c3l2in = true; save(); findFile('algos');
  }
  if (!f.c3sort) { await withExit(bubbleGame(), 'bubble'); closePanel(); f.c3sort = true; save();
    await say([{ who: 'puz', text: 'Какая красота! Каждый том на своём месте. Теперь искать можно не подряд, а пополам.' }]); libGoal(); return; }
  if (!f.c3guess) {
    await say([{ who: 'puz', text: 'Я загадаю номер тома с картой. Называй номер — я скажу «больше» или «меньше». У тебя семь попыток. Хитрость: называй середину.' }]);
    const r = await withExit(guessGame(), 'guess'); closePanel(); if (r && r.tries && r.tries <= 7) award('binsearch');
    f.c3guess = true; f.c3l2done = true; save();
    await say([{ who: 'puz', text: 'Нашёлся! Каждая попытка отбрасывает половину: 100 → 50 → 25 → 13 → 7 → 4 → 2 → 1. Семь шагов — и готово.' },
      { who: 'iron', text: 'На карте вход в ядро процессора. Зависон там. Последняя остановка, Курсор.' }]);
    toast('Ядро: ' + c3Load() + '%', 'Библиотека алгоритмов пройдена', 'lvl'); libGoal(); return;
  }
  await stageSay('puz', [{ who: 'puz', text: 'Заходите. Книги стоят по порядку — и я тоже счастлива по порядку.' }]);
}
const LIB_MAP = (() => { const g = []; for (let r = 0; r < 13; r++) { let row = ''; for (let c = 0; c < 21; c++) row += r === 0 || r === 12 || c === 20 || (c === 0 && r !== 6) ? 'x' : 'g'; g.push(row); }
  const put = (r, c) => { g[r] = g[r].slice(0, c) + 't' + g[r].slice(c + 1); };  return g; })();
function drawLibObj(c, o, t) {
  if (LEVEL !== 'lib') return false;
  const x = o.c * TS, y = o.r * TS, cx = x + 16, by = y + TS;
  if (o.id === 'puz') { if (hubIm('l2_cd')) drawH(c, 'l2_cd', cx, by + 8, 1.3); else if (hubIm('li_rug')) drawH(c, 'li_rug', cx, by + 10, 1.2); return drawGlyph(c, 'puz', cx, by, 30, t); }
  if (o.id.startsWith('bk')) { const i = o.i, seen = (W.bkLog || []).includes(i), found = S.flags.c3shelf && i === S.flags.c3bk, R = (a, b, w, h, col) => { c.fillStyle = col; c.fillRect(x + a, y + b, w, h); };
    const shI = hubIm(['lb_sh0', 'lb_sh2', 'lb_sh1', 'lb_sh3'][i % 4]) || hubIm(['l2_sh0', 'l2_sh1', 'l2_sh2'][i % 3]) || hubIm(['li_shelf0', 'li_shelfB', 'li_shelfG'][i % 3]); if (shI) { c.imageSmoothingEnabled = false; const sw2 = Math.round(shI.naturalWidth * 1.15), sh2 = Math.round(shI.naturalHeight * 1.15); c.drawImage(shI, x + 16 - Math.round(sw2 / 2), y + TS - sh2, sw2, sh2); } else { R(2, -8, 28, 38, '#0b1410'); R(4, -6, 24, 34, '#6b4a2b'); }
    if (!shI) for (let s = 0; s < 3; s++) { R(4, -4 + s * 11, 24, 2, '#4a3320'); for (let k = 0; k < 5; k++) R(6 + k * 4, s * 11 - 2 - 6 + 6, 3, 8, ['#d65a5a', '#5a8ad6', '#ffd36b', '#5ab06b', '#b05ad6'][(k + s + i) % 5]); }
    if (seen) { c.fillStyle = 'rgba(10,14,20,.55)'; c.fillRect(x + 4, y - 6, 24, 34); } if (found) { c.fillStyle = 'rgba(255,211,107,.45)'; c.fillRect(x + 4, y - 6, 24, 34); }
    plaque(c, i + 1, cx, by + 4, 'wood', true); return true; }
  return false;
}
async function sceneC3L2() {
  enterLevel('lib'); placePlayer(6, 1, 6, 0); camUpdate(true); W.bkLog = [];
  W.objs = [
    { id: 'puz', r: 7, c: 10, vis: true, on: () => talkPuz() },
    ...Array.from({ length: BK_N }, (_, i) => ({ id: 'bk' + i, i, r: 2, c: 3 + i, vis: true, soft: () => true, on: () => openShelf(i) })),
    { id: 'libnote', r: 4, c: 18, vis: true, soft: () => true, on: () => say([{ who: 'sys', text: 'Табличка: «Шкафы стоят по порядку. Одна книга — особенная. Каждый шкаф подскажет, левее она или правее. Найдёшь за 4 — получишь приз».' }]) },
    ...[['p_lamp', 5, 3], ['p_lamp', 5, 17], ['p_plant', 11, 1], ['p_bench', 7, 5], ['p_bench', 7, 15]].map(([spr, r, c]) => ({ id: 'deco', spr, r, c, vis: true }))];
  W.triggers = [{ repeat: true, test: (r, c) => r === 6 && c === 0, run: async () => { sceneHub('c2'); } }];
  W.mobs = spawnMobs('none', [[8, 10], [11, 14]]);
  W.bytes = S.flags.c3l2bytes ? [] : [{ r: 11, c: 5 }, { r: 5, c: 10 }, { r: 8, c: 18 }];
  W.onByte = () => { if (!W.bytes.length) S.flags.c3l2bytes = true; };
  W.objs.push(...pushObjs('lib')); addProps(PROPS.lib); addZNotes(); checkpoint('C3-L2'); hud(); libGoal();
}
/* ================== C3-BOSS «Ядро процессора»: Зависон ================== */
const ZAV_FN = [
  { code: 'def подождите(минуты):\n    return минуты * 60\n\nprint(подождите(3))', ask: 'Сколько секунд Зависон заставит ждать?', num: 180, e: '3 × 60 = 180 секунд. Функция вернула результат через return.' },
  { code: 'def зависнуть(x):\n    if x > 10:\n        return 0\n    return x + 1\n\nprint(зависнуть(зависнуть(9)))', ask: 'Что напечатает программа?', num: 11, e: 'зависнуть(9) = 10 (10 не больше 10). Потом зависнуть(10) = 11.' }];
const ZAV_BUGS = [
  { goal: 'Посчитать сумму 1 + 2 + 3 + 4', lines: ['total = 0', 'for i in range(1, 5):', '    total = i', 'print(total)'], bug: 2, e: 'total = i каждый раз затирает сумму. Нужно total = total + i.' },
  { goal: 'Проверить, чётное ли число', lines: ['def чётное(n):', '    return n % 2 == 1', '', 'print(чётное(4))'], bug: 1, e: 'Чётные числа делятся на 2 без остатка: нужно n % 2 == 0.' },
  { goal: 'Обратный отсчёт 10, 9, … 1', lines: ['i = 10', 'while i > 0:', '    print(i)', '    i = i + 1'], bug: 3, e: 'i растёт, и i > 0 истинно всегда — вечный цикл. Нужно i = i − 1.' }];
function zavBossGame() {
  return new Promise(resolve => {
    let hp = 3, errs = 0;
    const head = ph => `<div class="bhead"><canvas id="bossc" width="96" height="96"></canvas><div class="bmeta"><div class="kicker">Финальный босс</div><div class="bname" style="color:#d9c6ff">Зависон</div><div class="bhp">${[0, 1, 2].map(k => `<i class="${k < hp ? 'on' : ''}"></i>`).join('')}</div><div class="bphase">Фаза ${ph} из 3</div></div></div>`;
    const por = () => setTimeout(() => { const cv = $('#bossc'); if (cv) portrait(cv, 'zav'); }, 0);
    const freeze = async () => { errs++; const w = document.querySelector('#panel .wrap'); if (w) { w.classList.add('frozen'); setTimeout(() => w.classList.remove('frozen'), 2500); } if (!NOVICE()) await hurt(); };
    let qi = 0;
    const p1 = msg => { const Q = ZAV_FN[qi]; numPanel(head(1) + `<div class="phead"><h2>Функции ожидания</h2></div>`, `<pre class="pcode">${esc(Q.code)}</pre><p class="ctask">${esc(Q.ask)}</p>`, async n => {
      if (n === Q.num) { topic('funcs', true); sfx('ok'); qi++; if (qi >= ZAV_FN.length) { hp = 2; await bossSay([{ who: 'zav', text: 'Подождите, идёт обработка… вашей наглости. Хорошо. Я загадаю число. Попробуй угадать — у меня их сто!' }]); p2(); return; } p1(`<div class="info good"><p>${esc(Q.e)}</p></div>`); return; }
      topic('funcs', false); p1(`<div class="info badb"><p>${esc(Q.e)}</p></div>`); await freeze(); }, msg); por(); };
    const p2 = async () => { await guessGame({ head: () => head(2) + '<div class="phead"><h2>Число Зависона</h2></div>', text: 'Зависон загадал число от 1 до 100. Найди его двоичным поиском!', onShow: por, onFail: () => { errs++; } }); por(); hp = 1;
      await bossSay([{ who: 'zav', text: 'Невозможно! Ладно. Мои программы безупречны. Найди в них хоть одну ошибку!' }]); p3(); };
    let bi = 0;
    const p3 = msg => { const B = ZAV_BUGS[bi];
      openPanel(`<div class="wrap">${head(3)}<div class="phead"><h2>Найди баг</h2><span class="pchip">программа ${bi + 1} из ${ZAV_BUGS.length}</span></div><p class="ctask">Задача программы: <b>${esc(B.goal)}</b>. Нажми на строку с ошибкой.</p>
        <div class="dcode">${B.lines.map((l, k) => `<button class="dl bugl" data-k="${k}" type="button"><span class="dn">${k + 1}</span><code>${esc(l) || '&nbsp;'}</code></button>`).join('')}</div><div>${msg || ''}</div></div>`); por();
      document.querySelectorAll('.bugl').forEach(b => b.onclick = async () => { const k = +b.dataset.k;
        if (k === B.bug) { topic('algo', true); sfx('ok'); bi++; if (bi >= ZAV_BUGS.length) { panelKeys = null; resolve({ errs }); return; } p3(`<div class="info good"><p><b>Баг пойман!</b> ${esc(B.e)}</p></div>`); return; }
        topic('algo', false); p3(`<div class="info badb"><p>Эта строка в порядке. Подумай, что делает программа на каждом шаге.</p></div>`); await freeze(); }); };
    p1();
  });
}
async function sceneC3BOSS() {
  enterLevel('core'); placePlayer(11, 10, 12, 10); camUpdate(true);
  W.objs = [{ id: 'zavboss', r: 6, c: 10, fp: [[5, 9], [5, 10], [5, 11], [6, 9], [6, 11]], vis: true, on: () => zavFight() }];
  W.triggers = [{ repeat: true, test: (r, c) => r === 12 && c === 10, run: async () => { sceneHub('c2'); } }];
  addProps(PROPS.core); addZNotes(); checkpoint('C3-BOSS'); hud();
  W.marker = S.flags.c3bossdone ? { r: 12, c: 10 } : { r: 8, c: 10 }; setHint(S.flags.c3bossdone ? 'Компьютер работает! Возвращайся в город' : 'Ядро процессора. В центре — Зависон');
}
function drawCoreDecor(c, t) { if (hubIm('lm_crystal')) { c.save(); c.globalAlpha = S.flags.c3bossdone ? 1 : 0.85 + 0.1 * Math.sin(t / 400); drawH(c, 'lm_crystal', 10 * TS + 16, 3 * TS + 26, 0.95); c.restore(); } else if (hubIm('cr_plat')) { } else if (hubIm('co_crystal')) { c.save(); c.globalAlpha = S.flags.c3bossdone ? 1 : 0.75 + 0.15 * Math.sin(t / 400); drawH(c, 'co_crystal', 10 * TS + 16, 3 * TS + 8, 0.9); c.restore(); } if (S.flags.c3bossdone) return; c.save(); c.font = '800 12px "JetBrains Mono", monospace'; c.textAlign = 'center'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + t / 2400, x = 10 * TS + 16 + Math.cos(a) * 140, y = 6 * TS + 10 + Math.sin(a) * 70; c.fillStyle = 'rgba(217,198,255,.5)'; c.fillText('⌛', x, y); } c.restore(); }
function drawCoreObj(c, o, t) {
  if (LEVEL !== 'core' || o.id !== 'zavboss') return false;
  const x = o.c * TS + 16, by = o.r * TS + TS;
  if (S.flags.c3bossdone) { c.save(); c.font = '800 11px "JetBrains Mono", monospace'; c.textAlign = 'center'; c.fillStyle = '#c8ffd9'; c.fillText('Готово ✓', x, by - 10); c.restore(); return true; }
  c.fillStyle = 'rgba(160,120,255,.2)'; c.beginPath(); c.ellipse(x, by - 4, 40, 10, 0, 0, Math.PI * 2); c.fill();
  if (hubIm('m_zav_0') && drawH(c, 'm_zav_' + (Math.floor(t / 600) % 2), x, by + 2, 1.3)) return true;
  if (drawPx(c, 'zav', Math.floor(t / 600) % 2, x, by, 2)) return true;
  c.save(); c.font = '800 54px Rubik, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#d9c6ff'; c.fillText('⌛', x, by - 6); c.restore(); return true;
}
async function zavFight(rematch) {
  if (S.flags.c3bossdone && !rematch) { const k = await choose(['Реванш (тренировка, без риска)', 'Просто постоять рядом'], 'Здесь больше никто не зависает. Только процессор тихо гудит.'); return k === 0 ? zavFight(true) : undefined; }
  W.marker = null; setHint('');
  await say([{ who: 'zav', text: 'Подождите, идёт обработка… Курсор? Опять ты. Прошёл болота, загрузку, оперативку…' },
    { who: 'zav', text: 'Знаешь, почему я всех замедляю? Потому что всем некогда. Никто не хочет разбираться, как всё устроено. Нажали — ждут. Не дождались — злятся.' },
    { who: 'iron', text: 'А Курсор разобрался. Двоичный код, логика, переменные, циклы, функции. Он не ждёт — он понимает.' },
    { who: 'zav', text: 'Понимает? Проверим. Три испытания. Проиграешь — и этот компьютер зависнет навсегда.' }]);
  if (!rematch) await zavTalkBefore();
  if (rematch) PRACTICE = true; let r; try { r = await withExit(zavBossGame(), 'zavboss'); } finally { PRACTICE = false; } closePanel();
  if (rematch) { gain(30, 0); toast('Реванш выигран', '+30 XP'); return gameEnd(); }
  S.flags.c3bossdone = true; S.flags.c3done = true; gain(250, 150); S.skillPts = (S.skillPts || 0) + 1; award('debugger'); award('allclear'); save(); hud();
  await say([{ who: 'zav', text: 'Подождите, идёт обработка… Обработка… Обработка завершена.' },
    { who: 'zav', text: 'Странно. Я впервые закончил обработку. Это… приятно.' },
    { who: 'iron', text: 'Зависон, ты не злодей. Ты песочные часы. Ты нужен, чтобы показывать: компьютер думает. Просто ты слишком увлёкся.' },
    { who: 'zav', text: 'Показывать… пока компьютер думает. Не дольше, чем нужно. Я… попробую.' }]);
  await zavAfter();
  await say([
    { who: 'sys', text: 'По всему компьютеру загораются огни. Винт Семёныч раскручивается, Шрифтина вешает новые вывески, Поливалкин поливает грядки ровно один раз, портал ведёт прямо, а Модем молчит и счастлив.' },
    { who: 'pal', text: 'Неплохо, Курсор. Для новичка. В моё время… ладно. Ты молодец. Без «но».' },
    { who: 'iron', text: 'Знаешь, что самое главное? Ты теперь знаешь, как устроен компьютер изнутри. Это не магия. Это ты, я и немного логики.' }]);
  gameEnd();
}
function gameEnd() {
  const T = S.topics || {}, lvl = k => { const o = T[k] || { ok: 0, err: 0 }, n = o.ok + o.err; return n ? Math.max(1, Math.round(o.ok / n * 10)) : 5; };
  const tops = [['binary', 'Двоичная система'], ['hardware', 'Устройство ПК'], ['encoding', 'Кодировки'], ['logic', 'Логика'], ['algo', 'Алгоритмы'], ['vars', 'Переменные'], ['cond', 'Условия'], ['loops', 'Циклы'], ['funcs', 'Функции']];
  openPanel(`<div class="wrap endscr"><div class="kicker">Debug Quest</div><h2 style="font-size:34px">Компьютер работает!</h2>
    <p class="ctask">Ты прошёл всю игру — от двоичных болот до ядра процессора. Зависон больше не зависает, а показывает, что компьютер думает. Ровно столько, сколько нужно.</p>
    <p class="ctask">${(S.choice || {}).zav === 'city' ? 'Зависон переехал в город и учится прыгать по кочкам у Бита Битовича.' : (S.choice || {}).zav ? 'Зависон остался в ядре и честно показывает часики, пока процессор думает.' : ''} В понедельник компьютер кабинета информатики загрузится за секунды — и его никто не отформатирует.</p>
    <div class="cards">${[['Уровень', levelOf(S.xp)], ['XP', S.xp], ['Байты', S.bytes], ['Ачивки', (S.ach || []).length]].map(([a, b]) => `<div class="card"><span class="d">${a}</span><span class="t">${b}</span></div>`).join('')}</div>
    <div class="info"><h3>Чему ты научился</h3>${tops.map(([k, n]) => `<div class="trow"><span>${n}</span><div class="lbar"><i style="width:${lvl(k) * 10}%"></i></div><b>${lvl(k)}/10</b></div>`).join('')}</div>
    <div class="info good"><p>Спасибо, что играл! Город остаётся открытым: возвращайся в Корзину потренироваться, ищи загадки и прокачивай навыки.</p></div>
    <div class="row"><button class="btn primary" id="endHub" type="button">В город</button><button class="btn" id="endRe" type="button">Реванш с Зависоном</button></div></div>`);
  $('#panel').classList.add('setupBg');
  $('#endHub').onclick = () => { closePanel(); goto('C1-MAP'); };
  $('#endRe').onclick = () => { closePanel(); zavFight(true); };
}

Object.assign(LABELS, { secret: ['Что-то блестит', 26], codeterm: ['Терминал Python', 44], znote: ['Записка', 30], psign: ['Разгрузка', 34], fnbot: ['Функций Параметрович', 42], puz: ['Сортировщица Пузырькова', 42], fmB: ['Табло', -18], fmD: ['double', -14], fmA: ['add3', -14], fmQ: ['square', -14], fmR: ['reset', -14], libnote: ['Табличка', 34], zavboss: ['Зависон', 80] });
/* ================== Живой город: реплики по этапам сюжета ================== */
function storyStage() { const f = S.flags; return f.c3done ? 'end' : f.c2done ? 'c3' : f.c1done ? 'c2' : 'c1'; }
const TL = (who, text, emo) => emo == null ? { who, text } : { who, text, emo };
const STAGE_TALK = {
  bit: {
    c2: [[TL('bit', 'Ква! Система загрузилась, а мухи — нет. Мухи теперь в портал залетают и вылетают. По кругу.'), TL('iron', 'Это Бесконечный Цикл. Он гоняет по кругу всё подряд.')],
      [TL('bit', 'Знаешь, переменная — это как моя кочка. На ней можно сидеть, а можно согнать и сесть другому. Значение меняется, кочка остаётся.')],
      [TL('bit', 'Я бит. Ноль или один. Мне проще всех: никаких условий. Хотя… если муха — то прыгаю. О. Это же условие.')]],
    c3: [[TL('bit', 'Говорят, Зависон заперся в ядре процессора. Я туда не ходок: там жарко, а я земноводное.')],
      [TL('bit', 'Функция — это как мой прыжок. Дал направление — получил результат. Каждый раз одинаковый, если направление одно и то же.')]],
    end: [[TL('bit', 'Ква-а! Мухи летают прямо, портал ведёт прямо, а я сижу. Идеальный компьютер.')],
      [TL('bit', 'Помнишь болото? Ты тогда путал нули с единицами. А теперь — ядро процессора. Горжусь. Ква.')],
      [TL('bit', 'Совет на будущее: если компьютер завис — не стучи по нему. Это просто Зависон думает. Дай ему секунду.')]]
  },
  palnpc: {
    c2: [[TL('pal', 'Загрузились. Теперь программы приехали в оперативку — и стоят. Как в пятницу в очереди за пирожками.'), TL('pal', 'Заходи в портал. Начни со склада переменных: без переменных программа как я без батарейки.')],
      [TL('pal', 'Цикл — полезная вещь. Повторить десять раз — пожалуйста. Повторить бесконечно — это уже не цикл, это моя тёща.'), TL('iron', 'У тебя нет тёщи, ты калькулятор.'), TL('pal', 'Это не важно.')]],
    c3: [[TL('pal', 'Функции! Наконец-то тема, в которой я эксперт. Даёшь мне 2 и 2 — возвращаю 4. Всю жизнь так работаю.')],
      [TL('pal', 'Двоичный поиск — гениальная штука. Сто чисел — семь вопросов. Я так ищу очки: «левее или правее?» Правда, обычно они у меня на лбу.')]],
    end: [[TL('pal', 'Ну что, Курсор. Ты теперь знаешь больше, чем я в твои годы. Правда, мне было ноль лет — я калькулятор.')],
      [TL('pal', 'Пятница наступила, а компьютер работает. Впервые за тридцать лет. Пойду отдохну. Поделю ноль на ноль… шучу. Никогда так не делай.')],
      [TL('pal', 'Если что-то сломается — ты знаешь, что делать: найти ошибку, понять, почему она там, и исправить. Остальное — детали.')]]
  },
  yo: {
    c2: [[TL('yo', 'Вывески починили! Меня снова пишут как «Ё». Хотя в паспорте всё равно «Е». Это уже не кодировка, это бюрократия.')]],
    c3: [[TL('yo', 'Я слышала, в библиотеке книги расставляют по алфавиту. Надеюсь, «Ё» не поставят после «Я». Опять.')]],
    end: [[TL('yo', 'Ёлки, ёжики, всё ёмко и чётко! Спасибо, Курсор. Жизнь снова ё.')]]
  },
  repl: {
    c2: [[TL('repl', 'Работы стало меньше. Теперь меня ставят только туда, где правда непонятно. Например, в почерк Палыча.')]],
    c3: [[TL('repl', 'Говорят, есть функции, которые возвращают None. Это как я, только вежливее.')]],
    end: [[TL('repl', 'Я в отпуске! Все символы на своих местах. Если увидишь меня в тексте — знай: кто-то перепутал кодировку. Ты знаешь, как это чинить.')]]
  },
  smile: {
    c2: [[TL('smile', 'Улыбаюсь! Хотя в программах условий меня не используют. «Если ☺ — то…» — а жаль.')]],
    c3: [[TL('smile', 'Я храню себя в 4 байтах UTF-8. Функция «улыбнуться» у меня без параметров. Всегда возвращает ☺.')]],
    end: [[TL('smile', '☺☺☺ Это цикл из трёх улыбок. Конечный! Не волнуйся.')]]
  },
  carrot: {
    c2: [[TL('carrot', 'Поливалкин теперь поливает один раз. Как по учебнику. Я впервые сухая и счастливая.')]],
    c3: [[TL('carrot', 'Слышала, в главном городе сортируют книги. А меня бы кто отсортировал от редиски.')]],
    end: [[TL('carrot', 'Расту по алгоритму: полили — подождала — выросла. Никаких бесконечных циклов.')]]
  },
  fount: {
    c2: [[TL('iron', 'Фонтан крутит воду по кругу. Но это правильный цикл: он останавливается, когда вода кончается.')]],
    c3: [[TL('iron', 'Кулер охлаждал процессор. Скоро нам туда. Жаль, фонтан с собой не взять.')]],
    end: [[TL('iron', 'Фонтан снова охлаждает площадь. А процессор теперь не перегревается: Зависон больше не заставляет его думать впустую.')]]
  },
  shrift: {
    c2: [[TL('shrift', 'Все вывески ровные! Теперь печатаю афиши для портала. «Маршрут: туда и обратно. Один раз».')]],
    c3: [[TL('shrift', 'Функция — как типографский штамп. Сделала один раз — печатаешь сколько угодно. Только буквы меняешь.')]],
    end: [[TL('shrift', 'Я напечатала благодарность! «Курсору — от всего города». Шрифт — с засечками. Для торжественности.')]]
  },
  poliv: {
    c2: [[TL('poliv', 'Если грядка сухая — поливаю. Иначе — отдыхаю. Слышал, в городе есть Светофор, который до сих пор паникует? Передайте ему мою блок-схему.', 1)]],
    c3: [[TL('poliv', 'Я теперь написал функцию «полить(грядка)». Вызываю — и всё. Удобно! Раньше я каждый раз заново вспоминал, как держать лейку.', 1)]],
    end: [[TL('poliv', 'Сад цветёт! Морковка довольна, я доволен. Всё по блок-схеме: начало, полить, конец.', 1)]]
  },
  iks: {
    c3: [[TL('iks', 'Склад работает. Каждая коробка подписана, каждое значение на месте. Говорят, ты идёшь к Зависону? Возьми переменную «смелость». Она у тебя уже True.')]],
    end: [[TL('iks', 'x = «счастливый кладовщик». Значение обновлено. Спасибо, Курсор.')]]
  },
  svet: {
    c3: [[TL('svet', 'Зелёный! Если идёшь в ядро — зелёный. Если возвращаешься — тоже зелёный. Иначе… тоже зелёный. Я теперь всем даю зелёный.'), TL('iron', 'Это уже не условие.'), TL('svet', 'Ладно, ладно. По правилам.')]],
    end: [[TL('svet', 'Красный — стой, жёлтый — жди, зелёный — иди. Первое истинное условие. Я спокоен как никогда.')]]
  },
  modem: {
    c3: [[TL('modem', 'Тишина… Хотя иногда я скучаю. Пшшш-крррр. Всё, соскучился. Больше не буду.')]],
    end: [[TL('modem', 'Позвонил один раз. Сказал «спасибо». Положил трубку. Вот это цикл с break.')]]
  },
  fnbot: {
    end: [[TL('fnbot', 'Вход: Курсор, победивший Зависона. Обработка… Выход: «Ура».')],
      [TL('fnbot', 'Совет: если программа длинная — разбей на функции. Каждую можно проверить отдельно. Так ищут ошибки настоящие программисты.')]]
  },
  puz: {
    end: [[TL('puz', 'Все книги на местах! Можно громко: УРА! …Ой. Тише. Это всё-таки библиотека.')],
      [TL('puz', 'Сортировка пузырьком медленная, зато понятная. В настоящих программах есть быстрее: сортировка слиянием, быстрая сортировка. Почитай — тебе понравится.')]]
  }
};
async function stageSay(id, base) {
  const st = storyStage(), pool = STAGE_TALK[id] && STAGE_TALK[id][st];
  if (!pool || !pool.length) return say(base);
  const k = 'tk_' + id + '_' + st, n = S.flags[k] || 0; S.flags[k] = n + 1; save();
  return say(pool[n % pool.length]);
}
// эпилог в городе после финала
async function hubEpilogue() {
  if (!S.flags.c3done || S.flags.epilogue) return;
  S.flags.epilogue = true; save();
  await cut(() => say([TL('sys', 'На площади Оперативки собрался весь город. Над фонтаном висит вывеска Шрифтины: «СПАСИБО, КУРСОР!»'),
    TL('iron', 'Курсор, смотри. Все пришли. Бит, Палыч, буквы с улицы, даже Морковка — Поливалкин её привёз в лейке.'),
    TL('bit', 'Ква! Я за тобой с самого болота наблюдал. Ты ни разу не сдался. Ну, может, разок. Но потом всё равно прыгнул.'),
    TL('pal', 'Речь говорить не буду. Скажу коротко: молодец. Это всё. …Ладно, ещё: ты лучший ученик, который у меня был.'),
    TL('iron', 'Палыч, он у тебя единственный ученик.'), TL('pal', 'Это не важно.'),
    ...(S.flags.c1kind ? [TL('krakboss', 'ПРИВЕТ, КУРСОР. Я ТЕПЕРЬ ПОМОГАЮ ШРИФТИНЕ: ИЩУ БУКВЫ НЕ В ТОЙ КОДИРОВКЕ. МЕНЯ ПОНИМАЮТ — И Я ПОНИМАЮ.')] : [TL('iron', 'Кракозябр сидит в карантине и учит таблицу ASCII. Говорят, дошёл уже до буквы «K».')]),
    ...((S.choice || {}).loop === 'clock' ? [TL('loop', 'Тик-так! Ровно полдень! Перерыв! …Я теперь часы на площади. Все сверяются со мной.')] : (S.choice || {}).loop ? [TL('loop', 'Карусель крутится: три круга — перерыв. Очередь из букв до самого фонтана!')] : []),
    ...((S.choice || {}).zav === 'city' ? [TL('zav', 'Подождите… Нет, не надо ждать. Я просто пришёл. Сказать… спасибо. Бит обещал научить меня прыгать по кочкам.'), TL('bit', 'Ква! Он прыгает медленно, зато точно.')]
      : (S.choice || {}).zav ? [TL('sys', 'Из ядра процессора приходит сообщение: «Компьютер думает 0,3 секунды. Показываю часики 0,3 секунды. Всё честно. — З.»')] : []),
    ...(zRead() >= ZNOTES.length ? [TL('pal', 'И ещё. Ты нашёл все записки Зависона. Мало кто дочитывает чужие дневники до конца. А ты понял, что злодей — это просто тот, кого не дослушали.')] : []),
    TL('iron', 'А в понедельник учитель включит компьютер — и он загрузится за секунды. Никто его не отформатирует. Мы все останемся.'),
    TL('iron', 'Курсор, а ведь всё, что ты прошёл, — это правда так работает. Нули и единицы, BIOS, кодировки, логика, переменные, циклы, функции, алгоритмы.'),
    TL('iron', 'Теперь, когда будешь сидеть за настоящим компьютером, знай: внутри него — целый город. И ты знаешь, как он устроен.'),
    TL('sys', 'Где-то вдалеке на секунду появляются песочные часы. Крутятся ровно одну секунду — и исчезают. Зависон работает честно.'),
    TL('iron', 'Город открыт. Ищи загадки, качай навыки, тренируйся в Корзине. А если соскучишься по Зависону — портал знает дорогу.'),
    ...(S.flags.keshDone ? [TL('kesh', 'И от меня спасибо! Я теперь считаю байты у Буфера. Ни одного не украл. Почти. Шучу — ни одного!')] : [])]));
  await mondayScene();
  hubGoal();
}


/* ================== Сенсорные кнопки ================== */
(function () {
  if (!isTouch) return;
  const v = $('#view');
  v.insertAdjacentHTML('beforeend', '<div id="pad" aria-hidden="true"><span class="knob"></span></div><button id="actBtn" type="button" aria-label="Действие">ОК</button>');
  const send = (type, key) => document.dispatchEvent(new KeyboardEvent(type, { key, bubbles: true }));
  const pad = $('#pad'), knob = pad.querySelector('.knob'); let cur = null;
  const press = k => { if (cur === k) return; release(); cur = k; send('keydown', k); };
  const release = () => { if (!cur) return; send('keyup', cur); cur = null; };
  const reset = () => { release(); knob.style.transform = ''; pad.classList.remove('on'); };
  const move = e => { const r = pad.getBoundingClientRect(), R = r.width / 2 - 14; let x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; const d = Math.hypot(x, y);
    if (d > R) { x *= R / d; y *= R / d; } knob.style.transform = `translate(${x}px,${y}px)`;
    if (d < 14) { release(); return; } press(Math.abs(x) > Math.abs(y) ? (x > 0 ? 'ArrowRight' : 'ArrowLeft') : (y > 0 ? 'ArrowDown' : 'ArrowUp')); };
  pad.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); pad.setPointerCapture(e.pointerId); pad.classList.add('on'); move(e); });
  pad.addEventListener('pointermove', e => { if (pad.hasPointerCapture(e.pointerId)) move(e); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => pad.addEventListener(t, reset));
  pad.addEventListener('contextmenu', e => e.preventDefault());
  const act = $('#actBtn');
  act.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (MODE === 'world' && typeof keyInteract === 'function') keyInteract(); });
  setInterval(() => {
    const on = inGame && MODE === 'world' && !$('#cv').hidden && dlg.hidden && $('#panel').hidden && $('#modal').hidden;
    v.classList.toggle('touchctl', on); if (!on) reset();
    act.classList.toggle('near', on && !W.locked && !!(typeof nearObj === 'function' && nearObj()));
  }, 150);
})();


/* ================== Наполнение локаций: предметы-зоны ================== */
// ширина PNG прямо из base64 (картинка может ещё не догрузиться — декор не должен пропадать)
function artW(k) { const im = hubIm(k); if (im) return im.naturalWidth; try { const s = atob(HUB_ART[k].split(',')[1].slice(0, 32)); return ((s.charCodeAt(16) << 24) | (s.charCodeAt(17) << 16) | (s.charCodeAt(18) << 8) | s.charCodeAt(19)) / (HUB_HI[k] || 1); } catch (e) { return 24; } }
function addProps(list) {
  for (const [k, r, cc, o = {}] of list) {
    if (!HUB_ART[k]) continue; const im = { naturalWidth: artW(k) }; const sc = o.sc || 4 / 3;
    if (o.flat) { W.flat.push({ k, r, cc, sc }); continue; }
    const c0r = Math.round(cc); W.objs.push({ id: 'prop', k, r, c: c0r, cc, sc, vis: true, blink: o.blink, glow: o.glow, anim: o.anim, ...(o.say ? { soft: () => true, on: () => say([{ who: 'sys', text: o.say }]) } : {}) });
    const n = o.w || Math.max(1, Math.round((im.naturalWidth || 24) * sc / TS)), c0 = Math.round(cc - (n - 1) / 2);
    for (let dr = 0; dr < (o.d || 1); dr++) for (let q = c0; q < c0 + n; q++) if (!(dr === 0 && q === c0r)) W.objs.push({ id: 'blk', r: r - dr, c: q, vis: true });
  }
}
function drawPropObj(c, o, t) {
  const cx = o.cc * TS + 16, by = o.r * TS + TS; drawH(c, o.anim ? o.anim + '_' + (Math.floor(t / 520) % 2) : o.k, cx, by, o.sc);
  if (o.blink && hubIm(o.k)) { const im = hubIm(o.k), w = im.naturalWidth * o.sc, h = im.naturalHeight * o.sc;
    for (let k = 0; k < o.blink; k++) { if ((Math.floor(t / 380 + k * 1.37) % 3) !== 0) continue; const fx = ((k * 0.61803) % 1) * 0.7 + 0.15, fy = ((k * 0.4142) % 1) * 0.6 + 0.15;
      c.fillStyle = k % 2 ? '#5af28f' : '#ffbe5c'; c.fillRect(Math.round(cx - w / 2 + w * fx), Math.round(by - h + h * fy), 2, 2); } }
}
function drawPropFloor(c, t) {
  if (!W.flat) return;
  for (const f of W.flat) drawH(c, f.k, f.cc * TS + 16, f.r * TS + TS - 6, f.sc);
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const o of W.objs) { if (!o.vis || !(o.glow || (o.id === 'deco' && /lamp/.test(o.spr)))) continue;
    const x = (o.cc ?? o.c) * TS + 16, y = o.r * TS + TS - 2, g = c.createRadialGradient(x, y, 4, x, y, 64);
    g.addColorStop(0, 'rgba(255,190,100,.16)'); g.addColorStop(1, 'rgba(255,190,100,0)'); c.fillStyle = g; c.fillRect(x - 64, y - 64, 128, 128); }
  c.restore();
}
const PROPS = {
  cross: [
    ['h_houseB', 4, 7, { w: 3, d: 2, sc: 1.2 }], ['h_houseA', 4, 13, { w: 3, d: 2, sc: 1.2 }],
    ['p_lamp', 1, 9], ['p_lamp', 1, 11], ['p_lamp', 11, 9], ['p_lamp', 11, 11],
    ['p_mailbox', 1, 7], ['p_signpost', 7, 2], ['p_bin', 11, 12], ['p_bench', 7, 11], ['p_fountA', 7, 8], ['p_basket', 9, 18],
    ['t_flowers', 1, 3, { flat: 1 }], ['t_flowers', 1, 5, { flat: 1 }], ['t_flowers', 1, 15, { flat: 1 }], ['t_flowers', 1, 17, { flat: 1 }], ['t_flowers', 11, 3, { flat: 1 }], ['t_flowers', 11, 16, { flat: 1 }], ['t_flowers', 9, 11, { flat: 1 }], ['p_puddle', 5, 2, { flat: 1 }]],
  ware: [
    ['wr_rack', 2, 3], ['wr_rack', 2, 7], ['wr_gate', 1, 10.5, { sc: 1.25 }], ['wr_ladder', 2, 5], ['wr_plant', 1, 19],
    ['wr_desk', 4, 7.5], ['wr_plant', 4, 6], ['m_hL_0', 7, 14, { anim: 'm_hL', say: 'Грузчик «L»: «Несу коробку в ячейку 0x0F. У каждой коробки свой адрес — иначе потеряется!»' }],
    ['wr_pallet', 8, 3], ['wr_cart', 8, 5], ['wr_barrels', 8, 16], ['wr_roll', 8, 18],
    ['wr_rack', 10, 3], ['wr_rack', 10, 16], ['wr_pallet', 10, 9], ['wr_pallet', 10, 11],
    ['wr_cable', 7, 4, { flat: 1 }], ['wr_b0', 3, 10, { flat: 1 }], ['wr_b1', 3, 11, { flat: 1 }], ['wr_chip', 9, 13, { flat: 1 }], ['wr_label', 7, 8, { flat: 1 }],
    ['wr_puddle', 9, 6, { flat: 1 }], ['wr_box', 11, 7, { flat: 1 }], ['wr_b1', 11, 15, { flat: 1 }]],
  fnshop: [
    ['fn_tools', 1, 2.5], ['fn_psu', 2, 4, { blink: 4 }], ['fn_psu', 2, 18, { blink: 4 }], ['fn_tools', 1, 14.5],
    ['fn_conv', 8, 4], ['fn_conv', 8, 15],
    ['fn_bench', 10, 3.5, { glow: 1 }], ['fn_solder', 10, 6.5], ['fn_toolbox', 11, 2], ['fn_rescrate', 11, 9],
    ['fn_fan', 9, 18], ['m_hf_0', 7, 12, { anim: 'm_hf', say: 'Робот-кулер: «Вжжж. Смазал машины функций. Каждая берёт число и возвращает новое — без сюрпризов.»' }], ['fn_conv', 10, 15], ['fn_oil', 11, 13],
    ['fn_screw', 7, 4, { flat: 1 }], ['fn_screw2', 4, 12, { flat: 1 }], ['fn_coil', 9, 15, { flat: 1 }], ['fn_res', 4, 8, { flat: 1 }], ['fn_spark', 9, 4, { flat: 1 }], ['fn_plate', 6, 6, { flat: 1 }], ['fn_plate', 6, 14, { flat: 1 }]],
  lib: [
    ['li2_ladder', 2, 2], ['li2_ladder', 2, 18],
    ['lb_shD', 5, 5], ['lb_shD', 5, 14], ['lb_sofa', 7, 17, { w: 2 }], ['lb_books', 7, 3], ['m_hr_0', 9, 12, { anim: 'm_hr', say: 'Читатель «r»: «Тсс… Я читаю про сортировку слиянием. Делишь пополам, сортируешь, склеиваешь. Красиво!»' }],
    ['li2_table', 10, 3.5, { glow: 1 }], ['li2_table', 10, 7.5, { glow: 1 }], ['li2_chair', 9, 1], ['li2_globe', 8, 7],
    ['li2_counter', 10, 15.5, { glow: 1 }], ['li2_cart', 8, 13], ['li2_plant', 11, 19], ['li2_plant', 4, 1],
    ['li2_rug', 10, 5.5, { flat: 1, sc: 1.6 }], ['li2_platter', 10, 10.5, { flat: 1, sc: 1.1 }],
    ['li2_stack', 11, 5, { flat: 1 }], ['li2_floppy', 8, 4, { flat: 1 }], ['li2_note', 9, 12, { flat: 1 }], ['li2_mark', 4, 9, { flat: 1 }], ['li2_dust', 11, 11, { flat: 1 }], ['li2_dust2', 3, 19, { flat: 1 }], ['li2_stack', 4, 16, { flat: 1 }]],
  loopa: [
    ['lo_servers', 2, 7, { blink: 6 }], ['lo_board', 2, 10, { blink: 3 }], ['lo_servers', 2, 13, { blink: 6 }],
    ['lo_watch', 4, 3], ['lo_inf', 4, 17],
    ['lo_sofa', 9, 4.5], ['lo_wheel', 8, 16], ['lo_cardbox', 9, 16],
    ['lo_card1', 7, 5, { flat: 1 }], ['lo_card2', 10, 13, { flat: 1 }], ['lo_card3', 4, 8, { flat: 1 }], ['lo_hand', 8, 13, { flat: 1 }], ['lo_chev', 10, 8, { flat: 1 }], ['lo_chev', 4, 12, { flat: 1 }],
    ['lo_chev', 3, 10, { flat: 1 }], ['lo_chev', 6, 4, { flat: 1 }], ['lo_chev', 9, 10, { flat: 1 }], ['lo_chev', 6, 16, { flat: 1 }], ['lo_chev', 4, 6, { flat: 1 }], ['lo_chev', 8, 15, { flat: 1 }],
    ['co2_lanO', 3, 5], ['co2_lanO', 3, 15], ['co2_lanO', 9, 2], ['co2_lanO', 9, 18],
    ['cr_cache', 5, 2, { blink: 5 }], ['cr_cache', 5, 18, { blink: 5 }], ['fn_fan', 7, 1], ['fn_fan', 7, 19],
    ['lo_watch', 10, 11], ['fn_conv', 10, 6], ['fn_rescrate', 7, 18],
    ['m2_hf_0', 8, 7, { anim: 'm2_hf', say: 'Архивариус «F» бегает по кругу: «Я уже девятьсот сорок раз отнёс эту дискету. Или девятьсот сорок один… Сбился на итерации!»' }],
    ['m2_hr_0', 5, 14, { anim: 'm2_hr', say: 'Ремонтник-вентилятор: «Процессор перегрелся от вечного цикла. Разорви его — и я наконец отдохну.»' }]],
  core: [
    ['cr_plat', 3, 10, { d: 2, sc: 1.25 }], ['co2_lanI', 4, 4, { glow: 1 }], ['co2_lanI', 4, 16, { glow: 1 }], ['co2_clock', 1, 4, { sc: 1 }], ['co2_clock', 1, 16, { sc: 1 }], ['co2_lanO', 10, 3], ['co2_lanO', 10, 17],
    ['cr_cache', 9, 5, { blink: 5 }], ['cr_cache', 9, 15, { blink: 5 }],
    ['cr_console', 7, 2, { glow: 1 }], ['cr_arch', 7, 18], ['cr_hglass', 10, 7], ['cr_junc', 10, 13],
    ['cr_cabS', 7, 7, { flat: 1 }], ['cr_cabS', 7, 13, { flat: 1 }], ['cr_cabT', 5, 6, { flat: 1 }], ['cr_cabC', 5, 14, { flat: 1 }], ['cr_sand', 8, 11, { flat: 1 }], ['cr_spark', 6, 4, { flat: 1 }], ['cr_sand', 11, 8, { flat: 1 }]]
};


/* ================== Полный экран на телефоне ================== */
function fsEl() { return document.fullscreenElement || document.webkitFullscreenElement; }
function fsOn() { return !!fsEl(); }
function fsCan() { const d = document.documentElement; return !!(d.requestFullscreen || d.webkitRequestFullscreen) && (document.fullscreenEnabled ?? document.webkitFullscreenEnabled ?? true); }
function fsToggle(force) {
  const d = document.documentElement;
  try {
    if (fsOn() && force !== true) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
    if (fsOn()) return;
    const p = (d.requestFullscreen || d.webkitRequestFullscreen).call(d, { navigationUI: 'hide' });
    if (p && p.then) p.then(lockLand, () => rotHint()); else lockLand();
  } catch (e) {}
}
function lockLand() { try { const o = screen.orientation; if (o && o.lock) o.lock('landscape').then(() => rotHint(), () => rotHint()); else rotHint(); } catch (e) { rotHint(); } }
function rotHint() { setTimeout(() => { if (!isTouch) return; const el = $('#rotHint'), port = innerHeight > innerWidth;
  if (port) { if (!el) { document.body.insertAdjacentHTML('beforeend', '<div id="rotHint"><div class="rbox"><div class="rph">📱</div><b>Поверни телефон боком</b><span>Debug Quest играется только горизонтально</span><span class="small">Если экран не поворачивается — включи автоповорот в шторке телефона</span></div></div>'); } }
  else { if (el) el.remove(); }
  window.dispatchEvent(new Event('resize')); if (typeof camUpdate === 'function' && typeof W !== 'undefined' && W.objs) { try { camUpdate(true); } catch (e) {} } }, 200); }
matchMedia('(orientation: portrait)').addEventListener('change', () => rotHint());
window.addEventListener('resize', () => { if (isTouch && !!$('#rotHint') !== (innerHeight > innerWidth)) rotHint(); });
if (isTouch) { rotHint(); try { screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {}); } catch (e) {} }
document.addEventListener('fullscreenchange', () => { if (typeof hud === 'function') hud(); });
document.addEventListener('webkitfullscreenchange', () => { if (typeof hud === 'function') hud(); });
// первое касание на телефоне — сразу на весь экран
if (isTouch) { let asked = false; const first = () => { if (asked) return; asked = true; if (fsCan() && !(OPTS && OPTS.noFs)) fsToggle(true); };
  document.addEventListener('pointerup', first, { capture: true }); document.addEventListener('touchend', first, { capture: true, passive: true }); }


/* ================== Головоломки «толкай коробки» на карте ================== */
// Склад — присваивание, Перекрёсток — условие, Библиотека — сортировка, Почта — индексы списка.
const PUSH_SETS = {
  ware: { flag: 'c2push', topic: 'vars', spr: 'w2_boxE', sign: [8, 8], signN: 'Разгрузка',
    slots: [{ r: 9, c: 10, n: 'x' }, { r: 7, c: 13, n: 'y' }], boxes: [{ r: 9, c: 7, v: 5 }, { r: 7, c: 10, v: 7 }],
    ok: bx => [['x', 5], ['y', 7]].every(([n, v]) => bx.some(b => b.v === v && b.slot && b.slot.n === n)),
    intro: [{ who: 'iks', text: 'Разгрузка! Коробку «5» поставь в ячейку x, коробку «7» — в ячейку y. Толкай их: подойди сзади и шагни. Тянуть нельзя — только толкать!' }, { who: 'iron', text: 'Это и есть присваивание: x = 5 — положить значение 5 в ячейку с именем x.' }],
    done: [{ who: 'iks', text: 'x = 5, y = 7! Ровно по адресам. Возьми двадцать байт — за аккуратность.' }], after: [{ who: 'iks', text: 'x = 5, y = 7. Всё на своих местах. Переменная — это коробка, у которой есть имя и место.' }] },
  cross: { flag: 'c2pushX', topic: 'cond', spr: 'wa_boxO', sign: [7, 7], signN: 'Стоянка', need: () => S.flags.c2intro,
    slots: [[2, 4], [2, 5], [2, 15], [2, 16]].map(([r, c]) => ({ r, c, n: 'А' })).concat([[10, 4], [10, 5], [10, 15], [10, 16]].map(([r, c]) => ({ r, c, n: 'Б' }))),
    boxes: [{ r: 6, c: 4, v: 9 }, { r: 6, c: 5, v: 4 }, { r: 6, c: 15, v: 6 }, { r: 6, c: 16, v: 7 }],
    ok: bx => bx.every(b => b.slot && (b.v % 3 === 0 ? b.slot.n === 'А' : b.slot.n === 'Б')),
    intro: [{ who: 'sys', text: 'Табличка стоянки: «if номер % 3 == 0: стоянка А (наверху), else: стоянка Б (внизу)». На дороге застряли четыре машинки с номерами.' }, { who: 'iron', text: '% — остаток от деления. 9 % 3 = 0, значит, девятке — наверх. А семёрке? 7 % 3 = 1 — вниз. Толкай машинки на свои стоянки!' }],
    done: [{ who: 'svet', text: 'Все машинки на своих стоянках! Условие выполнено без единой ошибки. Ты бы стал отличным светофором.' }], after: [{ who: 'iron', text: 'Номера, которые делятся на 3, — наверху. Остальные — внизу. Условие работает.' }] },
  lib: { flag: 'c3pushL', topic: 'algo', spr: 'lb_books', sign: [11, 13], signN: 'Полка новинок',
    slots: [{ r: 11, c: 9, n: '1' }, { r: 11, c: 10, n: '2' }, { r: 11, c: 11, n: '3' }], boxes: [{ r: 9, c: 4, v: 7 }, { r: 9, c: 7, v: 2 }, { r: 10, c: 13, v: 5 }],
    ok: bx => { const by = n => (bx.find(b => b.slot && b.slot.n === n) || {}).v; return by('1') === 2 && by('2') === 5 && by('3') === 7; },
    intro: [{ who: 'puz', text: 'Полка новинок пустует! Поставь три стопки книг в ячейки 1, 2, 3 по возрастанию: самая тонкая — первой.' }, { who: 'iron', text: 'Это сортировка руками. Подумай заранее, в каком порядке толкать: стопки не перепрыгивают друг через друга.' }],
    done: [{ who: 'puz', text: '2, 5, 7 — по возрастанию! Ты сортируешь лучше пузырька. Ой. Я же и есть пузырёк.' }], after: [{ who: 'puz', text: 'Полка новинок в порядке: 2, 5, 7.' }] },
  post: { flag: 'postPush', topic: 'lists', spr: 'w2_boxP', sign: [6, 8], signN: 'Список адресов',
    slots: [0, 1, 2, 3].map(i => ({ r: 10, c: 12 + i, n: 'a[' + i + ']' })), boxes: [{ r: 3, c: 7, v: 'лес' }, { r: 5, c: 7, v: 'кот' }, { r: 7, c: 7, v: 'сад' }, { r: 9, c: 7, v: 'дом' }],
    ok: bx => ['кот', 'дом', 'лес', 'сад'].every((w, i) => bx.some(b => b.v === w && b.slot && b.slot.n === 'a[' + i + ']')),
    intro: [{ who: 'sys', text: 'Табличка: a = ["кот", "дом", "лес", "сад"]. Под ней четыре ячейки: a[0], a[1], a[2], a[3].' }, { who: 'ressp', text: 'Посылки надо разложить по индексам списка! Нумерация с нуля: «кот» — в a[0], «дом» — в a[1]… Толкай посылки!' }],
    done: [{ who: 'ressp', text: 'a[0] — кот, a[1] — дом, a[2] — лес, a[3] — сад. Все посылки по адресам! Индексы — с нуля, ты запомнил.' }], after: [{ who: 'ressp', text: 'Список разложен: a[0] = "кот" … a[3] = "сад". Длина — 4, последний индекс — 3.' }] }
};
function pushObjs(lv) {
  lv = lv || LEVEL; const P = PUSH_SETS[lv]; if (!P || (P.need && !P.need())) return [];
  const done = S.flags[P.flag];
  const bx = P.boxes.map((b, i) => { let r = b.r, c = b.c; if (done && P.solved && P.solved[i]) [r, c] = P.solved[i]; return { id: 'pbox', push: true, v: b.v, r, c, home: [b.r, b.c], vis: true, soft: () => false, on: () => tip('Толкай: подойди сзади и шагни в неё') }; });
  if (done) { const sol = PUSH_SOLVED[lv]; if (sol) bx.forEach((b, i) => { [b.r, b.c] = sol[i]; }); }
  return bx.concat([{ id: 'psign', r: P.sign[0], c: P.sign[1], vis: true, soft: () => true, on: () => pushSign() }]);
}
const PUSH_SOLVED = { ware: [[9, 10], [7, 13]], cross: [[2, 4], [10, 5], [2, 15], [10, 16]], lib: [[11, 11], [11, 9], [11, 10]], post: [[10, 14], [10, 12], [10, 15], [10, 13]] };
function slotAt(P, r, c) { return P.slots.find(s => s.r === r && s.c === c) || null; }
async function pushSign() {
  const P = PUSH_SETS[LEVEL]; if (!P) return;
  if (S.flags[P.flag]) return say(P.after);
  const k = await choose(['Прочитать задание', 'Вернуть всё на старт'], 'Табличка «' + P.signN + '»');
  if (k === 1) { W.objs.filter(o => o.push).forEach(o => { [o.r, o.c] = o.home; o.t0 = null; }); return tip('Всё вернулось на старт'); }
  return say(P.intro);
}
function pushCheck() {
  const P = PUSH_SETS[LEVEL]; if (!P || S.flags[P.flag]) return;
  const bx = W.objs.filter(o => o.push).map(o => ({ v: o.v, slot: slotAt(P, o.r, o.c) }));
  if (!bx.every(b => b.slot)) return;
  if (!P.ok(bx)) { topic(P.topic, false); sfx('bad'); tip('Все на местах, но порядок не тот. Табличка вернёт всё на старт.'); return; }
  S.flags[P.flag] = true; gain(20, 20); topic(P.topic, true); save(); sfx('win');
  setTimeout(() => cut(() => say(P.done)).then(() => { if (LEVEL === 'post') postCheck(); }), 250);
}
function drawPushFloor(c, t) {
  const P = PUSH_SETS[LEVEL]; if (!P || !W.objs.some(o => o.push)) return;
  for (const p of P.slots) { const x = p.c * TS, y = p.r * TS, on = W.objs.some(b => b.push && b.r === p.r && b.c === p.c), ok = S.flags[P.flag];
    if (LEVEL === 'post' && hubIm('pc_y')) { drawH(c, ok || on ? 'pc_g' : 'pc_y', x + 16, y + TS - 1, 1); if (!on) { c.save(); c.font = '800 9px "Pixelify Sans", monospace'; c.textAlign = 'center'; c.fillStyle = '#0b1410'; c.fillText(p.n, x + 16, y + 20); c.restore(); } continue; }
    c.fillStyle = ok || on ? 'rgba(90,242,143,.25)' : `rgba(255,211,107,${(0.16 + 0.08 * Math.sin(t / 300)).toFixed(2)})`; c.fillRect(x + 2, y + 2, TS - 4, TS - 4);
    c.strokeStyle = ok || on ? '#5af28f' : '#ffd36b'; c.lineWidth = 2; c.setLineDash([4, 3]); c.strokeRect(x + 3, y + 3, TS - 6, TS - 6); c.setLineDash([]);
    if (!on) { c.save(); c.font = `800 ${p.n.length > 2 ? 9 : 12}px "Pixelify Sans", monospace`; c.textAlign = 'center'; c.fillStyle = ok ? '#5af28f' : '#ffd36b'; c.fillText(p.n, x + 16, y + 20); c.restore(); } }
}
function drawPushObj(c, o, t) {
  if (o.id === 'psign') return drawH(c, LEVEL === 'post' ? 'p_mailbox' : 'p_notice', o.c * TS + 16, o.r * TS + TS, 1) || true;
  if (o.id !== 'pbox') return false;
  const P = PUSH_SETS[LEVEL] || PUSH_SETS.ware;
  let px = o.c * TS, py = o.r * TS; if (o.t0 != null && o.fr != null) { const k = Math.min(1, (performance.now() - o.t0) / STEP_MS); px = (o.fc + (o.c - o.fc) * k) * TS; py = (o.fr + (o.r - o.fr) * k) * TS; }
  const pki = LEVEL === 'post' ? P.boxes.findIndex(b => b.v === o.v) : -1;
  const spr = pki >= 0 && hubIm('pk_' + pki) ? 'pk_' + pki : hubIm(P.spr) ? P.spr : hubIm('w2_boxE') ? 'w2_boxE' : 'a_crate'; drawH(c, spr, px + 16, py + TS, spr === P.spr && P.spr === 'lb_books' ? 0.95 : 1.15);
  c.save(); c.font = '800 11px "Pixelify Sans", monospace'; const lab = String(o.v), w = Math.max(14, c.measureText(lab).width + 6); c.textAlign = 'center'; c.fillStyle = '#0b1410'; c.fillRect(px + 16 - w / 2, py + 4, w, 12); c.fillStyle = '#ffd36b'; c.fillText(lab, px + 16, py + 14); c.restore(); return true;
}
