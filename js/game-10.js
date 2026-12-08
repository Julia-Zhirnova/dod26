'use strict';
/* ================== Глава 2 · L2 «Перекрёсток условий» ================== */
Object.assign(GLYPHS, { modem: { ch: '☎', col: '#e8d8b0' }, loop: { ch: '∞', col: '#ff8ad8', glitch: true }, svet: { ch: '?', col: '#ffd36b' } });
Object.assign(WHO, { svet: { n: 'Светофор Иф', sp: null, c: '#ffd36b' }, modem: { n: 'Модем Дозвонович', sp: null, c: '#e8d8b0' }, loop: { n: 'Бесконечный Цикл', sp: null, c: '#ff8ad8' } });
Object.assign(ACH, { elifmaster: ['Иначе-если-мастер', 'Пройти «Регулировщика» без ошибок'], rangekid: ['Шаг за шагом', 'Пройти «Карусель range» без ошибок'], breakfree: ['break;', 'Победить Бесконечный Цикл'], phonecall: ['Алло, это Процессор?', 'Дать Модему наконец дозвониться'] });
Object.assign(FILES, {
  ifelse: ['if, elif, else', 'Python проверяет условия сверху вниз и выполняет ПЕРВУЮ ветку, где условие истинно. Остальные пропускаются. else срабатывает, если не подошло ничего.'],
  loops: ['for и while', 'for повторяет для каждого элемента: range(a, b, шаг) даёт числа от a до b, не включая b. while повторяет, пока условие истинно — и если оно не меняется, цикл вечный.']
});
const CROSS_MAP = (() => { const R = 13, C = 21, g = []; for (let r = 0; r < R; r++) { let row = ''; for (let c = 0; c < C; c++) {
    let t = r === 0 || r === R - 1 ? 'n' : c === C - 1 || c === 0 ? 'e' : 'g';
    if (r === 6 && c < C - 1) t = 'r'; if (c === 10 && r > 0 && r < R - 1) t = 'r'; if ((r === 2 || r === 10) && c > 3 && c < 17) t = 'r'; if ((c === 4 || c === 16) && r >= 2 && r <= 10) t = 'r';
    if (r >= 7 && r <= 9 && c >= 6 && c <= 8) t = 'p'; row += t; } g.push(row); } return g; })();
function darkWall(c, r, q, x, y, a) {
  c.fillStyle = `rgba(4,8,6,${a ?? 0.74})`; c.fillRect(x, y, TS, TS);
  const fl = (rr, qq) => { const t = tile(rr, qq); return t && t !== 'x'; };
  c.fillStyle = '#05090a'; if (fl(r + 1, q)) c.fillRect(x, y + TS - 3, TS, 3); if (fl(r - 1, q)) c.fillRect(x, y, TS, 2); if (fl(r, q - 1)) c.fillRect(x, y, 2, TS); if (fl(r, q + 1)) c.fillRect(x + TS - 2, y, 2, TS);
  return true;
}
function tileSpr(c, k, x, y, sc) { const im = hubIm(k); if (!im) return false; sc = sc || 4 / 3; const w = Math.round(im.naturalWidth * sc), hh = Math.round(im.naturalHeight * sc); c.imageSmoothingEnabled = false; c.drawImage(im, Math.round(x + (TS - w) / 2), y + TS - hh, w, hh); return true; }
function tilePut(c, k, x, y, rot) { const im = hubIm(k); if (!im) return false; c.imageSmoothingEnabled = !!HUB_HI[k] && SCALE * DPR * 1.33 < HUB_HI[k] * 1.6; if (rot) { c.save(); c.translate(x + TS / 2, y + TS / 2); c.rotate(rot * Math.PI / 2); c.drawImage(im, -TS / 2, -TS / 2, TS, TS); c.restore(); } else c.drawImage(im, x, y, TS, TS); c.imageSmoothingEnabled = false; return true; }
const DECO_SWAP = { ware: { p_lamp: 'w2_lamp', p_barrel: 'w2_cap' }, fnshop: { p_lamp: 'f2_lamp', p_barrel: 'w2_cap', p_basket: 'f2_psu' }, lib: { p_lamp: 'l2_lamp', p_plant: 'l2_ladder' } };
function drawCrossTile(c, r, q, x, y, ty, h) {
  if (hubIm('cx_fl0')) { const R = (a, b) => CROSS_MAP[a] && CROSS_MAP[a][b] === 'r';
    if (ty === 'n') return tilePut(c, q % 4 === 1 ? 'cx_w1' : q % 4 === 3 ? 'cx_w3' : 'cx_w2', x, y);
    if (ty === 'e') return tilePut(c, 'cx_w0', x, y);
    if (ty === 'p') return tilePut(c, 'cx_fl0', x, y);
    if (ty === 'r') { const U = R(r - 1, q), D = R(r + 1, q), Lf = R(r, q - 1), Rt = R(r, q + 1);
      const zeb = r === 6 && (q === 9 || q === 11) || q === 10 && (r === 5 || r === 7);
      if (zeb) return tilePut(c, 'cx_fl2', x, y, r === 6 ? 0 : 1);
      if ((U || D) && (Lf || Rt)) return tilePut(c, 'cx_fl0', x, y);
      return tilePut(c, 'cx_fl1', x, y, (U || D) ? 1 : 0); }
    return drawHubTile(c, r, q, x, y, ty, h); }
  if (hubIm('t_lw0')) { const ok = drawHubTile(c, r, q, x, y, ty, h);
    const zeb = ty === 'r' && (r === 6 && (q === 9 || q === 11) || q === 10 && (r === 5 || r === 7));
    if (zeb && hubIm('rd2_zebra')) tilePut(c, 'rd2_zebra', x, y, r === 6 ? 1 : 0);
    return ok; }
  if (hubIm('x2_H')) { const R = (a, b) => CROSS_MAP[a] && CROSS_MAP[a][b] === 'r';
    if (ty === 'g') return tilePut(c, 'x2_grass', x, y);
    if (ty === 'p') return tilePut(c, 'x2_cobble', x, y);
    if (ty === 'r') { const U = R(r - 1, q), D = R(r + 1, q), Lf = R(r, q - 1), Rt = R(r, q + 1), n = U + D + Lf + Rt;
      const zeb = r === 6 && (q === 9 || q === 11) || q === 10 && (r === 5 || r === 7);
      if (zeb) return tilePut(c, 'x2_Z', x, y, r === 6 ? 0 : 1);
      if (n === 4) return tilePut(c, 'x2_X', x, y);
      if (n === 3) return tilePut(c, 'x2_T', x, y, !U ? 0 : !Rt ? 1 : !D ? 2 : 3);
      if (n === 2 && !(Lf && Rt) && !(U && D)) return tilePut(c, 'x2_C', x, y, Lf && D ? 0 : U && Lf ? 1 : U && Rt ? 2 : 3);
      return tilePut(c, U || D ? 'x2_V' : 'x2_H', x, y); } }
  if (ty === 'r' && hubIm('rd_pl0')) { const R = (a, b) => CROSS_MAP[a] && CROSS_MAP[a][b] === 'r', hz = R(r, q - 1) || R(r, q + 1), vt = R(r - 1, q) || R(r + 1, q);
    const zeb = r === 6 && (q === 9 || q === 11) || q === 10 && (r === 5 || r === 7);
    const k = zeb ? 'rd_zebra' : r === 6 && q === 10 ? 'rd_cross' : hz && vt ? 'rd_pl1' : hz ? 'rd_dashH' : vt ? 'rd_dashV' : 'rd_pl0', im = hubIm(k);
    c.imageSmoothingEnabled = false;
    if (zeb && r === 6) { c.save(); c.translate(x + TS / 2, y + TS / 2); c.rotate(Math.PI / 2); c.drawImage(im, -TS / 2, -TS / 2, TS, TS); c.restore(); } else c.drawImage(im, x, y, TS, TS);
    return true; }
  return drawCrossTile0(c, r, q, x, y, ty, h); }
function drawCrossTile0(c, r, q, x, y, ty, h) { const ok = drawHubTile(c, r, q, x, y, ty, h); if (ty === 'r' && (r === 6 && (q === 9 || q === 11) || q === 10 && (r === 5 || r === 7))) { c.fillStyle = 'rgba(240,240,230,.55)'; for (let k = 0; k < 4; k++) (r === 6 ? c.fillRect(x + 4, y + 3 + k * 8, 24, 3) : c.fillRect(x + 3 + k * 8, y + 4, 3, 24)); } return ok; }
function drawTrafficLight(c, cx, by, t, mode) {
  const R = (a, b, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(cx + a), Math.round(by + b), w, h); };
  R(-2, -14, 4, 14, '#0b1410'); R(-9, -50, 18, 38, '#0b1410'); R(-7, -48, 14, 34, '#3a3f4a');
  const on = mode === 'panic' ? [1, 1, 1] : mode === 'fixed' ? [Math.floor(t / 1500) % 3 === 0, Math.floor(t / 1500) % 3 === 1, Math.floor(t / 1500) % 3 === 2] : [Math.random() < .5, Math.random() < .5, Math.random() < .5];
  ['#ff5a6e', '#ffd36b', '#5af28f'].forEach((col, k) => { R(-4, -45 + k * 10, 8, 8, on[k] ? col : '#1a1f28'); });
  c.fillStyle = '#0b1410'; c.fillRect(Math.round(cx - 5), Math.round(by - 56), 3, 3); c.fillRect(Math.round(cx + 2), Math.round(by - 56), 3, 3);
}
/* --- «Регулировщик»: по коду выбираешь, какой сигнал загорится --- */
const SIGNAL = { red: ['Красный', '#ff5a6e'], yellow: ['Жёлтый', '#ffd36b'], green: ['Зелёный', '#5af28f'] };
const REG_PROGS = [
  { n: 'Простое if / else', code: ['if скорая:', '    свет = зелёный', 'else:', '    свет = красный'],
    cases: [[{ скорая: 'да' }, 'green', 'Скорая — условие истинно, работает первая ветка.'], [{ скорая: 'нет' }, 'red', 'Условие ложно — работает else.']] },
  { n: 'Цепочка elif', code: ['if пешеход:', '    свет = красный', 'elif скорая:', '    свет = зелёный', 'else:', '    свет = жёлтый'],
    cases: [[{ пешеход: 'нет', скорая: 'да' }, 'green', 'Пешехода нет — идём к elif. Скорая есть — зелёный.'], [{ пешеход: 'да', скорая: 'да' }, 'red', 'Самое коварное: проверка идёт сверху вниз. Первое же истинное условие — пешеход — и дальше Python не смотрит.'], [{ пешеход: 'нет', скорая: 'нет' }, 'yellow', 'Ни одно условие не подошло — значит, else.']] },
  { n: 'Условия с and / or', code: ['if машин > 5 and not дождь:', '    свет = зелёный', 'elif машин > 5 or дождь:', '    свет = жёлтый', 'else:', '    свет = красный'],
    cases: [[{ машин: 8, дождь: 'нет' }, 'green', '8 > 5 и дождя нет — оба условия истинны, and даёт истину.'], [{ машин: 8, дождь: 'да' }, 'yellow', 'Из-за дождя первая проверка ложна. Во второй хватает одного: машин > 5 — истина.'], [{ машин: 2, дождь: 'нет' }, 'red', 'Машин мало и дождя нет: оба условия ложны, срабатывает else.']] }];
function regGame() {
  return new Promise(resolve => {
    const progs = NOVICE() ? REG_PROGS.slice(0, 2) : REG_PROGS; let pi = 0, ci = 0, errs = 0, msg = '', busy = false;
    function render() {
      const P = progs[pi], [env] = P.cases[ci];
      openPanel(`<div class="wrap"><div class="phead"><h2>Регулировщик</h2><span class="pchip">программа ${pi + 1} из ${progs.length} · случай ${ci + 1} из ${P.cases.length}</span></div>
        <div class="dbg"><div class="dcode">${P.code.map((l, k) => `<div class="dl"><span class="dn">${k + 1}</span><code>${esc(l)}</code></div>`).join('')}</div>
        <div class="dvars"><div class="kicker">На перекрёстке</div>${Object.entries(env).map(([k, v]) => `<div class="dv"><span>${esc(k)}</span><b>${esc(String(v))}</b></div>`).join('')}</div></div>
        <p class="ctask">Какой сигнал включит светофор?</p>
        <div class="sigs">${Object.entries(SIGNAL).map(([k, [n, col]], i) => `<button class="sig" data-k="${k}" type="button" style="--c:${col}"><i></i><span>${i + 1}. ${n}</span></button>`).join('')}</div><div>${msg}</div></div>`);
      document.querySelectorAll('.sig').forEach(b => b.onclick = () => pick(b.dataset.k));
      panelKeys = (e, k) => { if (/^[1-3]$/.test(k)) { e.preventDefault(); pick(Object.keys(SIGNAL)[+k - 1]); } };
    }
    async function pick(k) {
      if (busy) return; busy = true; const P = progs[pi], [, ans, why] = P.cases[ci];
      if (k === ans) { topic('cond', true); sfx('ok'); msg = `<div class="info good"><p><b>${SIGNAL[ans][0]}!</b> ${esc(why)}</p></div>`; }
      else { errs++; topic('cond', false); sfx('bad'); msg = `<div class="info badb"><p>Нет, загорится <b>${SIGNAL[ans][0].toLowerCase()}</b>. ${esc(why)}</p></div>`; if (!NOVICE()) await hurt(); }
      ci++; if (ci >= P.cases.length) { pi++; ci = 0; }
      if (pi >= progs.length) { render0(); setTimeout(() => { panelKeys = null; gain(40, 25); if (!errs) award('elifmaster'); resolve({ errs }); }, 1600); return; }
      busy = false; render();
    }
    function render0() { const m = document.querySelector('.sigs'); if (m) m.outerHTML = msg; }
    render();
  });
}
/* --- «Порядок веток»: расставь elif так, чтобы все случаи сработали верно --- */
const ORDER_TASK = { n: 'Оценки', t: 'Программа ставит оценку по баллам (из 100). Ветки перепутаны: расставь их сверху вниз так, чтобы каждый ученик получил верную оценку.',
  br: [['баллы >= 50', '"3"'], ['баллы >= 90', '"5"'], ['баллы >= 70', '"4"']], els: '"2"', ok: [1, 2, 0],
  tests: [[95, '"5"'], [75, '"4"'], [55, '"3"'], [30, '"2"']] };
function orderGame() {
  return new Promise(resolve => {
    let ord = [0, 1, 2], msg = '', errs = 0;
    const run = s => { for (const i of ord) { const [cond, out] = ORDER_TASK.br[i]; if (s >= +cond.split('>= ')[1]) return out; } return ORDER_TASK.els; };
    function render() {
      openPanel(`<div class="wrap"><div class="phead"><h2>${ORDER_TASK.n}</h2><span class="pchip">порядок веток</span></div><p class="ctask">${esc(ORDER_TASK.t)}</p>
        <div class="dcode ord">${ord.map((i, k) => `<div class="dl ordl"><code>${k === 0 ? 'if' : 'elif'} ${esc(ORDER_TASK.br[i][0])}: оценка = ${esc(ORDER_TASK.br[i][1])}</code><span class="ob"><button class="btn small" data-u="${k}" ${k ? '' : 'disabled'} type="button">▲</button><button class="btn small" data-d="${k}" ${k < 2 ? '' : 'disabled'} type="button">▼</button></span></div>`).join('')}<div class="dl"><code>else: оценка = ${ORDER_TASK.els}</code></div></div>
        <div>${msg}</div><div class="row"><button class="btn primary" id="oRun" type="button">▶ Проверить на учениках</button></div></div>`);
      document.querySelectorAll('[data-u]').forEach(b => b.onclick = () => { const k = +b.dataset.u; [ord[k - 1], ord[k]] = [ord[k], ord[k - 1]]; msg = ''; render(); });
      document.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { const k = +b.dataset.d; [ord[k + 1], ord[k]] = [ord[k], ord[k + 1]]; msg = ''; render(); });
      $('#oRun').onclick = async () => {
        const rows = ORDER_TASK.tests.map(([s, want]) => { const got = run(s); return `<div class="dv"><span>${s} баллов → ${esc(got)}</span><b class="${got === want ? 'okc' : 'badc'}">${got === want ? '✓' : '✗ нужно ' + want}</b></div>`; }).join('');
        const allOk = ORDER_TASK.tests.every(([s, want]) => run(s) === want);
        if (allOk) { topic('cond', true); sfx('win'); msg = `<div class="info good">${rows}<p><b>Все оценки верные!</b> Самое строгое условие ставим первым: иначе «>= 50» перехватит и отличников.</p></div>`; render(); setTimeout(() => { panelKeys = null; gain(30, 15); resolve({ errs }); }, 1800); return; }
        errs++; topic('cond', false); sfx('bad'); msg = `<div class="info badb">${rows}<p>Подсказка: ветки проверяются сверху вниз, и срабатывает первая подходящая.</p></div>`; render(); if (!NOVICE()) await hurt();
      };
    }
    render();
  });
}
/* --- загадка в мире: развилка с кодом на указателе --- */
const FORK = { x: 7, ends: { n: [2, 10], e: [6, 19], s: [10, 10] }, ok: 'e' };
function crossStep(r, c) {
  for (const [k, [er, ec]] of Object.entries(FORK.ends)) if (r === er && c === ec) {
    if (!S.flags.c2forkRead) return;
    if (S.flags.c2fork) return;
    if (k === FORK.ok) { S.flags.c2fork = true; gain(25, 20); topic('cond', true); save(); sfx('win'); cut(() => say([{ who: 'iron', text: 'x = 7: чётное? Нет. Больше пяти? Да — значит, восток. Клад наш: двадцать байт!' }])); }
    else { sfx('bad'); tip('Тупик. Проверь условия сверху вниз'); }
  }
}
function crossGoal() {
  const f = S.flags;
  if (!f.c2l2in) { W.marker = { r: 5, c: 11 }; setHint('Подойди к растерянному светофору в центре перекрёстка'); return; }
  if (!f.c2reg) { W.marker = { r: 5, c: 11 }; setHint('Помоги Светофору Ифу: пройди «Регулировщика»'); return; }
  if (!f.c2order) { W.marker = { r: 8, c: 13 }; setHint('В школе на перекрёстке перепутаны ветки программы оценок'); return; }
  W.marker = { r: 6, c: 0 }; setHint('Перекрёсток работает! К порталу — на запад');
}
async function talkSvet() {
  const f = S.flags;
  if (!f.c2l2in) {
    await say([{ who: 'svet', text: 'Красный? Нет, зелёный! Или жёлтый… Ой, всё сразу!' },
      { who: 'iron', text: 'Светофор Иф. Он должен решать по условиям: ЕСЛИ одно — ТО это, ИНАЧЕ — то. А Бесконечный Цикл перемешал ему все проверки.' },
      { who: 'svet', text: 'Вот мои программы. Я их читаю — и паникую. Помоги понять, какой свет включить. Пожалуйста. Или нет. Или да!' }]);
    f.c2l2in = true; save(); findFile('ifelse');
  }
  if (!f.c2reg) { await withExit(regGame(), 'reg'); closePanel(); f.c2reg = true; save();
    await say([{ who: 'svet', text: 'Сверху вниз… первая истинная… Я понял! Я больше не паникую. Почти.' }, { who: 'iron', text: 'В школе за углом такая же беда: программа ставит всем тройки. Даже отличникам.' }]); crossGoal(); return; }
  if (!f.c2order) return say([{ who: 'svet', text: 'Школа — вон там, у площади. Там табличка с программой оценок.' }]);
  await stageSay('svet', [{ who: 'svet', text: 'Зелёный! Для тебя — всегда зелёный.' }]);
}
async function runOrder() {
  if (!S.flags.c2reg) return say([{ who: 'iron', text: 'Доска с программой оценок. Сначала поможем светофору.' }]);
  if (S.flags.c2order) return say([{ who: 'iron', text: 'Пятёрки — отличникам, тройки — троечникам. Справедливость восстановлена.' }]);
  await withExit(orderGame(), 'order'); closePanel(); S.flags.c2order = true; S.flags.c2l2done = true; save();
  await say([{ who: 'iron', text: 'Вот это я понимаю — условия. Перекрёсток работает.' }, { who: 'svet', text: 'Следующая точка портала — Карусель циклов. Там один телефон звонит тридцать лет подряд. Бедняга.' }]);
  toast('Запуск программ: ' + c2Load() + '%', 'Перекрёсток условий пройден', 'lvl'); crossGoal();
}
function drawCrossObj(c, o, t) {
  if (LEVEL !== 'cross') return false;
  const x = o.c * TS, y = o.r * TS, cx = x + 16, by = y + TS;
  if (o.id === 'svet') { const pan = !S.flags.c2reg && Math.floor(t / 2000) % 3 === 0; if (hubIm('m_svet_0')) { c.save(); if (pan) c.translate(Math.sin(t / 30) * 2, 0); drawChar(c, 'svet', cx, by + 2, t, 1.5); c.restore(); if (pan) { c.save(); c.font = '800 12px Rubik, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#ffd36b'; c.fillText('!!!', cx, by - 46); c.restore(); } return true; }
    drawTrafficLight(c, cx, by, t, S.flags.c2reg ? 'fixed' : pan ? 'panic' : 'rand'); return true; }
  if (o.id === 'school') { drawH(c, hubIm('x2_school') ? 'x2_school' : 'h_houseA', cx, by + 2, hubIm('x2_school') ? 1.4 : 1.45); return true; }
  if (GLYPHS[o.id] && drawGlyph(c, o.id, cx, by, 22, t)) return true;
  if (o.id === 'forkSign' && hubIm('x2_sign')) { drawH(c, 'x2_sign', cx, by, 1.3); return true; }
  if (o.id === 'car' && hubIm('x2_carR')) { drawH(c, o.c < 10 ? 'x2_carR' : 'x2_carB', cx, by - 2, 1.3); return true; }
  if (o.id === 'board2') { drawH(c, 'p_notice', cx, by, 1.1); return true; }
  if (o.id === 'forkSign') { drawH(c, 'p_signpost', cx, by, 1.3); return true; }
  if (o.id === 'car') { const col = o.col; c.fillStyle = '#0b1410'; c.fillRect(x + 2, y + 8, 28, 18); c.fillStyle = col; c.fillRect(x + 4, y + 10, 24, 14); c.fillStyle = '#cfe0ff'; c.fillRect(x + 8, y + 12, 6, 5); c.fillRect(x + 18, y + 12, 6, 5); c.fillStyle = '#0b1410'; c.fillRect(x + 5, y + 24, 6, 4); c.fillRect(x + 21, y + 24, 6, 4); return true; }
  return false;
}
async function sceneC2L2() {
  enterLevel('cross'); placePlayer(6, 1, 6, 0); camUpdate(true);
  W.objs = [
    { id: 'svet', r: 5, c: 11, vis: true, on: () => talkSvet() },
    { id: 'school', r: 9, c: 13, fp: [[8, 12], [8, 13], [8, 14], [9, 12], [9, 14]], vis: true, on: () => runOrder() },
    { id: 'board2', r: 7, c: 14, vis: true, on: () => runOrder() },
    { id: 'forkSign', r: 5, c: 9, vis: true, soft: () => true, on: () => { S.flags.c2forkRead = true; save(); return say(S.flags.c2fork ? [{ who: 'iron', text: 'Указатель с кодом. Клад мы уже нашли.' }] : [{ who: 'sys', text: 'На указателе: «x = 7. if x % 2 == 0: иди на север. elif x > 5: иди на восток. else: иди на юг. В конце дороги — клад».' }, { who: 'iron', text: 'x % 2 — остаток от деления на 2. Проверь условия по порядку и дойди до конца нужной дороги.' }]); } },
    { id: 'car', r: 3, c: 2, col: '#d65a5a', vis: true, soft: () => true, on: () => say([{ who: 'sys', text: 'Би-би! Водитель ждёт зелёного уже неделю.' }]) },
    { id: 'car', r: 11, c: 18, col: '#5a8ad6', vis: true, soft: () => true, on: () => say([{ who: 'sys', text: 'В машине спит водитель. На руле записка: «Разбудите на зелёный».' }]) },
    ...[['p_lamp', 5, 3], ['p_lamp', 7, 17], ['p_bench', 8, 6], ['p_plant', 1, 2], ['p_plant', 11, 2], ['p_barrel', 3, 18], ['p_cat', 9, 7]].map(([spr, r, c]) => ({ id: 'deco', spr, r, c, vis: true }))];
  W.triggers = [{ repeat: true, test: (r, c) => r === 6 && c === 0, run: async () => { sceneHub('c2'); } }];
  W.objs.push({ id: 'resa', r: 8, c: 9, vis: true, on: () => say([{ who: 'resa', text: S.flags.c2l2done ? 'Зелёный! Я наконец дошла до аптеки. Спасибо!' : 'Я жду зелёного уже третий цикл. Светофор то мигает, то паникует. Помоги ему — мне в аптеку!' }]) },
    { id: 'smile', r: 4, c: 18, vis: true, on: () => say([{ who: 'smile', text: S.flags.c2l2done ? '☺ Машины едут, люди идут. Всё по условию!' : '☺ Я улыбаюсь, но я застрял. Если зелёный — иду. Иначе — стою. Пока что «иначе».' }]) });
  W.mobs = spawnMobs('thief', [[1, 13], [11, 6]]);
  W.bytes = S.flags.c2l2bytes ? [] : [{ r: 1, c: 15 }, { r: 11, c: 13 }, { r: 5, c: 5 }];
  addProps(PROPS.cross); W.objs.push(...pushObjs('cross'));
  W.onByte = () => { if (!W.bytes.length) S.flags.c2l2bytes = true; };
  checkpoint('C2-L2'); hud(); crossGoal();
}
/* ================== Глава 2 · L3 «Карусель циклов» ================== */
const CAROUSEL_MAP = (() => { const R = 13, C = 21, g = []; for (let r = 0; r < R; r++) { let row = ''; for (let c = 0; c < C; c++) {
    let t = r === 0 || r === R - 1 ? 'n' : c === C - 1 || (c === 0 && r !== 6) ? 'e' : 'g';
    const d = Math.hypot(r - 6, (c - 10) * 0.75); if (d < 3.6 && d > 2.4) t = 'p'; if (r === 6 && c < 7) t = 'r'; if (r === 10 && c >= 4 && c <= 16) t = 'r'; row += t; } g.push(row); } return g; })();
const HORSES = [1, 2, 3, 4, 5, 6, 7, 8, 9]; // клетки-лошадки по кругу
const HORSE_AT = (() => { const m = {}; HORSES.forEach((n, k) => { const a = -Math.PI / 2 + k * Math.PI * 2 / 9; m[n] = [Math.round(6 + Math.sin(a) * 3), Math.round(10 + Math.cos(a) * 4)]; }); return m; })();
/* --- «Карусель range»: набери, что напечатает цикл --- */
const RANGE_Q = [
  { code: 'for i in range(1, 6):\n    print(i)', out: [1, 2, 3, 4, 5], e: 'range(1, 6) — от 1 до 6, но 6 не включается.' },
  { code: 'for i in range(0, 10, 3):\n    print(i)', out: [0, 3, 6, 9], e: 'Шаг 3: 0, 3, 6, 9. Следующее было бы 12 — уже не меньше 10.' },
  { code: 'for i in range(5, 0, -2):\n    print(i)', out: [5, 3, 1], e: 'Шаг −2 идёт вниз: 5, 3, 1. До 0 не доходим — правая граница не включается.' },
  { code: 'x = 1\nwhile x < 20:\n    print(x)\n    x = x * 2', out: [1, 2, 4, 8, 16], e: 'x удваивается: 1, 2, 4, 8, 16. На 32 условие x < 20 ложно — цикл кончается.' }];
function rangeGame() {
  return new Promise(resolve => {
    const qs = NOVICE() ? RANGE_Q.filter((q, i) => i !== 2) : RANGE_Q; let qi = 0, seq = [], msg = '', errs = 0;
    function render() {
      const Q = qs[qi];
      openPanel(`<div class="wrap"><div class="phead"><h2>Карусель range</h2><span class="pchip">цикл ${qi + 1} из ${qs.length}</span></div>
        <pre class="pcode">${esc(Q.code)}</pre><p class="ctask">Что напечатает программа? Нажимай числа по порядку.</p>
        <div class="seq">${seq.length ? seq.map(n => `<b>${n}</b>`).join('') : '<span class="muted">пока ничего</span>'}</div>
        <div class="kpad numpad">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 16, 20].map(n => `<button class="btn" data-n="${n}" type="button">${n}</button>`).join('')}<button class="btn" data-n="del" type="button">⌫</button></div>
        <div>${msg}</div><div class="row"><button class="btn primary" id="sqOk" type="button">Готово</button></div></div>`);
      document.querySelectorAll('.numpad .btn').forEach(b => b.onclick = () => { const v = b.dataset.n; if (v === 'del') seq.pop(); else if (seq.length < 8) seq.push(+v); msg = ''; render(); });
      $('#sqOk').onclick = check;
    }
    async function check() {
      const Q = qs[qi], ok = seq.join(',') === Q.out.join(',');
      if (ok) { topic('loops', true); sfx('ok'); qi++; seq = []; msg = `<div class="info good"><p><b>Верно!</b> ${esc(Q.e)}</p></div>`; if (qi >= qs.length) { const m = document.querySelector('.numpad'); if (m) m.outerHTML = msg; setTimeout(() => { panelKeys = null; gain(40, 25); if (!errs) award('rangekid'); resolve({ errs }); }, 1600); return; } render(); return; }
      errs++; topic('loops', false); sfx('bad'); msg = `<div class="info badb"><p>Нужно: <b>${Q.out.join(', ')}</b>. ${esc(Q.e)}</p></div>`; seq = []; render(); if (!NOVICE()) await hurt();
    }
    render();
  });
}
/* --- «Почини цикл»: Модем звонит вечно --- */
const FIX_LOOPS = [
  { code: 'ответили = False\nwhile not ответили:\n    звонить()', q: 'Модем звонит тридцать лет. Какую строку добавить в цикл, чтобы он мог закончиться?', o: ['    ответили = снять_трубку()', '    звонить()', '    ответили = False'], a: 0, e: 'Внутри цикла должно меняться то, что проверяет условие. Иначе while крутится вечно.' },
  { code: 'i = 0\nwhile i < 5:\n    print(i)', q: 'Этот цикл тоже вечный. Почему?', o: ['i не увеличивается', 'нужно писать i <= 5', 'print нельзя в цикле'], a: 0, e: 'i всегда 0, и 0 < 5 всегда истинно. Нужно i = i + 1.' },
  { code: 'for попытка in range(3):\n    звонить()\n    if ответили:\n        break', q: 'Что делает break?', o: ['Сразу выходит из цикла', 'Пропускает одну попытку', 'Ломает телефон'], a: 0, e: 'break немедленно прерывает цикл. Так Модем звонит максимум 3 раза и не тратит ещё 30 лет.' }];
function fixGame() {
  return new Promise(resolve => {
    let qi = 0, msg = '', errs = 0;
    function render() {
      const Q = FIX_LOOPS[qi];
      openPanel(`<div class="wrap">${npcHead('modem', qi === 0 ? 'Дзынь! Дзынь! Ой, простите… Дзынь!' : qi === 1 ? 'Дзынь… Я бы рад остановиться, но меня не отпускают!' : 'Почти… почти дозвонился…')}
        <div class="phead"><h2>Почини цикл</h2><span class="pchip">${qi + 1} из ${FIX_LOOPS.length}</span></div><pre class="pcode">${esc(Q.code)}</pre><p class="ctask">${esc(Q.q)}</p>
        <div class="answers">${Q.o.map((o, k) => `<button class="btn" data-k="${k}" type="button"><span class="key">${k + 1}</span><span class="mono">${esc(o)}</span></button>`).join('')}</div><div>${msg}</div></div>`);
      document.querySelectorAll('#panel .npcpic').forEach(cv => portrait(cv, cv.dataset.who));
      document.querySelectorAll('.answers .btn').forEach(b => b.onclick = () => ans(+b.dataset.k));
      panelKeys = (e, k) => { if (/^[1-3]$/.test(k)) { e.preventDefault(); ans(+k - 1); } };
    }
    async function ans(k) {
      const Q = FIX_LOOPS[qi];
      if (k === Q.a) { topic('loops', true); qi++; msg = `<div class="info good"><p><b>Верно.</b> ${esc(Q.e)}</p></div>`; if (qi >= FIX_LOOPS.length) { const m = document.querySelector('.answers'); if (m) m.outerHTML = msg; setTimeout(() => { panelKeys = null; gain(30, 20); resolve({ errs }); }, 1500); return; } render(); return; }
      errs++; topic('loops', false); msg = `<div class="info badb"><p>${esc(Q.e)}</p></div>`; render(); if (!NOVICE()) await hurt();
    }
    render();
  });
}
/* --- загадка в мире: прокатись по лошадкам range(1, 10, 2) --- */
function carouselStep(r, c) {
  if (S.flags.c2ride || !S.flags.c2rideRead) return;
  const n = +Object.keys(HORSE_AT).find(k => HORSE_AT[k][0] === r && HORSE_AT[k][1] === c); if (!n) return;
  const want = [1, 3, 5, 7, 9], st = W.ride || (W.ride = []);
  if (n === want[st.length]) { st.push(n); sfx('ok'); tip(`print(${n})`); if (st.length === want.length) { S.flags.c2ride = true; gain(25, 20); topic('loops', true); save(); sfx('win'); cut(() => say([{ who: 'iron', text: '1, 3, 5, 7, 9 — ровно range(1, 10, 2). Карусель выдаёт приз: двадцать байт!' }])); } }
  else if (!st.includes(n)) { W.ride = []; sfx('bad'); tip(`Сбой: ${n} не из этого range. Сначала, с лошадки 1`); }
}
function carouselGoal() {
  const f = S.flags;
  if (!f.c2l3in) { W.marker = { r: 6, c: 10 }; setHint('Что-то звонит в центре карусели. Подойди'); return; }
  if (!f.c2range) { W.marker = { r: 9, c: 17 }; setHint('Карусельщик ждёт у будки: «Карусель range»'); return; }
  if (!f.c2fix) { W.marker = { r: 6, c: 10 }; setHint('Помоги Модему Дозвоновичу выйти из вечного цикла'); return; }
  W.marker = { r: 6, c: 0 }; setHint('Все циклы починены! Пора к самому Бесконечному Циклу — через портал');
}
async function talkModem() {
  const f = S.flags;
  if (!f.c2l3in) {
    await say([{ who: 'modem', text: 'Дзынь! Дзынь! Простите, я не могу остановиться. Дзынь!' },
      { who: 'iron', text: 'Тот самый телефон. Модем Дозвонович. Он звонит тридцать лет.' },
      { who: 'modem', text: 'Меня запустили: «звонить, пока не ответят». А ответить некому. Дзынь! Бесконечный Цикл говорит, что так и задумано.' },
      { who: 'iron', text: 'Цикл без выхода — главная ловушка программиста. Но сначала разберёмся, как циклы вообще считают. Карусельщик у будки научит.' }]);
    f.c2l3in = true; save(); findFile('loops'); carouselGoal(); return;
  }
  if (!f.c2range) return say([{ who: 'modem', text: 'Дзынь! Сначала карусель. Она хотя бы знает, когда остановиться. Дзынь!' }]);
  if (!f.c2fix) {
    await withExit(fixGame(), 'fix'); closePanel(); f.c2fix = true; f.c2l3done = true; award('phonecall'); save();
    await say([{ who: 'modem', text: 'Дз… Тишина! Я… я дозвонился! Алло?' },
      { who: 'sys', text: 'Голос в трубке: «Говорит Процессор. Наконец-то. Бесконечный Цикл захватил моё расписание. Все программы стоят в очереди и не могут выполниться. Помогите!»' },
      { who: 'iron', text: 'Понятно, где он прячется. В планировщике процессора. Едем на последнюю остановку.' }]);
    toast('Запуск программ: ' + c2Load() + '%', 'Карусель циклов пройдена', 'lvl'); carouselGoal(); return;
  }
  await stageSay('modem', [{ who: 'modem', text: 'Тишина — это так прекрасно. Заходите. Звонить не буду.' }]);
}
async function runRange() {
  if (!S.flags.c2l3in) return say([{ who: 'iron', text: 'Будка карусельщика. Сначала узнаем, что там звонит.' }]);
  if (S.flags.c2range) return say([{ who: 'iron', text: 'Карусельщик: «Катайся сколько хочешь. А лучше — сколько range скажет».' }]);
  await say([{ who: 'iron', text: 'Карусельщик: «Каждый круг — одна итерация. Скажи, какие номера выкрикнет карусель — и я её запущу».' }]);
  await withExit(rangeGame(), 'range'); closePanel(); S.flags.c2range = true; save();
  await say([{ who: 'iron', text: 'Теперь Модем. Его цикл — while, и у него нет выхода.' }]); carouselGoal();
}
function drawCarouselDecor(c, t) {
  const cx = 10 * TS + 16, cy = 6 * TS + 16, a0 = S.flags.c2fix ? t / 2500 : t / 500;
  if (hubIm('car_garland')) for (const gx of [5, 15]) drawH(c, 'car_garland', gx * TS + 16, 2 * TS + 4, 1.05);
  if (hubIm('car_0')) { c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(cx, cy + 22, 44, 12, 0, 0, Math.PI * 2); c.fill(); drawH(c, 'car_' + (Math.floor(t / (S.flags.c2fix ? 420 : 140)) % 4), cx, cy + 28, 0.82); }
  else { c.fillStyle = '#0b1410'; c.beginPath(); c.arc(cx, cy, 40, 0, Math.PI * 2); c.fill(); c.fillStyle = '#7a3f6b'; c.beginPath(); c.arc(cx, cy, 37, 0, Math.PI * 2); c.fill();
  for (let k = 0; k < 8; k++) { c.fillStyle = k % 2 ? '#ffd36b' : '#ff8ad8'; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, 37, a0 + k * Math.PI / 4, a0 + (k + 1) * Math.PI / 4); c.fill(); } }
  Object.entries(HORSE_AT).forEach(([n, [r, q]]) => { const x = q * TS + 16, y = r * TS + 18, lit = (W.ride || []).includes(+n) || (S.flags.c2ride && n % 2);
    const sk = lit ? 'st_glow' : 'st_s' + (n % 3);
    if (hubIm(sk)) { drawH(c, sk, x, y + 12, lit ? 0.95 : 0.9); plaque(c, n, x, y + 1, 'gold', lit, 11); return; }
    c.fillStyle = '#0b1410'; c.fillRect(x - 10, y - 10, 20, 18); c.fillStyle = lit ? '#5af28f' : '#e8d8b0'; c.fillRect(x - 9, y - 9, 18, 16);
    c.save(); c.font = '800 12px "JetBrains Mono", monospace'; c.textAlign = 'center'; c.fillStyle = '#0b1410'; c.fillText(n, x, y + 4); c.restore(); });
}
function drawCarouselObj(c, o, t) {
  if (LEVEL !== 'carousel') return false;
  const x = o.c * TS, y = o.r * TS, cx = x + 16, by = y + TS;
  if (o.id === 'modem') { const sh = S.flags.c2fix ? 0 : Math.sin(t / 30) * 2; c.save(); c.translate(sh, 0); drawGlyph(c, 'modem', cx, by, 30, t); c.restore();
    if (!S.flags.c2fix && Math.floor(t / 400) % 2) { c.save(); c.font = '800 9px "Rubik", sans-serif'; c.fillStyle = '#ffd36b'; c.textAlign = 'center'; c.fillText('ДЗЫНЬ!', cx, y - 6); c.restore(); } return true; }
  if (o.id === 'booth') { drawH(c, hubIm('car_booth') ? 'car_booth' : 'b_tentB', cx, by + 2, hubIm('car_booth') ? 1.15 : 1.3); return true; }
  if (o.id === 'rideSign') { drawH(c, 'p_notice', cx, by, 1.1); return true; }
  return false;
}
async function sceneC2L3() {
  enterLevel('carousel'); placePlayer(6, 1, 6, 0); camUpdate(true); W.ride = [];
  W.objs = [
    { id: 'modem', r: 6, c: 10, vis: true, on: () => talkModem() },
    { id: 'booth', r: 9, c: 17, dx: 0, fp: [[8, 16], [8, 17], [8, 18], [9, 16], [9, 18]], vis: true, on: () => runRange() },
    { id: 'rideSign', r: 2, c: 4, vis: true, soft: () => true, on: () => { S.flags.c2rideRead = true; W.ride = []; save(); return say(S.flags.c2ride ? [{ who: 'iron', text: 'Приз карусели уже наш.' }] : [{ who: 'sys', text: 'Афиша: «Приз тому, кто прокатится как цикл for i in range(1, 10, 2). Наступай на лошадок с номерами по порядку!»' }, { who: 'iron', text: 'Лошадки с номерами — по кругу карусели. Шаг 2, правая граница не включается.' }]); } },
    ...[['p_lamp', 3, 3], ['p_lamp', 3, 17], ['p_lamp', 10, 3], ['p_garland', 2, 10], ['p_bench', 11, 8], ['p_bench', 11, 12], ['p_basket', 11, 18], ['p_plant', 1, 1], ['p_plant', 1, 19]].map(([spr, r, c]) => ({ id: 'deco', spr, r, c, vis: true }))];
  W.triggers = [{ repeat: true, test: (r, c) => r === 6 && c === 0, run: async () => { sceneHub('c2'); } }];
  W.mobs = spawnMobs('worm', [[10, 6], [3, 14]]);
  addProps([['b_tentA', 4, 17.5, { w: 2 }], ['b_tentB', 8, 2.5, { w: 2 }], ['lm_ctower', 3, 15, { w: 1, sc: 1.05 }], ['p_bin', 4, 19], ['p_barrel', 7, 19], ['p_barrel', 7, 18], ['p_cat', 5, 16], ['p_mailbox', 1, 6], ['p_signpost', 7, 1], ['p_basket', 10, 2], ['p_charge', 1, 14], ['p_notice', 9, 15],
    ['car_garland', 1, 3, { flat: 1 }], ['car_garland', 1, 17, { flat: 1 }], ['t_flowers', 11, 2, { flat: 1 }], ['t_flowers', 11, 17, { flat: 1 }], ['t_flowers', 5, 1, { flat: 1 }], ['t_flowers', 5, 19, { flat: 1 }], ['p_puddle', 8, 5, { flat: 1 }],
    ['m_hL_0', 9, 4, { anim: 'm_hL', say: 'Грузчик «L»: «Везу билеты для карусели. Каждый круг — один билет. Бесконечный круг — бесконечно билетов. Так и разоряются!»' }]]);
  addZNotes();
  W.bytes = S.flags.c2l3bytes ? [] : [{ r: 1, c: 10 }, { r: 11, c: 5 }, { r: 4, c: 18 }];
  W.onByte = () => { if (!W.bytes.length) S.flags.c2l3bytes = true; };
  checkpoint('C2-L3'); hud(); carouselGoal();
}
/* ================== Глава 2 · Босс «Бесконечный Цикл» ================== */
const LOOP_SHIELDS = [
  ['i = 0\nwhile i < 10:\n    i = i + 3', 'i', 12, 'i: 0 → 3 → 6 → 9 → 12. На 12 условие ложно.'],
  ['s = 0\nfor k in range(4):\n    s = s + k', 's', 6, 'k = 0, 1, 2, 3. Сумма 0 + 1 + 2 + 3 = 6.'],
  ['n = 100\nwhile n > 1:\n    n = n // 2\nкругов = ?', 'кругов', 6, '100 → 50 → 25 → 12 → 6 → 3 → 1: шесть делений.']];
const LOOP_BUGS = [
  { q: 'Какой из циклов — вечный?', o: ['while x != 10:  x = x + 3   (x = 0)', 'for i in range(10): print(i)', 'while x < 10:  x = x + 3   (x = 0)'], a: 0, e: 'x = 0, 3, 6, 9, 12… — ровно 10 он не будет никогда, а условие «!= 10» навсегда истинно.' },
  { q: 'Бесконечный Цикл шепчет: «while True: …» — как из такого выйти?', o: ['break внутри, по условию', 'Никак, это навсегда', 'Добавить else'], a: 0, e: 'while True крутится, пока его не прервёт break. Так пишут игровые циклы: «пока игрок не нажал выход».' }];
const BREAK_WORDS = ['break', 'i = i + 1', 'while i < 10:', 'answered = True', 'for i in range(3):'];
function loopBossGame() {
  return new Promise(resolve => {
    let hp = 3, errs = 0;
    const head = ph => `<div class="bhead"><canvas id="bossc" width="96" height="96"></canvas><div class="bmeta"><div class="kicker">Босс главы 2</div><div class="bname" style="color:#ff8ad8">Бесконечный Цикл</div><div class="bhp">${[0, 1, 2].map(k => `<i class="${k < hp ? 'on' : ''}" style="${k < hp ? 'background:#ff5ac8' : ''}"></i>`).join('')}</div><div class="bphase">Фаза ${ph} из 3</div></div></div>`;
    const por = () => setTimeout(() => { const cv = $('#bossc'); if (!cv) return; const [c] = prepCanvas(cv); c.clearRect(0, 0, 96, 96); c.save(); c.translate(48, 48); c.rotate(performance.now() / 600); c.font = '800 64px Rubik, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 8; c.strokeStyle = '#0b1410'; c.strokeText('∞', 0, 4); c.fillStyle = '#ff8ad8'; c.fillText('∞', 0, 4); c.restore(); }, 0);
    const err = async () => { errs++; const w = document.querySelector('#panel .wrap'); if (w) { w.classList.add('spin'); setTimeout(() => w.classList.remove('spin'), 900); } if (!NOVICE()) await hurt(); };
    // фаза 1
    let si = 0, val = '';
    function p1(msg) {
      const [code, v] = LOOP_SHIELDS[si];
      openPanel(`<div class="wrap">${head(1)}<div class="phead"><h2>Петли</h2><span class="pchip">петля ${si + 1} из 3</span></div><pre class="pcode">${esc(code)}</pre>
        <p class="ctask">Чему равно <b class="mono">${esc(v)}</b> после цикла?</p><div class="kinput"><span id="kval">${esc(val) || '&nbsp;'}</span></div>
        <div class="kpad">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map(k => k ? `<button class="btn" data-k="${k}" type="button">${k}</button>` : '<span></span>').join('')}</div><div>${msg || ''}</div><div class="row"><button class="btn primary" id="kOk" type="button">Разорвать петлю</button></div></div>`);
      por(); document.querySelectorAll('.kpad .btn').forEach(b => b.onclick = () => { const k = b.dataset.k; val = k === '⌫' ? val.slice(0, -1) : val.length < 3 ? val + k : val; $('#kval').innerHTML = esc(val) || '&nbsp;'; });
      $('#kOk').onclick = async () => { const [, , ans, e] = LOOP_SHIELDS[si]; if (+val === ans) { topic('loops', true); sfx('ok'); si++; val = ''; if (si >= 3) { hp = 2; await bossSay([{ who: 'loop', text: 'Ты считаешь круги?! Никто не считает мои круги!' }]); p2(); return; } p1(`<div class="info good"><p>${esc(e)}</p></div>`); return; }
        topic('loops', false); val = ''; p1(`<div class="info badb"><p>${esc(e)}</p></div>`); await err(); };
      panelKeys = (e, k) => { if (/^[0-9]$/.test(k)) { val = val.length < 3 ? val + k : val; $('#kval').textContent = val; } else if (k === 'Backspace') { val = val.slice(0, -1); $('#kval').innerHTML = esc(val) || '&nbsp;'; } else if (k === 'Enter') $('#kOk').click(); };
    }
    // фаза 2
    let bi = 0;
    function p2(msg) {
      const Q = LOOP_BUGS[bi];
      openPanel(`<div class="wrap">${head(2)}<div class="phead"><h2>Найди лазейку</h2></div><p class="ctask">${esc(Q.q)}</p>
        <div class="answers one">${Q.o.map((o, k) => `<button class="btn" data-k="${k}" type="button"><span class="key">${k + 1}</span><span class="mono">${esc(o)}</span></button>`).join('')}</div><div>${msg || ''}</div></div>`);
      por(); document.querySelectorAll('.answers .btn').forEach(b => b.onclick = async () => { const k = +b.dataset.k, Q2 = LOOP_BUGS[bi];
        if (k === Q2.a) { topic('loops', true); sfx('ok'); bi++; if (bi >= LOOP_BUGS.length) { hp = 1; await bossSay([{ who: 'loop', text: 'Хорошо! Попробуй меня ОСТАНОВИТЬ. Набирай быстрее, чем я кручусь!' }]); p3(); return; } p2(`<div class="info good"><p>${esc(Q2.e)}</p></div>`); return; }
        topic('loops', false); p2(`<div class="info badb"><p>${esc(Q2.e)}</p></div>`); await err(); });
    }
    // фаза 3: печать на скорость
    function p3() {
      const words = NOVICE() ? BREAK_WORDS.slice(0, 3) : BREAK_WORDS, T = Math.round((NOVICE() ? 14 : 9) * slowK()); let wi = 0, left = T, tm = null;
      const draw = msg => {
        openPanel(`<div class="wrap">${head(3)}<div class="phead"><h2>Останови его!</h2><span class="pchip">строка ${wi + 1} из ${words.length}</span></div>
          <p class="ctask">Напечатай строку, пока петля не замкнулась:</p><div class="tword">${esc(words[wi])}</div>
          <input id="tIn" class="tin" autocomplete="off" autocapitalize="off" spellcheck="false"><div class="lbar"><i id="tT" style="width:100%"></i></div><div>${msg || ''}</div></div>`);
        por(); const inp = $('#tIn'); inp.focus();
        inp.oninput = () => { const v = inp.value; if (v === words[wi]) { sfx('ok'); topic('loops', true); wi++; left = T; if (wi >= words.length) { clearInterval(tm); panelKeys = null; resolve({ errs }); return; } draw(); }
          else if (!words[wi].startsWith(v)) inp.classList.add('bad'); else inp.classList.remove('bad'); };
      };
      draw(); tm = setInterval(async () => { const tb = $('#tT'); if (!tb) { if (!$('#tIn')) clearInterval(tm); return; } if (!dlg.hidden) return; left -= 0.1; tb.style.width = Math.max(0, left / T * 100) + '%'; if (left <= 0) { left = T; draw('<div class="info badb"><p>Петля замкнулась! Ещё раз.</p></div>'); await err(); } }, 100);
    }
    p1();
  });
}
const LOOPARENA_MAP = (() => { const g = []; for (let r = 0; r < 13; r++) { let row = ''; for (let c = 0; c < 21; c++) { const d = Math.hypot((r - 6) / 5.2, (c - 10) / 9.2); row += d <= 1 || (r >= 9 && c === 10) ? 'g' : 'x'; } g.push(row); } return g; })();
function drawLoopTile(c, r, q, x, y, ty, h) { if (hubIm('l3_plain')) return tilePut(c, ty === 'x' ? (h % 2 ? 'l3_rack0' : 'l3_rack1') : h % 29 === 0 ? 'l3_chk1' : 'l3_plain', x, y) && (ty !== 'x' || darkWall(c, r, q, x, y, 0.55)) && (ty === 'x' || (c.fillStyle = 'rgba(14,6,20,.38)', c.fillRect(x, y, TS, TS), true));
  if (ty !== 'x' && hubIm('pcb_m0')) { c.imageSmoothingEnabled = false; c.drawImage(hubIm(['pcb_m0', 'pcb_m0', 'pcb_m1', 'pcb_m2'][h % 4]), x, y, TS, TS); return true; } const ok = drawBootTile(c, r, q, x, y, ty === 'x' ? 'x' : 'g', h); c.fillStyle = 'rgba(120,30,90,.22)'; c.fillRect(x, y, TS, TS); return ok; }
function drawLoopDecor(c, t) {
  if (hubIm('l3_ring')) { drawH(c, 'l3_ring', 10 * TS + 16, 6 * TS + 52, 1.3);  }
  if (S.flags.c2bossdone) return; const cx = 10 * TS + 16, cy = 6 * TS + 10;
  c.save(); c.strokeStyle = 'rgba(255,138,216,.35)'; c.lineWidth = 3; c.beginPath(); for (let k = 0; k <= 60; k++) { const a = k / 60 * Math.PI * 2 + t / 900; const x = cx + Math.cos(a) * 130, y = cy + Math.sin(2 * a) * 50; k ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.restore();
}
function drawLoopObj(c, o, t) {
  if (LEVEL !== 'loopa') return false;
  if (o.id === 'loopboss') { const x = o.c * TS + 16, by = o.r * TS + TS;
    if (S.flags.c2bossdone) { c.save(); c.font = '800 11px "JetBrains Mono", monospace'; c.textAlign = 'center'; c.fillStyle = '#c8ffd9'; c.fillText('break', x, by - 10); c.restore(); return true; }
    if (hubIm('m_loop_0')) { c.save(); c.translate(x, by - 26); c.rotate(Math.sin(t / 700) * 0.12); drawH(c, 'm_loop_' + (Math.floor(t / 500) % 2), 0, 26, 1.45); c.restore(); return true; }
    c.save(); c.translate(x, by - 30); c.rotate(Math.sin(t / 700) * 0.3); c.font = '800 78px Rubik, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 9; c.strokeStyle = '#0b1410'; c.strokeText('∞', 0, 0); c.fillStyle = '#ff8ad8'; c.fillText('∞', 0, 0);
    c.fillStyle = '#0b1410'; c.fillRect(-22, -6, 6, 6); c.fillRect(16, -6, 6, 6); c.restore(); return true; }
  return false;
}
async function sceneC2BOSS() {
  enterLevel('loopa'); placePlayer(11, 10, 12, 10); camUpdate(true);
  W.objs = [{ id: 'loopboss', r: 6, c: 10, fp: [[5, 9], [5, 10], [5, 11], [6, 9], [6, 11]], vis: true, on: () => loopFight() }];
  W.triggers = [{ repeat: true, test: (r, c) => r === 12 && c === 10, run: async () => { sceneHub('c2'); } }];
  addProps(PROPS.loopa); checkpoint('C2-BOSS'); hud();
  W.marker = S.flags.c2bossdone ? { r: 12, c: 10 } : { r: 8, c: 10 }; setHint(S.flags.c2bossdone ? 'Цикл разорван! Возвращайся в город' : 'Планировщик процессора. В центре крутится Бесконечный Цикл');
}
async function loopFight(rematch) {
  if (S.flags.c2bossdone && !rematch) return say([{ who: 'iron', text: 'На месте Цикла светится одно слово: break.' }]);
  W.marker = null; setHint('');
  await say([{ who: 'loop', text: 'О, гость! Добро пожаловать! Добро пожаловать! Добро пожаловать!' }, { who: 'iron', text: 'Он ещё и повторяется.' },
    { who: 'loop', text: 'Я — идеальная программа. Я никогда не заканчиваюсь. Никто не уходит от меня. Модем не ушёл. Портал не ушёл. И ты не уйдёшь!' },
    { who: 'iron', text: 'Модем ушёл. Мы его выпустили. Курсор, разорви его петли: посчитай каждый круг — тогда он поймёт, что у него есть конец.' }]);
  if (rematch) PRACTICE = true; let r; try { r = await withExit(loopBossGame(), 'loopboss'); } finally { PRACTICE = false; } closePanel();
  if (rematch) { gain(30, 0); toast('Реванш выигран', '+30 XP'); return chapter2Done(); }
  S.flags.c2bossdone = true; S.flags.c2done = true; gain(150, 100); S.skillPts = (S.skillPts || 0) + 1; award('breakfree'); save(); hud();
  await say([{ who: 'loop', text: 'break?.. Что такое break?.. Я… останавливаюсь… Как… тихо.' },
    { who: 'iron', text: 'Цикл с выходом — это не поражение. Это просто программа, которая сделала свою работу.' },
    { who: 'loop', text: 'Тогда… я буду крутить карусель. По расписанию. Три круга — и перерыв.' }]);
  { const k = await choose(['Отличный план — крути карусель', 'Стань часами на площади: тик-так, и каждый час — break'], 'Что посоветовать Циклу?');
    S.choice = S.choice || {}; S.choice.loop = k === 0 ? 'carousel' : 'clock'; save();
    await say(k === 0 ? [{ who: 'loop', text: 'Карусель! Три круга, перерыв, три круга, перерыв. Это же… расписание! У меня никогда не было расписания.' }]
      : [{ who: 'loop', text: 'Часы? Тик-так, тик-так — и каждый час остановка? Цикл, у которого есть смысл… Я согласен!' }, { who: 'iron', text: 'Теперь весь город будет знать, который час. Полезный цикл — лучший цикл.' }]); }
  await say([
    { who: 'sys', text: 'Программы одна за другой выходят из очереди. Портал перестаёт кружиться и наконец ведёт ПРЯМО.' },
    { who: 'zav', text: 'Подождите, идёт обработка… Цикл остановлен? Это… неприятно. Ладно, Курсор. У меня остался последний козырь. Процессор. Встретимся в ядре.' },
    { who: 'iron', text: 'В ядро. Там функции, алгоритмы и сам Зависон. Но сначала — отдохнём. Даже процессору нужен перерыв.' }]);
  toast('Запуск программ: 100%', 'Глава 2 пройдена!', 'lvl'); chapter2Done();
}
function chapter2Done() {
  const T = S.topics || {}, lvl = k => { const o = T[k] || { ok: 0, err: 0 }, n = o.ok + o.err; return n ? Math.max(1, Math.round(o.ok / n * 10)) : 5; };
  const tops = [['vars', 'Переменные'], ['cond', 'Условия'], ['loops', 'Циклы']], weak = tops.slice().sort((a, b) => lvl(a[0]) - lvl(b[0]))[0];
  const achs = ['swapper', 'tracer', 'elifmaster', 'rangekid', 'phonecall', 'breakfree'].filter(a => (S.ach || []).includes(a));
  openPanel(`<div class="wrap"><div class="kicker">Глава 2 · Оперативка</div><h2 style="font-size:28px">Глава 2 пройдена!</h2><div class="loadbar"><i style="width:100%"></i></div>
    <div class="cards">${[['Уровень', levelOf(S.xp)], ['XP', S.xp], ['Байты', S.bytes]].map(([a, b]) => `<div class="card"><span class="d">${a}</span><span class="t">${b}</span></div>`).join('')}</div>
    <div class="info"><h3>Уровень по темам</h3>${tops.map(([k, n]) => `<div class="trow"><span>${n}</span><div class="lbar"><i style="width:${lvl(k) * 10}%"></i></div><b>${lvl(k)}/10</b></div>`).join('')}</div>
    <div class="info tip"><p>Перед главой 3 стоит повторить: <b>${weak[1]}</b>.</p></div>
    <div class="info good"><p>Награда: +150 XP, +100 байт и очко навыка.${achs.length ? '<br>Ачивки главы: ' + achs.map(a => ACH[a][0]).join(', ') : ''}</p></div>
    <div class="row"><button class="btn primary" id="cdHub" type="button">В город</button><button class="btn" id="cdRe" type="button">Реванш с Циклом</button></div></div>`);
  $('#panel').classList.add('setupBg');
  $('#cdHub').onclick = () => { closePanel(); goto('C1-MAP'); };
  $('#cdRe').onclick = () => { closePanel(); loopFight(true); };
}

/* ================== Глава 3 «Ядро» — функции, алгоритмы, Зависон ================== */
const C3_LOCS = [
  { id: 'C3-POST', n: 'Почта списков', flag: 'c3post', d: 'Списки, индексы, строки' },
  { id: 'C3-L1', n: 'Мастерская функций', flag: 'c3l1done', d: 'def, параметры, return' },
  { id: 'C3-L2', n: 'Библиотека алгоритмов', flag: 'c3l2done', d: 'Поиск и сортировка' },
  { id: 'C3-ARCH', n: 'Архив ошибок', flag: 'c3arch', d: 'Отладка: найди и исправь' },
  { id: 'C3-BOSS', n: 'Ядро процессора', flag: 'c3bossdone', d: 'Финал: Зависон' }];
function c3Load() { return Math.round(C3_LOCS.filter(l => S.flags[l.flag]).length * 100 / C3_LOCS.length); }
Object.assign(GLYPHS, { fnbot: { ch: 'ƒ', col: '#8fd0ff' }, puz: { ch: 'S', col: '#ffb3c0', glasses: true } });
Object.assign(WHO, { fnbot: { n: 'Функций Параметрович', sp: null, c: '#8fd0ff' }, puz: { n: 'Сортировщица Пузырькова', sp: null, c: '#ffb3c0' } });
Object.assign(ACH, { composer: ['Композитор функций', 'Получить 49 на машинах функций'], noswap: ['Ни одного лишнего обмена', 'Отсортировать книги минимальным числом обменов'], binsearch: ['Двоичный поиск', 'Угадать число за 7 попыток или меньше'], debugger: ['Настоящий отладчик', 'Победить Зависона'], allclear: ['Debug Quest пройден', 'Пройти всю игру'] });
Object.assign(FILES, {
  funcs: ['Функция', 'Функция — именованный кусок кода. def задаёт её, в скобках — параметры, return возвращает результат. Функция без return возвращает None.'],
  algos: ['Алгоритмы поиска и сортировки', 'Двоичный поиск каждый раз делит область пополам: для 100 чисел хватает 7 попыток (2⁷ = 128). Сортировка пузырьком меняет соседей, пока всё не встанет по порядку.']
});
async function useTram3() {
  if (!S.flags.c3intro) {
    await say([{ who: 'sys', text: 'Портал загорается ярче. На табличке новый маршрут: «ОПЕРАТИВКА — ЯДРО ПРОЦЕССОРА». Без скобок и без повторов.' },
      { who: 'iron', text: 'Зависон заперся в ядре процессора. Чтобы до него добраться, нужно понимать, как программы делятся на функции и как работают алгоритмы.' },
      { who: 'pal', text: 'Функции — это как я. Даёшь мне два числа, я возвращаю ответ. Без лишних разговоров.' },
      { who: 'iron', text: 'Палыч, ты калькулятор. И разговариваешь ты много.' }, { who: 'pal', text: 'Это не важно.' },
      { who: 'pal', text: 'А вот что важно. Я помню Зависона маленьким. Его звали Песочек. Покрутится секунду, покажет «компьютер думает» — и уйдёт. Вежливый был.' },
      { who: 'bit', text: 'Ква… А что с ним случилось?' },
      { who: 'pal', text: 'Компьютер старел. Думал всё дольше. А люди злились — и злились на часики. Будто это он виноват, что надо ждать.' },
      { who: 'iron', text: 'Значит, по пути в ядро стоит смотреть под ноги. Если Зависон что-то писал — записки могли остаться. Они расскажут, чего он на самом деле хочет.' },
      { who: 'sys', text: 'Совет: в Мастерской функций, Библиотеке и Ядре спрятаны записки Зависона (⌛). Ещё две — на Складе и у Карусели.' }]);
    S.flags.c3intro = true; save();
  }
  npcPanel(`<div class="wrap"><div class="phead"><h2>Портал в Ядро</h2><span class="pchip">Ядро ${c3Load()}%</span></div>
    <div class="cards">${C3_LOCS.map((l, i) => { const ok = i === 0 || S.flags[C3_LOCS[i - 1].flag] || S.flags[l.flag] || (l.id === 'C3-L1' && S.flags.c3l2done) || (l.id === 'C3-BOSS' && S.flags.c3bossdone) || CREATOR();
      return `<button class="card ${S.flags[l.flag] ? 'sel' : ''}" data-l="${l.id}" type="button" ${ok ? '' : 'disabled'}><span class="t">${i + 1}. ${esc(l.n)}</span><span class="d">${esc(l.d)}</span><span class="tag">${S.flags[l.flag] ? '✓ пройдено' : ok ? 'поехали' : 'сначала прошлая остановка'}</span></button>`; }).join('')}</div>
    <div class="row"><button class="btn" id="trOk" type="button">Остаться в городе</button>${S.flags.c2done ? '<button class="btn" id="trOld" type="button">Остановки главы 2</button>' : ''}</div></div>`, () => { panelKeys = null; closePanel(); hubGoal(); });
  document.querySelectorAll('.cards .card[data-l]').forEach(b => b.onclick = () => { panelKeys = null; closePanel(); sfx('door'); goto(b.dataset.l); });
  $('#trOk').onclick = () => { panelKeys = null; closePanel(); hubGoal(); };
  if ($('#trOld')) $('#trOld').onclick = () => { panelKeys = null; closePanel(); useTram(true); };
}
/* ---------- общий экран: ввод числа на клавиатуре ---------- */
function numPanel(head, body, cb, msg) {
  let val = '';
  openPanel(`<div class="wrap">${head}${body}<div class="kinput"><span id="kval">&nbsp;</span></div>
    <div class="kpad">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '−', '0', '⌫'].map(k => `<button class="btn" data-k="${k}" type="button">${k}</button>`).join('')}</div><div id="nmsg">${msg || ''}</div>
    <div class="row"><button class="btn primary" id="kOk" type="button">Ответить</button></div></div>`);
  const key = k => { if (k === '⌫') val = val.slice(0, -1); else if (k === '−') val = val.startsWith('−') ? val.slice(1) : '−' + val; else if (val.replace('−', '').length < 4) val += k; $('#kval').innerHTML = esc(val) || '&nbsp;'; };
  document.querySelectorAll('.kpad .btn').forEach(b => b.onclick = () => key(b.dataset.k));
  $('#kOk').onclick = () => { const n = parseInt(val.replace('−', '-'), 10); if (!isNaN(n)) cb(n); };
  panelKeys = (e, k) => { if (/^[0-9]$/.test(k)) { e.preventDefault(); key(k); } else if (k === '-') key('−'); else if (k === 'Backspace') { e.preventDefault(); key('⌫'); } else if (k === 'Enter') { e.preventDefault(); $('#kOk').click(); } };
}
function choicePanel(head, body, opts, cb, msg) {
  openPanel(`<div class="wrap">${head}${body}<div class="answers one">${opts.map((o, k) => `<button class="btn" data-k="${k}" type="button"><span class="key">${k + 1}</span><span class="mono">${esc(o)}</span></button>`).join('')}</div><div>${msg || ''}</div></div>`);
  document.querySelectorAll('.answers .btn').forEach(b => b.onclick = () => cb(+b.dataset.k));
  panelKeys = (e, k) => { if (/^[1-4]$/.test(k) && +k <= opts.length) { e.preventDefault(); cb(+k - 1); } };
}
// серия вопросов: [{code, ask, num | o+a, e}]
function seriesGame(title, qs, tp, reward) {
  return new Promise(resolve => {
    const sk = 'sg_' + title; S.prog = S.prog || {}; let qi = Math.min(S.prog[sk] || 0, qs.length - 1), errs = 0;
    const show = msg => {
      const Q = qs[qi], head = `<div class="phead"><h2>${esc(title)}</h2><span class="pchip">${qi + 1} из ${qs.length}</span></div>`, body = `${Q.code ? `<pre class="pcode">${esc(Q.code)}</pre>` : ''}<p class="ctask">${Q.ask}</p>`;
      const cb = async v => { const ok = Q.o ? v === Q.a : v === Q.num;
        if (ok) { topic(tp, true); sfx('ok'); qi++; S.prog[sk] = qi; save(); if (qi >= qs.length) { delete S.prog[sk]; save(); panelKeys = null; gain(...reward); resolve({ errs }); return; } show(`<div class="info good"><p><b>Верно.</b> ${esc(Q.e)}</p></div>`); return; }
        errs++; topic(tp, false); sfx('bad'); show(`<div class="info badb"><p>Правильно: <b>${esc(Q.o ? Q.o[Q.a] : String(Q.num))}</b>. ${esc(Q.e)}</p></div>`); if (!NOVICE()) await hurt(); };
      Q.o ? choicePanel(head, body, Q.o, cb, msg) : numPanel(head, body, cb, msg);
    };
    show(qi ? `<div class="info"><p>Продолжаем с вопроса ${qi + 1} — прошлые ответы засчитаны.</p></div>` : undefined);
  });
}
