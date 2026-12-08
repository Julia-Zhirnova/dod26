'use strict';
/* ================== Сцена: холст с камерой, цель, панели ================== */
const cv = $('#cv'); const ctx = cv.getContext('2d');
let MODE = 'none', LW = 480, LH = 288, SCALE = 1, VW = 0, VH = 0, DPR = 1;
const CAM = { x: 0, y: 0 };
const DIMS = { world: [480, 288], class: [320, 166], map: [320, 180] };
function showCanvas(mode) { MODE = mode; [LW, LH] = DIMS[mode]; cv.hidden = false; resize(); }
function hideCanvas() { MODE = 'none'; cv.hidden = true; }
function setHint(t) { const h = $('#hint'); if (!h.dataset.tap) { h.dataset.tap = 1; h.addEventListener('click', e => { e.stopPropagation(); h.classList.toggle('full'); }); h.addEventListener('pointerdown', e => e.stopPropagation()); } const was = h.textContent; h.innerHTML = t ? `<b>ЦЕЛЬ</b><span>${esc(t)}</span>` : ''; h.hidden = !t; if (t && was !== h.textContent) { h.classList.remove('pop'); void h.offsetWidth; h.classList.add('pop'); } }
let panelClose = null;
function openPanel(html) { const p = $('#panel'); panelClose = null; p.innerHTML = html; p.hidden = false; p.scrollTop = 0; p.classList.toggle('over', !cv.hidden); return p; }
// окно персонажа в хабе: портрет + реплика сверху, закрывается Esc, шагом или кликом мимо окна
function npcHead(who, text) { return `<div class="npchead"><canvas class="npcpic" data-who="${who}" width="88" height="88"></canvas><div class="npcsay"><b style="color:${WHO[who].c}">${esc(WHO[who].n)}</b><p>${esc(text)}</p></div></div>`; }
function npcPanel(html, close) { openPanel(html); document.querySelectorAll('#panel .npcpic').forEach(c => portrait(c, c.dataset.who)); panelClose = close;
  panelKeys = (e, k) => { if (/^(Escape|ArrowUp|ArrowDown|ArrowLeft|ArrowRight|w|a|s|d|ц|ф|ы|в)$/.test(k)) { e.preventDefault(); close(); } }; }
document.addEventListener('click', e => { const p = $('#panel'); if (e.target === p && panelClose && !p.hidden) panelClose(); });
function closePanel() { const p = $('#panel'); p.hidden = true; p.innerHTML = ''; p.classList.remove('setupBg', 'over', 'rootsBg'); panelClose = null; }
function openModal(html) { const m = $('#modal'); m.innerHTML = html; m.hidden = false; return m; }
function closeModal() { const m = $('#modal'); m.hidden = true; m.innerHTML = ''; }
// Камера: на широком экране карта видна целиком; на узком клетки не мельче ~42 px, и камера едет за героем.
function resize() {
  if (MODE === 'none') return;
  const v = $('#view'); VW = v.clientWidth; VH = v.clientHeight; DPR = Math.min(2, window.devicePixelRatio || 1);
  const fit = MODE === 'world' ? Math.min(VW / REF_W, VH / REF_H) : Math.min(VW / LW, VH / LH);
  // на узком экране показываем ~7,5 клетки в ширину, чтобы клетки были крупными, а камера ехала за героем
  SCALE = MODE === 'world' ? (VH > VW * 1.2 ? Math.max(fit, 1.32, VH / (9.5 * TS)) : Math.max(fit, 1.32)) : MODE === 'class' || MODE === 'map' ? Math.max(VW / LW, VH / LH) : fit;
  cv.width = Math.round(VW * DPR); cv.height = Math.round(VH * DPR);
  camUpdate(true);
}
window.addEventListener('resize', resize);
if (window.ResizeObserver) new ResizeObserver(resize).observe($('#view'));
function camTarget() {
  const vw = VW / SCALE, vh = VH / SCALE;
  const X0 = MODE === 'world' ? C0 * TS : 0, Y0 = MODE === 'world' ? R0 * TS : 0;
  let px = MODE === 'class' ? 190 : X0 + LW / 2, py = Y0 + LH / 2;
  if (MODE === 'world') {
    if (W.camFocus) { px = W.camFocus.c * TS + 16; py = W.camFocus.r * TS + 16; }
    else { const k = Math.min(1, (performance.now() - P.t0) / STEP_MS); px = (P.fc + (P.c - P.fc) * k) * TS + 16; py = (P.fr + (P.r - P.fr) * k) * TS + 16; }
    if (!dlg.hidden) py += (dlg.offsetHeight + 16) / 2 / SCALE;
  }
  const tx = X0 + (LW <= vw ? -(vw - LW) / 2 : Math.max(0, Math.min(LW - vw, px - X0 - vw / 2)));
  // сверху оставляем место под плашку цели, чтобы она не закрывала верхний ряд
  const hb = MODE === 'world' && $('#hint') && !$('#hint').hidden ? ($('#hint').offsetTop + $('#hint').offsetHeight + 6) / SCALE : 0;
  const ty = Y0 + (LH + hb <= vh ? -(vh - LH) / 2 - hb / 2 : Math.max(-hb, Math.min(LH - vh, py - Y0 - vh / 2)));
  return [tx, ty];
}
function camUpdate(snap) {
  const [tx, ty] = camTarget();
  if (snap) { CAM.x = tx; CAM.y = ty; } else { CAM.x += (tx - CAM.x) * 0.16; CAM.y += (ty - CAM.y) * 0.16; }
}
function beginDraw() {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#030705'; ctx.fillRect(0, 0, cv.width, cv.height);
  const s = SCALE * DPR; ctx.setTransform(s, 0, 0, s, -CAM.x * s, -CAM.y * s); ctx.imageSmoothingEnabled = false;
}
function screenFill(color) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = color; ctx.fillRect(0, 0, cv.width, cv.height); ctx.restore(); }
function logical(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / SCALE + CAM.x, (e.clientY - r.top) / SCALE + CAM.y]; }

/* ================== Мир: карта болот ================== */
const MAP = [
  'tgggtwwwwwgggtt',
  'ggggtwwwwwggggt',
  'gggggwwwwwggggg',
  'gggggsssssggggg',
  'gggggsssssggggg',
  'gggggsssssggggg',
  'gggggwwwwwggggg',
  'tggggwwwwwggggt',
  'ttgggwwwwwgggtt'];
// болото целиком 21×13: старая карта 15×9 лежит внутри, координаты сюжета не меняются (начало — строка −2, столбец −3)
const SWAMP_BIG = [
  'ttttttttwwwwwtttttttt',
  'tgggtgggwwwwwgggtgggt',
  'tggtgggtwwwwwgggttggt',
  'tgtggggtwwwwwggggtggt',
  'ggggggggwwwwwggggggtt',
  'ggggggggsssssgggggggt',
  'tgggggggsssssgggggggt',
  'ttggggggsssssgggggggt',
  'tgggggggwwwwwgggggtgt',
  'tggtggggwwwwwggggtggt',
  'tggttgggwwwwwgggttgtt',
  'tggtggggwwwwwggggtggt',
  'ttttttttwwwwwtttttttt'];
const SWAMP = [[2, 1, 1, 7, 0], [1, 1, 3, 1, 1], [3, 0, 0, 1, 2]]; // строки 3–5, столбцы 5–9; путь только по 0 и 1
let ROWS = 9, COLS = 15, R0 = 0, C0 = 0; const TS = 32;
// все карты мира — 21×13 клеток, поэтому масштаб и размер пикселя везде одинаковые
const REF_W = 15 * 32, REF_H = 9.5 * 32; // в кадре ~15×9 клеток, камера едет за Курсором
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const W = { locked: false, path: [], pending: null, objs: [], bytes: [], marker: null, ironJoined: false, triggers: [], fx: [], dark: 0, ibeam: 0, zavClicks: 0, onFlash: null, flashRect: null, freeze: 0, tip: null, camFocus: null };
const P = { r: 2, c: 0, fr: 2, fc: 0, t0: 0, moving: false };
const F = { r: 2, c: 3, fr: 2, fc: 3, t0: 0 };
const STEP_MS = 140;
let lockN = 0;
// мягкий разговор: диалог идёт, а ходить можно
let softN = 0;
async function talk(fn) { softN++; W.soft = true; curSoft = true; let pr; try { pr = fn(); } finally { curSoft = false; } try { return await pr; } finally { softN--; if (!softN) W.soft = false; } }
function cancelSoft() { if (!W.soft) return; softEpoch++; if (!runSoft) return; dlgSkip = true; for (let i = 0; i < 2; i++) if (dlgAdvance) dlgAdvance(); }
// выход из задания в любой момент: задание прерывается, его можно начать заново у того же персонажа
let exitTask = null, exitWhere = '';
// Режим создателя: «Пропустить» засчитывает задание как пройденное, чтобы смотреть сюжет дальше
const SKIP_VAL = { skipped: true, errors: 0, fast: 0, wpm: 20, acc: 100, allStrong: false, errs: 1, falls: 1 };
const SKIP_FIX = { circ: () => { S.flags.c1circ = NOVICE() ? 3 : 4; } };
let skipTaskFn = null;
function withExit(p, where) {
  let rej, res; const ex = new Promise((ok, r) => { rej = r; res = ok; });
  exitTask = () => rej('EXIT'); exitWhere = where || ''; $('#exitBtn').hidden = false; $('#view').classList.add('task');
  skipTaskFn = () => { if (!CREATOR()) { if (!((S.items || {}).pass > 0)) return; S.items.pass--; save(); } if (SKIP_FIX[where]) SKIP_FIX[where](); panelKeys = null; closePanel(); toast('Задание пропущено', CREATOR() ? 'Режим создателя' : 'Использован пропуск'); res(SKIP_VAL); };
  const pass = (S.items || {}).pass || 0; $('#skipBtn').hidden = !CREATOR() && !pass; $('#skipBtn').textContent = CREATOR() ? '⏭ Пропустить (создатель)' : `⏭ Пропуск (${pass})`;
  return Promise.race([p, ex]).finally(() => { exitTask = null; skipTaskFn = null; $('#exitBtn').hidden = true; $('#skipBtn').hidden = true; $('#view').classList.remove('task'); });
}
function skipTask() { if (skipTaskFn) skipTaskFn(); }
function askExit() { if (!exitTask) return; closeModal(); exitTask(); }
function afterExit() {
  closePanel(); panelKeys = null; W.dark = 0; W.camFocus = null; W.freeze = 0;
  if (exitWhere === 'battle') { const op = W.objs.find(o => o.id === 'opch'); if (op) { op.vis = true; op.on = () => { op.on = null; return finishP06(); }; } }
  const hint = { bin: '', rpg: 'Винт Семёныч ждёт: подойди к нему снова', quiz1: 'Бабушка CMOS ждёт: подойди к ней', bug: 'Утечка Памяти никуда не делась', quiz: 'Викторина ждёт: подойди к Биту Битовичу', code: 'Задание ждёт: зайди в хижину Палыча', type: 'Телеграф ждёт: подойди к нему', battle: 'Опечатка ждёт: подойди к ней, чтобы продолжить бой' }[exitWhere] || '';
  setHint(hint); toast('Задание отложено', 'Можно вернуться в любой момент');
}
async function cut(fn) { lockN++; W.locked = true; W.path = []; W.pending = null; try { if (W.soft) { cancelSoft(); await sleep(120); } return await fn(); } catch (e) { if (e !== 'EXIT') throw e; afterExit(); } finally { lockN--; if (!lockN) W.locked = false; } }
function tile(r, c) { return r < R0 || c < C0 || r >= R0 + ROWS || c >= C0 + COLS ? 'x' : (typeof CUR_MAP !== 'undefined' ? CUR_MAP : MAP)[r - R0][c - C0]; }
function digit(r, c) { return SWAMP[r - 3][c - 5]; }
function objAt(r, c) { return W.objs.find(o => o.vis && o.r === r && o.c === c); }
const CREATOR = () => !!OPTS.creator;
function walkable(r, c) { if (CREATOR()) return tile(r, c) !== 'x' && !objAt(r, c); const t = tile(r, c); return (t === 'g' || (TOWN_LV.includes(LEVEL) && (LEVEL === 'garden' ? 'grY' : HUB_WALK).includes(t))) && !objAt(r, c); }
function adj(r1, c1, r2, c2) { return Math.abs(r1 - r2) + Math.abs(c1 - c2) === 1; }
function tip(text) { W.tip = { text, t: performance.now() }; }
function bfs(sr, sc, goal) {
  const key = (r, c) => (r + 50) * 200 + c + 50, prev = new Map([[key(sr, sc), null]]), q = [[sr, sc]];
  while (q.length) {
    const [r, c] = q.shift();
    if (!(r === sr && c === sc) && goal(r, c)) {
      const path = []; let k = key(r, c);
      while (k !== key(sr, sc)) { path.unshift([Math.floor(k / 200) - 50, k % 200 - 50]); k = prev.get(k); }
      return path;
    }
    for (const [dr, dc] of DIRS) {
      const nr = r + dr, nc = c + dc; if (!walkable(nr, nc)) continue;
      const k = key(nr, nc); if (prev.has(k)) continue; prev.set(k, key(r, c)); q.push([nr, nc]);
    }
  }
  return null;
}
function stepTo(r, c) {
  const now = performance.now();
  P.dir = c > P.c ? 'right' : c < P.c ? 'left' : r > P.r ? 'down' : 'up';
  P.fr = P.r; P.fc = P.c; P.r = r; P.c = c; P.t0 = now; P.moving = true;
  if (W.ironJoined) { F.fr = F.r; F.fc = F.c; F.r = P.fr; F.c = P.fc; F.t0 = now; }
  lastInput = Date.now();
}
function nextStep() {
  if (P.moving || W.locked) return;
  if (W.path.length) {
    const [r, c] = W.path.shift();
    if (tile(r, c) === 's' || walkable(r, c)) stepTo(r, c); else W.path = [];
  } else if (W.pending) {
    const o = W.pending; W.pending = null;
    if (adj(P.r, P.c, o.r, o.c)) interact(o);
  }
}
// зажатые клавиши: герой идёт, пока клавиша нажата
const HELD = [];
const MOVE_KEYS = { ArrowUp: [-1, 0], w: [-1, 0], ц: [-1, 0], ArrowDown: [1, 0], s: [1, 0], ы: [1, 0], ArrowLeft: [0, -1], a: [0, -1], ф: [0, -1], ArrowRight: [0, 1], d: [0, 1], в: [0, 1] };
const normKey = e => e.key.length === 1 ? e.key.toLowerCase() : e.key;
document.addEventListener('keyup', e => { const k = normKey(e), i = HELD.indexOf(k); if (i >= 0) HELD.splice(i, 1); });
window.addEventListener('blur', () => { HELD.length = 0; });
function tick(now) {
  if (P.moving && now - P.t0 >= STEP_MS) { P.moving = false; onEnter(P.r, P.c); nextStep(); }
  if (!P.moving && W.queued) { const q = W.queued; W.queued = null; keyStep(q[0], q[1]); }
  if (!P.moving && HELD.length && !W.path.length && !W.pending) { const m = MOVE_KEYS[HELD[HELD.length - 1]]; if (m) keyStep(m[0], m[1]); }
}
// режим создателя: любое задание и порт — сразу, без прохождения предыдущих
const DEV_RUN = { bit: () => runP03(), hut: () => runP04(), tele: () => runP05() };
function devInteract(o) {
  cut(async () => {
    if (o.id === 'usb') {
      if (S.flags.c1intro || S.flags.prologueDone) { const k0 = await choose(['Вернуться в город (сюжет не меняется)', 'Перейти к финалу пролога (сбросит сюжет)', 'Отмена'], 'Порт');
        if (k0 === 0) { sfx('door'); goto(S.flags.c1intro ? 'C1-MAP' : 'C1-00'); } else if (k0 === 1) devJump('P07'); return; }
      const k = await choose(['Войти в порт — к финалу', 'Сразу в бой с Опечаткой', 'Отмена'], 'Режим создателя: куда?');
      if (k === 0) devJump('P07'); else if (k === 1) devJump('P06');
      return;
    }
    const k = await choose(['Начать задание сразу', 'Просто поговорить', 'Отмена'], 'Режим создателя');
    if (k === 0) await DEV_RUN[o.id](); else if (k === 1) await o.on();
  });
}
function interact(o) {
  if (!o.on) return;
  if (dlgBusy) { if (W.soft) { cancelSoft(); setTimeout(() => interact(o), 160); } return; }
  if (CREATOR() && (DEV_RUN[o.id] || o.id === 'usb')) { devInteract(o); return; }
  if (o.soft && o.soft()) talk(o.on); else cut(o.on);
}
function tapTile(r, c) {
  if (W.locked || MODE !== 'world') return;
  lastInput = Date.now();
  const below = objAt(r + 1, c), o = objAt(r, c) || (TOWN_LV.includes(LEVEL) && tile(r, c) === 'h' ? W.objs.find(q => q.vis && q.fp && q.fp.some(([a, b]) => a === r && b === c)) : null) || (below && ['hut', 'tele', 'usb', 'sign', 'term', 'zav'].includes(below.id) && !objAt(r, c) && tile(r, c) !== 's' ? (below.id === 'term' ? objAt(r + 2, c) || below : below) : null);
  if (o) {
    if (!o.on) return;
    if (adj(P.r, P.c, o.r, o.c)) { interact(o); return; }
    const path = bfs(P.r, P.c, (rr, cc) => adj(rr, cc, o.r, o.c));
    if (path) { W.path = path; W.pending = o; W.tapFx = { r, c, t: performance.now() }; nextStep(); } else tip('Отсюда не дойти — только по кочкам');
    return;
  }
  const t = tile(r, c);
  if (t === 's') {
    if (adj(P.r, P.c, r, c)) { W.path = [[r, c]]; nextStep(); }
    else tip('По болоту — по одной кочке за шаг');
    return;
  }
  if (t === 'g' || (TOWN_LV.includes(LEVEL) && (LEVEL === 'garden' ? 'grY' : HUB_WALK).includes(t)) || (CREATOR() && t !== 'x')) {
    if (r === P.r && c === P.c) return;
    const path = bfs(P.r, P.c, (rr, cc) => rr === r && cc === c);
    if (path) { W.path = path; W.tapFx = { r, c, t: performance.now() }; nextStep(); }
    else tip('Прямой дороги нет — только по кочкам');
  }
}
function keyStep(dr, dc) {
  if (W.locked || P.moving || MODE !== 'world') return;
  const r = P.r + dr, c = P.c + dc, t = tile(r, c);
  const pb = W.objs.find(o => o.vis && o.push && o.r === r && o.c === c);
  if (pb) { const r2 = r + dr, c2 = c + dc; if (walkable(r2, c2) && !(r2 === F.r && c2 === F.c)) { pb.fr = pb.r; pb.fc = pb.c; pb.r = r2; pb.c = c2; pb.t0 = performance.now(); sfx('push'); W.path = []; W.pending = null; stepTo(r, c); pushCheck(); } else if (performance.now() - (W.thudT || 0) > 600) { W.thudT = performance.now(); sfx('thud'); } return; }
  if (t === 's' || walkable(r, c)) { W.path = []; W.pending = null; stepTo(r, c); }
}
function nearObj() { return W.objs.find(o => o.vis && o.on && adj(P.r, P.c, o.r, o.c)); }
function keyInteract() {
  if (W.locked || P.moving || MODE !== 'world') return;
  const o = nearObj(); if (o) interact(o);
}
const FALL_LINES = ['Проверено: мокро.', 'В двоичной системе нет такой цифры. И теперь ты это точно запомнишь.', 'Смело. Но нет. Только 0 и 1.'];
let fallN = 0;
function onEnter(r, c) {
  const bi = W.bytes.findIndex(b => b.r === r && b.c === c);
  if (bi >= 0) { W.bytes.splice(bi, 1); const bv = (S.cos || {}).magnet ? 10 : 5; S.bytes += bv; hud(); sfx('coin'); floatAt('#hudBytes', '+' + bv); W.fx.push({ k: 'spark', r, c, t: performance.now() }); if (W.onByte) W.onByte(); }
  if (tile(r, c) === 's') {
    const d = digit(r, c);
    if (d !== 0 && d !== 1 && !CREATOR()) { fall(r, c, d); return; }
  }
  for (const tr of W.triggers) if (!tr.done && tr.test(r, c)) { if (!tr.repeat) tr.done = true; (tr.soft ? talk : cut)(tr.run); break; }
  levelStep(r, c);
}
function fall(r, c, d) {
  W.path = []; W.pending = null;
  W.fx.push({ k: 'splash', r, c, t: performance.now() });
  S.flags.fell = true; award('mokro');
  cut(async () => {
    await sleep(350);
    P.r = P.fr = 4; P.c = P.fc = 4; F.r = F.fr = 4; F.c = F.fc = 3;
  }).then(() => talk(() => say([{ who: 'iron', text: (d === 2 ? '' : `${d}? `) + FALL_LINES[fallN++ % FALL_LINES.length] }])));
}
cv.addEventListener('pointerdown', e => {
  const [x, y] = logical(e);
  if (MODE === 'class') { const f = W.flashRect; if (f && W.onFlash && x >= f[0] - 10 && x <= f[0] + f[2] + 10 && y >= f[1] - 10 && y <= f[1] + f[3] + 10) { const fn = W.onFlash; W.onFlash = null; fn(); } return; }
  if (MODE !== 'world') return;
  const r = Math.floor(y / TS), c = Math.floor(x / TS);
  const z = W.objs.find(o => o.id === 'zav' && o.vis);
  if (z && W.locked && Math.abs(z.r - r) <= 1 && z.c === c) {
    W.zavClicks++;
    if (W.zavClicks === 10) { award('multiclick'); toast('Зависон', 'Не нажимайте… идёт обработка нажатий… очередь переполнена!'); }
    return;
  }
  tapTile(r, c);
});

const LABELS = { bit: ['Бит Битович', 42], hut: ['Хижина Палыча', -24], tele: ['Телеграф', -16], zav: ['Зависон', -36], opch: ['Опечатка', 42] };
function nameTag(c, text, cx, cy, key, fg) {
  c.save(); c.font = '600 7px "Pixelify Sans", "Golos Text", system-ui, sans-serif';
  const kw = key ? 9 : 0, w = Math.ceil(c.measureText(text).width) + 8 + kw, h = 11;
  const x = MODE === 'world' ? Math.max(C0 * TS + 2, Math.min(C0 * TS + LW - w - 2, Math.round(cx - w / 2))) : Math.round(cx - w / 2), y = Math.round(cy - h);
  c.globalAlpha = 0.92; c.fillStyle = 'rgba(4,10,7,.62)'; c.fillRect(x, y, w, h);
  if (key) { c.fillStyle = '#ffbe5c'; c.fillRect(x + 2, y + 2, 7, 7); c.fillStyle = '#04120a'; c.font = '700 6px "Pixelify Sans", system-ui, sans-serif'; c.textBaseline = 'middle'; c.textAlign = 'center'; c.fillText(key, x + 5.5, y + 6); c.textAlign = 'left'; c.font = '600 7px "Pixelify Sans", "Golos Text", system-ui, sans-serif'; }
  c.fillStyle = fg || '#e6f6ec'; c.textBaseline = 'middle'; c.fillText(text, x + 4 + kw, y + h / 2 + 0.5);
  c.restore();
}
function pill(c, text, cx, cy, fg, bg, size) {
  c.save();
  c.font = `700 ${size || 10}px "Pixelify Sans", "Golos Text", system-ui, sans-serif`;
  const w = Math.ceil(c.measureText(text).width) + 10, h = (size || 10) + 6;
  const x = MODE === 'world' ? Math.max(C0 * TS + 2, Math.min(C0 * TS + LW - w - 2, Math.round(cx - w / 2))) : Math.max(2, Math.min(LW - w - 2, Math.round(cx - w / 2))), y = Math.round(cy - h);
  c.fillStyle = bg || 'rgba(4,10,7,.86)'; c.fillRect(x, y, w, h);
  c.fillStyle = fg || '#e6f6ec'; c.textBaseline = 'middle'; c.fillText(text, x + 4, y + h / 2 + 0.5);
  c.restore();
  return y;
}
// куда идти сейчас: стрелка над нужной клеткой, даже если сюжет её не поставил
function goalCell() {
  if (LEVEL !== 'swamp') return null;
  const F2 = S.flags;
  if (!F2.swampDone) return P.c >= 4 ? { r: 4, c: 10 } : null;
  if (!F2.quizDone) return { r: 3, c: 10 };
  if (!F2.codeDone) return { r: 5, c: 12 };
  if (!F2.typeDone) return { r: 2, c: 13 };
  const op = W.objs.find(o => o.id === 'opch'); if (op && op.vis && op.on) return { r: 5, c: 12 };
  return null;
}
// стрелка у края экрана, когда цель за его пределами
function drawEdgeArrow(c, m, t) {
  const vw = VW / SCALE, vh = VH / SCALE, tx = m.c * TS + 16, ty = m.r * TS + 16;
  if (tx > CAM.x + 8 && tx < CAM.x + vw - 8 && ty > CAM.y + 8 && ty < CAM.y + vh - 8) return;
  const cx = CAM.x + vw / 2, cy = CAM.y + vh / 2, a = Math.atan2(ty - cy, tx - cx);
  const ex = Math.max(CAM.x + 18, Math.min(CAM.x + vw - 18, tx)), ey = Math.max(CAM.y + 18, Math.min(CAM.y + vh - 18, ty));
  const im = artIm('arrow', 0); if (!im) return;
  c.save(); c.translate(ex, ey); c.rotate(a - Math.PI / 2); c.globalAlpha = 0.75 + 0.25 * Math.sin(t / 200); c.imageSmoothingEnabled = false;
  c.drawImage(im, -8, -8, 16, 17); c.restore();
}
function drawWorld(t) {
  const c = ctx, now = performance.now();
  const X0 = C0 * TS, Y0 = R0 * TS;
  c.fillStyle = '#050907'; c.fillRect(X0 - 2000, Y0 - 2000, LW + 4000, LH + 4000);
  for (let r = R0; r < R0 + ROWS; r++) for (let q = C0; q < C0 + COLS; q++) drawTile(c, r, q, t);
  if (W.tapFx && now - W.tapFx.t < 400) {
    const k = (now - W.tapFx.t) / 400; c.save(); c.strokeStyle = '#e6f6ec'; c.globalAlpha = 1 - k; c.lineWidth = 1.5;
    c.strokeRect(W.tapFx.c * TS + 4 + k * 3, W.tapFx.r * TS + 4 + k * 3, 24 - k * 6, 24 - k * 6); c.restore();
  }
  const goal = !W.locked ? goalCell() : null, mk = W.marker || goal;
  if (mk && !(mk.r === P.r && mk.c === P.c)) {
    const m = mk, k = (t / 700) % 1;
    if (artIm('arrow', 0)) {
      c.save(); c.strokeStyle = '#ffbe5c'; c.globalAlpha = (1 - k) * 0.7; c.lineWidth = 1.5;
      c.beginPath(); c.ellipse(m.c * TS + 16, m.r * TS + 26, 6 + 8 * k, 2 + 3 * k, 0, 0, Math.PI * 2); c.stroke(); c.restore();
      drawPx(c, 'arrow', Math.floor(t / 300) % 2, m.c * TS + 16, m.r * TS + 20 + Math.round(Math.sin(t / 200) * 2), 4 / 3);
    } else {
    c.save(); c.strokeStyle = '#ffbe5c'; c.globalAlpha = 1 - k; c.lineWidth = 2;
    c.beginPath(); c.arc(m.c * TS + 16, m.r * TS + 16, 6 + 10 * k, 0, Math.PI * 2); c.stroke();
    c.globalAlpha = 1; c.fillStyle = '#ffbe5c'; c.fillRect(m.c * TS + 13, m.r * TS + 13, 6, 6);
    const by = m.r * TS - 2 + Math.sin(t / 200) * 2;
    c.beginPath(); c.moveTo(m.c * TS + 11, by); c.lineTo(m.c * TS + 21, by); c.lineTo(m.c * TS + 16, by + 6); c.closePath(); c.fill();
    c.restore();
    }
  }
  for (const b of W.bytes) {
    const y = b.r * TS + 10 + Math.sin(t / 300 + b.c) * 2;
    const bi = artIm('byte', 0);
    if (bi) { const sx = Math.abs(Math.cos(t / 400 + b.c + b.r)), w = Math.max(2, Math.round(10 * 4 / 3 * sx)) ; c.save(); c.imageSmoothingEnabled = false; c.drawImage(bi, Math.round(b.c * TS + 16 - w / 2), Math.round(y), w, 15); c.restore(); continue; }
    c.save(); c.shadowColor = '#ffbe5c'; c.shadowBlur = 8; c.fillStyle = '#ffbe5c';
    c.beginPath(); c.moveTo(b.c * TS + 16, y); c.lineTo(b.c * TS + 23, y + 7); c.lineTo(b.c * TS + 16, y + 14); c.lineTo(b.c * TS + 9, y + 7); c.closePath(); c.fill(); c.restore();
  }
  drawDecor(c, t);
  const objs = W.objs.filter(o => o.vis).sort((a, b) => a.r - b.r);
  for (const o of objs) drawObj(c, o, t);
  if (W.ironJoined || F.show) {
    const k = Math.min(1, (now - F.t0) / STEP_MS);
    const x = (F.fc + (F.c - F.fc) * k) * TS, y = (F.fr + (F.r - F.fr) * k) * TS + Math.sin(t / 250) * 2 - 3;
    drawIron(c, x + 1, y + 1, 30, t);
  }
  const k = Math.min(1, (now - P.t0) / STEP_MS);
  const px = (P.fc + (P.c - P.fc) * k) * TS, py = (P.fr + (P.r - P.fr) * k) * TS;
  W.pp = [px + 16, py + 16];
  if (S.cos && S.cos.kraktrail) { const tr = W.trail || (W.trail = []); const l = tr[tr.length - 1]; if (!l || Math.hypot(l[0] - W.pp[0], l[1] - W.pp[1]) > 8) tr.push([W.pp[0], W.pp[1] + 8, now, 'РСÐÑ?Ђ'[tr.length % 6]]);
    while (tr.length && now - tr[0][2] > 900) tr.shift(); c.save(); c.font = '700 9px "JetBrains Mono", monospace'; c.textAlign = 'center'; tr.forEach(([x, y, t0, ch]) => { c.globalAlpha = Math.max(0, 1 - (now - t0) / 900) * 0.8; c.fillStyle = '#d58cff'; c.fillText(ch, x, y); }); c.restore(); }
  { const ab = $('#atkBtn'), want = !!(W.mobs && W.mobs.length && IS_TOUCH && !W.locked && $('#panel').hidden && dlg.hidden); if (ab && ab.hidden === want) ab.hidden = !want; }
  if (W.mobs && W.mobs.length && typeof mobTick === 'function') mobTick(c, now);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(px + 16, py + 30, 10, 3, 0, 0, Math.PI * 2); c.fill();
  if (!W.blink) drawCursor(c, px, py, TS, t, W.ibeam > now, P.dir, P.moving);
  if (W.carry && typeof drawItemIcon === 'function') drawItemIcon(c, W.carry, px + 16, py - 10 + Math.sin(t / 200) * 1.5);
  if (W.carry2 && LEVEL === 'ware') { const it = SW_ITEMS[W.carry2], bx = px + 6, byy = py - 14 + Math.sin(t / 200) * 1.5; c.fillStyle = '#0b1410'; c.fillRect(bx, byy, 20, 16); c.fillStyle = '#b08a5a'; c.fillRect(bx + 1, byy + 1, 18, 14); c.fillStyle = it[1]; c.fillRect(bx + 4, byy + 3, 5, 5); c.fillRect(bx + 11, byy + 3, 5, 5); }
  // значки текущих заданий над объектами
  { const F2 = S.flags, B = { bit: !F2.quizDone && 'b_quiz', hut: F2.quizDone && !F2.codeDone && 'b_code', tele: F2.codeDone && !F2.typeDone && 'b_type', zav: 'b_fight' }, UP = { bit: -14, hut: -26, tele: -36, zav: -22 }, DX = { bit: 22 };
    for (const o of objs) { const b = B[o.id]; if (b && (o.id !== 'zav' || (o.alpha ?? 1) > 0.5)) drawPx(c, b, 0, o.c * TS + 16 + (DX[o.id] || 0), o.r * TS + UP[o.id] + (o.id === 'bit' ? 10 : 0) + Math.round(Math.sin(t / 260 + o.c) * 1.5), 4 / 3); } }
  if (mk) drawEdgeArrow(c, mk, t);
  // подписи: только у ближайшего объекта, мелко и спокойно
  const near = !W.locked && !P.moving && !dlgBusy ? nearObj() : null;
  for (const o of objs) { const L = LABELS[o.id], boss = o.id === 'zav' || o.id === 'opch'; if (!L || o === near || !boss || (o.id === 'zav' && (o.alpha ?? 1) <= 0.5)) continue; nameTag(c, L[0], o.c * TS + 16, o.r * TS + L[1], null, '#d9c6ff'); }
  if (near) {
    const L = LABELS[near.id], dy = L ? near.r * TS + L[1] : near.r * TS + ({ bit: -2, hut: -40, tele: -30, sign: -22, usb: -34, lamps: -20 }[near.id] ?? -2);
    nameTag(c, L ? L[0] : (isTouch ? 'нажми' : 'поговорить'), near.c * TS + 16, dy, isTouch ? null : 'E', near.id === 'zav' ? '#d9c6ff' : '#e6f6ec');
  }
  // пузырь-подсказка над героем
  if (W.tip && now - W.tip.t < 2400) pill(c, W.tip.text, px + 16, py - 4, '#e6f6ec', 'rgba(4,12,8,.86)', 8);
  W.fx = W.fx.filter(f => now - f.t < 700);
  for (const f of W.fx) {
    const kk = (now - f.t) / 700; c.save(); c.globalAlpha = 1 - kk;
    if (f.k === 'splash') { c.strokeStyle = '#6cc9ff'; c.lineWidth = 2; for (let i = 0; i < 2; i++) { c.beginPath(); c.arc(f.c * TS + 16, f.r * TS + 16, 4 + kk * 18 + i * 6, 0, Math.PI * 2); c.stroke(); } }
    else { c.fillStyle = '#ffbe5c'; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; c.fillRect(f.c * TS + 16 + Math.cos(a) * kk * 16, f.r * TS + 16 + Math.sin(a) * kk * 16, 2, 2); } }
    c.restore();
  }
  if (W.dark) screenFill(`rgba(20,0,40,${0.45 * W.dark})`);
  if (W.freeze > now) {
    screenFill('rgba(180,140,255,.12)');
    ctx.save(); ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.fillStyle = '#d9c6ff'; ctx.font = '600 14px "Pixelify Sans", "Golos Text", system-ui, sans-serif'; ctx.fillText('Программа не отвечает…', 14, VH - 16); ctx.restore();
  }
}
function hash(r, c) { return ((r * 73856093) ^ (c * 19349663)) >>> 0; }
const TIL = {}; for (const k in TILE_SRC) { const i = new Image(); i.src = TILE_SRC[k]; TIL[k] = i; }
const DIG = ['111101101101111', '110010010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001001010010', '111101111101111', '111101111001111'];
function tileIm(k) { const i = TIL[k]; return i && i.complete && i.naturalWidth ? i : null; }
function drawTileArt(c, r, q, t, x, y, ty, h) {
  if (LEVEL === 'archive' && hubIm('ar_fl0')) { if (ty === 'x') { tilePut(c, 'ar_w3', x, y); return darkWall(c, r, q, x, y, 0.15); } if (ty === 't' && (r === 2 || r === 10)) return tilePut(c, ['ar_w0', 'ar_w1', 'ar_w2'][q % 3], x, y); return tilePut(c, q === 10 ? 'ar_fl2' : h % 9 === 0 ? 'ar_fl1' : h % 13 === 0 ? 'ar_fl3' : 'ar_fl0', x, y); }
  if (LEVEL === 'archive' && hubIm('wn_sink_s') && (ty === 'x' || ty === 't')) { if (ty === 'x') { tilePut(c, 'wn_sink_s', x, y); return darkWall(c, r, q, x, y, 0.1); } tilePut(c, 'wn_book_s', x, y); return true; }
  if (LEVEL === 'archive') { LEVEL = 'lib'; try { return drawTileArt(c, r, q, t, x, y, ty, h); } finally { LEVEL = 'archive'; } }
  if (LEVEL === 'attic') return drawLevelTile(c, r, q, t, x, y, ty, h);
  if (LEVEL === 'hub') return drawHubTile(c, r, q, x, y, ty, h);
  if (LEVEL === 'street') return drawStreetTile(c, r, q, x, y, ty, h);
  if (LEVEL === 'logic') return drawLogicTile(c, r, q, x, y, ty, h);
  if (LEVEL === 'garden') return drawGardenTile(c, r, q, x, y, ty, h);
  if (LEVEL === 'boot') return drawBootTile(c, r, q, x, y, ty, h);
  if (LEVEL === 'ware') return drawWareTile(c, r, q, x, y, ty, h);
  if (LEVEL === 'cross') return drawCrossTile(c, r, q, x, y, ty, h);
  if (LEVEL === 'carousel' || LEVEL === 'post') return drawHubTile(c, r, q, x, y, ty, h);
  if (LEVEL === 'loopa') return drawLoopTile(c, r, q, x, y, ty, h);
  if (LEVEL === 'fnshop') return drawMetalTile(c, r, q, x, y, ty, h, 'rgba(60,120,200,.12)');
  if (LEVEL === 'lib' && hubIm('l2_par0')) { const P = k => tilePut(c, k, x, y); if (ty === 'x' && hubIm('wl_book')) { P('wl_book'); return darkWall(c, r, q, x, y, 0.12); } if (ty === 'x') { P('l2_par0'); c.fillStyle = '#1a0f09'; c.fillRect(x, y, TS, TS); const sh = hubIm(['l2_sh0', 'l2_sh1', 'l2_sh2'][h % 3]); if (sh) { c.imageSmoothingEnabled = false; c.drawImage(sh, x + 1, y, TS - 2, TS); } return darkWall(c, r, q, x, y, r === 0 ? 0.12 : 0.38); } P(q === 10 && r >= 3 ? 'l2_runner' : 'l2_par0'); if (ty === 't') tileSpr(c, 'l2_desk', x, y, 1.0); return true; }
  if (LEVEL === 'lib' && hubIm('li_h0')) { c.imageSmoothingEnabled = false; if (ty === 'x') { c.drawImage(hubIm('li_wall'), x, y, TS, TS); return true; } c.drawImage(hubIm(h % 11 === 0 ? 'li_p0' : 'li_h0'), x, y, TS, TS);
    if (ty === 't') { const im = hubIm(r === 9 ? 'li_desk' : ['li_shelf0', 'li_shelfB', 'li_shelfG'][h % 3]); const s = TS / Math.max(im.naturalWidth, im.naturalHeight) * 1.05; c.drawImage(im, Math.round(x + (TS - im.naturalWidth * s) / 2), Math.round(y + TS - im.naturalHeight * s), Math.round(im.naturalWidth * s), Math.round(im.naturalHeight * s)); } return true; }
  if (LEVEL === 'lib') { const im = hubIm(ty === 'x' ? (h % 3 ? 'a_wl0' : 'a_wl3') : ty === 't' ? 'a_crate' : (h % 9 === 0 ? 'a_fl1' : 'a_fl0')); if (!im) return false; c.imageSmoothingEnabled = false; c.drawImage(im, x, y, TS, TS); return true; }
  if (LEVEL === 'core' && hubIm('cr2_fl0')) { if (ty === 'x') { tilePut(c, 'cr2_w' + (h % 4), x, y); return darkWall(c, r, q, x, y, 0.3); } tilePut(c, h % 37 === 0 ? 'cr2_fl3' : h % 23 === 0 ? 'cr2_fl1' : 'cr2_fl0', x, y); c.fillStyle = 'rgba(8,10,14,.28)'; c.fillRect(x, y, TS, TS); return true; }
  if (LEVEL === 'core' && hubIm('c2_fla0')) return tilePut(c, ty === 'x' ? (hubIm('wl_sink') ? 'wl_sink' : 'c2_fla0') : hubIm('co2_fl0') ? (h % 7 === 0 ? 'co2_fl1' : 'co2_fl0') : (h % 29 === 0 ? 'c2_fla2' : 'c2_fla0'), x, y) && (ty !== 'x' || darkWall(c, r, q, x, y, hubIm('wl_sink') ? 0.15 : 0.8)) && (ty === 'x' || (c.fillStyle = 'rgba(12,6,24,.3)', c.fillRect(x, y, TS, TS), true));
  if (LEVEL === 'core') { const im = hubIm(ty === 'x' ? (h % 6 ? 'co_rad' : 'co_fan') : ['co_fl0', 'co_fl0', 'co_fl1', 'co_fl2'][h % 4]); if (!im) { const ok = drawBootTile(c, r, q, x, y, ty === 'x' ? 'x' : 'g', h); c.fillStyle = 'rgba(90,60,200,.25)'; c.fillRect(x, y, TS, TS); return ok; } c.imageSmoothingEnabled = false; c.drawImage(im, x, y, TS, TS); return true; }
  const put = k => { const i = tileIm(k); if (!i) return false; c.drawImage(i, x, y, TS, TS); return true; };
  c.imageSmoothingEnabled = false;
  if (ty === 'g' || ty === 't') {
    if (ty === 't' && h % 3 === 0) return put('chip');
    if (!put(h % 5 === 0 ? 'b1' : h % 7 === 1 ? 'b3' : 'b0')) return false;
    if (ty === 't' && drawPx(c, h % 3 === 1 ? 'cap' : 'res', 0, x + 16, y + (h % 3 === 1 ? 30 : 24), 4 / 3)) return true;
    if (ty === 't') {
      // конденсатор поверх платы
      c.fillStyle = '#8a8f96'; c.fillRect(x + 12, y + 26, 2, 4); c.fillRect(x + 19, y + 26, 2, 4);
      c.fillStyle = '#23406e'; c.fillRect(x + 8, y + 8, 16, 19);
      c.fillStyle = '#2f5794'; c.fillRect(x + 8, y + 8, 5, 19);
      c.fillStyle = '#c9d3e0'; c.fillRect(x + 19, y + 9, 3, 17);
      c.fillStyle = '#b8c2cf'; c.fillRect(x + 8, y + 5, 16, 4);
    }
    return true;
  }
  const f = Math.floor(t / 700 + (h % 3) * 0.3) % 2;
  const left = tile(r, q - 1) === 'g' || tile(r, q - 1) === 't', right = tile(r, q + 1) === 'g' || tile(r, q + 1) === 't';
  const swi = null;
  if (!put((left ? 'wl' : right ? 'wr' : 'w') + f)) return false;
  if (ty === 's') {
    const d = digit(r, q), safe = d === 0 || d === 1, im = swi ? null : tileIm(safe ? 'padG' : 'padR');
    if (im) { const k = TS / 24, w = im.naturalWidth * k, hh = im.naturalHeight * k; c.drawImage(im, Math.round(x + (TS - w) / 2), Math.round(y + (TS - hh) / 2), Math.round(w), Math.round(hh)); }
    const g = DIG[d], px = 2, ox = x + 13, oy = y + 10;
    c.fillStyle = safe ? '#a6ffc4' : '#ffb3b3';
    for (let i = 0; i < 15; i++) if (g[i] === '1') c.fillRect(ox + (i % 3) * px, oy + Math.floor(i / 3) * px, px, px);
  }
  return true;
}
function drawTile(c, r, q, t) {
  const x = q * TS, y = r * TS, ty = tile(r, q), h = hash(r, q);
  if (drawTileArt(c, r, q, t, x, y, ty, h)) return;
  if (ty === 'g' || ty === 't') {
    c.fillStyle = (r + q) % 2 ? '#0e2619' : '#0f281b'; c.fillRect(x, y, TS, TS);
    c.fillStyle = '#163a28';
    if (h % 3 === 0) c.fillRect(x, y + 11, TS, 1);
    if (h % 4 === 1) c.fillRect(x + 21, y, 1, TS);
    if (h % 7 === 2) { c.strokeStyle = '#b8913f'; c.lineWidth = 1; c.strokeRect(x + 6.5, y + 21.5, 3, 3); }
    if (ty === 't') {
      if (h % 2) {
        // конденсатор (вид сбоку): цилиндр с полоской и выводами
        c.fillStyle = '#8a8f96'; c.fillRect(x + 12, y + 26, 2, 4); c.fillRect(x + 19, y + 26, 2, 4);
        c.fillStyle = '#23406e'; c.fillRect(x + 8, y + 8, 16, 19);
        c.fillStyle = '#2f5794'; c.fillRect(x + 8, y + 8, 5, 19);
        c.fillStyle = '#c9d3e0'; c.fillRect(x + 19, y + 9, 3, 17);
        c.fillStyle = '#23406e'; c.fillRect(x + 20, y + 13, 1, 2); c.fillRect(x + 20, y + 19, 1, 2);
        c.fillStyle = '#b8c2cf'; c.fillRect(x + 8, y + 5, 16, 4);
        c.fillStyle = '#8a95a3'; c.fillRect(x + 15, y + 5, 2, 4); c.fillRect(x + 11, y + 6, 10, 1);
      } else {
        // микросхема с ножками
        c.fillStyle = '#9aa3ad'; for (let i = 0; i < 4; i++) { c.fillRect(x + 6, y + 9 + i * 4, 3, 2); c.fillRect(x + 23, y + 9 + i * 4, 3, 2); }
        c.fillStyle = '#17191f'; c.fillRect(x + 9, y + 7, 14, 18);
        c.fillStyle = '#2a2e38'; c.fillRect(x + 9, y + 7, 14, 2);
        c.fillStyle = '#4a5160'; c.fillRect(x + 11, y + 11, 2, 2);
      }
    }
  } else {
    c.fillStyle = '#071a2b'; c.fillRect(x, y, TS, TS);
    c.fillStyle = '#0f3150';
    const off = ((t / 90) + h % 32) % 32;
    c.fillRect(x + (off % 24), y + 8 + (h % 12), 6, 1);
    c.fillRect(x + ((off + 14) % 26), y + 22, 5, 1);
    if (ty === 's') {
      const d = digit(r, q);
      c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(x + 16, y + 21, 13, 7, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#3f4c22'; c.beginPath(); c.ellipse(x + 16, y + 18, 13, 10, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#62762f'; c.beginPath(); c.ellipse(x + 16, y + 15, 12, 8, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = d === 2 ? '#ff6b6b' : '#f6ecc0';
      c.font = '700 15px "JetBrains Mono", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(String(d), x + 16, y + 16); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    }
  }
}
function shadowAt(c, cx, cy, rx) { c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(cx, cy, rx, 3, 0, 0, Math.PI * 2); c.fill(); }
const FROGLETS = [[2.6, 10.1], [2.85, 10.5], [3.4, 10.15], [3.75, 10.55], [2.65, 12.15], [3.35, 12.45], [3.8, 12.05]];
const SMALL_DECO = [['wires', -1, -2], ['floppy', 9, -1], ['led', 3, -2], ['wires', 10, 15], ['led', -1, 15], ['floppy', 2, 16], ['led', 7, 16], ['wires', 1, 1], ['wires', 8, 3], ['wires', 0, 11], ['floppy', 5, 1], ['floppy', 8, 12], ['led', 1, 3], ['led', 6, 11], ['led', 7, 12]];
// «шины данных»: светящиеся дорожки с бегущими импульсами — внутри компьютера
const BUS = {};
function drawBus(c, t) {
  const B = BUS[LEVEL]; if (!B) return; const [col, rows, cols] = B, M = CUR_MAP;
  const free = (r, q) => M[r] && M[r][q] && M[r][q] !== 'x' && M[r][q] !== 't';
  c.save();
  for (const r of rows) for (let q = 1; q < 20; q++) if (free(r, q)) { const y = r * TS + TS - 3; c.globalAlpha = 0.35; c.fillStyle = col; c.fillRect(q * TS, y, TS, 2); }
  for (const q of cols) for (let r = 1; r < 12; r++) if (free(r, q)) { const x = q * TS + 15; c.globalAlpha = 0.35; c.fillStyle = col; c.fillRect(x, r * TS, 2, TS); }
  c.globalAlpha = 1; c.fillStyle = '#ffffff';
  rows.forEach((r, k) => { for (let n = 0; n < 3; n++) { const px = ((t / 6 + n * 220 + k * 90) % (19 * TS)) + TS, q = Math.floor(px / TS); if (free(r, q)) { c.fillStyle = col; c.fillRect(px - 6, r * TS + TS - 4, 10, 4); c.fillStyle = '#fff'; c.fillRect(px + 2, r * TS + TS - 4, 3, 4); } } });
  cols.forEach((q, k) => { for (let n = 0; n < 2; n++) { const py = ((t / 7 + n * 190 + k * 70) % (11 * TS)) + TS, r = Math.floor(py / TS); if (free(r, q)) { c.fillStyle = col; c.fillRect(q * TS + 14, py - 6, 4, 10); c.fillStyle = '#fff'; c.fillRect(q * TS + 14, py + 2, 4, 3); } } });
  c.restore();
}
function drawDecor(c, t) {
  if (BUS[LEVEL]) drawBus(c, t);
  drawPropFloor(c, t); drawPushFloor(c, t);
  if (LEVEL === 'hub') { drawHubDecor(c, t); return; }
  if (LEVEL === 'street') { drawStreetDecor(c, t); streetTick(t); return; }
  if (LEVEL === 'logic') { drawLogicDecor(c, t); return; }
  if (LEVEL === 'garden') { drawGardenDecor(c, t); gardenTick(t); return; }
  if (LEVEL === 'boot') { drawBootDecor(c, t); return; }
  if (LEVEL === 'ware' || LEVEL === 'cross' || LEVEL === 'post') return;
  if (LEVEL === 'carousel') { drawCarouselDecor(c, t); return; }
  if (LEVEL === 'loopa') { drawLoopDecor(c, t); return; }
  if (LEVEL === 'fnshop' || LEVEL === 'lib') return;
  if (LEVEL === 'archive') { drawArchDecor(c, t); return; }
  if (LEVEL === 'core') { drawCoreDecor(c, t); return; }
  if (LEVEL !== 'swamp') { drawLevelDecor(c, t); levelTick(t); return; }
  for (const [k, r, q] of SMALL_DECO) {
    const key = k === 'led' ? 'led' + (Math.floor(t / 900 + r + q) % 2) : k;
    drawPx(c, key, 0, q * TS + 10 + (r * 7 % 12), r * TS + 22 + (q * 5 % 8), 4 / 3);
  }
  // светлячки из 0 и 1 над водой
  for (let i = 0; i < 9; i++) {
    const fx = 5 * TS + ((i * 53 + t / 45) % (5 * TS)), fy = R0 * TS + (i * 97 + 20) % (ROWS * TS) + Math.sin(t / 700 + i) * 6;
    const g = DIG[i % 2]; c.save(); c.globalAlpha = 0.25 + 0.25 * Math.sin(t / 500 + i * 1.3); c.fillStyle = '#9fe6ff';
    for (let j = 0; j < 15; j++) if (g[j] === '1') c.fillRect(Math.round(fx) + (j % 3), Math.round(fy) + Math.floor(j / 3), 1, 1);
    c.restore();
  }
  if (W.objs.find(o => o.id === 'bit' && o.vis)) FROGLETS.forEach(([r, q], i) => {
    const hop = Math.floor(t / 260 + i * 1.7) % 7 === 0;
    drawPx(c, hop ? 'frog1' : 'frog0', 0, q * TS + 16, r * TS + 22 - (hop ? 3 : 0), 4 / 3);
  });
}
function drawObj(c, o, t) {
  if ((o.id === 'pbox' || o.id === 'psign') && drawPushObj(c, o, t)) return;
  if (drawPostObj(c, o, t)) return;
  if (drawStoryObj(c, o, t)) return;
  if (o.id === 'znote') return drawZNote(c, o, t);
  if (o.id === 'codeterm') return drawCodeTerm(c, o, t);
  if (o.id === 'secret') return drawSecret(c, o, t);
  if (o.id === 'blk') return; if (o.id === 'prop') { drawPropObj(c, o, t); return; }
  if (LEVEL !== 'swamp' && ((LEVEL === 'street' && drawStreetObj(c, o, t)) || (LEVEL === 'logic' && drawLogicObj(c, o, t)) || (LEVEL === 'garden' && drawGardenObj(c, o, t)) || (LEVEL === 'boot' && drawBootObj(c, o, t)) || (LEVEL === 'ware' && drawWareObj(c, o, t)) || (LEVEL === 'cross' && drawCrossObj(c, o, t)) || (LEVEL === 'carousel' && drawCarouselObj(c, o, t)) || (LEVEL === 'fnshop' && drawFnObj(c, o, t)) || (LEVEL === 'lib' && drawLibObj(c, o, t)) || (LEVEL === 'core' && drawCoreObj(c, o, t)) || (LEVEL === 'loopa' && drawLoopObj(c, o, t)) || drawLevelObj(c, o, t) || drawHubObj(c, o, t))) return;
  const x = o.c * TS, y = o.r * TS;
  if (o.id === 'term') {
    if (drawPx(c, 'term', 0, x + 16, y + 31, 4 / 3)) {
      if (Math.floor(t / 500) % 2) { c.fillStyle = '#5af28f'; c.fillRect(x + 7, y + 12, 3, 2); }
    } else drawSprite(c, 'term', x + 2, y + 2, 28, 28);
  }
  else if (o.id === 'bit') {
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(x + 16, y + 30, 13, 3, 0, 0, Math.PI * 2); c.fill();
    if (!drawPx(c, 'bit', Math.floor(t / 900) % 2, x + 16, y + 31, 4 / 3)) drawSprite(c, 'frog', x + 2, y + 6, 28, 22);
  } else if (o.id === 'hut' && drawPx(c, 'hut', 0, x + 16, y + 33, 4 / 3)) {
    c.fillStyle = '#a6ffc4'; c.font = '700 8px "JetBrains Mono", monospace'; c.textAlign = 'right'; c.fillText('0.', x + 22, y + 5); c.textAlign = 'left';
  } else if (o.id === 'hut') {
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x - 4, y + 30, 44, 3);
    c.fillStyle = '#2b2f36'; c.fillRect(x - 6, y - 14, 44, 46);
    c.fillStyle = '#3b6e8f'; c.fillRect(x - 6, y - 20, 44, 7);
    c.fillStyle = '#9fc68a'; c.fillRect(x - 1, y - 9, 34, 10);
    c.fillStyle = '#163023'; c.font = '700 9px "JetBrains Mono", monospace'; c.textAlign = 'right'; c.fillText('0.', x + 31, y - 1); c.textAlign = 'left';
    c.fillStyle = '#596173'; for (let i = 0; i < 3; i++) c.fillRect(x - 1 + i * 12, y + 5, 9, 7);
    c.fillStyle = '#ffbe5c'; c.fillRect(x + 11, y + 16, 10, 16);
  } else if (o.id === 'tele' && drawPx(c, 'tele', 0, x + 16, y + 32, 4 / 3)) {
  } else if (o.id === 'tele') {
    c.fillStyle = '#6b4a2b'; c.fillRect(x + 14, y - 12, 4, 44);
    c.fillStyle = '#4a3420'; c.fillRect(x + 4, y + 10, 24, 14);
    c.fillStyle = '#f1e6c8'; c.fillRect(x + 7, y + 13, 18, 4);
    c.strokeStyle = '#2a2a2a'; c.beginPath(); c.moveTo(x + 16, y - 10); c.lineTo(x + 40, y - 6); c.stroke();
  } else if (o.id === 'sign') { shadowAt(c, x + 16, y + 31, 9); drawPx(c, 'sign', 0, x + 16, y + 32, 4 / 3);
  } else if (o.id === 'usb') { shadowAt(c, x + 16, y + 31, 15); drawPx(c, S.scene === 'P07' || S.flags.prologueDone || CREATOR() ? 'usb1' : 'usb0', 0, x + 16, y + 32, 4 / 3);
  } else if (o.id === 'lamps') {
    const on = artIm('lampOn', 0), off = artIm('lampOff', 0); if (!on || !off) return;
    const k = 4 / 3, w = on.naturalWidth * k, h = on.naturalHeight * k, lx = Math.round(x + 16 - w / 2), ly = Math.round(y + 31 - h);
    const v = Math.floor(t / 1500) % 8;
    shadowAt(c, x + 16, y + 31, 18);
    c.save(); c.imageSmoothingEnabled = false; c.drawImage(on, lx, ly, Math.round(w), Math.round(h));
    for (let i = 0; i < 3; i++) if (!((v >> (2 - i)) & 1)) c.drawImage(off, 2, 2, 8, 8, Math.round(lx + (2 + i * 8) * k), Math.round(ly + 2 * k), Math.round(8 * k), Math.round(8 * k));
    const g = DIG[v]; c.fillStyle = '#ffd36b';
    for (let i = 0; i < 15; i++) if (g[i] === '1') c.fillRect(x + 13 + (i % 3) * 2, ly - 13 + Math.floor(i / 3) * 2, 2, 2);
    c.restore();
  } else if (o.id === 'zav') {
    const fl = Math.sin(t / 400) * 3;
    if (drawPx(c, 'zav', Math.floor(t / 500) % 2, x + 16, y + 31 + fl, 4 / 3, o.alpha ?? 1)) {
      for (let i = 0; i < 2; i++) { const a = t / 700 + i * Math.PI; drawPx(c, 'spark', Math.floor(t / 180 + i) % 3, x + 16 + Math.cos(a) * 22, y - 2 + fl + Math.sin(a) * 8, 4 / 3, (o.alpha ?? 1) * 0.9); }
      return;
    }
    c.save(); c.globalAlpha = o.alpha ?? 1;
    c.fillStyle = 'rgba(60,20,110,.85)'; c.beginPath(); c.moveTo(x + 16, y - 18 + fl); c.lineTo(x - 6, y + 32); c.lineTo(x + 38, y + 32); c.closePath(); c.fill();
    c.restore();
    drawSprite(c, 'zav', x - 2, y - 20 + fl, 36, 50, o.alpha);
  } else if (o.id === 'opch') {
    const bob = Math.round(Math.sin(t / 150) * 2);
    if (drawPx(c, 'opc', Math.floor(t / 300) % 2, x + 16, y + 30 + bob, 4 / 3)) {
      for (let i = 0; i < 3; i++) { const a = t / 600 + i * 2.094; drawPx(c, 'abc', i, x + 16 + Math.cos(a) * 18, y + 18 + Math.sin(a) * 10, 4 / 3); }
    } else drawSprite(c, 'blot', x + 3, y + 6, 26, 22);
  }
}

/* ================== Кабинет и карта мира ================== */
function drawClass(t) {
  const c = ctx, sc = artIm('classHi', 0) || artIm('classScene', 0);
  if (W.monday && artIm('classMorning', 0)) { const im = artIm('classMorning', 0), h = 320 * im.naturalHeight / im.naturalWidth; c.fillStyle = '#0b0a18'; c.fillRect(0, 0, 320, 166); c.imageSmoothingEnabled = im.naturalWidth > 320 * SCALE * DPR; c.imageSmoothingQuality = 'high'; c.drawImage(im, 0, Math.round((166 - h) / 2), 320, Math.round(h)); c.imageSmoothingEnabled = false; return; }
  if (sc) {
    c.imageSmoothingEnabled = SCALE * DPR * 320 < sc.naturalWidth; c.imageSmoothingQuality = 'high';
    c.fillStyle = '#12101f'; c.fillRect(0, 0, 320, 166); c.drawImage(sc, 0, 0, 320, 166); c.imageSmoothingEnabled = false;
    const fr = [198, 84, 16, 16]; W.flashRect = fr;
    const lit = W.onFlash && Math.floor(t / 400) % 2 === 0;
    drawPx(c, 'flash', lit ? 0 : 1, fr[0] + 8, fr[1] + 16, 4 / 3);
    if (W.onFlash) { const k = (t / 800) % 1; c.save(); c.strokeStyle = '#ffbe5c'; c.globalAlpha = 1 - k; c.lineWidth = 1.5; c.beginPath(); c.arc(fr[0] + 8, fr[1] + 8, 8 + 12 * k, 0, Math.PI * 2); c.stroke(); c.restore(); }
    if (W.vortex) {
      const e = performance.now() - W.vortex, i = Math.min(3, Math.floor(e / 320)), im = artIm('vortexHi', i) || artIm('vortex', i);
      if (im) { c.save(); c.globalAlpha = Math.min(1, e / 250); c.imageSmoothingEnabled = im.naturalWidth > 200 * SCALE * DPR; c.imageSmoothingQuality = 'high'; const vw = VW / SCALE, vh = VH / SCALE, vcx = CAM.x + vw / 2, vcy = CAM.y + vh / 2, sd = Math.max(vw, vh) * 1.12; c.fillStyle = '#071038'; c.fillRect(CAM.x - 2, CAM.y - 2, vw + 4, vh + 4); const ey = [[0.5, 0.45], [0.51, 0.44], [0.51, 0.47], [0.516, 0.512]][i] || [0.5, 0.5], ix = sd * ey[0], iy = sd * ey[1]; c.drawImage(im, Math.round(vcx - ix), Math.round(vcy - iy), Math.round(sd), Math.round(sd)); c.fillStyle = '#060b1e'; c.globalAlpha *= 1; c.restore(); }
    }
    if (W.whiteout) screenFill(`rgba(200,255,220,${W.whiteout})`);
    return;
  }
  c.fillStyle = '#14202a'; c.fillRect(0, 0, 320, 132);
  c.fillStyle = '#20170f'; c.fillRect(0, 132, 320, 48);
  c.fillStyle = '#0d151c'; c.fillRect(0, 130, 320, 3);
  const g = c.createLinearGradient(0, 20, 0, 70); g.addColorStop(0, '#3b2d5c'); g.addColorStop(1, '#f08a4b');
  c.fillStyle = g; c.fillRect(16, 20, 60, 50); c.fillStyle = '#0b1218'; c.fillRect(44, 20, 3, 50); c.fillRect(16, 44, 60, 3);
  c.strokeStyle = '#0b1218'; c.lineWidth = 3; c.strokeRect(16, 20, 60, 50);
  c.fillStyle = '#5a4630'; c.fillRect(92, 12, 136, 54); c.fillStyle = '#1d3a2a'; c.fillRect(96, 16, 128, 46);
  c.fillStyle = '#dfe8d8'; c.font = '8px "JetBrains Mono", monospace'; c.fillText('Д/З: перевести 42', 104, 34); c.fillText('в двоичную', 104, 46);
  c.fillStyle = '#5b3a22'; c.fillRect(60, 112, 210, 8); c.fillRect(66, 120, 6, 30); c.fillRect(258, 120, 6, 30);
  c.fillStyle = '#cfc6a8'; c.fillRect(110, 60, 66, 46); c.fillRect(134, 106, 18, 6);
  c.fillStyle = '#0c2a1a'; c.fillRect(116, 65, 54, 32);
  c.fillStyle = '#5af28f'; c.globalAlpha = .6; c.fillRect(120, 70, 30, 2); c.fillRect(120, 76, 22, 2);
  if (Math.floor(t / 500) % 2) c.fillRect(120, 82, 4, 6); c.globalAlpha = 1;
  c.fillStyle = '#ffe066'; c.fillRect(113, 98, 60, 7); c.fillStyle = '#3a2a00'; c.font = '5px "JetBrains Mono", monospace'; c.fillText('РАБОТАЕТ — НЕ ТРОГАЙ', 115, 103.5);
  c.save(); c.translate(180, 66); c.rotate(0.08); c.fillStyle = '#f4f1e6'; c.fillRect(0, 0, 26, 18); c.fillStyle = '#7a2020'; c.font = '5px "JetBrains Mono", monospace'; c.fillText('Списать', 3, 7); c.fillText('в пятницу', 2, 14); c.restore();
  c.fillStyle = '#bfb69a'; c.fillRect(212, 66, 30, 46); c.fillStyle = '#8c846c'; c.fillRect(216, 72, 22, 3); c.fillRect(216, 78, 22, 3);
  c.fillStyle = Math.floor(t / 700) % 2 ? '#5af28f' : '#2a6b44'; c.fillRect(234, 104, 3, 3);
  const fr = [220, 94, 12, 6]; W.flashRect = fr;
  if (W.onFlash) {
    c.save(); c.shadowColor = '#6cc9ff'; c.shadowBlur = 6 + 6 * Math.sin(t / 200); c.fillStyle = '#3d7bff'; c.fillRect(...fr); c.restore();
    const k = (t / 800) % 1; c.save(); c.strokeStyle = '#ffbe5c'; c.globalAlpha = 1 - k; c.lineWidth = 1.5; c.beginPath(); c.arc(226, 97, 6 + 12 * k, 0, Math.PI * 2); c.stroke(); c.restore();
  } else { c.fillStyle = '#3d7bff'; c.fillRect(...fr); }
  c.fillStyle = '#2a2a30'; c.fillRect(116, 108, 50, 4);
  c.fillStyle = '#7a4a2a'; c.fillRect(282, 112, 22, 20); c.fillStyle = '#2f8f45';
  for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(293 + Math.cos(i) * 8, 100 - i * 6, 9, 4, i * 0.6, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = '#3a4048'; c.fillRect(20, 96, 4, 36); c.save(); c.translate(22, 92); c.rotate(t / 300 * (W.fanOn ? 1 : 0.02));
  c.fillStyle = '#8fa0b0'; for (let i = 0; i < 3; i++) { c.rotate(Math.PI * 2 / 3); c.fillRect(0, -2, 10, 4); } c.restore();
  if (W.whiteout) screenFill(`rgba(200,255,220,${W.whiteout})`);
}
function drawMap(t) {
  const c = ctx, mp = artIm('worldMap2', 0) || artIm('worldMap', 0);
  if (mp) {
    c.imageSmoothingEnabled = mp.naturalWidth > 320 * SCALE * DPR; c.imageSmoothingQuality = 'high';
    c.fillStyle = '#070b0a'; c.fillRect(0, 0, 320, 180); c.drawImage(mp, 0, 0, 320, 180); c.imageSmoothingEnabled = false;
    const vh = Math.min(180, VH / SCALE), vw = Math.min(320, VW / SCALE), top = (180 - vh) / 2, left = (320 - vw) / 2;
    pill(c, 'КОМПЬЮТЕР В РАЗРЕЗЕ', left + 62, top + 14, '#5af28f', 'rgba(4,10,8,.85)', 7);
    const f = S.flags, Z = [['Двоичные болота · пройдено', 58, 160, true], ['Глава 1 · Загрузка', 66, 74, !!f.c1done], ['Глава 2 · Оперативка', 168, 128, !!f.c2done], ['Глава 3 · Ядро', 266, 86, !!f.c3done]];
    for (const [n, x, y, done] of Z) { pill(c, n, x, y, done ? '#04120a' : '#cfe3d6', done ? '#5af28f' : 'rgba(4,10,8,.82)', 7); if (!done) drawPx(c, 'm_lock', 0, x - n.length * 1.9 - 8, y + 4, 1); }
    drawPx(c, 'm_cur', 0, 70, 146 + Math.round(Math.sin(t / 250) * 2), 4 / 3);
    return;
  }
  c.fillStyle = '#070b0a'; c.fillRect(0, 0, 320, 200);
  c.fillStyle = '#5af28f'; c.font = '8px "Press Start 2P", monospace'; c.fillText('КОМПЬЮТЕР В РАЗРЕЗЕ', 14, 18);
  const zones = [['Глава 1 · Загрузка', 'BIOS, кодировки, логика', true], ['Глава 2 · Оперативка', 'программирование, алгоритмы', false], ['Глава 3 · Сеть и ядро', 'SQL, сети, Linux, защита', false]];
  zones.forEach((z, i) => {
    const y = 32 + i * 54;
    c.strokeStyle = z[2] ? `rgba(90,242,143,${0.6 + 0.4 * Math.sin(t / 300)})` : '#25402f'; c.lineWidth = 2;
    c.fillStyle = z[2] ? '#0f2a1c' : '#0d1310'; c.fillRect(14, y, 200, 42); c.strokeRect(14, y, 200, 42);
    c.fillStyle = z[2] ? '#ffbe5c' : '#5c7466'; c.font = '700 10px "Pixelify Sans", "Golos Text", system-ui, sans-serif'; c.fillText(z[0], 22, y + 17);
    c.fillStyle = z[2] ? '#e6f6ec' : '#4d6357'; c.font = '8px "Pixelify Sans", "Golos Text", system-ui, sans-serif'; c.fillText(z[1], 22, y + 32);
    if (!z[2]) { c.fillStyle = '#5c7466'; c.fillRect(194, y + 18, 10, 9); c.strokeStyle = '#5c7466'; c.beginPath(); c.arc(199, y + 18, 4, Math.PI, 0); c.stroke(); }
    if (i < 2) { c.fillStyle = '#25402f'; c.fillRect(112, y + 42, 4, 12); }
  });
  drawSprite(c, 'zav', 236, 60 + Math.sin(t / 500) * 4, 70, 90, 0.35 + 0.1 * Math.sin(t / 300));
}

function frame(t) {
  if (!cv.hidden && MODE !== 'none') {
    if (MODE === 'world') tick(performance.now());
    camUpdate(false); beginDraw();
    if (MODE === 'world') drawWorld(t);
    else if (MODE === 'class') drawClass(t);
    else if (MODE === 'map') drawMap(t);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* ================== Клавиатура, пасхалка, простой ================== */
const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
let kIdx = 0, lastInput = Date.now(), idleShown = false, panelKeys = null;
document.addEventListener('keydown', e => {
  lastInput = Date.now(); idleShown = false;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (MODE === 'world') {
    const kk = k === 'и' ? 'b' : k === 'ф' ? 'a' : k;
    kIdx = kk === KONAMI[kIdx] ? kIdx + 1 : (kk === KONAMI[0] ? 1 : 0);
    if (kIdx === KONAMI.length) { kIdx = 0; W.ibeam = performance.now() + 10000; award('konami'); toast('Утюжок', 'И что это дало? Ничего. Но красиво.'); }
  }
  const tag = (e.target.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea') return;
  if (k === 'Escape' && exitTask && $('#modal').hidden) { e.preventDefault(); askExit(); return; }
  if (!$('#modal').hidden) return;
  if (chooseKeys && /^[1-9]$/.test(k)) { e.preventDefault(); chooseKeys(k); return; }
  if (!dlg.hidden && dlgAdvance && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); if (!e.repeat) dlgAdvance(); return; }
  if (!$('#panel').hidden) { if (panelKeys && dlg.hidden) panelKeys(e, k); return; }
  const m = { ArrowUp: [-1, 0], w: [-1, 0], ц: [-1, 0], ArrowDown: [1, 0], s: [1, 0], ы: [1, 0], ArrowLeft: [0, -1], a: [0, -1], ф: [0, -1], ArrowRight: [0, 1], d: [0, 1], в: [0, 1] }[k];
  if (m && MODE === 'world') { e.preventDefault(); if (!HELD.includes(k)) HELD.push(k); if (W.path.length || W.pending) { W.path = []; W.pending = null; } if (!e.repeat) { if (P.moving) { W.queued = m; P.dir = m[1] > 0 ? 'right' : m[1] < 0 ? 'left' : m[0] > 0 ? 'down' : 'up'; } else keyStep(m[0], m[1]); } return; }
  if ((k === 'f' || k === 'а' || k === 'F' || k === 'А') && MODE === 'world' && W.mobs && W.mobs.length) { e.preventDefault(); shoot(); return; }
  if ((k === 'e' || k === 'у' || k === ' ' || k === 'Enter') && MODE === 'world') { e.preventDefault(); keyInteract(); }
});
document.addEventListener('pointerdown', () => { lastInput = Date.now(); idleShown = false; });
setInterval(() => {
  if (inGame && MODE === 'world' && !W.locked && !idleShown && Date.now() - lastInput > 120000) { idleShown = true; tip('Режим энергосбережения… ззз'); }
}, 5000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && inGame) { lastInput = Date.now(); } });

