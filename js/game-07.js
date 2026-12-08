'use strict';
/* ================== Глава 1 · L3 «Логические ворота» ================== */
const LOGIC_MAP = ["ennnnnnnnnnnnnnnnnnne", "eeehhheeehhheeehhheee", "egghhhggghhhggghhhgge", "eppppppppprpppppppppe", "egggggggggrggggggggge", "egggggggggrggggggggge", "egggggggggrggggggggge", "rrrrrrrrrrrrrrrrrrrre", "egggggggggrggggggggge", "efggggggggrggggggggfe", "efggggggggrgggggggkfe", "eeeeeeeeeeeeeeeeeeeee", "ennnnnnnnnnnnnnnnnnne"];
Object.assign(GLYPHS, {
  bAnd: { ch: '&', col: '#ffd36b' }, bOr: { ch: '1', col: '#8fd0ff' }, bNot: { ch: '!', col: '#ff9db0' }
});
Object.assign(WHO, {
  bAnd: { n: 'И Вентилев', sp: null, c: '#ffd36b' }, bOr: { n: 'ИЛИ Вентилев', sp: null, c: '#8fd0ff' }, bNot: { n: 'НЕ Вентилев', sp: null, c: '#ff9db0' }
});
Object.assign(ACH, {
  truthnear: ['Истина где-то рядом', 'Собрать все схемы с первой попытки'],
  nowandthen: ['И сейчас, И потом', 'Выиграть все три раунда «Истинного покера» с первого раза']
});
Object.assign(FILES, {
  boole: ['Джордж Буль', 'В 1854 году описал алгебру логики, где есть только «истина» и «ложь». Отсюда тип bool в языках программирования.'],
  truth: ['Таблицы истинности', 'И: 1 только если оба входа 1. ИЛИ: 1 если хотя бы один вход 1. НЕ: переворачивает 0 в 1 и 1 в 0. Исключающее ИЛИ: 1 если входы разные.']
});
const GATE_OPS = { 'И': (a, b) => a & b, 'ИЛИ': (a, b) => a | b, 'НЕ': a => 1 - a, '—': a => a };
// уровни схем: S — гнездо (ar 1/2), F — встроенный вентиль, строка — вход
const CIRC = [
  { n: 'Калитка', t: 'A = 1, B = 0. На выходе нужна 1.', root: { s: 1, ar: 2, k: ['A', 'B'] }, pal: { 'И': 1, 'ИЛИ': 1 }, rows: [[{ A: 1, B: 0 }, 1]],
    h: ['Какая операция даёт 1, когда хотя бы один вход равен 1?'] },
  { n: 'Упрямые ворота', t: 'A = 1, B = 0. На выходе уже стоит И, а нужна 1.', root: { f: 'И', k: ['A', { s: 1, ar: 1, k: ['B'] }] }, pal: { 'НЕ': 1 },
    rows: [[{ A: 1, B: 0 }, 1]], h: ['И даёт 1, только если с обеих сторон 1. Значит, B надо перевернуть.'] },
  { n: 'Сигнализация', t: 'A — «дверь открыта», B — «хозяин дома». Сирена воет, когда дверь открыта, а хозяина нет. Проверим все 4 случая.',
    root: { s: 1, ar: 2, k: ['A', { s: 2, ar: 1, k: ['B'] }] }, pal: { 'И': 1, 'ИЛИ': 1, 'НЕ': 1 },
    rows: [[{ A: 0, B: 0 }, 0], [{ A: 0, B: 1 }, 0], [{ A: 1, B: 0 }, 1], [{ A: 1, B: 1 }, 0]],
    h: ['Сирена: дверь открыта И хозяина НЕТ дома.', '«Хозяина нет» — это НЕ B.'], bad: (g) => g[1] === 'ИЛИ' ? { who: 'bAnd', text: 'Теперь сирена воет, когда хозяин просто сидит дома. Соседи не оценят.' } : null },
  { n: 'Спорщик', t: 'Ворота открываются, только когда A и B разные. Это исключающее ИЛИ. Все 4 случая.',
    root: { s: 1, ar: 2, k: [{ s: 2, ar: 2, k: ['A', 'B'] }, { s: 3, ar: 1, k: [{ s: 4, ar: 2, k: ['A', 'B'] }] }] }, pal: { 'И': 2, 'ИЛИ': 1, 'НЕ': 1 },
    rows: [[{ A: 0, B: 0 }, 0], [{ A: 0, B: 1 }, 1], [{ A: 1, B: 0 }, 1], [{ A: 1, B: 1 }, 0]],
    h: ['Нужно: «хотя бы один», но «не оба».', '«Хотя бы один» — это ИЛИ, «оба» — это И, «не» — это НЕ.', 'Утюжок ставит ИЛИ на нужное место.'],
    auto3: { 2: 'ИЛИ' }, bad: (g, rows) => rows.every(([e, x]) => evC(CIRC[3].root, g, e) === (e.A | e.B)) ? { who: 'bNot', text: 'Почти. Но когда оба согласны, ворота не должны открываться. Я против согласия.' } : null }];
function evC(n, g, env) {
  if (typeof n === 'string') return env[n];
  const v = n.k.map(k => evC(k, g, env)); if (v.some(x => x == null)) return null;
  const op = n.f || g[n.s]; if (!op) return null;
  if (n.ar === 2 || n.f === 'И' || n.f === 'ИЛИ') { if (op === 'НЕ' || op === '—') return null; return GATE_OPS[op](v[0], v[1]); }
  if (op === 'И' || op === 'ИЛИ') return null; return GATE_OPS[op](v[0]);
}
function circGame(cust) {
  return new Promise(resolve => {
    const levels = cust ? cust.levels : NOVICE() ? CIRC.slice(0, 3) : CIRC;
    let li = cust ? 0 : S.flags.c1circ || 0, g = {}, sel = null, hints = 0, firstTry = true, allFirst = true, ran = null;
    function layout(root) { // дерево → координаты
      const nodes = [], leaves = []; let leafN = 0;
      const depth = n => typeof n === 'string' ? 0 : 1 + Math.max(...n.k.map(depth));
      const D = depth(root);
      const walk = (n, d) => {
        if (typeof n === 'string') { const o = { n, x: 30, y: 0, leaf: true }; o.y = 40 + leafN++ * 62; leaves.push(o); nodes.push(o); return o; }
        const kids = n.k.map(k => walk(k, d + 1)); const o = { n, kids, x: 0, y: kids.reduce((a, k) => a + k.y, 0) / kids.length }; nodes.push(o); o.d = d; return o;
      };
      const r = walk(root, 0); nodes.filter(o => !o.leaf).forEach(o => { o.x = 120 + (D - 1 - o.d) * 130; });
      return { r, nodes, W: 120 + D * 130 + 90, H: 40 + leafN * 62 };
    }
    function render(msg) {
      const L = levels[li], { r, nodes, W: SW, H: SH } = layout(L.root), env = (ran && ran.row != null ? L.rows[ran.row][0] : L.rows[0][0]);
      const val = o => o.leaf ? env[o.n] : evC(o.n, g, env);
      const used = {}; Object.values(g).forEach(v => { if (v !== '—') used[v] = (used[v] || 0) + 1; });
      const wire = (x1, y1, x2, y2, v) => `<path d="M${x1} ${y1} H${(x1 + x2) / 2} V${y2} H${x2}" stroke="${v == null ? '#3a4a44' : v ? '#5af28f' : '#2a3b35'}" stroke-width="${v ? 4 : 3}" fill="none"/>`;
      let svg = '';
      nodes.filter(o => !o.leaf).forEach(o => o.kids.forEach((k, i) => { const ky = o.kids.length === 1 ? o.y : o.y - 14 + i * 28; svg += wire(k.leaf ? k.x + 26 : k.x + 30, k.y, o.x - 30, ky, val(k)); }));
      svg += wire(r.x + 30, r.y, SW - 60, r.y, val(r));
      nodes.forEach(o => {
        if (o.leaf) { const v = env[o.n]; svg += `<g><rect x="${o.x - 22}" y="${o.y - 18}" width="48" height="36" fill="#14251f" stroke="#2a4a3f" stroke-width="2"/><text x="${o.x - 4}" y="${o.y + 6}" class="cin">${o.n}</text><text x="${o.x + 14}" y="${o.y + 6}" class="cv ${v ? 'on' : ''}">${v}</text></g>`; return; }
        const op = o.n.f || g[o.n.s], slot = !o.n.f, s = sel === o.n.s && slot;
        const sym = op === 'И' ? '&amp;' : op === 'ИЛИ' ? '1' : op === 'НЕ' ? '1' : op === '—' ? '—' : '?';
        svg += `<g class="${slot ? 'cslot' : ''}" ${slot ? `data-s="${o.n.s}"` : ''}><rect x="${o.x - 30}" y="${o.y - 30}" width="60" height="60" fill="${op ? '#f2efe4' : '#0d1a16'}" stroke="${s ? '#ffd36b' : op ? '#0b1410' : '#5f7a70'}" stroke-width="3" ${op ? '' : 'stroke-dasharray="6 5"'}/>
          <text x="${o.x}" y="${o.y + 10}" class="csym ${op ? '' : 'q'}">${sym}</text>${op === 'НЕ' ? `<circle cx="${o.x + 34}" cy="${o.y}" r="5" fill="#f2efe4" stroke="#0b1410" stroke-width="2"/>` : ''}
          ${op ? `<text x="${o.x}" y="${o.y + 46}" class="clab">${op === '—' ? 'провод' : op}</text>` : `<text x="${o.x}" y="${o.y + 46}" class="clab">${o.n.ar === 1 ? '1 вход' : '2 входа'}</text>`}</g>`;
      });
      const ov = val(r);
      svg += `<g><rect x="${SW - 60}" y="${r.y - 26}" width="46" height="52" fill="${ov ? '#1b5a34' : '#2a1a1f'}" stroke="#0b1410" stroke-width="3"/><text x="${SW - 37}" y="${r.y + 8}" class="csym" style="fill:#fff">${ov == null ? '?' : ov}</text></g>`;
      const pal = Object.entries(L.pal).map(([op, n]) => `<button class="chip gch" data-op="${op}" type="button" ${sel == null ? 'disabled' : ''}>${op} <small>×${n - (used[op] || 0)}</small></button>`).join('');
      const table = L.rows.length > 1 || ran ? `<table class="ttab"><tr>${Object.keys(L.rows[0][0]).map(k => `<th>${k}</th>`).join('')}<th>нужно</th><th>вышло</th><th></th></tr>${L.rows.map(([e, x], i) => { const got = ran ? evC(L.root, g, e) : null; return `<tr class="${ran && ran.row === i ? 'cur' : ''}">${Object.values(e).map(v => `<td>${v}</td>`).join('')}<td>${x}</td><td>${got == null ? '·' : got}</td><td>${got == null ? '' : got === x ? '<b class="okc">✓</b>' : '<b class="badc">✗</b>'}</td></tr>`; }).join('')}</table>` : '';
      openPanel(`<div class="wrap">${cust && cust.head ? cust.head() : ''}<div class="phead"><h2>${esc(L.n)}</h2><span class="pchip">схема ${li + 1} из ${levels.length}</span></div>
        <p class="ctask">${esc(L.t)}</p>
        <div class="circ"><svg viewBox="0 0 ${SW} ${SH + 20}" width="100%" style="max-height:${Math.max(240, SH + 40)}px">${svg}</svg></div>
        <div class="cpal"><span class="small muted">${sel == null ? 'Нажми на пустое гнездо «?», потом выбери вентиль:' : 'Выбери вентиль для гнезда:'}</span>${pal}${sel != null && levels[li].root && findSlot(L.root, sel).ar === 1 ? '<button class="chip gch" data-op="—" type="button">провод</button>' : ''}${sel != null && g[sel] ? '<button class="chip gch" data-op="" type="button">убрать</button>' : ''}</div>
        ${table}<div id="cmsg">${msg || ''}</div>
        <div class="row"><button class="btn primary" id="cRun" type="button">⚡ Подать ток</button><button class="btn" id="cHint" type="button">Подсказка</button></div></div>`);
      document.querySelectorAll('.cslot').forEach(el => el.onclick = () => { sel = +el.dataset.s; ran = null; render(); });
      document.querySelectorAll('.gch').forEach(b => b.onclick = () => {
        const op = b.dataset.op; if (sel == null) return;
        if (!op) { delete g[sel]; sel = null; ran = null; render(); return; }
        const sl = findSlot(L.root, sel); if ((op === 'НЕ' || op === '—') !== (sl.ar === 1)) { render(`<div class="info badb"><p>${op === 'НЕ' || op === '—' ? 'У этого гнезда два входа. НЕ работает с одним.' : 'У этого гнезда один вход. И и ИЛИ нужны два.'}</p></div>`); return; }
        if (op !== '—' && (used[op] || 0) - (g[sel] === op ? 1 : 0) >= L.pal[op]) { render(`<div class="info badb"><p>Вентили «${op}» закончились.</p></div>`); return; }
        g[sel] = op; sel = null; ran = null; render();
      });
      $('#cHint').onclick = () => { const h = L.h[Math.min(hints, L.h.length - 1)]; hints++; if (L.auto3 && hints >= 3) Object.assign(g, L.auto3); render(`<div class="info tip"><p>${esc(h)}</p></div>`); };
      $('#cRun').onclick = run;
    }
    function findSlot(n, s) { if (typeof n === 'string') return null; if (n.s === s) return n; for (const k of n.k) { const f = findSlot(k, s); if (f) return f; } return null; }
    async function run() {
      const L = levels[li];
      const res = L.rows.map(([e, x]) => evC(L.root, g, e));
      if (res.some(v => v == null)) { render(`<div class="info badb"><p>Не все гнёзда заполнены. Ток дальше «?» не пойдёт.</p></div>`); return; }
      for (let i = 0; i < L.rows.length; i++) { ran = { row: i }; render(); await sleep(L.rows.length > 1 ? 420 : 700); if (!$('#cRun')) return; }
      const bad = L.rows.findIndex(([e, x], i) => res[i] !== x);
      if (bad < 0) {
        topic('logic', true); li++; if (!cust) { S.flags.c1circ = Math.max(S.flags.c1circ || 0, li); save(); } if (!firstTry) allFirst = false;
        if (cust && li >= levels.length) { resolve(true); return; }
        if (li >= levels.length) { panelKeys = null; gain(50, 30); if (allFirst) award('truthnear'); resolve(true); return; }
        firstTry = true; hints = 0; g = {}; sel = null; ran = null;
        render(`<div class="info good"><p><b>Замок щёлкнул!</b> ${li <= 3 ? 'Один из замков на воротах упал.' : ''} Следующая схема.</p></div>`);
        return;
      }
      firstTry = false; topic('logic', false);
      const extra = L.bad && L.bad(g, L.rows);
      render(`<div class="info badb"><p>Не прошёл тест №${bad + 1}: при ${Object.entries(L.rows[bad][0]).map(([k, v]) => `${k} = ${v}`).join(', ')} нужно ${L.rows[bad][1]}, а вышло ${res[bad]}.${extra ? `<br><b>${esc(WHO[extra.who].n)}:</b> ${esc(extra.text)}` : ''}</p></div>`);
      if (cust && cust.onErr) cust.onErr(); if (!NOVICE()) await hurt();
    }
    render();
  });
}
/* ---------- «Истинный покер» ---------- */
const POKER = [
  { who: 'bAnd', cond: 'И', cs: 'В выражении обязан быть И', v: { A: 1, B: 1, C: 0 }, goal: 1, hand: ['A', 'B', 'C', 'И', 'ИЛИ', 'НЕ'], bro: ['A', 'И', 'B'], bs: 2 },
  { who: 'bOr', cond: 'ИЛИ', cs: 'И обязан быть ИЛИ. Дружба!', v: { A: 0, B: 0, C: 1 }, goal: 0, hand: ['A', 'B', 'C', 'ИЛИ', 'НЕ', '1'], bro: ['A', 'ИЛИ', 'B'], bs: 2 },
  { who: 'bNot', cond: 'НЕ', cs: 'А я хочу, чтобы всё было через НЕ', v: { A: 1, B: 0 }, goal: 1, hand: ['A', 'B', 'И', 'ИЛИ', 'НЕ', 'ДМ'], bro: ['НЕ', 'B'], bs: 3 }];
function parseLogic(tokens, env) {
  let i = 0; const peek = () => tokens[i];
  const factor = () => { const t = tokens[i++]; if (t === 'НЕ') { const v = factor(); return v == null ? null : 1 - v; } if (t === '0' || t === '1') return +t; if (t in env) return env[t]; return null; };
  const term = () => { let v = factor(); while (v != null && peek() === 'И') { i++; const w = factor(); v = w == null ? null : v & w; } return v; };
  const expr = () => { let v = term(); while (v != null && peek() === 'ИЛИ') { i++; const w = term(); v = w == null ? null : v | w; } return v; };
  if (!tokens.length) return null; const v = expr(); return i === tokens.length ? v : null;
}
function pokerScore(tokens, R, dm) {
  const v = parseLogic(tokens, R.v); if (v == null) return { ok: false, why: 'Выражение не читается: проверь порядок карт.' };
  if (v !== R.goal) return { ok: false, why: `Получилось ${v}, а нужно ${R.goal}.` };
  if (!tokens.includes(R.cond) && !(dm && R.cond === 'НЕ')) return { ok: false, why: `Нарушено условие: ${R.cs.toLowerCase()}.` };
  if (dm) return { ok: true, v, sc: 5 };
  const ops = tokens.filter(t => /^[ABC01]$/.test(t)).length, nots = tokens.filter(t => t === 'НЕ').length;
  return { ok: true, v, sc: 2 + Math.max(0, ops - 2) + nots };
}
function pokerGame() {
  return new Promise(resolve => {
    let ri = 0, slot = [], hand = [...POKER[0].hand], dm = false, msg = '', lostAny = false;
    function deal() { slot = []; hand = [...POKER[ri].hand]; dm = false; }
    function render() {
      const R = POKER[ri], prev = NOVICE() && slot.length ? parseLogic(slot, R.v) : null;
      openPanel(`<div class="wrap">${npcHead(R.who, R.cs + '.')}
        <div class="phead"><h2>Истинный покер</h2><span class="pchip">раунд ${ri + 1} из 3</span></div>
        <div class="pk-task">${Object.entries(R.v).map(([k, v]) => `<span class="pk-v">${k} = <b>${v}</b></span>`).join('')}<span class="pk-v goal">нужно получить <b>${R.goal}</b></span></div>
        <div class="pk-row"><span class="small muted">Твоё выражение</span><div class="pk-slot">${slot.length ? slot.map((t, i) => `<button class="pk-card in" data-i="${i}" type="button">${esc(t)}</button>`).join('') : '<span class="muted">нажимай карты из руки</span>'}</div>${prev != null ? `<span class="pk-prev">= ${prev}</span>` : ''}</div>
        <div class="pk-row"><span class="small muted">Рука</span><div class="pk-hand">${hand.map((t, i) => `<button class="pk-card ${t === 'ДМ' ? 'dm' : /^[ABC01]$/.test(t) ? 'op' : 'fn'}" data-h="${i}" type="button">${t === 'ДМ' ? 'Де Морган' : esc(t)}</button>`).join('')}</div></div>
        <div id="pkmsg">${msg}</div>
        <div class="row"><button class="btn primary" id="pkGo" type="button">Вскрыться</button><button class="btn" id="pkClr" type="button">Собрать заново</button></div></div>`);
      document.querySelectorAll('#panel .npcpic').forEach(cv => portrait(cv, cv.dataset.who));
      document.querySelectorAll('.pk-card[data-h]').forEach(b => b.onclick = async () => {
        const t = hand[+b.dataset.h];
        if (t === 'ДМ') {
          msg = `<div class="info tip"><p><b>Карта «Де Морган»:</b> НЕ(A И B) равно…</p><div class="row">${['НЕ A ИЛИ НЕ B', 'НЕ A И НЕ B', 'A ИЛИ B'].map((o, i) => `<button class="btn dmo" data-k="${i}" type="button">${o}</button>`).join('')}</div></div>`;
          render(); const k = await new Promise(res => document.querySelectorAll('.dmo').forEach(x => x.onclick = () => res(+x.dataset.k)));
          if (k === 0) { slot = ['НЕ', 'A', 'ИЛИ', 'НЕ', 'B']; hand = []; dm = true; msg = '<div class="info good"><p>Закон де Моргана: когда НЕ заходит в скобки, И превращается в ИЛИ. «Неправда, что и дождь, и снег» = «либо нет дождя, либо нет снега».</p></div>'; }
          else { hand.splice(+b.dataset.h, 1); msg = '<div class="info badb"><p>Мимо. Когда НЕ заходит в скобки, И меняется на ИЛИ, а у каждой буквы появляется своё НЕ. Карта сгорела.</p></div>'; }
          render(); return;
        }
        slot.push(t); hand.splice(+b.dataset.h, 1); msg = ''; render();
      });
      document.querySelectorAll('.pk-card[data-i]').forEach(b => b.onclick = () => { if (dm) return; const t = slot.splice(+b.dataset.i, 1)[0]; hand.push(t); render(); });
      $('#pkClr').onclick = () => { deal(); msg = ''; render(); };
      $('#pkGo').onclick = async () => {
        const R = POKER[ri], s = pokerScore(slot, R, dm);
        const broLine = `${WHO[R.who].n} вскрывается: <b>${R.bro.join(' ')}</b> = ${R.goal}, ${R.bs} очка.`;
        if (!s.ok) { lostAny = true; topic('logic', false); msg = `<div class="info badb"><p>${esc(s.why)} 0 очков.<br>${broLine}</p></div>`; render(); if (!NOVICE()) await hurt(); return; }
        topic('logic', true);
        if (!NOVICE() && s.sc < R.bs) { lostAny = true; msg = `<div class="info badb"><p>Верно, но у тебя ${s.sc} очка, а ${broLine} Добавь операнд или НЕ — каждый даёт +1. Раунд переигрываем.</p></div>`; deal(); render(); return; }
        ri++;
        if (ri >= POKER.length) { panelKeys = null; gain(50, 30); if (!lostAny) award('nowandthen'); resolve(true); return; }
        msg = `<div class="info good"><p><b>Раунд твой!</b> У тебя ${s.sc} очка. ${broLine}</p></div>`; deal(); render();
      };
    }
    render();
  });
}
/* ---------- локация ---------- */
function drawLogicTile(c, r, q, x, y, ty, h) { const ok = drawHubTile(c, r, q, x, y, ty, h); const wk = null && LOGIC_WIRE_AT[r + ',' + q]; if (wk && hubIm(wk[0])) { const im = hubIm(wk[0]); c.save(); c.translate(x + 16, y + 16); c.rotate(wk[1] * Math.PI / 180); c.imageSmoothingEnabled = false; c.drawImage(im, -16, -16, 32, 32); c.restore(); } c.fillStyle = 'rgba(30,20,60,.22)'; c.fillRect(x, y, TS, TS); return ok; }
const LOGIC_WIRES = [[4, 1, 6, 4, 1], [10, 1, 6, 10, 0], [16, 1, 6, 16, 1], [2, 4, 18, 4, 0]];
const LOGIC_WIRE_AT = (() => { const m = {}; const run = (cells, on, rot) => cells.forEach(([r, q]) => { m[r + ',' + q] = [on ? 'lw_w_on' : 'lw_w_off', rot]; });
  run([[5, 2], [5, 3], [5, 5], [5, 6], [5, 7]], 1, 0); run([[5, 4]], 1, 0); run([[5, 12], [5, 13], [5, 14], [5, 15], [5, 17]], 0, 0); run([[4, 4], [6, 4]], 1, 90); run([[4, 16], [6, 16]], 1, 90); m['5,4'] = ['lw_w_cross', 0]; m['5,16'] = ['lw_w_cross', 0]; return m; })();
function drawLogicDecor(c, t) {

  // провода по земле: светятся — 1, тёмные — 0
  const wire = (x1, y1, x2, y2, on) => { c.strokeStyle = '#0b1410'; c.lineWidth = 5; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.strokeStyle = on ? `rgba(90,242,143,${0.7 + 0.3 * Math.sin(t / 200)})` : '#24302c'; c.lineWidth = 3; c.stroke(); };
  for (const [c1, r1, r2, c2, on] of [[4, 4, 7, 4, 1], [10, 3, 7, 10, 0], [16, 4, 7, 16, 1]]) wire(c1 * TS + 16, r1 * TS, c2 * TS + 16, r2 * TS, on);
  wire(2 * TS, 5 * TS + 16, 8 * TS, 5 * TS + 16, 1); wire(12 * TS, 5 * TS + 16, 18 * TS, 5 * TS + 16, 0);
}
const GATE_SYM = { gAnd: ['&amp;', 'И'], gOr: ['1', 'ИЛИ'], gNot: ['1', 'НЕ'] };
function drawLogicObj(c, o, t) {
  if (LEVEL !== 'logic') return false;
  const x = o.c * TS, y = o.r * TS, cx = x + 16, by = y + TS;
  if ((o.id === 'gAnd' || o.id === 'gOr' || o.id === 'gNot') && hubIm('lg_and')) {
    const k = { gAnd: 'lg_and', gOr: 'lg_or', gNot: 'lg_not' }[o.id], im = hubIm(k), sc = 1.25, w = im.naturalWidth * sc, h = im.naturalHeight * sc, L = cx - w / 2, T = by + 4 - h;
    drawH(c, k, cx, by + 4, sc); const open = (S.flags.c1circ || 0) > ['gAnd', 'gOr', 'gNot'].indexOf(o.id);
    if (hubIm('lg2_lmp1')) { drawH(c, { gAnd: 'lg2_and', gOr: 'lg2_or', gNot: 'lg2_not' }[o.id], cx - 46, by + 2, 1.1); drawH(c, open ? 'lg2_lmp1' : 'lg2_lmp0', cx + 46, by + 2, 1.1); }
    if (open) { c.fillStyle = `rgba(90,242,143,${0.35 + 0.15 * Math.sin(t / 300)})`; c.fillRect(L + w * 0.3, T + h * 0.42, w * 0.4, h * 0.5); }
    return true;
  }
  if (o.id === 'gAnd' || o.id === 'gOr' || o.id === 'gNot') {
    const L = cx - 46, T = by - 86, open = (S.flags.c1circ || 0) > ['gAnd', 'gOr', 'gNot'].indexOf(o.id);
    c.fillStyle = '#0b1410'; c.fillRect(L - 3, T - 3, 98, 92);
    c.fillStyle = '#d9d4c4'; c.fillRect(L, T, 92, 86); c.fillStyle = '#b8b2a0'; c.fillRect(L, T + 78, 92, 8);
    c.fillStyle = open ? '#16301f' : '#2a2f3a'; c.fillRect(L + 22, T + 30, 48, 56);
    if (!open) { c.fillStyle = '#5d6470'; for (let k = 0; k < 5; k++) c.fillRect(L + 26 + k * 9, T + 30, 3, 56); }
    else { c.fillStyle = `rgba(90,242,143,${0.25 + 0.15 * Math.sin(t / 300)})`; c.fillRect(L + 22, T + 30, 48, 56); }
    c.fillStyle = '#0b1410'; c.font = '800 22px "JetBrains Mono", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(o.id === 'gAnd' ? '&' : '1', cx, T + 16);
    if (o.id === 'gNot') { c.fillStyle = '#d9d4c4'; c.beginPath(); c.arc(L + 98, T + 50, 7, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#0b1410'; c.lineWidth = 3; c.stroke(); }
    if (!open) { // песочные часы-замок
      c.fillStyle = '#ffd36b'; c.beginPath(); c.moveTo(cx - 8, T + 50); c.lineTo(cx + 8, T + 50); c.lineTo(cx, T + 58); c.lineTo(cx + 8, T + 66); c.lineTo(cx - 8, T + 66); c.lineTo(cx, T + 58); c.fill(); c.strokeStyle = '#0b1410'; c.lineWidth = 2; c.stroke(); }
    c.textAlign = 'left'; return true;
  }
  if (o.id === 'boole' && hubIm('lb_books')) return drawH(c, 'lb_books', cx, by, 1.2);
  if (o.id === 'table' && hubIm('lp_table')) return drawH(c, 'lp_table', cx, by + 2, 1.35);
  if ((o.id === 'wire1' || o.id === 'wire0') && hubIm('wr_s1')) return drawH(c, o.id === 'wire1' ? 'wr_s1' : 'wr_s0', cx, by - 8, 1.33);
  if (o.id === 'boole') { c.fillStyle = '#0b1410'; c.fillRect(x + 4, y - 6, 24, 30); c.fillStyle = '#8a6a3a'; c.fillRect(x + 6, y - 4, 20, 26); c.fillStyle = '#d6cfbf'; c.fillRect(x + 9, y - 1, 14, 20); c.fillStyle = '#7d7466'; c.fillRect(x + 12, y + 2, 8, 9); c.fillStyle = '#f2efe4'; c.fillRect(x + 10, y + 7, 3, 6); c.fillRect(x + 19, y + 7, 3, 6); c.fillStyle = '#3a3f4a'; c.fillRect(x + 11, y + 12, 10, 7); c.fillStyle = '#5d4a2a'; c.fillRect(x + 14, y + 22, 4, 10); return true; }
  if (o.id === 'rules') return drawH(c, hubIm('lp_board') ? 'lp_board' : 'p_notice', cx, by, hubIm('lp_board') ? 1 : 1.1);
  if (o.id === 'lvA' || o.id === 'lvB' || o.id === 'lvC') return drawLogicLever(c, o, t);
  if (o.id === 'lgstash') return drawH(c, S.flags.lgDone ? 'a_chestO' : 'a_chestC', cx, by, 1.05);
  if (o.id === 'bench') return drawH(c, 'p_bench', cx, by - 2, 4 / 3);
  if (o.id === 'table') { c.fillStyle = '#0b1410'; c.fillRect(x - 10, y + 6, 52, 22); c.fillStyle = '#1f6a3f'; c.fillRect(x - 8, y + 8, 48, 16); c.fillStyle = '#5d3a1f'; c.fillRect(x - 6, y + 24, 4, 8); c.fillRect(x + 34, y + 24, 4, 8); for (let k = 0; k < 3; k++) { c.fillStyle = '#f2efe4'; c.fillRect(x + 2 + k * 10, y + 10, 7, 10); c.fillStyle = '#ff5a6e'; c.fillRect(x + 4 + k * 10, y + 13, 3, 3); } return true; }
  if (o.id === 'wire1' || o.id === 'wire0') { c.fillStyle = '#0b1410'; c.fillRect(x + 8, y + 18, 16, 10); c.fillStyle = o.id === 'wire1' ? `rgba(90,242,143,${0.7 + 0.3 * Math.sin(t / 150)})` : '#2a3b35'; c.fillRect(x + 10, y + 20, 12, 6); return true; }
  if (GLYPHS[o.id]) { if (drawChar(c, o.id, cx, by + 2, t, 1.25)) return true; return drawGlyph(c, o.id, cx, by, 24, t); }
  return false;
}
function l3Goal() {
  const f = S.flags, nC = NOVICE() ? 3 : 4;
  if (!f.c1l3in) { W.marker = { r: 3, c: 9 }; setHint('Поговори со стражами ворот — братьями Вентилевыми'); return; }
  if ((f.c1circ || 0) < nC) { W.marker = { r: 3, c: 9 }; setHint('Собери схемы, чтобы снять замки с ворот: подойди к И Вентилеву'); return; }
  if (!f.c1poker) { W.marker = { r: 9, c: 13 }; setHint('Братья ждут за карточным столом: «Истинный покер»'); return; }
  W.marker = { r: 7, c: 0 }; setHint('Ворота открыты! Возвращайся в Оперативку через запад');
}
async function brothersTalk() {
  const f = S.flags, nC = NOVICE() ? 3 : 4;
  if (!f.c1l3in) {
    await say([{ who: 'bAnd', text: 'Стоять. Пройдёт только тот, у кого ВСЁ в порядке. И пропуск, И лицо, И обувь.' },
      { who: 'bOr', text: 'Да ладно тебе. У меня проходит любой, у кого хоть что-нибудь есть. Хоть пропуск, хоть улыбка.' },
      { who: 'bNot', text: 'А я не согласен. С обоими. С чем бы то ни было.' },
      { who: 'iron', text: 'Зависон повесил на ворота замки. Они откроются, только если на выход схемы придёт единица. Братья, поможете?' },
      { who: 'bAnd', text: 'Поможем, если он докажет, что понимает нас. И меня, И их.' },
      { who: 'bNot', text: 'Я так не думаю.' }, { who: 'bOr', text: '(шёпотом) Это он так соглашается.' }]);
    f.c1l3in = true; save();
  }
  if ((f.c1circ || 0) < nC) { await withExit(circGame(), 'circ'); closePanel(); await say([{ who: 'bOr', text: 'Все замки сняты! Слушай, а сыграешь с нами? Мы тут тридцать лет играем в «Истинный покер». Состав игроков не меняется.' }, { who: 'bNot', text: 'Не соглашайся.' }, { who: 'bAnd', text: 'Он согласится. Стол — вон там, у дороги.' }]); l3Goal(); return; }
  if (!f.c1poker) return pokerTable();
  await say([{ who: 'bOr', text: 'Заходи ещё! Или не заходи. Или заходи. Любой вариант хорош!' }]);
}
async function pokerTable() {
  const f = S.flags;
  if (!f.c1l3in || (f.c1circ || 0) < (NOVICE() ? 3 : 4)) return say([{ who: 'iron', text: 'Карточный стол. Братья играют тут тридцать лет. Сначала ворота.' }]);
  if (f.c1poker) return say([{ who: 'iron', text: 'Колода сложена. Карта «Де Морган» теперь у нас.' }]);
  await say([{ who: 'bAnd', text: 'Правила. На столе значения A, B, C и цель. Собери из карт выражение, которое даёт цель, и выполни моё условие. Больше операндов и НЕ — больше очков.' }]);
  await withExit(pokerGame(), 'poker'); closePanel();
  f.c1poker = true; f.c1l3done = true; (S.items || (S.items = {})).demorgan = 1; save();
  await say([{ who: 'bAnd', text: 'Честная игра. И честная, И игра. Держи карту «Де Морган» — пригодится.' },
    { who: 'bNot', text: 'Не плохо. …Это комплимент, если что.' },
    { who: 'iron', text: 'Остался сад. И если я правильно слышу, там кто-то уже двадцать лет повторяет одно и то же.' }]);
  toast('Загрузка системы: ' + c1Load() + '%', 'Логические ворота пройдены', 'lvl'); l3Goal();
}
async function sceneC1L3() {
  enterLevel('logic'); placePlayer(7, 1, 7, 0); camUpdate(true);
  W.objs = [
    { id: 'gAnd', r: 2, c: 4, fp: [[1, 3], [1, 4], [1, 5], [2, 3], [2, 5]], vis: true, on: () => brothersTalk() },
    { id: 'gOr', r: 2, c: 10, fp: [[1, 9], [1, 10], [1, 11], [2, 9], [2, 11]], vis: true, on: () => brothersTalk() },
    { id: 'gNot', r: 2, c: 16, fp: [[1, 15], [1, 16], [1, 17], [2, 15], [2, 17]], vis: true, on: () => brothersTalk() },
    { id: 'bAnd', r: 3, c: 6, vis: true, on: () => brothersTalk() },
    { id: 'bOr', r: 3, c: 12, vis: true, on: () => brothersTalk() },
    { id: 'bNot', r: 3, c: 18, vis: true, on: () => brothersTalk() },
    { id: 'rules', r: 6, c: 2, vis: true, soft: () => true, on: async () => { await say([{ who: 'iron', text: 'Табличка «Правила прохода». И: 1, только если оба входа 1. ИЛИ: 1, если хоть один вход 1. НЕ: переворачивает.' }]); findFile('truth'); } },
    { id: 'boole', r: 5, c: 17, vis: true, soft: () => true, on: async () => { await say([{ who: 'iron', text: 'Старик с бакенбардами. Подпись: «Джордж Буль». Это он придумал, что всё на свете — либо истина, либо ложь.' }]); findFile('boole'); } },
    { id: 'bench', r: 9, c: 6, vis: true, soft: () => true, on: () => { if (W.benchUsed) return say([{ who: 'iron', text: 'Уже отдохнули. Истина И отдых = истина, но не бесконечно.' }]); W.benchUsed = true; S.hearts = Math.min(5, S.hearts + 1); save(); hud(); return say([{ who: 'iron', text: 'Утюжок садится: «Истина И отдых = истина». +1 сердце.' }]); } },
    { id: 'table', r: 9, c: 13, vis: true, on: () => pokerTable() },
    ...logicPuzzleObjs(),
    { id: 'wire1', r: 6, c: 5, vis: true, soft: () => true, on: () => say([{ who: 'sys', text: 'Вжух! 1' }, { who: 'iron', text: 'Ток есть. Не лизать.' }]) },
    { id: 'wire0', r: 6, c: 15, vis: true, soft: () => true, on: () => say([{ who: 'sys', text: '…' }, { who: 'iron', text: 'Ноль. Разговорчивый, как всегда.' }]) },
    ...[['p_lamp', 5, 2], ['p_lamp', 5, 18], ['p_lamp', 8, 8], ['p_lamp', 8, 12], ['p_plant', 2, 7], ['p_plant', 2, 13], ['p_barrel', 10, 3], ['p_signpost', 8, 1]].map(([spr, r, c]) => ({ id: 'deco', spr, r, c, vis: true }))];
  W.triggers = [{ repeat: true, test: (r, c) => c === 0 && r === 7, run: async () => { sceneHub('logic'); } }];
  W.bytes = S.flags.c1l3bytes ? [] : [{ r: 5, c: 7 }, { r: 10, c: 16 }, { r: 4, c: 13 }];
  W.onByte = () => { if (!W.bytes.length) S.flags.c1l3bytes = true; };
  checkpoint('C1-L3'); hud(); l3Goal();
}

