'use strict';
/* ================== Глава 1 · Босс «Загрузочный сектор» ================== */
const BOOT_MAP = ["xxxxxxxxxxxxxxxxxxxxx", "xxxxxxxxgggggxxxxxxxx", "xxxxxgggggggggggxxxxx", "xxxgggtgggggggtgggxxx", "xxgggggggggggggggggxx", "xggtggggggggggggggggx", "xgggggggggggggggggggx", "xggggggggggggggggtggx", "xxgggggggggggggggggxx", "xxxgggtgggggggtgggxxx", "xxxxxgggggggggggxxxxx", "xxxxxxxxgggggxxxxxxxx", "xxxxxxxxxxgxxxxxxxxxx"];
Object.assign(WHO, { krakboss: { n: 'Кракозябр', sp: null, c: '#c9a8ff' }, zav: WHO.zav || { n: 'Зависон', sp: 'zav', c: '#d9c6ff' } });
Object.assign(ACH, { hicursor: ['ПРИВЕТ, КУРСОР', 'Победить Кракозябра'], translator: ['Универсальный переводчик', 'Победить Кракозябра без единой ошибки'] });
// «кракозябрим» текст: каждая русская буква превращается в пару значков, как UTF-8, прочитанный в Windows-1251
const MOJI = 'ЂЃ‚ѓ„…†‡€‰Љ‹ЊЌЋЏђ‘’“”•–—™љ›њќћџ°±µ¶·»Ѕѕїё№';
function mojibake(txt) { return [...txt].map(ch => /[а-яё]/i.test(ch) ? (Math.random() < 0.5 ? 'Р' : 'С') + MOJI[(ch.charCodeAt(0) * 7) % MOJI.length] : ch).join(''); }
// Кракозябратака: подписи интерфейса на 5 секунд ломаются (само задание не трогаем)
function krakAttack() {
  const els = document.querySelectorAll('#panel .phead h2, #panel .kicker, #panel .row .btn, #panel .bphase');
  els.forEach(el => { if (el.dataset.orig == null) el.dataset.orig = el.textContent; el.textContent = mojibake(el.dataset.orig); el.classList.add('moji'); });
  clearTimeout(krakAttack.t); krakAttack.t = setTimeout(() => document.querySelectorAll('#panel [data-orig]').forEach(el => { el.textContent = el.dataset.orig; el.classList.remove('moji'); delete el.dataset.orig; }), 5000);
}
function bossHead(hp, phase) {
  setTimeout(() => { if (!$('#bossc') || $('#bossc').dataset.drawn) return; $('#bossc').dataset.drawn = 1; drawBossPor(0); }, 0);
  return `<div class="bhead"><canvas id="bossc" width="96" height="96"></canvas><div class="bmeta"><div class="kicker">Босс главы 1</div><div class="bname">Кракозябр</div>
    <div class="bhp">${[0, 1, 2].map(k => `<i class="${k < hp ? 'on' : ''}"></i>`).join('')}</div><div class="bphase">Фаза ${phase} из 3</div></div></div>`;
}
function drawBossPor(fr) { const cv = $('#bossc'); if (!cv) return; const [c] = prepCanvas(cv); c.clearRect(0, 0, 96, 96); const im = hubIm('q_krakboss_' + (fr || 0)) || hubIm('m_krakboss_0'); if (!im) return; c.imageSmoothingEnabled = false; const k = Math.min(92 / im.naturalWidth, 92 / im.naturalHeight); c.drawImage(im, Math.round(48 - im.naturalWidth * k / 2), Math.round(94 - im.naturalHeight * k), Math.round(im.naturalWidth * k), Math.round(im.naturalHeight * k)); }
const SHIELDS = {
  novice: [['101', 5], ['1000', 8], ['1111', 15]],
  student: [['1011', 11, { 13: 'Похоже, читали слева направо. Младший разряд — справа: 8 + 0 + 2 + 1 = 11.' }], ['11010', 26], ['1111111', 127, { 255: 'Тут семь единиц, а не восемь. Семь единиц — это 2⁷ − 1 = 127.' }]],
  pro: [['0x2A', 42], ['0xFF', 255], ['11111111 (со знаком)', -1, { 255: 'Без знака было бы 255. В дополнительном коде старший бит означает минус: 255 − 256 = −1.' }]]
};
function bossGame(opts = {}) {
  return new Promise(resolve => {
    let errs = 0, hp = 3, phase = 1;
    const err = async () => { errs++; krakAttack(); drawBossPor(1); if (!NOVICE()) await hurt(); };
    // ---- фаза 1: двоичные щиты
    const sh = SHIELDS[S.track] || SHIELDS.student; let si = 0, val = '', left = 40, tmr = null;
    function p1(msg) {
      const [b, ans] = sh[si];
      openPanel(`<div class="wrap">${bossHead(hp, 1)}<div class="phead"><h2>Двоичные щиты</h2><span class="pchip">щит ${si + 1} из 3</span></div>
        <div class="shields">${sh.map(([bb], k) => `<div class="shield ${k < si ? 'gone' : k === si ? 'cur' : ''}">${esc(bb)}</div>`).join('')}</div>
        <p class="ctask">Назови щит по-человечески: чему равно <b class="mono">${esc(b)}</b> в десятичной системе?</p>
        <div class="kinput"><span id="kval">${esc(val) || '&nbsp;'}</span><small id="ktm">${left} с</small></div>
        <div class="kpad">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '−', '0', '⌫'].map(k => `<button class="btn" data-k="${k}" type="button">${k}</button>`).join('')}</div>
        <div id="bmsg">${msg || ''}</div><div class="row"><button class="btn primary" id="kOk" type="button">Ударить</button></div></div>`);
      drawBossPor(0);
      document.querySelectorAll('.kpad .btn').forEach(bt => bt.onclick = () => key(bt.dataset.k));
      $('#kOk').onclick = check;
      panelKeys = (e, k) => { if (/^[0-9]$/.test(k)) { e.preventDefault(); key(k); } else if (k === '-') key('−'); else if (k === 'Backspace') { e.preventDefault(); key('⌫'); } else if (k === 'Enter') { e.preventDefault(); check(); } };
    }
    function key(k) { if (k === '⌫') val = val.slice(0, -1); else if (k === '−') val = val.startsWith('−') ? val.slice(1) : '−' + val; else if (val.replace('−', '').length < 4) val += k; $('#kval').innerHTML = esc(val) || '&nbsp;'; }
    async function check() {
      const [b, ans, why] = sh[si], n = parseInt(val.replace('−', '-'), 10);
      if (isNaN(n)) return;
      if (n === ans) {
        topic('binary', true); si++; val = ''; left = 40;
        if (si >= 3) { clearInterval(tmr); hp = 2; phase = 2; await bossSay([{ who: 'krakboss', text: 'РђРђРђ!!!' }, { who: 'iron', text: 'ААА! Перевод дословный. Щиты сняты — первый кусок здоровья долой!' }]); p2(); return; }
        p1(`<div class="info good"><p><b>Щит рассыпался!</b> Кракозябр: «РђРђРђ!» (Утюжок: «ААА! Перевод дословный»).</p></div>`); return;
      }
      topic('binary', false); val = '';
      p1(`<div class="info badb"><p>${esc((why && why[n]) || `Мимо: ${n}. Разложи по разрядам справа налево: 1, 2, 4, 8, 16…`)}</p></div>`); await err();
    }
    tmr = setInterval(async () => { if (!$('#ktm')) { if (!document.querySelector('.kpad')) clearInterval(tmr); return; } if (W.locked && !$('#panel').hidden && dlg.hidden) { left--; $('#ktm').textContent = left + ' с'; if (left <= 0) { left = 40; p1('<div class="info badb"><p>Время вышло — щит восстановился.</p></div>'); await err(); } } }, 1000);
    // ---- фаза 2: крик
    const Q2 = [
      { q: 'Кракозябр кричит «РїСЂРёРІРµС‚». В какой кодировке нужно прочитать этот крик?', o: ['UTF-8', 'Windows-1251', 'КОИ-8', 'ASCII'], a: 0,
        e: ['Байты записали в UTF-8, а прочитали как Windows-1251: каждая русская буква распалась на два символа. Читаем в UTF-8 — и видим «привет».', 'Именно так мы его сейчас и читаем. Отсюда кракозябры.', 'В КОИ-8 буквы так не двоятся. Там кракозябры выглядят как перепутанные русские буквы.', 'В ASCII вообще нет кириллицы.'] },
      { q: 'Он кричит снова: «РЇ РЅРµ РїСЂРѕРёРіСЂР°Р»!». Что это значит?', o: ['«Я не проиграл!»', '«Я не привет!»', '«Уничтожу!»'], a: 0, h: 'Каждая пара символов — одна русская буква. Посчитай длину слов.',
        e: ['Верно. Каждая пара «Р?» или «С?» — одна русская буква.', 'Посчитай: в первом слове 2 значка — значит, одна буква. «Я».', '«Уничтожу» — одно слово, а тут их три.'] }];
    if (S.track === 'pro') Q2.push({ q: 'В Python есть строка s с кракозябрами. Как её починить?', o: ["s.encode('cp1251').decode('utf-8')", "s.encode('utf-8').decode('cp1251')", "s.decode('utf-8')"], a: 0,
      e: ['Верно: сначала вернуть байты так, как их ошибочно прочитали (cp1251), потом прочитать правильно (utf-8).', 'Наоборот: так кракозябры станут ещё страшнее.', 'У строки в Python 3 нет метода decode — сначала нужно получить байты.'] });
    let qi = 0;
    function p2(msg) {
      const Q = Q2[qi];
      openPanel(`<div class="wrap">${bossHead(hp, 2)}<div class="phead"><h2>Крик</h2><span class="pchip">вопрос ${qi + 1} из ${Q2.length}</span></div>
        <div class="scream">${qi === 0 ? 'РїСЂРёРІРµС‚' : 'РЇ РЅРµ РїСЂРѕРёРіСЂР°Р»!'}</div>
        <div class="qcard"><h3>${esc(Q.q)}</h3></div><div class="answers">${Q.o.map((o, k) => `<button class="btn" data-k="${k}" type="button"><span class="key">${k + 1}</span><span>${esc(o)}</span></button>`).join('')}</div>
        <div id="bmsg">${msg || ''}</div>${Q.h ? `<div class="row"><button class="btn" id="bH" type="button">Подсказка</button></div>` : ''}</div>`);
      drawBossPor(0);
      document.querySelectorAll('.answers .btn').forEach(b => b.onclick = () => ans2(+b.dataset.k));
      if ($('#bH')) $('#bH').onclick = () => { $('#bmsg').innerHTML = `<div class="info tip"><p>${esc(Q.h)}</p></div>`; };
      panelKeys = (e, k) => { if (/^[1-4]$/.test(k) && +k <= Q.o.length) { e.preventDefault(); ans2(+k - 1); } };
    }
    async function ans2(k) {
      const Q = Q2[qi];
      if (k === Q.a) {
        topic('encoding', true); qi++;
        if (qi >= Q2.length) { hp = 1; phase = 3; await bossSay([{ who: 'sys', text: 'Надпись на арене переливается — и читается: «привет».' }, { who: 'iron', text: 'И тебе привет. Осталось его выключить. Для этого нам нужна схема.' }]); p3(); return; }
        p2(`<div class="info good"><p>${esc(Q.e[k])}</p></div>`); return;
      }
      topic('encoding', false); p2(`<div class="info badb"><p>${esc(Q.e[k])}</p></div>`); await err();
    }
    // ---- фаза 3: выключатель (схема) + последний замок
    async function p3() {
      const lv = NOVICE() ? [{ n: 'Выключатель', t: 'A — «Щиты сняты», B — «Кодировка верная». Выключатель срабатывает, только когда верно и то, и другое.', root: { s: 1, ar: 2, k: ['A', 'B'] }, pal: { 'И': 1, 'ИЛИ': 1 },
          rows: [[{ A: 0, B: 0 }, 0], [{ A: 0, B: 1 }, 0], [{ A: 1, B: 0 }, 0], [{ A: 1, B: 1 }, 1]], h: ['И — когда верно и то, и другое.'] }]
        : [{ n: 'Выключатель', t: 'A — «Щиты сняты», B — «Кодировка верная», C — «Кракозябр кричит». Собери выключатель: щиты сняты, кодировка верная и он НЕ кричит. Проверим все 8 случаев.',
          root: { s: 1, ar: 2, k: [{ s: 2, ar: 2, k: ['A', 'B'] }, { s: 3, ar: 1, k: ['C'] }] }, pal: { 'И': 2, 'ИЛИ': 1, 'НЕ': 1 },
          rows: [0, 1, 2, 3, 4, 5, 6, 7].map(n => { const A = n >> 2 & 1, B = n >> 1 & 1, Cc = n & 1; return [{ A, B, C: Cc }, A & B & (1 - Cc)]; }),
          h: ['Нужны все три условия сразу: A И B И (НЕ C).', 'Сначала соедини A и B через И, а C переверни через НЕ.'],
          bad: g => Object.values(g).includes('ИЛИ') ? { who: 'iron', text: 'Вот тут щиты ещё стоят, а ты его уже выключаешь. Он обидится.' } : null }];
      const r = await circGame({ levels: lv, head: () => bossHead(hp, 3), onErr: () => { errs++; krakAttack(); } });
      if (!NOVICE()) {
        const dm = (S.items || {}).demorgan;
        const pick = await new Promise(res => {
          const draw = msg => {
            openPanel(`<div class="wrap">${bossHead(hp, 3)}<div class="phead"><h2>Последний замок</h2></div>
              <p class="ctask">Кракозябр вешает на выключатель замок с надписью <b class="mono">НЕ(A ИЛИ B)</b> и требует равносильную запись.</p>
              ${dm ? '<div class="info tip"><p><b>Карта «Де Морган» светится!</b> И Вентилев кричит издалека: «Я же говорил, пригодится! И сейчас, И потом!»</p></div>' : ''}
              <div class="answers">${['НЕ A И НЕ B', 'НЕ A ИЛИ НЕ B', 'A И B'].map((o, k) => `<button class="btn" data-k="${k}" type="button" ${dm && k ? 'disabled' : ''}><span class="key">${k + 1}</span><span>${o}</span></button>`).join('')}</div><div>${msg || ''}</div></div>`);
            drawBossPor(0);
            document.querySelectorAll('.answers .btn').forEach(b => b.onclick = async () => { const k = +b.dataset.k; if (!k) { topic('logic', true); res(k); return; } topic('logic', false); draw('<div class="info badb"><p>Когда НЕ заходит в скобки, ИЛИ превращается в И, а у каждой буквы появляется своё НЕ.</p></div>'); await err(); });
          };
          draw();
        });
      }
      panelKeys = null; resolve({ errs, skipped: r && r.skipped });
    }
    p1();
  });
}
// реплики посреди боя — поверх панели
async function bossSay(lines) { const p = $('#panel'); p.hidden = true; await say(lines); p.hidden = false; }
/* ---------- арена ---------- */
function drawBootTile(c, r, q, x, y, ty, h) {
  const put = k => { const im = hubIm('bt_' + k); if (!im) return false; c.imageSmoothingEnabled = false; c.drawImage(im, x, y, TS, TS); return true; };
  if (ty === 'x') return put(h % 2 ? 'rack0' : 'rack1');
  if (ty === 't') return put('rack1');
  if (r === 12 && q === 10) return put(S.flags.c1bossdone ? 'doorO' : 'doorO');
  const d = Math.hypot((r - 6) / 5.2, (q - 10) / 9.2);
  if (!S.flags.c1bossdone && h % 29 === 0) return put('glitch');
  if (h % 37 === 1) return put('letters');
  if (Math.abs(d - 0.62) < 0.05 && h % 2) return put('data');
  return put(h % 19 === 0 ? 'crack' : 'fl0');
}
function drawBootDecor(c, t) {
  if (hubIm('dc_crk0')) for (const [r, q, k] of [[3, 5, 'dc_crk1'], [8, 4, 'dc_crk0'], [9, 15, 'dc_crk2'], [4, 16, 'dc_crk0'], [10, 9, 'dc_crk1']]) drawH(c, k, q * TS + 16, r * TS + TS, 1.2);
  if (S.flags.c1bossdone) return;
  c.save(); c.font = '700 11px "JetBrains Mono", monospace'; c.textAlign = 'center';
  for (let i = 0; i < 14; i++) { const a = t / 1800 + i * Math.PI * 2 / 14, rx = 10 * TS + 16 + Math.cos(a) * 120, ry = 6 * TS + 10 + Math.sin(a) * 70; c.fillStyle = i % 2 ? 'rgba(90,242,255,.55)' : 'rgba(213,140,255,.55)'; c.fillText(i % 3 ? '0' : '1', rx, ry); }
  c.restore();
}
function drawBootObj(c, o, t) {
  if (LEVEL !== 'boot') return false;
  if (o.id === 'krakboss') {
    const x = o.c * TS + 16, by = o.r * TS + TS;
    c.fillStyle = 'rgba(160,80,255,.18)'; c.beginPath(); c.ellipse(x, by - 4, 46, 12, 0, 0, Math.PI * 2); c.fill();
    if (S.flags.c1bossdone) { c.save(); c.font = '800 12px "JetBrains Mono", monospace'; c.textAlign = 'center'; c.fillStyle = '#c8ffd9'; c.fillText('ПРИВЕТ, КУРСОР', x, by - 10); c.restore(); return true; }
    return drawH(c, 'm_krakboss_' + (Math.floor(t / 420) % 2), x + (Math.random() < 0.04 ? 2 : 0), by + 4, 1);
  }
  return false;
}
function bootGoal() {
  if (S.flags.c1bossdone) { W.marker = { r: 12, c: 10 }; setHint('Загрузка 100%! Возвращайся в Оперативку'); return; }
  W.marker = { r: 8, c: 10 }; setHint('Подойди к Кракозябру в центре арены');
}
async function sceneC1BOSS() {
  enterLevel('boot'); placePlayer(11, 10, 12, 10); camUpdate(true);
  W.objs = [{ id: 'krakboss', r: 6, c: 10, fp: [[5, 9], [5, 10], [5, 11], [6, 9], [6, 11], [4, 10]], vis: true, on: () => bossFight() }];
  W.triggers = [{ repeat: true, test: (r, c) => r === 12 && c === 10, run: async () => { sceneHub('boot'); } }];
  checkpoint('C1-BOSS'); hud(); bootGoal();
  if (!S.flags.c1bossin) { S.flags.c1bossin = true; save(); await cut(async () => { await sleep(300); await say([{ who: 'iron', text: 'Загрузочный сектор. Круглая арена прямо на пластине диска. А вон и он…' }]); }); }
}
async function bossFight(rematch) {
  if (S.flags.c1bossdone && !rematch) return say([{ who: 'iron', text: 'Кракозябр рассыпался в нормальные буквы. Теперь тут читается «ПРИВЕТ, КУРСОР».' }]);
  W.marker = null; setHint('');
  await say([{ who: 'krakboss', text: 'РЈРЅРёС‡С‚РѕР¶Сѓ!!!' }, { who: 'iron', text: 'Перевожу: «Уничтожу». Для первой реплики слабовато.' },
    { who: 'krakboss', text: 'РЇ СЃРѕР±СЂР°РЅ РёР· РІСЃРµС… РєСЂР°РєРѕР·СЏР±СЂ!' },
    { who: 'iron', text: '«Я собран из всех кракозябр». Все сломанные буквы с Улицы Кодировок сбежались сюда и слиплись. Зависон поставил их сторожить загрузку.' }]);
  const k = await choose(['Сдавайся!', 'Тебе же самому плохо так жить']); S.flags.c1kind = k === 1;
  await say(k === 0 ? [{ who: 'krakboss', text: 'РќРµС‚!' }, { who: 'iron', text: 'Сказал «Нет». Это я и без переводчика понял.' }]
    : [{ who: 'krakboss', text: '… РќРµС‚!' }, { who: 'iron', text: 'Он задумался. Но всё равно «Нет».' }]);
  await say([{ who: 'iron', text: 'Для начала снимем его двоичные щиты. Каждый щит — число. Назови его по-человечески, и щит рассыпется.' }]);
  if (rematch) PRACTICE = true;
  let r; try { r = await withExit(bossGame(), 'boss'); } finally { PRACTICE = false; }
  closePanel();
  if (rematch) { gain(30, 0); toast('Реванш выигран', '+30 XP'); return chapterDone(); }
  await chapterFinale(r);
}
async function chapterFinale(r) {
  await say([{ who: 'krakboss', emo: 2, text: 'РЇ РЅРµ РїСЂРѕРёРіСЂР°Р»!' }, { who: 'iron', text: 'Перевожу: «Я не проиграл». Классика, все так говорят.' },
    { who: 'krakboss', emo: 2, text: 'ПРИВЕТ, КУРСОР. ЗАВИСОН ЖДЁТ ТЕБЯ В ОПЕРАТИВКЕ.' },
    ...(S.flags.c1kind ? [{ who: 'krakboss', emo: 2, text: 'И… СПАСИБО. КАК ХОРОШО, КОГДА ТЕБЯ ПОНИМАЮТ.' }] : []),
    { who: 'pal', text: 'Хм. Неплохо для новичка. В моё время мы чинили кодировки вручную. Перфокартой.' },
    { who: 'iron', text: 'Палыч, ты калькулятор. У тебя не было перфокарт.' }, { who: 'pal', text: 'Это не важно.' }]);
  S.flags.c1bossdone = true; S.flags.c1done = true; S.flags.c1time = Date.now() - (S.flags.c1t0 || Date.now());
  gain(150, 100); S.skillPts = (S.skillPts || 0) + 1; (S.cos || (S.cos = {})).kraktrail = true; award('hicursor'); if (r && !r.errs && !r.skipped) award('translator'); save(); hud();
  toast('Загрузка системы: 100%', 'Глава 1 пройдена!', 'lvl');
  await bootSplash();
  await say([{ who: 'zav', text: 'Подождите, идёт обработка… вашего успеха. Обработал. Не впечатлён.' },
    { who: 'zav', text: 'Система загрузилась? Прекрасно. Значит, все программы придут в оперативку. А там их ждёт мой лучший сотрудник. Он ещё никогда не заканчивал работу. Никогда.' },
    { who: 'iron', text: 'Не заканчивает работу… Бесконечный цикл. Он запустил Бесконечный Цикл.' },
    { who: 'zav', text: 'До встречи в оперативке, Курсор. Если, конечно, дождёшься. Ха-ха-ха… ха… ха… ха… ха…' },
    { who: 'iron', text: 'Даже смех у него зависает. Ладно, Курсор. Отдохни. А потом — в оперативку. Там нас ждут программирование и настоящий код.' },
    { who: 'iron', text: 'И ещё… мне кажется, там кто-то звонит. Уже тридцать лет.' }]);
  chapterDone();
}
function bootSplash() {
  return new Promise(res => {
    openPanel(`<div class="wrap bootsplash"><div class="eos">Электрон-ОС</div><div class="dots"><i></i><i></i><i></i></div>
      <div class="cameo">Винт Семёныч раскручивается · Шрифтина любуется вывесками · братья Вентилевы играют в карты · Поливалкин поливает новую грядку</div></div>`);
    $('#panel').classList.add('setupBg');
    setTimeout(() => { const d = document.querySelector('.bootsplash .dots'); if (d) d.innerHTML = '<span class="hg">⌛</span>'; }, 2600);
    setTimeout(() => { closePanel(); res(); }, 3800);
  });
}
function chapterDone() {
  const T = S.topics || {}, lvl = k => { const o = T[k] || { ok: 0, err: 0 }, n = o.ok + o.err; return n ? Math.max(1, Math.round(o.ok / n * 10)) : 5; };
  const tops = [['hardware', 'Устройство ПК'], ['encoding', 'Кодировки'], ['logic', 'Логика'], ['algo', 'Алгоритмы'], ['binary', 'Двоичная система']];
  const weak = tops.slice().sort((a, b) => lvl(a[0]) - lvl(b[0]))[0];
  const mins = Math.max(1, Math.round((S.flags.c1time || 0) / 60000));
  const achs = ['doctor', 'ironlogic', 'leakfix', 'lockpick', 'nozav', 'truthnear', 'nowandthen', 'loopexit', 'deref', 'sheriff', 'hicursor', 'translator'].filter(a => (S.ach || []).includes(a));
  openPanel(`<div class="wrap"><div class="kicker">Глава 1 · Загрузка</div><h2 style="font-size:28px">Глава 1 пройдена!</h2><div class="loadbar"><i style="width:100%"></i></div>
    <div class="cards">${[['Время', mins + ' мин'], ['Уровень', levelOf(S.xp)], ['XP', S.xp], ['Байты', S.bytes]].map(([a, b]) => `<div class="card"><span class="d">${a}</span><span class="t">${b}</span></div>`).join('')}</div>
    <div class="info"><h3>Уровень по темам</h3>${tops.map(([k, n]) => `<div class="trow"><span>${n}</span><div class="lbar"><i style="width:${lvl(k) * 10}%"></i></div><b>${lvl(k)}/10</b></div>`).join('')}</div>
    <div class="info tip"><p>Перед главой 2 стоит повторить: <b>${weak[1]}</b>. Конспект есть у Справки в Оперативке, а задания — в Корзине.</p></div>
    <div class="info good"><p>Награда: +150 XP, +100 байт, очко навыка и косметика «Кракозябрный след» — за Курсором тянется шлейф из символов.${achs.length ? '<br>Ачивки главы: ' + achs.map(a => ACH[a][0]).join(', ') : ''}</p></div>
    <div class="row"><button class="btn primary" id="cdHub" type="button">В Оперативку</button><button class="btn" id="cdRe" type="button">Реванш с Кракозябром</button></div></div>`);
  $('#panel').classList.add('setupBg');
  $('#cdHub').onclick = () => { closePanel(); goto('C1-MAP'); };
  $('#cdRe').onclick = () => { closePanel(); bossFight(true); };
}

/* ================== Загадки в мире: по одной на район ================== */
// Улица Кодировок: пять фонарей — это пять битов (16, 8, 4, 2, 1)
const SL_LAMPS = [[5, 3, 16], [5, 5, 8], [5, 9, 4], [5, 13, 2], [5, 16, 1]];
const SL_GOAL = 19; // номер буквы «S» в латинском алфавите
function slOn() { return S.flags.slamps || (S.flags.slamps = {}); }
function slSum() { const on = slOn(); return SL_LAMPS.reduce((a, [r, c, w], k) => a + (on[k] ? w : 0), 0); }
function streetPuzzleObjs() {
  return [...SL_LAMPS.map(([r, c, w], k) => ({ id: 'slamp' + k, k, w, r, c, vis: true, soft: () => true, on: () => {
      if (S.flags.slDone) return say([{ who: 'iron', text: 'Фонари горят как надо. Тайник уже открыт.' }]);
      const on = slOn(); on[k] = !on[k]; save(); sfx(on[k] ? 'ok' : 'blip');
      if (slSum() === SL_GOAL) { S.flags.slReady = true; toast('Щёлк!', 'В бочке у забора что-то открылось'); }
      else tip(`Фонари показывают ${slSum()}`);
    } })),
    { id: 'sstash', r: 10, c: 4, vis: true, soft: () => true, on: async () => {
      if (S.flags.slDone) return say([{ who: 'iron', text: 'Пусто. Мы всё забрали.' }]);
      if (slSum() !== SL_GOAL) return say([{ who: 'sys', text: 'На бочке записка: «Пять фонарей на улице — пять битов: 16, 8, 4, 2, 1. Зажги номер буквы S в латинском алфавите — и тайник откроется».' },
        { who: 'iron', text: `Сейчас фонари показывают ${slSum()}. Подходи к фонарю и нажимай, чтобы включить или выключить.` }]);
      S.flags.slDone = true; gain(25, 20); topic('binary', true); save(); sfx('win');
      await say([{ who: 'iron', text: 'S — девятнадцатая буква. 19 = 16 + 2 + 1, то есть 10011. Тайник наш: двадцать байт!' }]);
    } }];
}
function drawStreetLamp(c, o, t) {
  const x = o.c * TS + 16, by = o.r * TS + TS, lit = S.flags.slDone ? o.k !== 1 && o.k !== 2 : slOn()[o.k];
  if (lit) { const g = c.createRadialGradient(x, by - 26, 2, x, by - 26, 44); g.addColorStop(0, 'rgba(255,210,120,.45)'); g.addColorStop(1, 'rgba(255,210,120,0)'); c.fillStyle = g; c.fillRect(x - 46, by - 72, 92, 92); }
  if (hubIm('sl_on')) drawH(c, lit ? 'sl_on' : 'sl_off', x, by - 2, 1.05); else { drawH(c, 'p_lamp', x, by - 2, 4 / 3);
  if (!lit) { c.fillStyle = 'rgba(10,14,40,.65)'; c.fillRect(x - 6, by - 40, 12, 12); } }
  plaque(c, o.w, x, by + 4, 'gold', lit);
  return true;
}
// Логические ворота: три рычага A, B, C и тайник «(A И НЕ B) И C»
function lgOn() { return S.flags.lglev || (S.flags.lglev = {}); }
function lgOk() { const v = lgOn(); return !!(v.A && !v.B && v.C); }
function logicPuzzleObjs() {
  return [...[['A', 4, 6], ['B', 4, 8], ['C', 4, 12]].map(([n, r, c]) => ({ id: 'lv' + n, n, r, c, vis: true, soft: () => true, on: () => {
      if (S.flags.lgDone) return say([{ who: 'iron', text: 'Рычаги своё отработали.' }]);
      const v = lgOn(); v[n] = v[n] ? 0 : 1; save(); sfx('blip'); tip(`Рычаг ${n} = ${v[n]}`);
      if (lgOk()) toast('Щёлк!', 'Тайник у дороги открылся');
    } })),
    { id: 'lgstash', r: 4, c: 14, vis: true, soft: () => true, on: async () => {
      if (S.flags.lgDone) return say([{ who: 'iron', text: 'Пусто. Карты братьев мы не трогаем.' }]);
      const v = lgOn();
      if (!lgOk()) return say([{ who: 'sys', text: 'На крышке выбито: «Откроюсь, когда (A И НЕ B) И C».' },
        { who: 'iron', text: `Сейчас A = ${v.A ? 1 : 0}, B = ${v.B ? 1 : 0}, C = ${v.C ? 1 : 0}. Рычаги — вдоль дороги слева. Каждый переключает 0 ↔ 1.` }]);
      S.flags.lgDone = true; gain(25, 20); topic('logic', true); save(); sfx('win');
      await say([{ who: 'iron', text: 'A = 1, B = 0, C = 1. НЕ B даёт 1, и всё вместе через И — тоже 1. Открыто! Двадцать байт.' }, { who: 'bAnd', text: 'И правильно, И честно.' }]);
    } }];
}
function drawLogicLever(c, o, t) {
  const x = o.c * TS + 16, by = o.r * TS + TS, on = !!lgOn()[o.n];
  drawH(c, hubIm('lp_levD') ? (on ? 'lp_levD' : 'lp_levU') : on ? 'a_leverD' : 'a_leverU', x, by - 2, 1.1);
  plaque(c, `${o.n}=${on ? 1 : 0}`, x, by + 4, 'green', on, 10);
  return true;
}
// Сад: «выполни алгоритм ногами» — клад там, куда приведёт программа
const GD_START = [2, 15], GD_TREASURE = [8, 18];
function gardenPuzzleObjs() {
  return [{ id: 'gnote', r: 2, c: 17, vis: true, soft: () => true, on: () => {
    if (S.flags.gdDone) return say([{ who: 'iron', text: 'Записка про клад. Клад уже выкопан.' }]);
    S.flags.gdRead = true; save();
    return say([{ who: 'sys', text: 'Записка на колышке: «Встань на камень-метку слева от меня. Повтори 3 раза: 1 шаг вправо, 2 шага вниз. Там, где закончишь, — клад».' },
      { who: 'iron', text: 'Это алгоритм с циклом. Выполним его ногами. Только по шагам, не срезая!' }]);
  } }];
}
function gardenStep(r, c) {
  if (!S.flags.gdRead || S.flags.gdDone) return;
  if (r === GD_START[0] && c === GD_START[1]) { W.gdArmed = true; tip('Старт! Повтори 3 раза: вправо, вниз, вниз'); return; }
  if (W.gdArmed && r === GD_TREASURE[0] && c === GD_TREASURE[1]) {
    W.gdArmed = false; S.flags.gdDone = true; gain(25, 20); topic('algo', true); save(); sfx('win');
    W.fx.push({ k: 'spark', r, c, t: performance.now() });
    cut(() => say([{ who: 'iron', text: 'Копаем… Есть! Двадцать байт. Три повтора «вправо, вниз, вниз» — и мы на месте. Цикл в действии.' }]));
  }
}
function drawGardenMark(c, t) {
  if (S.flags.gdDone) return;
  const x = GD_START[1] * TS + 16, y = GD_START[0] * TS + 18;
  c.fillStyle = '#0b1410'; c.fillRect(x - 9, y - 5, 18, 12); c.fillStyle = '#8a909c'; c.fillRect(x - 8, y - 4, 16, 10); c.fillStyle = '#ffd36b'; c.fillRect(x - 2, y - 2, 4, 4);
  if (W.gdArmed) { const [tr, tc] = GD_TREASURE; c.fillStyle = `rgba(255,211,107,${(0.1 + 0.1 * Math.sin(t / 200)).toFixed(2)})`; c.fillRect(tc * TS + 4, tr * TS + 4, 24, 24); }
}

/* ================== Глава 2 «Оперативка» — запуск программ ================== */
const C2_LOCS = [
  { id: 'C2-L1', n: 'Склад переменных', flag: 'c2l1done', d: 'Переменные, присваивание, типы' },
  { id: 'C2-L2', n: 'Перекрёсток условий', flag: 'c2l2done', d: 'if, elif, else' },
  { id: 'C2-L3', n: 'Карусель циклов', flag: 'c2l3done', d: 'for и while' },
  { id: 'C2-BOSS', n: 'Бесконечный Цикл', flag: 'c2bossdone', d: 'Босс главы 2' }];
const C2_READY = ['C2-L1', 'C2-L2', 'C2-L3', 'C2-BOSS'];
function c2Load() { return C2_LOCS.filter(l => S.flags[l.flag]).length * 25; }
Object.assign(GLYPHS, { iks: { ch: 'x', col: '#ffd36b' }, none: { ch: '∅', col: '#b9c2d0' } });
Object.assign(WHO, { iks: { n: 'Икс Иксович', sp: null, c: '#ffd36b' } });
Object.assign(ACH, { swapper: ['Без лишних движений', 'Поменять коробки за 3 переноса'], tracer: ['Трассировщик', 'Пройти отладчик без ошибок'] });
Object.assign(FILES, { vars: ['Переменная', 'Переменная — подписанная ячейка памяти. В неё кладут значение, а потом берут по имени. Новое значение затирает старое.'] });
/* ---------- портал по шине данных ---------- */
async function useTram(old) {
  if (S.flags.c2done && !old) return useTram3();
  if (!S.flags.c1done) return say([{ who: 'iron', text: 'Портал данных. Он ведёт по шине данных, но пока система не загрузилась, расписание — «когда-нибудь».' }]);
  if (!S.flags.c2intro) {
    await say([{ who: 'sys', text: 'Вжух! У шины данных открывается синий портал. Табличка рядом: «Маршрут: ОПЕРАТИВКА — ПРОЦЕССОР — и обратно (и обратно (и обратно…»' },
      { who: 'pal', text: 'Вот и началось. Система загрузилась, программы приехали в оперативку — а запуститься не могут.' },
      { who: 'iron', text: 'Бесконечный Цикл. Он гоняет всех по кругу: портал, программы, даже вон тот телефон. Он звонит тридцать лет.' },
      { who: 'pal', text: 'Чтобы до него добраться, Курсору придётся понимать код. Переменные, условия, циклы, функции — по остановке на каждую тему.' },
      { who: 'iron', text: 'Первая остановка — Склад переменных. Там всё хранится в подписанных коробках. Поехали!' }]);
    S.flags.c2intro = true; save();
  }
  const ready = l => C2_READY.includes(l.id) && C2_LOCS.slice(0, C2_LOCS.indexOf(l)).every(p => S.flags[p.flag] || !C2_READY.includes(p.id) ? !!S.flags[p.flag] : false);
  npcPanel(`<div class="wrap"><div class="phead"><h2>Портал по шине данных</h2><span class="pchip">Запуск ${c2Load()}%</span></div>
    <div class="cards">${C2_LOCS.map((l, i) => { const ok = C2_READY.includes(l.id) && (i === 0 || S.flags[C2_LOCS[i - 1].flag]) || (CREATOR() && C2_READY.includes(l.id));
      return `<button class="card ${S.flags[l.flag] ? 'sel' : ''}" data-l="${l.id}" type="button" ${ok ? '' : 'disabled'}><span class="t">${i + 1}. ${esc(l.n)}</span><span class="d">${esc(l.d)}</span><span class="tag">${S.flags[l.flag] ? '✓ пройдено' : ok ? 'поехали' : C2_READY.includes(l.id) ? 'сначала прошлая остановка' : 'скоро'}</span></button>`; }).join('')}</div>
    <div class="row"><button class="btn" id="trOk" type="button">Остаться в городе</button></div></div>`, () => { panelKeys = null; closePanel(); hubGoal(); });
  document.querySelectorAll('.cards .card[data-l]').forEach(b => b.onclick = () => { panelKeys = null; closePanel(); sfx('door'); goto(b.dataset.l); });
  $('#trOk').onclick = () => { panelKeys = null; closePanel(); hubGoal(); };
}
function drawTram(c, o, t) {
  if (hubIm('vtx_0')) { const on = S.flags.c1done, cx = o.c * TS + 16, by = o.r * TS + TS + 6;
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(cx, by - 4, 26, 7, 0, 0, Math.PI * 2); c.fill();
    c.save(); c.globalAlpha = on ? 1 : 0.45; drawH(c, 'vtx_' + (Math.floor(t / (on ? 140 : 420)) % 4), cx, by, on ? 0.5 : 0.4); c.restore();
    if (on && !S.flags.c2l1done) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(cx, by - 30, 4, cx, by - 30, 60); g.addColorStop(0, 'rgba(90,170,255,.25)'); g.addColorStop(1, 'rgba(90,170,255,0)'); c.fillStyle = g; c.fillRect(cx - 60, by - 90, 120, 120); c.restore(); }
    return true; }
  const x = o.c * TS, y = o.r * TS, R = (a, b, w, h, col) => { c.fillStyle = col; c.fillRect(x + a, y + b, w, h); };
  if (hubIm('tram_0')) { drawH(c, 'tram_' + (Math.floor(t / 1600) % 2), x + 16, y + TS + 2, 0.95); if (S.flags.c1done && !S.flags.c2l1done) { c.fillStyle = `rgba(255,211,107,${(0.25 + 0.2 * Math.sin(t / 250)).toFixed(2)})`; c.fillRect(x - 24, y + 34, 80, 3); } return true; }
  R(-6, -18, 44, 6, '#0b1410'); R(-5, -17, 42, 4, '#3d6f8a'); R(-4, -12, 3, 42, '#0b1410'); R(33, -12, 3, 42, '#0b1410');
  R(-2, 12, 36, 6, '#0b1410'); R(-1, 13, 34, 4, '#8a6a44');
  R(4, -30, 24, 12, '#0b1410'); R(5, -29, 22, 10, '#ffd36b');
  c.save(); c.font = '800 7px "Rubik", sans-serif'; c.textAlign = 'center'; c.fillStyle = '#0b1410'; c.fillText('ПОРТАЛ', x + 16, y - 21); c.restore();
  if (S.flags.c1done && !S.flags.c2l1done) { c.fillStyle = `rgba(255,211,107,${(0.25 + 0.2 * Math.sin(t / 250)).toFixed(2)})`; c.fillRect(x - 4, y + 20, 40, 4); }
  return true;
}
/* ---------- C2-L1 «Склад переменных» ---------- */
const WARE_MAP = (() => { const R = 13, C = 21, g = []; for (let r = 0; r < R; r++) { let row = ''; for (let c = 0; c < C; c++) row += r === 0 || r === R - 1 || c === C - 1 || (c === 0 && r !== 6) ? 'x' : 'g'; g.push(row); }
  const put = (r, c) => { g[r] = g[r].slice(0, c) + 't' + g[r].slice(c + 1); };
  [].forEach(([r, c]) => put(r, c)); return g; })();
const SW_ITEMS = { apple: ['яблоки', '#e0524a', '#3f9e5a'], pear: ['груши', '#9ccf55', '#6b4a2b'] };
function swState() { return S.flags.c2sw || (S.flags.c2sw = { A: 'apple', B: 'pear', T: null, moves: 0 }); }
async function useShelf(k) {
  const st = swState(), nm = { A: 'a', B: 'b', T: 'tmp' }[k];
  if (S.flags.c2swap) return say([{ who: 'iron', text: `Ячейка «${nm}». В ней ${SW_ITEMS[st[k]] ? SW_ITEMS[st[k]][0] : 'пусто'}.` }]);
  if (!S.flags.c2in) return say([{ who: 'iron', text: 'Подписанные полки: a, b, tmp. Сначала поговорим с кладовщиком.' }]);
  if (!W.carry2) {
    if (!st[k]) return tip(`Ячейка «${nm}» пустая`);
    W.carry2 = st[k]; st[k] = null; st.moves++; save(); sfx('blip'); tip(`Взял ${SW_ITEMS[W.carry2][0]} из «${nm}»`); return;
  }
  if (st[k]) return say([{ who: 'iron', text: `В «${nm}» уже лежат ${SW_ITEMS[st[k]][0]}. В переменной помещается одно значение: если положить сверху, старое затрётся. Найди свободную ячейку.` }]);
  st[k] = W.carry2; W.carry2 = null; save(); sfx('blip');
  if (st.A === 'pear' && st.B === 'apple') {
    S.flags.c2swap = true; gain(20, 15); topic('vars', true); if (st.moves <= 3) award('swapper'); save(); sfx('win');
    await say([{ who: 'iron', text: 'Готово: в «a» груши, в «b» яблоки!' },
      { who: 'iron', text: 'В коде это три строчки: tmp = a, потом a = b, потом b = tmp. Без «tmp» одно из значений просто затёрлось бы.' }]);
    await say([{ who: 'iks', text: 'Превосходно. Ни одной потерянной коробки. Теперь — главное: отладчик у меня на столе. Программы не запускаются, а я не понимаю, что они хранят.' }]);
  }
  wareGoal();
}
function drawShelfV(c, o, t) {
  const x = o.c * TS, y = o.r * TS, st = swState(), it = st[o.k], R = (a, b, w, h, col) => { c.fillStyle = col; c.fillRect(x + a, y + b, w, h); };
  if (hubIm('w2_boxE')) { drawH(c, it === 'apple' ? 'w2_boxA' : it === 'pear' ? 'w2_boxP' : 'w2_boxE', x + 16, y + TS, 1.3); c.save(); c.font = '800 10px "JetBrains Mono", monospace'; c.textAlign = 'center'; const nm = { A: 'a', B: 'b', T: 'tmp' }[o.k]; c.restore(); plaque(c, nm, x + 16, y + 37, 'wood', true, 10); return true; }
  R(-2, 4, 36, 26, '#0b1410'); R(0, 6, 32, 22, '#6b4a2b'); R(0, 16, 32, 3, '#4a3320');
  if (it) { const [, col, top] = SW_ITEMS[it]; R(6, 0, 20, 16, '#0b1410'); R(7, 1, 18, 14, '#b08a5a'); R(10, 3, 5, 5, col); R(17, 3, 5, 5, col); R(12, 1, 2, 2, top); R(19, 1, 2, 2, top); }
  c.save(); c.font = '800 10px "JetBrains Mono", monospace'; c.textAlign = 'center'; const nm = { A: 'a', B: 'b', T: 'tmp' }[o.k];
  c.restore(); plaque(c, nm, x + 16, y + 35, 'wood', true, 10);
  return true;
}
/* ---------- отладчик: шагаем по программе, на «?» предсказываем значение ---------- */
const DBG_PROGS = [
  { n: 'Обмен через сложение', lines: [
    ['x = 5', e => { e.x = 5; }], ['y = 3', e => { e.y = 3; }],
    ['x = x + y', e => { e.x = e.x + e.y; }, { v: 'x', o: ['8', '5', '3'], a: 0, w: 'Справа считается x + y = 5 + 3 = 8, и это значение кладётся в x.' }],
    ['y = x - y', e => { e.y = e.x - e.y; }, { v: 'y', o: ['5', '3', '-5'], a: 0, w: 'x уже равен 8, поэтому y = 8 − 3 = 5. Значения меняются по ходу программы!' }],
    ['x = x - y', e => { e.x = e.x - e.y; }, { v: 'x', o: ['3', '8', '0'], a: 0, w: 'x = 8 − 5 = 3. Смотри: x и y поменялись без tmp!' }]] },
  { n: 'Строки и числа', lines: [
    ['name = "Бит"', e => { e.name = '"Бит"'; }], ['age = 13', e => { e.age = 13; }],
    ['age = age + 1', e => { e.age += 1; }, { v: 'age', o: ['14', '13', '"131"'], a: 0, w: 'age — число, поэтому + складывает: 13 + 1 = 14.' }],
    ['text = name + "!"', e => { e.text = '"Бит!"'; }, { v: 'text', o: ['"Бит!"', '"name!"', 'ошибка'], a: 0, w: 'name без кавычек — это имя переменной, берём её значение "Бит". Строки + склеиваются.' }]] },
  { n: 'Ловушка ввода', lines: [
    ['a = "2"', e => { e.a = '"2"'; }], ['b = "3"', e => { e.b = '"3"'; }],
    ['c = a + b', e => { e.c = '"23"'; }, { v: 'c', o: ['"23"', '5', 'ошибка'], a: 0, w: 'a и b в кавычках — это строки. Строки не складываются, а склеиваются: "2" + "3" = "23". Так ведёт себя input() — он всегда даёт строку.' }],
    ['d = int(a) + int(b)', e => { e.d = 5; }, { v: 'd', o: ['5', '"23"', '23'], a: 0, w: 'int() превращает строку в число. 2 + 3 = 5.' }]] }];
function dbgGame() {
  return new Promise(resolve => {
    const progs = NOVICE() ? DBG_PROGS.slice(0, 2) : DBG_PROGS; let pi = 0, li = 0, env = {}, errs = 0, msg = '', ask = null;
    const fmt = v => typeof v === 'number' ? String(v) : v;
    function render() {
      const P = progs[pi], next = P.lines[li];
      ask = next && next[2] ? next[2] : null;
      openPanel(`<div class="wrap"><div class="phead"><h2>Отладчик</h2><span class="pchip">программа ${pi + 1} из ${progs.length} · ${esc(P.n)}</span></div>
        <div class="dbg"><div class="dcode">${P.lines.map((l, k) => `<div class="dl ${k < li ? 'done' : k === li ? 'cur' : ''}"><span class="dn">${k + 1}</span><code>${esc(l[0])}</code>${l[2] && k >= li ? '<b class="dq">?</b>' : ''}</div>`).join('')}</div>
        <div class="dvars"><div class="kicker">Переменные</div>${Object.keys(env).length ? Object.entries(env).map(([k, v]) => `<div class="dv"><span>${esc(k)}</span><b>${esc(fmt(v))}</b></div>`).join('') : '<p class="small muted">пока пусто</p>'}</div></div>
        ${!next ? '' : ask ? `<p class="ctask">Чему будет равно <b class="mono">${esc(ask.v)}</b> после строки ${li + 1}?</p><div class="answers">${ask.o.map((o, k) => `<button class="btn" data-k="${k}" type="button"><span class="key">${k + 1}</span><span class="mono">${esc(o)}</span></button>`).join('')}</div>`
          : `<div class="row"><button class="btn primary" id="dStep" type="button">▶ Шаг: выполнить строку ${li + 1}</button></div>`}
        <div>${msg}</div></div>`);
      if ($('#dStep')) $('#dStep').onclick = step;
      document.querySelectorAll('.answers .btn').forEach(b => b.onclick = () => answer(+b.dataset.k));
      panelKeys = (e, k) => { if (ask && /^[1-3]$/.test(k)) { e.preventDefault(); answer(+k - 1); } else if (!ask && (k === 'Enter' || k === ' ')) { e.preventDefault(); step(); } };
    }
    async function step() { const P = progs[pi]; P.lines[li][1](env); li++; msg = ''; if (li >= P.lines.length) return nextProg(); render(); }
    async function answer(k) {
      if (k === ask.a) { topic('vars', true); msg = `<div class="info good"><p><b>Верно.</b> ${esc(ask.w)}</p></div>`; b(); return; }
      errs++; topic('vars', false); msg = `<div class="info badb"><p>Нет, ${esc(ask.v)} = ${esc(ask.o[ask.a])}. ${esc(ask.w)}</p></div>`; b(); if (!NOVICE()) await hurt();
      function b() { const P = progs[pi]; P.lines[li][1](env); li++; if (li >= P.lines.length) { render(); setTimeout(nextProg, 1400); } else render(); }
    }
    function nextProg() { pi++; li = 0; env = {}; if (pi >= progs.length) { panelKeys = null; gain(40, 25); if (!errs) award('tracer'); resolve({ errs }); return; } msg = '<div class="info good"><p>Программа выполнена! Следующая.</p></div>'; render(); }
    render();
  });
}
function drawWareTile(c, r, q, x, y, ty, h) {
  const put = k => { const im = hubIm(k); if (!im) return false; c.imageSmoothingEnabled = false; c.drawImage(im, x, y, TS, TS); return true; };
  if (hubIm('wr2_fl0')) { if (ty === 'x') { put(['wr2_w0', 'wr2_w1', 'wr2_w2', 'wr2_w3'][(q * 3 + r) % 4]); return darkWall(c, r, q, x, y, 0.1); } return put(h % 17 === 0 ? 'wr2_fl1' : h % 13 === 0 ? 'wr2_fl3' : h % 11 === 0 ? 'wr2_fl2' : 'wr2_fl0'); }
  if (hubIm('w2_fl0')) { if (ty === 'x') { if (hubIm('wl_wood')) { put('wl_wood'); return darkWall(c, r, q, x, y, 0.15); } put('w2_fl0'); return darkWall(c, r, q, x, y); } put(h % 31 === 0 ? 'w2_fl2' : 'w2_fl0'); if (ty === 't') tileSpr(c, ['w2_stack', 'w2_cap', 'w2_stack', 'w2_fork'][h % 4], x, y, h % 4 === 3 ? 1 : 1.25); return true; }
  if (hubIm('wa_plate') && ty !== 'x') { put(h % 13 === 0 ? 'a_fl1' : 'a_fl0');
    if (ty === 't') { const im = hubIm(['wa_shelf0', 'wa_shelf1', 'wa_shelfB', 'wa_shelfR', 'wa_shelfK', 'wa_crateB'][h % 6]); if (im) { const s = TS / Math.max(im.naturalWidth, im.naturalHeight) * 1.05; c.drawImage(im, Math.round(x + (TS - im.naturalWidth * s) / 2), Math.round(y + TS - im.naturalHeight * s), Math.round(im.naturalWidth * s), Math.round(im.naturalHeight * s)); } }
    return true; }
  if (ty === 'x') return put(q === 0 || q === 20 || r === 12 ? 'a_wl0' : h % 5 ? 'a_wl0' : 'a_wl3');
  if (ty === 't') return put(['a_boxes', 'a_crate', 'a_crate'][h % 3]);
  return put(h % 13 === 0 ? 'a_fl1' : 'a_fl0');
}
function drawWareObj(c, o, t) {
  if (LEVEL !== 'ware') return false;
  const x = o.c * TS, y = o.r * TS;
  if (o.id.startsWith('sh')) return drawShelfV(c, o, t);
  if (o.id === 'iks') return drawChar(c, 'iks', x + 16, y + TS + 2, t, 1.25) || drawGlyph(c, 'iks', x + 16, y + TS, 30, t);
  if (o.id === 'term' && hubIm('tm_on')) { drawH(c, S.flags.c2dbg ? 'tm_on' : (Math.floor(t / 500) % 2 ? 'tm_on' : 'tm_off'), x + 16, y + TS + 2, 1.15); return true; }
  if (o.id === 'term' && hubIm('mf_term')) { drawH(c, 'mf_term', x + 16, y + TS + 2, 1.25); if (!S.flags.c2dbg && Math.floor(t / 500) % 2) { c.fillStyle = '#ffd36b'; c.fillRect(x + 14, y - 14, 4, 4); } return true; }
  if (o.id === 'term') { const R = (a, b, w, h, col) => { c.fillStyle = col; c.fillRect(x + a, y + b, w, h); };
    R(-6, 14, 44, 16, '#0b1410'); R(-4, 16, 40, 12, '#6b4a2b'); R(2, -6, 28, 22, '#0b1410'); R(4, -4, 24, 16, '#0a1622');
    c.fillStyle = S.flags.c2dbg ? '#5af28f' : (Math.floor(t / 500) % 2 ? '#ffd36b' : '#5068b0'); c.fillRect(x + 7, y - 1, 12, 2); c.fillRect(x + 7, y + 3, 16, 2); c.fillRect(x + 7, y + 7, 8, 2); return true; }
  return false;
}
function wareGoal() {
  const f = S.flags;
  if (!f.c2in) { W.marker = { r: 5, c: 9 }; setHint('Поговори с кладовщиком Иксом Иксовичем'); return; }
  if (!f.c2swap) { W.marker = { r: 3, c: 15 }; setHint(W.carry2 ? 'Положи коробку в свободную ячейку' : 'Поменяй коробки: в «a» должны быть груши, в «b» — яблоки. Носи по одной'); return; }
  if (!f.c2dbg) { W.marker = { r: 6, c: 12 }; setHint('Запусти отладчик на столе кладовщика'); return; }
  W.marker = { r: 6, c: 0 }; setHint('Склад в порядке! Выход на западе — к порталу');
}
async function talkIks() {
  const f = S.flags;
  if (!f.c2in) {
    await say([{ who: 'iks', text: 'Тс-с! Здесь всё подписано. Каждая полка — переменная: у неё есть имя, а внутри лежит значение.' },
      { who: 'iron', text: 'Икс Иксович, а что у вас случилось?' },
      { who: 'iks', text: 'Бесконечный Цикл перепутал коробки. В ячейке «a» должны лежать груши, в «b» — яблоки, а всё наоборот. Поменяйте их. Но! В руки — одну коробку, в ячейку — одну коробку.' },
      { who: 'iron', text: 'Вот зачем тут третья полка, «tmp». Временная.' }]);
    f.c2in = true; save(); findFile('vars'); wareGoal(); return;
  }
  if (!f.c2swap) return say([{ who: 'iks', text: 'Сначала коробки. В «a» — груши, в «b» — яблоки.' }]);
  if (!f.c2dbg) return runDbg();
  await stageSay('iks', [{ who: 'iks', text: 'Всё на своих местах. Поклон Бесконечному Циклу передавать не буду.' }]);
}
async function runDbg() {
  if (!S.flags.c2swap) return say([{ who: 'iks', text: 'Стол с отладчиком. Сперва коробки, молодой человек.' }]);
  if (S.flags.c2dbg) return say([{ who: 'iron', text: 'Отладчик выключен. Все программы склада понятны.' }]);
  await say([{ who: 'iks', text: 'Отладчик выполняет программу по одной строке и показывает, что лежит в переменных. Где вопрос — угадай значение до того, как строка выполнится.' }]);
  await withExit(dbgGame(), 'dbg'); closePanel();
  S.flags.c2dbg = true; S.flags.c2l1done = true; save();
  await say([{ who: 'iks', text: 'Блестяще. Программы склада снова знают, что у них в карманах.' },
    { who: 'iron', text: 'Главное запомнили: переменная — подписанная коробка, = кладёт в неё значение, а строка и число — разные вещи.' },
    { who: 'iks', text: 'Следующая точка портала — Перекрёсток условий. Там светофор не может решить, какой цвет зажечь. Уже неделю.' }]);
  toast('Запуск программ: ' + c2Load() + '%', 'Склад переменных пройден', 'lvl'); wareGoal();
}
async function sceneC2L1() {
  enterLevel('ware'); placePlayer(6, 1, 6, 0); camUpdate(true); W.carry2 = null;
  W.objs = [
    { id: 'iks', r: 5, c: 9, vis: true, on: () => talkIks() },
    { id: 'shA', k: 'A', r: 2, c: 13, vis: true, soft: () => true, on: () => useShelf('A') },
    { id: 'shB', k: 'B', r: 2, c: 15, vis: true, soft: () => true, on: () => useShelf('B') },
    { id: 'shT', k: 'T', r: 2, c: 17, vis: true, soft: () => true, on: () => useShelf('T') },
    { id: 'term', r: 5, c: 12, vis: true, on: () => runDbg() },
    ...pushObjs('ware'),
    ...[['p_lamp', 4, 5], ['p_lamp', 8, 14], ['p_barrel', 7, 18], ['p_barrel', 11, 1], ['p_basket', 11, 12]].map(([spr, r, c]) => ({ id: 'deco', spr, r, c, vis: true }))];
  W.triggers = [{ repeat: true, test: (r, c) => r === 6 && c === 0, run: async () => { sceneHub('c2'); } }];
  W.mobs = spawnMobs('none', [[8, 11], [11, 6], [7, 16]]);
  W.bytes = S.flags.c2l1bytes ? [] : [{ r: 4, c: 4 }, { r: 11, c: 14 }, { r: 8, c: 7 }];
  W.onByte = () => { if (!W.bytes.length) S.flags.c2l1bytes = true; };
  addProps(PROPS.ware); addZNotes(); checkpoint('C2-L1'); hud(); wareGoal();
}

