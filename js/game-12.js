'use strict';
/* ================== Почта списков и строк (глава 3) ================== */
const POST_MAP = (() => { const R = 13, C = 21, g = []; for (let r = 0; r < R; r++) { let row = ''; for (let c = 0; c < C; c++) {
  let t = r === 0 || r === R - 1 ? 'n' : c === C - 1 || (c === 0 && r !== 6) ? 'e' : 'g';
  if (r >= 1 && r <= 2 && c >= 1 && c <= 3) t = 'e'; if (r >= 10 && r <= 11 && c >= 1 && c <= 3) t = 'e';
  if (r === 1 && c >= 17 && c <= 19) t = 'k'; if (r === 11 && c >= 17 && c <= 19) t = 'f';
  if (r === 6 && c < 6) t = 'r'; if (c === 5 && r >= 3 && r <= 9) t = 'r'; row += t; } g.push(row); } return g; })();
const LIST_QS = [
  { code: 'a = [5, 8, 2, 9]\nprint(a[1])', ask: 'Что напечатает программа?', num: 8, e: 'Нумерация с нуля: a[0] = 5, a[1] = 8.' },
  { code: 'a = [5, 8, 2, 9]\nprint(len(a))', ask: 'Сколько элементов в списке?', num: 4, e: 'len() считает элементы: их четыре.' },
  { code: 'a = [5, 8, 2, 9]\nprint(a[-1])', ask: 'Что напечатает программа?', num: 9, e: 'Индекс −1 — последний элемент.' },
  { code: 's = "почта"\nprint(s[0])', ask: 'Какая буква напечатается?', o: ['п', 'о', 'а'], a: 0, e: 'Строка — тоже последовательность. s[0] — первая буква.' },
  { code: 's = "почта"\nprint(s[1:3])', ask: 'Что вернёт срез?', o: ['оч', 'поч', 'очт'], a: 0, e: 'Срез [1:3] берёт индексы 1 и 2, а 3 не входит: «оч».' },
  { code: 'a = [1, 2]\na.append(3)\nprint(len(a))', ask: 'Какая длина списка после append?', num: 3, e: 'append добавляет элемент в конец: [1, 2, 3].' }];
const CODE_TASK_POST = { id: 'p1', title: 'Адрес на конверте', topic: 'strings', who: 'ressp', file: 'pochta.py', text: 'На конверте одно слово. Напечатай через пробел его <b>первую букву</b>, <b>последнюю букву</b> и <b>длину</b>. Для «кот» ответ: <code>к т 3</code>.',
  start: 'слово = input()\n', tests: [{ in: ['кот'], out: 'к т 3' }, { in: ['почта'], out: 'п а 5' }, { in: ['ёж'], out: 'ё ж 2' }],
  hints: ['Первая буква — слово[0]. Последняя — слово[-1]. Длина — len(слово).', 'print(слово[0], слово[-1], len(слово)) — print сам поставит пробелы.'], chips: ['слово[0]', 'слово[-1]', 'len(', 'print('] };
function postCheck() { if (S.flags.postQuiz && S.flags.postPush && !S.flags.c3post) { S.flags.c3post = true; S.flags.postDone = true; gain(60, 40); save(); hud();
  cut(() => say([{ who: 'ressp', text: 'Почта работает! Списки по индексам, строки по буквам. Спасибо, Курсор. Теперь ты знаешь, как компьютер хранит много всего сразу.' }, { who: 'iron', text: 'Списки нам пригодятся: в Библиотеке книги — это список, а функции любят получать списки. Дальше — Мастерская функций.' }])).then(postGoal); } else postGoal(); }
function postGoal() { W.marker = null;
  if (S.flags.c3post) { setHint('Почта работает! Портал — дальше, в Мастерскую функций'); W.marker = { r: 6, c: 0 }; return; }
  if (!S.flags.postQuiz) { setHint('Поговори с Пробелом-почтальоном'); W.marker = { r: 2, c: 8 }; return; }
  setHint('Разложи посылки по индексам: a[0], a[1], a[2], a[3] (табличка подскажет)'); W.marker = { r: 6, c: 8 }; }
async function talkPost() {
  if (S.flags.postQuiz) return say([{ who: 'ressp', text: S.flags.c3post ? 'Я разделяю слова в письмах. Без меня все слова слиплись бы в одноогромноеслово.' : 'Посылки ждут! Табличка у ящика подскажет, где какой адрес.' }]);
  await say([{ who: 'ressp', text: 'Ой, гости! Я Пробел, работаю на почте. Разделяю слова в письмах. А сегодня тут беда: Зависон перемешал все адреса!' },
    { who: 'ressp', text: 'На почте всё хранится списками. Список — это ряд ячеек под одним именем: a = [5, 8, 2, 9]. У каждой ячейки номер — индекс.' },
    { who: 'iron', text: 'Главное: индексы начинаются с нуля. a[0] — первый, a[1] — второй. А a[-1] — последний.' },
    { who: 'ressp', text: 'И слова — тоже списки букв! s = "почта": s[0] — «п», len(s) — 5, а s[1:3] — кусочек «оч».' },
    { who: 'ressp', text: 'Проверим, как ты понял? Шесть писем — шесть вопросов.' }]);
  const r = await withExit(seriesGame('Письма со списками', LIST_QS, 'lists', [40, 20]), 'post'); closePanel();
  if (r === SKIP_VAL || r) { S.flags.postQuiz = true; save(); await say([{ who: 'ressp', text: 'Отлично! Теперь посылки. Табличка у почтового ящика, а сами посылки — слева. Толкай их в ячейки по индексам.' }]); postCheck(); }
}
async function sceneC3POST() {
  enterLevel('post'); placePlayer(6, 1, 6, 0); camUpdate(true);
  W.objs = [{ id: 'ressp', r: 2, c: 8, vis: true, on: () => talkPost() }, ...pushObjs('post')];
  W.triggers = [{ repeat: true, test: (r, c) => r === 6 && c === 0, run: async () => { sceneHub('c2'); } }];
  W.mobs = spawnMobs('worm', [[2, 14], [9, 18]]);
  W.bytes = S.flags.postBytes ? [] : [{ r: 1, c: 6 }, { r: 11, c: 9 }, { r: 3, c: 18 }];
  W.onByte = () => { if (!W.bytes.length) S.flags.postBytes = true; };
  addProps([['p_mailbox', 4, 9], ['p_lamp', 3, 4], ['p_lamp', 9, 4], ['p_bench', 11, 11], [hubIm('lm_office') ? 'lm_office' : 'h_shop', 2, 11, { w: 3, sc: 1 }], ['lm_pile', 6, 17.5, { w: 2, sc: 1.1 }], ['p_barrel', 4, 18], ['p_basket', 8, 18], ['t_flowers', 7, 1, { flat: 1 }], ['t_flowers', 5, 2, { flat: 1 }], ['m2_hL_0', 8, 3, { anim: 'm2_hL', say: 'Грузчик «L»: «Посылки по индексам! У нас даже посылка номер ноль бывает. Раньше я этого не понимал».' }]].filter(p => hubIm(p[0])));
  checkpoint('C3-POST'); hud(); postGoal();
  if (!S.flags.postIntro) { S.flags.postIntro = true; save(); cut(() => say([{ who: 'sys', text: 'Почта Оперативки. Посылки свалены как попало, на конвертах перепутаны адреса.' }, { who: 'iron', text: 'Зависон добрался и сюда. Но здесь мы научимся главному: как программы хранят много данных сразу. Списки и строки.' }])); }
}
function drawPostObj(c, o, t) { if (LEVEL !== 'post' || o.id !== 'ressp') return false; return drawChar(c, 'ressp', o.c * TS + 16, o.r * TS + TS + 2, t, 1.25) || drawGlyph(c, 'ressp', o.c * TS + 16, o.r * TS + TS, 26, t); }
/* ================== Лавка: полезные покупки ================== */
SHOP.push({ id: 'pass', n: 'Пропуск задания', d: 'Кнопка ⏭ в любом задании: засчитать и идти дальше', p: 60 },
  { id: 'shield', n: 'Антивирус', d: 'Спасает от следующей ошибки — сердце не теряется', p: 25 },
  { id: 'magnet', n: 'Магнит байтов', d: 'Навсегда: каждый найденный байт даёт +10 вместо +5', p: 150, cos: true });
/* ================== Сохранение места и прогресса задания ================== */
let posSaveT = 0, posHold = false;
function savePos() { if (posHold || !inGame || MODE !== 'world' || !S.scene) return; const n = Date.now(); if (n - posSaveT < 1500) return; posSaveT = n; S.pos = { scene: S.scene, r: P.r, c: P.c }; save(); }
function restorePos() { const p = S.pos; if (!p || p.scene !== S.scene || MODE !== 'world') return; if ((p.r !== P.r || p.c !== P.c) && walkable(p.r, p.c)) { placePlayer(p.r, p.c, p.r, p.c - 1); camUpdate(true); } }
/* ================== Фоновая музыка ================== */
/* ================== Фоновая музыка: длинные спокойные композиции (в духе Minecraft / Terraria) ==================
   Каждая «пьеса» — несколько частей (A, A', B, C, тишина…), всего ~2–3 минуты. Мелодия сочиняется из гармонии
   по зерну, поэтому части разные, а при каждом новом круге пьеса слегка меняется. Мягкое пианино + пэд + эхо. */
const MSCALE = { ion: [0, 2, 4, 5, 7, 9, 11], lyd: [0, 2, 4, 6, 7, 9, 11], dor: [0, 2, 3, 5, 7, 9, 10], aeo: [0, 2, 3, 5, 7, 8, 10], mix: [0, 2, 4, 5, 7, 9, 10] };
const MUSIC = {
  // пролог: кабинет, болота — тихо, редкие ноты, много воздуха
  calm:   { bpm: 66, root: 53, scale: 'lyd', vol: 0.9, dens: 0.62, arp: 0, pulse: 0,
            parts: [['A', [0, 4, 5, 3]], ['A2', [0, 4, 5, 3]], ['rest', [0, 3]], ['B', [5, 3, 0, 4]], ['A', [0, 4, 5, 3]], ['C', [3, 4, 2, 5]], ['rest', [0]]] },
  // город после пролога: тёплый, чуть живее
  town:   { bpm: 84, root: 60, scale: 'ion', vol: 1, dens: 0.55, arp: 1, pulse: 0,
            parts: [['A', [0, 4, 5, 3]], ['A2', [0, 4, 5, 3]], ['B', [3, 4, 2, 5]], ['A', [0, 4, 5, 3]], ['C', [5, 3, 0, 4]], ['B2', [3, 4, 2, 5]], ['rest', [0, 3]]] },
  // помещения: чердак, склад, библиотека, архив — уютно и задумчиво
  indoor: { bpm: 74, root: 62, scale: 'dor', vol: 0.95, dens: 0.62, arp: 1, pulse: 0,
            parts: [['A', [0, 3, 6, 0]], ['A2', [0, 3, 6, 4]], ['B', [5, 6, 0, 3]], ['rest', [0]], ['A', [0, 3, 6, 0]], ['C', [2, 3, 4, 4]], ['rest', [0, 6]]] },
  // боссы: собранно, с пульсом, но не страшно
  boss:   { bpm: 104, root: 57, scale: 'aeo', vol: 1, dens: 0.6, arp: 2, pulse: 1,
            parts: [['A', [0, 5, 2, 6]], ['A2', [0, 5, 2, 6]], ['B', [3, 4, 0, 0]], ['A', [0, 5, 2, 6]], ['C', [5, 6, 3, 4]], ['B2', [3, 4, 0, 4]]] }
};
let musT = 0, musG = null, musFx = null, musDry = null, musKind = '', musSong = null, musPos = 0, musLoop = 0;
const mHz = n => 440 * Math.pow(2, (n - 69) / 12);
function musRng(seed) { let x = seed >>> 0 || 1; return () => (x = (x * 1664525 + 1013904223) >>> 0) / 4294967296; }
function musDeg(M, deg, oct) { const sc = MSCALE[M.scale], d = ((deg % 7) + 7) % 7; return M.root + sc[d] + 12 * (Math.floor(deg / 7) + (oct || 0)); }
function musChord(M, deg) { return [0, 2, 4, 6].map(k => musDeg(M, deg + k)); }
// одна часть: 4 аккорда × 2 такта = 8 тактов по 4 доли, ноты на сетке восьмых
function musPart(M, kind, prog, seed, base) {
  const R = musRng(seed), steps = prog.length * 2 * 8, ev = [];
  const hold = kind === 'rest';
  let pos = 0, last = 9;
  while (pos < steps && !hold) {
    const bar = Math.floor(pos / 8), ch = prog[Math.floor(bar / 2) % prog.length];
    const durs = M.bpm < 80 ? [2, 4, 4, 6, 8] : [1, 2, 2, 3, 4];
    const d = durs[Math.floor(R() * durs.length)];
    if (R() < M.dens + (pos % 8 === 0 ? 0.25 : 0)) {
      // шаг мелодии: держимся аккорда, иногда проходящие ступени
      const tones = [ch, ch + 2, ch + 4, ch + 7, ch + 9];
      let target = tones[Math.floor(R() * tones.length)] + 7;
      if (Math.abs(target - last) > 4) target = last + Math.sign(target - last) * (1 + Math.floor(R() * 3));
      target = Math.max(5, Math.min(15, target)); last = target;
      ev.push({ s: pos, d, deg: target });
    }
    pos += d;
  }
  if (base) { const keep = base.filter((e, i) => i % 3 !== 2); return keep.concat(ev.filter((e, i) => i % 3 === 2)).sort((a, b) => a.s - b.s); }
  return ev;
}
function musCompose(kind, loop) {
  const M = MUSIC[kind], seed = [...kind].reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7) + loop * 101, parts = [];
  const memo = {};
  M.parts.forEach(([nm, prog], i) => {
    const root = nm.replace(/\d/, ''), varOf = /\d/.test(nm) ? memo[root] : null;
    const mel = nm === 'rest' ? [] : musPart(M, nm, prog, seed + i * 977 + (varOf ? 5 : 0), varOf);
    if (!/\d/.test(nm) && nm !== 'rest') memo[nm] = memo[nm] || mel;
    parts.push({ nm, prog, mel: memo[nm] && !/\d/.test(nm) ? memo[nm] : mel, len: prog.length * 2 * 8 });
  });
  return parts;
}
function musInit() {
  musG = AC.createGain(); musG.gain.value = 0.13 * (OPTS.musVol ?? 0.7); musG.connect(AC.destination);
  // мягкая «комната»: свёртка с затухающим шумом
  const len = Math.floor(AC.sampleRate * 2.8), ir = AC.createBuffer(2, len, AC.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
  const rev = AC.createConvolver(); rev.buffer = ir; const wet = AC.createGain(); wet.gain.value = 0.55; rev.connect(wet); wet.connect(musG);
  const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3200; lp.Q.value = 0.2;
  musDry = AC.createGain(); musDry.gain.value = 0.8; lp.connect(musDry); musDry.connect(musG); lp.connect(rev); musFx = lp;
}
function musVoice(f, t0, dur, type, vol, att, rel) { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(vol, t0 + att); g.gain.setTargetAtTime(0.0001, t0 + att, rel); o.connect(g); g.connect(musFx); o.start(t0); o.stop(t0 + dur + rel * 5); }
function musPiano(n, t0, beats, sp, v) { const f = mHz(n), dur = Math.max(0.6, beats * sp); musVoice(f, t0, dur, 'triangle', 0.22 * v, 0.008, 0.55 + dur * 0.35); musVoice(f * 2, t0, dur, 'sine', 0.07 * v, 0.005, 0.3); musVoice(f * 0.5, t0, dur, 'sine', 0.05 * v, 0.01, 0.6); }
function musPad(notes, t0, dur, v) { notes.forEach((n, k) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = mHz(n); o.detune.value = (k - 1.5) * 4;
  g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.06 * v, t0 + Math.min(1.6, dur * 0.4)); g.gain.setValueAtTime(0.06 * v, t0 + dur * 0.75); g.gain.linearRampToValueAtTime(0.0001, t0 + dur + 0.8); o.connect(g); g.connect(musFx); o.start(t0); o.stop(t0 + dur + 1); }); }
function musicKind() {
  if (!S.flags.prologueDone || MODE === 'class' || MODE === 'map' || LEVEL === 'swamp') return 'calm';
  if (MODE !== 'world') return 'town';
  if (['boot', 'loopa', 'core'].includes(LEVEL)) return 'boss';
  if (['attic', 'ware', 'fnshop', 'lib', 'archive'].includes(LEVEL)) return 'indoor';
  return 'town';
}
function musicTick() {
  if (OPTS.mute || OPTS.noMusic || !inGame || document.hidden || typeof AC === 'undefined' || !AC || AC.state !== 'running') return;
  if (!musG) musInit();
  const kind = musicKind(), now = AC.currentTime;
  if (kind !== musKind) { musKind = kind; musLoop = 0; musSong = musCompose(kind, 0); musPos = 0; musT = Math.max(now + 0.3, musT); }
  const M = MUSIC[kind], sp = 60 / M.bpm / 2; // длительность восьмой
  if (musT < now) musT = now + 0.05;
  while (musT < now + 1.2) {
    let acc = 0, part = null, ps = 0; for (const p of musSong) { if (musPos < acc + p.len) { part = p; ps = musPos - acc; break; } acc += p.len; }
    if (!part) { musLoop++; musSong = musCompose(kind, musLoop); musPos = 0; continue; }
    const t0 = musT, bar = Math.floor(ps / 8), deg = part.prog[Math.floor(bar / 2) % part.prog.length], v = M.vol;
    if (part.nm === 'rest') { if (ps === 0) musPad(musChord(M, deg).map(n => n - 12), t0, part.len * sp, v * 0.6); }
    else {
      if (ps % 16 === 0) { musPad(musChord(M, deg).map(n => n - 12), t0, 16 * sp, v); musPiano(musDeg(M, deg, -2), t0, 8, sp, v * 0.9); }
      if (ps % 16 === 8 && M.bpm < 90) musPiano(musDeg(M, deg + 4, -2), t0, 6, sp, v * 0.6);
      if (M.arp && ps % (M.arp === 2 ? 2 : 4) === 2) { const ch = musChord(M, deg); musPiano(ch[(ps / 2) % 4 | 0], t0, 2, sp, v * 0.35); }
      if (M.pulse && ps % 2 === 0) musVoice(mHz(musDeg(M, deg, -2)), t0, sp * 0.9, 'triangle', 0.09 * v, 0.005, 0.08);
      for (const e of part.mel) if (e.s === ps) musPiano(musDeg(M, e.deg), t0, e.d, sp, v * 0.75);
    }
    musT += sp; musPos++;
  }
}
setInterval(() => { musicTick(); savePos(); }, 400);
document.addEventListener('pointerdown', () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) {} }, { capture: true });
document.addEventListener('keydown', () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) {} }, { capture: true });


/* ================== Журнал заданий и «Мои результаты» ================== */
function journalScreen() {
  const goal = ($('#hint') && !$('#hint').hidden) ? $('#hint').textContent.replace(/^ЦЕЛЬ/, '') : '';
  const L = [['Пролог «Двоичные болота»', [{ n: 'Пройти болота и добраться до карты', flag: 'prologueDone' }]],
    ['Глава 1 «Загрузка»', C1_LOCS.map(l => ({ n: l.n + ' — ' + l.t, flag: l.flag }))],
    ['Глава 2 «Запуск»', C2_LOCS.map(l => ({ n: l.n + ' — ' + l.d, flag: l.flag })).concat(typeof POST_LOC !== 'undefined' ? [POST_LOC] : [])],
    ['Глава 3 «Ядро»', C3_LOCS.map(l => ({ n: l.n + ' — ' + l.d, flag: l.flag }))]];
  const ch = (S.choice || {}), cl = [];
  if (ch.c1first) cl.push(ch.c1first === 'vint' ? 'Первым помог Винту' : 'Первой помог бабушке CMOS');
  if (S.flags.c2fork) cl.push('На развилке выбрал короткую дорогу');
  if (ch.zav) cl.push(ch.zav === 'city' ? 'Позвал Зависона жить в город' : 'Отпустил Зависона отдыхать в Архив');
  openPanel(`<div class="wrap"><div class="phead"><h2>Журнал</h2></div>
    ${goal ? `<div class="info good"><h3>Сейчас</h3><p>${esc(goal)}</p></div>` : ''}
    ${L.map(([h, items]) => `<div class="info"><h3>${esc(h)}</h3>${items.map(it => `<p>${S.flags[it.flag] ? '✅' : '⬜'} ${esc(it.n)}</p>`).join('')}</div>`).join('')}
    <div class="info"><h3>Дополнительно</h3>${S.flags.kesh0 ? `<p>${S.flags.keshDone ? '✅' : '⬜'} Кешик: вернуть мешки байтов хозяевам (${typeof keshBags === 'function' ? keshBags() : 0} из 3)</p>` : ''}<p>${typeof zRead === 'function' && zRead() >= ZNOTES.length ? '✅' : '⬜'} Записки Зависона: ${typeof zRead === 'function' ? zRead() : 0} из ${typeof ZNOTES !== 'undefined' ? ZNOTES.length : 0}</p><p>⬜ Терминалы Python: ${Object.keys(S.flags).filter(k => /^code_/.test(k) && S.flags[k]).length} решено</p></div>
    ${cl.length ? `<div class="info"><h3>Твои решения</h3>${cl.map(x => `<p>• ${esc(x)}</p>`).join('')}</div>` : ''}
    <div class="row"><button class="btn primary" id="jOk" type="button">Закрыть</button></div></div>`);
  $('#jOk').onclick = () => { closePanel(); resumeFromMenu(); };
}
const TOPIC_N = { binary: 'Двоичная система', hardware: 'Устройство компьютера', encoding: 'Кодировки', logic: 'Логика: И, ИЛИ, НЕ', algo: 'Алгоритмы, поиск, сортировка', python: 'Python: первые команды', typing: 'Печать', vars: 'Переменные', cond: 'Условия if', loops: 'Циклы', funcs: 'Функции', lists: 'Списки', strings: 'Строки', code: 'Код на Python' };
function resultsScreen() {
  const T = S.topics || {}, keys = Object.keys(TOPIC_N).filter(k => T[k]);
  const tot = keys.reduce((a, k) => [a[0] + T[k].ok, a[1] + T[k].err], [0, 0]);
  const row = k => { const o = T[k], n = o.ok + o.err, p = n ? Math.round(o.ok * 100 / n) : 0; const col = p >= 80 ? 'var(--phos)' : p >= 60 ? 'var(--amber)' : '#ff6275';
    return `<div class="info"><h3>${esc(TOPIC_N[k])}</h3><p>Верно: <b>${o.ok}</b> · ошибок: <b>${o.err}</b> · <b style="color:${col}">${p}%</b></p><div style="height:8px;background:#0b1410;border:1px solid #2a4a3a"><i style="display:block;height:100%;width:${p}%;background:${col}"></i></div></div>`; };
  openPanel(`<div class="wrap"><div class="phead"><h2>Мои результаты</h2><span class="pchip">${esc(S.name || '')} · ур. ${levelOf(S.xp)}</span></div>
    <p class="muted">Эту страницу можно показать учителю: здесь видно, какие темы получаются, а какие стоит повторить.</p>
    ${keys.length ? `<div class="info good"><p>Всего ответов: <b>${tot[0] + tot[1]}</b> · верно <b>${tot[0]}</b> · ошибок <b>${tot[1]}</b></p></div>` + keys.map(row).join('') : '<div class="info"><p>Пока нет ответов — пройди первое задание.</p></div>'}
    <div class="row"><button class="btn primary" id="rOk" type="button">Закрыть</button></div></div>`);
  $('#rOk').onclick = () => { closePanel(); resumeFromMenu(); };
}


/* ================== Python-песочница: if, циклы, функции, списки, строки ================== */
// Маленький честный интерпретатор подмножества Python для заданий «напиши код».
// Ограничение шагов защищает от вечных циклов.
function py2Run(src, opts) {
  opts = opts || {};
  const out = [], inputs = (opts.inputs || []).slice(); let steps = 0; const LIMIT = opts.limit || 30000;
  class PE extends Error { constructor(t, m, l) { super(m); this.type = t; this.line = l; } }
  const BRK = { b: 1 }, CNT = { c: 1 };
  class Ret { constructor(v) { this.v = v; } }
  // ---------- лексер ----------
  const lines = src.replace(/\t/g, '    ').split('\n');
  const toks = [];
  const indents = [0];
  const KW = new Set(['if', 'elif', 'else', 'while', 'for', 'in', 'def', 'return', 'break', 'continue', 'pass', 'and', 'or', 'not', 'True', 'False', 'None']);
  for (let ln = 0; ln < lines.length; ln++) {
    const raw = lines[ln]; let s = raw;
    // убрать комментарий вне строк
    { let q = null, cut = -1; for (let i = 0; i < s.length; i++) { const ch = s[i]; if (q) { if (ch === '\\') i++; else if (ch === q) q = null; } else if (ch === '"' || ch === "'") q = ch; else if (ch === '#') { cut = i; break; } } if (cut >= 0) s = s.slice(0, cut); }
    if (!s.trim()) continue;
    const ind = s.match(/^ */)[0].length; const L = ln + 1;
    if (ind > indents[indents.length - 1]) { indents.push(ind); toks.push({ k: 'INDENT', l: L }); }
    else { while (ind < indents[indents.length - 1]) { indents.pop(); toks.push({ k: 'DEDENT', l: L }); } if (ind !== indents[indents.length - 1]) throw new PE('IndentationError', 'отступ не совпадает ни с одним уровнем', L); }
    let i = ind;
    while (i < s.length) {
      const ch = s[i];
      if (ch === ' ') { i++; continue; }
      if (/[0-9]/.test(ch)) { let j = i; while (j < s.length && /[0-9.]/.test(s[j])) j++; const t = s.slice(i, j); toks.push({ k: 'num', v: t.includes('.') ? parseFloat(t) : parseInt(t, 10), f: t.includes('.'), l: L }); i = j; continue; }
      if (/[A-Za-zА-Яа-яЁё_]/.test(ch)) { let j = i; while (j < s.length && /[A-Za-zА-Яа-яЁё_0-9]/.test(s[j])) j++; const w = s.slice(i, j); toks.push({ k: KW.has(w) ? 'kw' : 'name', v: w, l: L }); i = j; continue; }
      if (ch === '"' || ch === "'") { let j = i + 1, v = ''; while (j < s.length && s[j] !== ch) { if (s[j] === '\\' && j + 1 < s.length) { const n = s[j + 1]; v += n === 'n' ? '\n' : n === 't' ? '\t' : n; j += 2; } else v += s[j++]; } if (j >= s.length) throw new PE('SyntaxError', 'строка не закрыта кавычкой', L); toks.push({ k: 'str', v, l: L }); i = j + 1; continue; }
      const two = s.slice(i, i + 2);
      if (['==', '!=', '<=', '>=', '//', '**', '+=', '-=', '*=', '/='].includes(two)) { toks.push({ k: 'op', v: two, l: L }); i += 2; continue; }
      if ('+-*/%<>=()[],:.'.includes(ch)) { toks.push({ k: 'op', v: ch, l: L }); i++; continue; }
      throw new PE('SyntaxError', `непонятный символ «${ch}»`, L);
    }
    toks.push({ k: 'NL', l: L });
  }
  while (indents.length > 1) { indents.pop(); toks.push({ k: 'DEDENT', l: lines.length }); }
  toks.push({ k: 'EOF', l: lines.length });
  // ---------- парсер ----------
  let p = 0;
  const peek = () => toks[p], nx = () => toks[p++];
  const is = (k, v) => toks[p].k === k && (v === undefined || toks[p].v === v);
  const want = (k, v, msg) => { if (!is(k, v)) throw new PE('SyntaxError', msg || `ожидалось «${v || k}»`, toks[p].l); return nx(); };
  function block() {
    if (is('op', '=')) throw new PE('SyntaxError', 'в условии сравнивают через ==, а одно = — это присваивание', toks[p].l);
    want('op', ':', 'после условия или заголовка нужно двоеточие «:»'); want('NL');
    if (!is('INDENT')) throw new PE('IndentationError', 'после двоеточия нужен блок с отступом', toks[p].l);
    nx(); const body = []; while (!is('DEDENT') && !is('EOF')) body.push(stmt()); if (is('DEDENT')) nx(); return body;
  }
  function stmt() {
    const t = peek(), L = t.l;
    if (t.k === 'kw') {
      if (t.v === 'if') { nx(); const br = [[expr(), block()]]; let els = null; while (is('kw', 'elif')) { nx(); br.push([expr(), block()]); } if (is('kw', 'else')) { nx(); els = block(); } return { t: 'if', br, els, L }; }
      if (t.v === 'while') { nx(); const c = expr(); return { t: 'while', c, b: block(), L }; }
      if (t.v === 'for') { nx(); const v = want('name', undefined, 'после for нужно имя переменной').v; want('kw', 'in', 'в цикле for нужно слово in'); const it = expr(); return { t: 'for', v, it, b: block(), L }; }
      if (t.v === 'def') { nx(); const n = want('name', undefined, 'после def нужно имя функции').v; want('op', '(', 'после имени функции нужны скобки'); const ps = []; while (!is('op', ')')) { ps.push(want('name').v); if (is('op', ',')) nx(); } nx(); return { t: 'def', n, ps, b: block(), L }; }
      if (t.v === 'return') { nx(); const e = is('NL') ? null : expr(); want('NL'); return { t: 'ret', e, L }; }
      if (t.v === 'break' || t.v === 'continue' || t.v === 'pass') { nx(); want('NL'); return { t: t.v, L }; }
      if (t.v === 'else' || t.v === 'elif') throw new PE('SyntaxError', `«${t.v}» без своего if (проверь отступы)`, L);
    }
    if (t.k === 'INDENT') throw new PE('IndentationError', 'лишний отступ', L);
    const e = expr();
    if (is('op', '=') || is('op', '+=') || is('op', '-=') || is('op', '*=') || is('op', '/=')) {
      const op = nx().v; if (!['name', 'idx'].includes(e.t)) throw new PE('SyntaxError', 'присваивать можно только переменной', L);
      const v = expr(); want('NL', undefined, 'лишнее в конце строки'); return { t: 'set', tg: e, op, v, L };
    }
    want('NL', undefined, 'лишнее в конце строки'); return { t: 'expr', e, L };
  }
  function expr() { return orE(); }
  function orE() { let a = andE(); while (is('kw', 'or')) { nx(); a = { t: 'or', a, b: andE(), L: a.L }; } return a; }
  function andE() { let a = notE(); while (is('kw', 'and')) { nx(); a = { t: 'and', a, b: notE(), L: a.L }; } return a; }
  function notE() { if (is('kw', 'not')) { const L = nx().l; return { t: 'not', a: notE(), L }; } return cmp(); }
  function cmp() { let a = add(); while (is('op') && ['==', '!=', '<', '>', '<=', '>='].includes(peek().v) || is('kw', 'in') || (is('kw', 'not') && toks[p + 1].k === 'kw' && toks[p + 1].v === 'in')) { let op = nx().v; if (op === 'not') { nx(); op = 'not in'; } a = { t: 'bin', op, a, b: add(), L: a.L }; } return a; }
  function add() { let a = mul(); while (is('op', '+') || is('op', '-')) { const op = nx().v; a = { t: 'bin', op, a, b: mul(), L: a.L }; } return a; }
  function mul() { let a = un(); while (is('op', '*') || is('op', '/') || is('op', '//') || is('op', '%')) { const op = nx().v; a = { t: 'bin', op, a, b: un(), L: a.L }; } return a; }
  function un() { if (is('op', '-')) { const L = nx().l; return { t: 'neg', a: un(), L }; } if (is('op', '+')) { nx(); return un(); } return pow(); }
  function pow() { const a = post(); if (is('op', '**')) { nx(); return { t: 'bin', op: '**', a, b: un(), L: a.L }; } return a; }
  function post() {
    let a = atom();
    for (;;) {
      if (is('op', '(')) { nx(); const args = []; while (!is('op', ')')) { args.push(expr()); if (is('op', ',')) nx(); else if (!is('op', ')')) throw new PE('SyntaxError', 'аргументы разделяются запятой', peek().l); } nx(); a = { t: 'call', f: a, args, L: a.L }; }
      else if (is('op', '[')) { nx(); let lo = null, hi = null, sl = false; if (!is('op', ':')) lo = expr(); if (is('op', ':')) { nx(); sl = true; if (!is('op', ']')) hi = expr(); } want('op', ']', 'нужна закрывающая скобка ]'); a = sl ? { t: 'slice', a, lo, hi, L: a.L } : { t: 'idx', a, i: lo, L: a.L }; }
      else if (is('op', '.')) { nx(); const m = want('name', undefined, 'после точки нужно имя метода').v; a = { t: 'attr', a, m, L: a.L }; }
      else return a;
    }
  }
  function atom() {
    const t = nx(), L = t.l;
    if (t.k === 'num') return { t: 'lit', v: t.f ? { py: 'float', v: t.v } : t.v, L };
    if (t.k === 'str') return { t: 'lit', v: t.v, L };
    if (t.k === 'kw' && t.v === 'True') return { t: 'lit', v: true, L };
    if (t.k === 'kw' && t.v === 'False') return { t: 'lit', v: false, L };
    if (t.k === 'kw' && t.v === 'None') return { t: 'lit', v: null, L };
    if (t.k === 'name') return { t: 'name', n: t.v, L };
    if (t.k === 'op' && t.v === '(') { const e = expr(); want('op', ')', 'нужна закрывающая скобка )'); return e; }
    if (t.k === 'op' && t.v === '[') { const items = []; while (!is('op', ']')) { items.push(expr()); if (is('op', ',')) nx(); else if (!is('op', ']')) throw new PE('SyntaxError', 'элементы списка разделяются запятой', peek().l); } nx(); return { t: 'list', items, L }; }
    if (t.k === 'NL' || t.k === 'EOF') throw new PE('SyntaxError', 'строка оборвалась — чего-то не хватает', L);
    throw new PE('SyntaxError', `неожиданное «${t.v || t.k}»`, L);
  }
  const prog = []; while (!is('EOF')) { if (is('NL')) { nx(); continue; } if (is('DEDENT')) { nx(); continue; } prog.push(stmt()); }
  // ---------- исполнитель ----------
  const isF = v => v && typeof v === 'object' && v.py === 'float';
  const num = v => isF(v) ? v.v : typeof v === 'boolean' ? +v : v;
  const isNum = v => typeof v === 'number' || typeof v === 'boolean' || isF(v);
  const tn = v => v === null ? 'NoneType' : typeof v === 'string' ? 'str' : typeof v === 'boolean' ? 'bool' : isF(v) ? 'float' : Array.isArray(v) ? 'list' : typeof v === 'number' ? 'int' : v && v.fn ? 'function' : 'object';
  const mk = (x, flt) => flt || !Number.isInteger(x) ? { py: 'float', v: x } : x;
  const repr = (v, inner) => v === null ? 'None' : v === true ? 'True' : v === false ? 'False' : isF(v) ? (Number.isInteger(v.v) ? v.v + '.0' : String(+v.v.toFixed(10))) : typeof v === 'string' ? (inner ? "'" + v + "'" : v) : Array.isArray(v) ? '[' + v.map(x => repr(x, true)).join(', ') + ']' : v && v.fn ? `<function ${v.n}>` : String(v);
  const truth = v => !(v === null || v === false || v === 0 || v === '' || (isF(v) && v.v === 0) || (Array.isArray(v) && !v.length));
  const eq = (a, b) => { if (isNum(a) && isNum(b)) return num(a) === num(b); if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => eq(x, b[i])); return a === b; };
  function bin(op, a, b, L) {
    if (op === '==') return eq(a, b); if (op === '!=') return !eq(a, b);
    if (op === 'in' || op === 'not in') { let r; if (typeof b === 'string') { if (typeof a !== 'string') throw new PE('TypeError', 'в строке можно искать только строку', L); r = b.includes(a); } else if (Array.isArray(b)) r = b.some(x => eq(x, a)); else throw new PE('TypeError', `в ${tn(b)} нельзя искать через in`, L); return op === 'in' ? r : !r; }
    if (['<', '>', '<=', '>='].includes(op)) { if (isNum(a) && isNum(b)) { a = num(a); b = num(b); } else if (!(typeof a === 'string' && typeof b === 'string')) throw new PE('TypeError', `нельзя сравнить ${tn(a)} и ${tn(b)}`, L); return op === '<' ? a < b : op === '>' ? a > b : op === '<=' ? a <= b : a >= b; }
    if (op === '+') { if (typeof a === 'string' && typeof b === 'string') return a + b; if (Array.isArray(a) && Array.isArray(b)) return a.concat(b); if (isNum(a) && isNum(b)) return mk(num(a) + num(b), isF(a) || isF(b)); throw new PE('TypeError', `нельзя сложить ${tn(a)} и ${tn(b)}` + (typeof a === 'string' || typeof b === 'string' ? ' (число в строку переводит str())' : ''), L); }
    if (op === '*') { if (typeof a === 'string' && typeof b === 'number') return a.repeat(Math.max(0, b)); if (typeof b === 'string' && typeof a === 'number') return b.repeat(Math.max(0, a)); if (Array.isArray(a) && typeof b === 'number') return Array.from({ length: Math.max(0, b) }, () => a).flat(); if (isNum(a) && isNum(b)) return mk(num(a) * num(b), isF(a) || isF(b)); throw new PE('TypeError', `нельзя умножить ${tn(a)} на ${tn(b)}`, L); }
    if (!isNum(a) || !isNum(b)) throw new PE('TypeError', `операция ${op} не работает для ${tn(a)} и ${tn(b)}`, L);
    const x = num(a), y = num(b), fl = isF(a) || isF(b);
    if (op === '-') return mk(x - y, fl);
    if (op === '/') { if (y === 0) throw new PE('ZeroDivisionError', 'на ноль делить нельзя', L); return { py: 'float', v: x / y }; }
    if (op === '//' || op === '%') { if (y === 0) throw new PE('ZeroDivisionError', 'на ноль делить нельзя', L); const q = Math.floor(x / y); return op === '//' ? mk(q, fl) : mk(x - q * y, fl); }
    if (op === '**') return mk(Math.pow(x, y), fl || y < 0);
    throw new PE('SyntaxError', 'неизвестная операция ' + op, L);
  }
  const BI = {
    print: (args, kw) => { out.push(args.map(a => repr(a)).join(' ')); return null; },
    len: ([a], L) => { if (typeof a === 'string' || Array.isArray(a)) return a.length; throw new PE('TypeError', `у ${tn(a)} нет длины`, L); },
    range: (a, L) => { const n = a.map(num); if (a.some(x => !Number.isInteger(num(x)))) throw new PE('TypeError', 'range принимает только целые числа', L); const [s, e, st] = n.length === 1 ? [0, n[0], 1] : [n[0], n[1], n[2] || 1]; if (st === 0) throw new PE('ValueError', 'шаг range не может быть 0', L); const r = []; for (let i = s; st > 0 ? i < e : i > e; i += st) { r.push(i); if (r.length > 100000) break; } return r; },
    str: ([a]) => repr(a === undefined ? '' : a),
    int: ([a, b], L) => { if (typeof a === 'string') { const v = parseInt(a.trim(), b ? num(b) : 10); if (isNaN(v) || !/^[-+]?\w+$/.test(a.trim())) throw new PE('ValueError', `не получается превратить «${a}» в число`, L); return v; } if (isNum(a)) return Math.trunc(num(a)); throw new PE('TypeError', 'int() не понимает ' + tn(a), L); },
    float: ([a], L) => { const v = typeof a === 'string' ? parseFloat(a) : num(a); if (isNaN(v)) throw new PE('ValueError', `не получается превратить «${a}» в число`, L); return { py: 'float', v }; },
    abs: ([a]) => mk(Math.abs(num(a)), isF(a)),
    max: (a, L) => { const xs = a.length === 1 && Array.isArray(a[0]) ? a[0] : a; if (!xs.length) throw new PE('ValueError', 'max() от пустого списка', L); return xs.reduce((m, x) => bin('>', x, m, L) ? x : m); },
    min: (a, L) => { const xs = a.length === 1 && Array.isArray(a[0]) ? a[0] : a; if (!xs.length) throw new PE('ValueError', 'min() от пустого списка', L); return xs.reduce((m, x) => bin('<', x, m, L) ? x : m); },
    sum: ([a], L) => a.reduce((s, x) => bin('+', s, x, L), 0),
    sorted: ([a], L) => a.slice().sort((x, y) => bin('<', x, y, L) ? -1 : bin('>', x, y, L) ? 1 : 0),
    input: () => inputs.length ? String(inputs.shift()) : '',
    ord: ([a], L) => { if (typeof a !== 'string' || [...a].length !== 1) throw new PE('TypeError', 'ord() ждёт ровно один символ', L); return a.codePointAt(0); },
    chr: ([a], L) => { if (!Number.isInteger(num(a))) throw new PE('TypeError', 'chr() ждёт целое число', L); return String.fromCodePoint(num(a)); },
    round: ([a, n]) => { const k = Math.pow(10, n ? num(n) : 0), v = Math.round(num(a) * k) / k; return n ? { py: 'float', v } : v; },
    list: ([a]) => typeof a === 'string' ? [...a] : (a || []).slice(),
    type: ([a]) => `<class '${tn(a)}'>`
  };
  const glob = Object.create(null);
  function look(env, n, L) { if (n in env) return env[n]; if (env !== glob && n in glob) return glob[n]; if (BI[n]) return { bi: n }; throw new PE('NameError', `имя «${n}» не определено` + (/^[a-zа-яё_]+$/i.test(n) ? ' (может, забыл кавычки или опечатался?)' : ''), L); }
  function idx(a, i, L) { if (!(typeof a === 'string' || Array.isArray(a))) throw new PE('TypeError', `у ${tn(a)} нет индексов`, L); if (!Number.isInteger(num(i))) throw new PE('TypeError', 'индекс должен быть целым числом', L); let k = num(i); if (k < 0) k += a.length; if (k < 0 || k >= a.length) throw new PE('IndexError', `индекс ${num(i)} вне диапазона (длина ${a.length}, индексы с 0 до ${a.length - 1})`, L); return k; }
  function ev(e, env) {
    if (++steps > LIMIT) throw new PE('Timeout', 'программа выполняется слишком долго — похоже на бесконечный цикл', e.L);
    switch (e.t) {
      case 'lit': return e.v;
      case 'name': return look(env, e.n, e.L);
      case 'list': return e.items.map(x => ev(x, env));
      case 'neg': { const v = ev(e.a, env); if (!isNum(v)) throw new PE('TypeError', `минус не работает для ${tn(v)}`, e.L); return mk(-num(v), isF(v)); }
      case 'not': return !truth(ev(e.a, env));
      case 'and': { const a = ev(e.a, env); return truth(a) ? ev(e.b, env) : a; }
      case 'or': { const a = ev(e.a, env); return truth(a) ? a : ev(e.b, env); }
      case 'bin': return bin(e.op, ev(e.a, env), ev(e.b, env), e.L);
      case 'idx': { const a = ev(e.a, env); return a[idx(a, ev(e.i, env), e.L)]; }
      case 'slice': { const a = ev(e.a, env); if (!(typeof a === 'string' || Array.isArray(a))) throw new PE('TypeError', `у ${tn(a)} нет срезов`, e.L); const n = a.length; let lo = e.lo ? num(ev(e.lo, env)) : 0, hi = e.hi ? num(ev(e.hi, env)) : n; if (lo < 0) lo += n; if (hi < 0) hi += n; return a.slice(Math.max(0, lo), Math.min(n, hi)); }
      case 'attr': return { meth: e.m, self: ev(e.a, env), L: e.L };
      case 'call': {
        const f = ev(e.f, env), args = e.args.map(x => ev(x, env));
        if (f && f.bi) return BI[f.bi](args, e.L);
        if (f && f.meth) {
          const o = f.self, m = f.meth;
          if (Array.isArray(o)) { if (m === 'append') { o.push(args[0]); return null; } if (m === 'pop') { if (!o.length) throw new PE('IndexError', 'pop из пустого списка', e.L); return args.length ? o.splice(idx(o, args[0], e.L), 1)[0] : o.pop(); } if (m === 'insert') { o.splice(num(args[0]), 0, args[1]); return null; } if (m === 'index') { const k = o.findIndex(x => eq(x, args[0])); if (k < 0) throw new PE('ValueError', `${repr(args[0], true)} нет в списке`, e.L); return k; } if (m === 'count') return o.filter(x => eq(x, args[0])).length; if (m === 'sort') { o.sort((x, y) => bin('<', x, y, e.L) ? -1 : bin('>', x, y, e.L) ? 1 : 0); return null; } if (m === 'reverse') { o.reverse(); return null; } }
          if (typeof o === 'string') { if (m === 'upper') return o.toUpperCase(); if (m === 'lower') return o.toLowerCase(); if (m === 'count') return args[0] ? o.split(args[0]).length - 1 : 0; if (m === 'replace') return o.split(args[0]).join(args[1]); if (m === 'split') return args[0] !== undefined ? o.split(args[0]) : o.trim().split(/\s+/).filter(Boolean); if (m === 'find') return o.indexOf(args[0]); if (m === 'strip') return o.trim(); if (m === 'startswith') return o.startsWith(args[0]); if (m === 'endswith') return o.endsWith(args[0]); if (m === 'isdigit') return /^\d+$/.test(o); if (m === 'join') return args[0].map(x => repr(x)).join(o); }
          throw new PE('AttributeError', `у ${tn(o)} нет метода ${m}()`, e.L);
        }
        if (f && f.fn) {
          if (args.length !== f.ps.length) throw new PE('TypeError', `функция ${f.n}() ждёт ${f.ps.length} арг., а получила ${args.length}`, e.L);
          if (++depth > 60) throw new PE('RecursionError', 'слишком глубокая рекурсия', e.L);
          const loc = Object.create(null); f.ps.forEach((n, i) => loc[n] = args[i]);
          try { const r = run(f.b, loc); return r instanceof Ret ? r.v : null; } finally { depth--; }
        }
        throw new PE('TypeError', `${tn(f)} нельзя вызвать как функцию`, e.L);
      }
    }
    throw new PE('SyntaxError', 'не понимаю выражение', e.L);
  }
  let depth = 0;
  function assign(tg, v, env, L) {
    if (tg.t === 'name') { env[tg.n] = v; return; }
    const a = ev(tg.a, env); if (!Array.isArray(a)) throw new PE('TypeError', tn(a) === 'str' ? 'строку нельзя менять по индексу' : `в ${tn(a)} нельзя присвоить по индексу`, L); a[idx(a, ev(tg.i, env), L)] = v;
  }
  function run(body, env) {
    for (const s of body) {
      if (++steps > LIMIT) throw new PE('Timeout', 'программа выполняется слишком долго — похоже на бесконечный цикл', s.L);
      switch (s.t) {
        case 'expr': ev(s.e, env); break;
        case 'set': { let v = ev(s.v, env); if (s.op !== '=') v = bin(s.op[0], ev(s.tg, env), v, s.L); assign(s.tg, v, env, s.L); break; }
        case 'if': { let done = false; for (const [c, b] of s.br) if (truth(ev(c, env))) { const r = run(b, env); if (r) return r; done = true; break; } if (!done && s.els) { const r = run(s.els, env); if (r) return r; } break; }
        case 'while': while (truth(ev(s.c, env))) { const r = run(s.b, env); if (r === BRK) break; if (r === CNT) continue; if (r) return r; } break;
        case 'for': { const it = ev(s.it, env); const seq = typeof it === 'string' ? [...it] : Array.isArray(it) ? it.slice() : null; if (!seq) throw new PE('TypeError', `по ${tn(it)} нельзя пройти циклом`, s.L); for (const x of seq) { env[s.v] = x; const r = run(s.b, env); if (r === BRK) break; if (r === CNT) continue; if (r) return r; } break; }
        case 'def': env[s.n] = { fn: true, n: s.n, ps: s.ps, b: s.b }; break;
        case 'ret': if (env === glob) throw new PE('SyntaxError', 'return можно писать только внутри функции', s.L); return new Ret(s.e ? ev(s.e, env) : null);
        case 'break': return BRK;
        case 'continue': return CNT;
        case 'pass': break;
      }
    }
    return null;
  }
  const r = run(prog, glob);
  if (r === BRK || r === CNT) throw new PE('SyntaxError', 'break и continue работают только внутри цикла', 0);
  return { out: out.join('\n'), env: glob, call: (n, ...a) => { const f = glob[n]; if (!f || !f.fn) throw new PE('NameError', `функция «${n}» не найдена`, 0); return ev({ t: 'call', f: { t: 'lit', v: f }, args: a.map(v => ({ t: 'lit', v })), L: 0 }, glob); }, repr };
}
function py2Safe(src, opts) { try { return { ok: true, ...py2Run(src, opts) }; } catch (e) { return { ok: false, err: e, out: '' }; } }

/* ================== Задания «напиши код» ================== */
function codeTask(T) {
  return new Promise(resolve => {
    let tries = 0, hl = 0;
    const tests = T.tests || [{ in: [], out: T.expect }];
    const label = (t, k) => t.call ? `${t.call[0]}(${t.call.slice(1).map(v => Array.isArray(v) ? '[' + v.join(', ') + ']' : typeof v === 'string' ? '"' + v + '"' : v).join(', ')}) → <code>${esc(t.out)}</code>` : `${t.in && t.in.length ? 'ввод ' + t.in.map(x => `<code>${esc(String(x))}</code>`).join(', ') + ' → ' : ''}ждём <code>${esc(t.out).replace(/\n/g, '⏎')}</code>`;
    openPanel(`<div class="wrap">
      <div class="taskhead"><canvas id="ctc" width="60" height="60"></canvas><div style="min-width:0;display:flex;flex-direction:column;gap:6px">
        <div class="kicker">Код на Python · ${esc(TOPIC_N[T.topic] || '')}</div><h3>${esc(T.title)}</h3><p>${T.text}</p></div></div>
      <div class="editor"><div class="edbar"><span class="dot"></span>${esc(T.file || 'task.py')}<span style="margin-left:auto">${isTouch ? '' : 'Ctrl+Enter — запуск'}</span></div><div class="gutter" id="gut">1</div><div class="edwrap"><pre id="hl" aria-hidden="true"></pre><textarea id="code" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="Код на Python"></textarea></div></div>
      <div class="chips">${(T.chips || []).concat(['    ', ':', '(', ')', '"', '=', '==', '<', '>']).map(c => `<button class="chip sym" type="button" data-s="${esc(c)}">${c === '    ' ? '⇥ отступ' : esc(c)}</button>`).join('')}</div>
      <div class="tests" id="tests"></div><div id="fb"></div>
      <div class="actionbar"><button class="btn primary" id="run" type="button">▶ Запустить<span class="lbl"> тесты</span></button><button class="btn" id="rst" type="button">↺<span class="lbl"> Сбросить</span></button></div></div>`);
    try { const cv = $('#ctc'); if (cv) portrait(cv, T.who || 'iron'); } catch (e) {}
    const ta = $('#code'); ta.value = S.prog && S.prog['code_' + T.id] || T.start;
    const sync = () => { const v = ta.value; $('#hl').innerHTML = highlight(v); $('#gut').textContent = Array.from({ length: v.split('\n').length }, (_, k) => k + 1).join('\n'); S.prog = S.prog || {}; S.prog['code_' + T.id] = v; };
    const insert = x => { const a = ta.selectionStart, b = ta.selectionEnd; ta.value = ta.value.slice(0, a) + x + ta.value.slice(b); ta.selectionStart = ta.selectionEnd = a + x.length; if (!isTouch) ta.focus(); sync(); };
    sync(); ta.addEventListener('input', sync);
    ta.addEventListener('keydown', e => { if (e.key === 'Tab') { e.preventDefault(); insert('    '); } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); } else if (e.key === 'Enter') { e.preventDefault(); const a = ta.selectionStart, ln = ta.value.slice(0, a).split('\n').pop(), ind = ln.match(/^ */)[0] + (/:\s*$/.test(ln) ? '    ' : ''); insert('\n' + ind); } });
    document.querySelectorAll('.chip.sym').forEach(b => b.onclick = () => insert(b.dataset.s));
    $('#rst').onclick = () => { ta.value = T.start; sync(); $('#fb').innerHTML = ''; render(); };
    const render = R => { $('#tests').innerHTML = tests.map((t, k) => { const r = R && R[k]; return `<div class="test ${r ? (r.ok ? 'ok' : 'bad') : ''}"><span class="s">${r ? coinIcon(r.ok) : '·'}</span><span>Тест ${k + 1}: ${label(t, k)}${r && !r.ok ? `<br><span class="muted">получилось: ${r.err ? esc(r.err) : '<code>' + esc(r.out || '(пусто)').replace(/\n/g, '⏎') + '</code>'}</span>` : ''}</span></div>`; }).join(''); };
    const fb = (cls, who, text) => { $('#fb').innerHTML = `<div class="info ${cls}"><div class="who">${esc(who)}</div><p>${text}</p></div>`; };
    async function run() {
      const code = ta.value; let firstErr = null;
      const R = tests.map(t => { const r = py2Safe(code, { inputs: t.in || [] }); if (!r.ok) { firstErr = firstErr || r.err; return { ok: false, err: `строка ${r.err.line}: ${r.err.message}` }; }
        if (t.call) { try { const v = r.call(t.call[0], ...t.call.slice(1).map(x => Array.isArray(x) ? x.slice() : x)); const o = r.repr(v); return { ok: o === t.out, out: o }; } catch (e) { firstErr = firstErr || e; return { ok: false, err: `${e.message}` }; } }
        const o2 = r.out.trimEnd(); return { ok: o2 === String(t.out) || (t.alt || []).includes(o2), out: o2 }; });
      render(R);
      if (R.every(r => r.ok)) { topic(T.topic, true); topic('code', true); sfx('win'); S.flags['code_' + T.id] = true; if (S.prog) delete S.prog['code_' + T.id]; save(); fb('good', 'Утюжок', 'Все тесты зелёные! Программа работает.'); const rw = T.reward || [25, 15]; setTimeout(() => { gain(...rw); resolve({ tries }); }, 900); return; }
      tries++; topic(T.topic, false); topic('code', false); sfx('bad');
      const h = (T.hints || [])[Math.min(hl, (T.hints || []).length - 1)]; hl++;
      fb('badb', 'Утюжок · подсказка', (firstErr ? `Python ругается: <b>${esc(firstErr.message)}</b>${firstErr.line ? ` (строка ${firstErr.line})` : ''}.<br>` : 'Программа запустилась, но ответ не тот.<br>') + (h ? esc(h) : ''));
      if (!NOVICE() && tries % 2 === 0) await hurt();
    }
    $('#run').onclick = run; render();
  });
}
const CODE_TASKS = {
  post: CODE_TASK_POST,
  garden: { id: 'g1', title: 'Умный полив', topic: 'cond', who: 'poliv', file: 'poliv.py', text: 'Поливалкин читает влажность грядки. Если влажность <b>меньше 30</b> — напечатай <code>полить</code>, иначе — <code>ждать</code>.',
    start: 'влажность = int(input())\n# напиши if … else\n', tests: [{ in: [10], out: 'полить' }, { in: [50], out: 'ждать' }, { in: [30], out: 'ждать' }],
    hints: ['Начни строку с if влажность < 30: — и не забудь двоеточие.', 'Под if с отступом: print("полить"). Потом else: и под ним print("ждать").', 'Ровно 30 — это уже не меньше 30, поэтому «ждать».'], chips: ['if ', 'else', 'print(', 'влажность'] },
  ware: { id: 'w1', title: 'Обмен коробок', topic: 'vars', who: 'iks', file: 'sklad.py', text: 'В ячейке a лежит 5, в ячейке b — 7. Поменяй их местами и напечатай <code>a b</code>. Подсказка: нужна третья, временная ячейка.',
    start: 'a = 5\nb = 7\n# поменяй a и b местами\n\nprint(a, b)', tests: [{ in: [], out: '7 5' }],
    hints: ['Если сразу написать a = b, пятёрка пропадёт. Сначала сохрани её: t = a.', 'Порядок: t = a, потом a = b, потом b = t.'], chips: ['t = ', 'a = ', 'b = '] },
  cross: { id: 'x1', title: 'Мозг светофора', topic: 'cond', who: 'svet', file: 'svetofor.py', text: 'Светофор получает цвет. Красный → <code>стоп</code>, жёлтый → <code>жди</code>, любой другой → <code>иди</code>. Используй if, elif и else.',
    start: 'цвет = input()\n', tests: [{ in: ['красный'], out: 'стоп' }, { in: ['жёлтый'], out: 'жди' }, { in: ['зелёный'], out: 'иди' }],
    hints: ['Строки сравнивают через == и пишут в кавычках: if цвет == "красный":', 'Второе условие — elif цвет == "жёлтый":, а всё остальное — else:', 'Проверь, что print стоит с отступом под каждым условием.'], chips: ['if ', 'elif ', 'else', 'print(', 'цвет'] },
  carousel: { id: 'c1', title: 'Пять кругов', topic: 'loops', who: 'loop', file: 'karusel.py', text: 'Карусель должна сделать ровно 5 кругов и напечатать <code>круг 1</code>, <code>круг 2</code> … <code>круг 5</code>, каждую строку отдельно. Используй for и range.',
    start: '# for … in range(…):\n', tests: [{ in: [], out: 'круг 1\nкруг 2\nкруг 3\nкруг 4\nкруг 5' }],
    hints: ['for i in range(1, 6): — i пройдёт 1, 2, 3, 4, 5 (конец 6 не входит).', 'В теле цикла: print("круг", i) — print сам поставит пробел между словом и числом.'], chips: ['for ', ' in ', 'range(', 'print('] },
  fnshop: { id: 'f1', title: 'Машина площадей', topic: 'funcs', who: 'fnbot', file: 'mashina.py', text: 'Напиши функцию <code>площадь(a, b)</code>, которая <b>возвращает</b> площадь прямоугольника со сторонами a и b.',
    start: 'def площадь(a, b):\n    pass\n', tests: [{ call: ['площадь', 3, 4], out: '12' }, { call: ['площадь', 5, 5], out: '25' }, { call: ['площадь', 7, 1], out: '7' }],
    hints: ['Вместо pass нужен return.', 'return a * b — функция вернёт произведение.'], chips: ['return ', 'a * b'] },
  lib: { id: 'l1', title: 'Самая толстая книга', topic: 'algo', who: 'puz', file: 'poisk.py', text: 'Функция <code>найди_макс(книги)</code> получает список толщин книг и должна вернуть самую большую толщину. Не используй max() — пройди по списку сама(сам)!',
    start: 'def найди_макс(книги):\n    м = книги[0]\n    # пройди по списку\n\n    return м\n', tests: [{ call: ['найди_макс', [3, 9, 4]], out: '9' }, { call: ['найди_макс', [12, 5, 7]], out: '12' }, { call: ['найди_макс', [1, 2, 3, 8]], out: '8' }],
    hints: ['for к in книги: — к по очереди станет каждой книгой.', 'Внутри цикла: if к > м: и ниже с отступом м = к.'], chips: ['for ', ' in ', 'if ', 'м = '] }
};
function addCodeTerms() {
  const T = CODE_TASKS[LEVEL]; if (!T || W.objs.some(o => o.id === 'codeterm')) return;
  if (LEVEL === 'ware' && !S.flags.c2intro) return;
  const want = { garden: [6, 10], ware: [4, 15], cross: [1, 3], carousel: [4, 6], fnshop: [8, 15], lib: [4, 9], post: [3, 15], street: [3, 3], logic: [3, 3] }[LEVEL]; const p = findFree(want[0], want[1]); if (!p) return;
  W.objs.push({ id: 'codeterm', r: p[0], c: p[1], vis: true, on: async () => {
    if (S.flags['code_' + T.id]) return say([{ who: 'iron', text: 'Этот терминал уже работает на твоём коде. Красота.' }]);
    if (!S.flags.codeTermTip) { S.flags.codeTermTip = true; save(); await say([{ who: 'iron', text: 'Терминал Python! Тут не выбирают ответ, а пишут настоящий код. Ошибёшься — я подскажу, что не так.' }]); }
    await withExit(codeTask(T), 'code');
    closePanel(); if (S.flags['code_' + T.id]) await say([{ who: T.who in WHO ? T.who : 'iron', text: 'Работает! Спасибо, Курсор. Настоящий программист!' }]);
  } });
}
function drawCodeTerm(c, o, t) { const x = o.c * TS + 16, y = o.r * TS + TS, done = S.flags['code_' + (CODE_TASKS[LEVEL] || {}).id];
  const tk = hubIm('tm2_on') ? 'tm2_' : 'tm_'; if (!drawH(c, tk + (done ? 'on' : (Math.floor(t / 500) % 2 ? 'on' : 'off')), x, y, 1.05)) { c.fillStyle = '#1d2a24'; c.fillRect(x - 10, y - 24, 20, 20); }
  if (!done) { c.save(); c.font = '800 10px "JetBrains Mono", monospace'; c.textAlign = 'center'; c.fillStyle = '#5af28f'; c.fillText('>_', x, y - 30 + Math.round(Math.sin(t / 300) * 2)); c.restore(); } }
function levelExtras() { if (MODE !== 'world') return; addZNotes(); addCodeTerms(); addKesh(); if (typeof addSecrets === 'function') addSecrets(); }

