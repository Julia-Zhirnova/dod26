'use strict';
/* ================== Глава 1 · L4 «Сад блок-схем» ================== */
const GARDEN_MAP = ["ennnnnnnnnnnnnnnnnnne", "eeeeeeeeeeeeeeeeeeeee", "egggggggggSggggggggge", "egggggggggrggDWDgggge", "egggggWgggrggggggggge", "egggggggggrggggggggge", "rrrrrrrrrrYrrrrrrrrre", "eggrggggggrggggggrgge", "eggrgWDWDgrgDWDWgrgge", "eggrggggggrggggggrgge", "eggrrrrrrrYrrrrrrrgge", "eggggggggggggggggggge", "ennnnnnnnnnnnnnnnnnne"];
Object.assign(WHO, { poliv: { n: 'Поливалкин', sp: null, c: '#b8d0a0' }, nullp: { n: 'Нулевой Указатель', sp: null, c: '#c9a8ff' }, carrot: { n: 'Морковка', sp: null, c: '#ff9a4a' } });
Object.assign(ACH, { sheriff: ['Шериф Оперативки', 'Победить 10 врагов на карте'], loopexit: ['Выход из цикла есть', 'Починить полив без единого зависания'], deref: ['Разыменовано', 'Победить Нулевого Указателя'] });
Object.assign(FILES, {
  gost: ['Блок-схемы', 'Форма блоков стандартизована (ГОСТ 19.701-90): овал — начало и конец, прямоугольник — действие, ромб — условие.'],
  khwarizmi: ['Откуда слово «алгоритм»', 'От имени математика аль-Хорезми, жившего в IX веке. Его имя в латинских переводах звучало как Algoritmi.']
});
/* ---------- «Почини полив»: нажми гнездо, потом блок ---------- */
const FL_BLOCKS = {
  wake: ['r', 'Проснуться'], can: ['r', 'Взять лейку'], fill: ['r', 'Наполнить лейку водой'], go: ['r', 'Выйти в сад'], wcan: ['r', 'Полить лейку', 1],
  dry: ['d', 'Грядка сухая?'], full: ['d', 'Лейка полная?', 1], water: ['r', 'Полить грядку'], water2: ['r', 'Полить грядку ещё раз', 1],
  first: ['r', 'Встать у первой грядки'], has: ['d', 'Есть текущая грядка?'], cdry: ['d', 'Текущая грядка сухая?'], wcur: ['r', 'Полить текущую грядку'],
  next: ['r', 'Перейти к следующей грядке'], fdry: ['d', 'Первая грядка сухая?', 1], back: ['r', 'Вернуться к первой грядке', 1]
};
// схемы: узлы с координатами; s — гнездо (тип r/d), fix — готовый блок
const FLOWS = [
  { n: 'Утро садовника', t: 'Расставь утро Поливалкина по порядку. Один блок лишний.', blocks: ['go', 'wcan', 'wake', 'fill', 'can'],
    nodes: [{ id: 'S', o: 'Начало', x: 300, y: 30 }, { id: 1, s: 'r', x: 300, y: 95 }, { id: 2, s: 'r', x: 300, y: 160 }, { id: 3, s: 'r', x: 300, y: 225 }, { id: 4, s: 'r', x: 300, y: 290 }, { id: 'E', o: 'Конец', x: 300, y: 355 }],
    edges: [['S', 1], [1, 2], [2, 3], [3, 4], [4, 'E']], H: 390 },
  { n: 'Одна грядка', t: 'Полить грядку, только если она сухая. Есть лишний блок.', blocks: ['water2', 'dry', 'full', 'water'],
    nodes: [{ id: 'S', o: 'Начало', x: 300, y: 30 }, { id: 1, s: 'd', x: 300, y: 110 }, { id: 2, s: 'r', x: 460, y: 190 }, { id: 'E', o: 'Конец', x: 300, y: 270 }],
    edges: [['S', 1], [1, 2, 'да'], [1, 'E', 'нет'], [2, 'E']], H: 305 },
  { n: 'Весь сад', t: 'Главное: Поливалкин должен обойти все 6 грядок и полить только сухие. Зависон подсунул два лишних блока — они чуть фиолетовые.', blocks: ['wcur', 'fdry', 'next', 'has', 'back', 'cdry', 'first'],
    nodes: [{ id: 'S', o: 'Начало', x: 260, y: 26 }, { id: 1, s: 'r', x: 260, y: 86 }, { id: 2, s: 'd', x: 260, y: 160 }, { id: 'E', o: 'Конец', x: 470, y: 160 },
      { id: 3, s: 'd', x: 260, y: 245 }, { id: 4, s: 'r', x: 470, y: 245 }, { id: 5, s: 'r', x: 260, y: 330 }],
    edges: [['S', 1], [1, 2], [2, 'E', 'нет'], [2, 3, 'да'], [3, 4, 'да'], [3, 5, 'нет'], [4, 5, '', 'down'], [5, 2, '', 'loop']], H: 370 }];
const FLOW_OK = [{ 1: 'wake', 2: 'can', 3: 'fill', 4: 'go' }, { 1: 'dry', 2: 'water' }, { 1: 'first', 2: 'has', 3: 'cdry', 4: 'wcur', 5: 'next' }];
function runGarden(g) { // уровень 3: исполняем схему на 6 грядках
  const dry = [1, 0, 1, 1, 0, 1], wet = dry.map(d => 1 - d); let pos = null, steps = 0, node = 1, trace = [], off = false;
  const cond = id => { const b = g[id]; if (b === 'has') return pos != null && pos < 6; if (b === 'cdry') { if (pos == null || pos >= 6) { off = true; return false; } return !wet[pos]; } if (b === 'fdry') return !wet[0]; return false; };
  const act = id => { const b = g[id]; if (b === 'first' || b === 'back') pos = 0; else if (b === 'next') pos = (pos ?? 0) + 1; else if (b === 'wcur' || b === 'water') { if (pos == null || pos >= 6) off = true; else wet[pos] = 1; } };
  while (steps < 40) {
    steps++; trace.push({ node, pos, wet: [...wet] });
    if (node === 1) { act(1); node = 2; }
    else if (node === 2) { if (!cond(2)) { node = 'E'; break; } node = 3; }
    else if (node === 3) { node = cond(3) ? 4 : 5; }
    else if (node === 4) { act(4); node = 5; }
    else if (node === 5) { act(5); node = 2; }
    if (off) break;
  }
  return { end: node === 'E', wet, trace, off, pos, steps, allWet: wet.every(Boolean) };
}
function flowGame() {
  return new Promise(resolve => {
    let li = 0, g = {}, sel = null, hangs = 0, simT = null;
    const levels = FLOWS.map((f, i) => i === 2 && NOVICE() ? { ...f, blocks: f.blocks.filter(b => b !== 'fdry'), pre: { 1: 'first', 2: 'has' } } : f);
    function init() { g = { ...(levels[li].pre || {}) }; sel = null; }
    function svg(L, hi) {
      const N = Object.fromEntries(L.nodes.map(n => [n.id, n]));
      const shape = n => {
        const b = n.s ? g[n.id] : null, txt = n.o || (b ? FL_BLOCKS[b][1] : '?'), kind = n.o ? 'o' : n.s, on = hi === n.id, s = sel === n.id, fake = b && FL_BLOCKS[b][2] && li === 2;
        const fill = on ? '#ffd36b' : n.o ? '#2f5a4c' : b ? (fake ? '#d9c8ff' : '#f2efe4') : '#0d1a16', stroke = s ? '#ffd36b' : b || n.o ? '#0b1410' : '#5f7a70', dash = b || n.o ? '' : 'stroke-dasharray="6 5"';
        const w = 150, h = 44; let sh;
        if (kind === 'o') sh = `<rect x="${n.x - 60}" y="${n.y - 18}" width="120" height="36" rx="18" fill="${fill}" stroke="${stroke}" stroke-width="3"/>`;
        else if (kind === 'd') sh = `<polygon points="${n.x},${n.y - 30} ${n.x + 86},${n.y} ${n.x},${n.y + 30} ${n.x - 86},${n.y}" fill="${fill}" stroke="${stroke}" stroke-width="3" ${dash}/>`;
        else sh = `<rect x="${n.x - w / 2}" y="${n.y - h / 2}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="3" ${dash}/>`;
        if (HUB_ART.fc_rect) { const im = HUB_ART[kind === 'o' ? 'fc_oval' : kind === 'd' ? 'fc_dia' : 'fc_rect'], iw = kind === 'o' ? 128 : kind === 'd' ? 176 : 156, ih = kind === 'o' ? 58 : kind === 'd' ? 84 : 68, iy = kind === 'o' ? 26 : kind === 'd' ? 38 : 30;
          sh = `${on || s ? `<rect x="${n.x - iw / 2 - 4}" y="${n.y - iy - 4}" width="${iw + 8}" height="${ih + 8}" rx="8" fill="${on ? 'rgba(255,211,107,.35)' : 'none'}" stroke="#ffd36b" stroke-width="3"/>` : ''}<image href="${im}" x="${n.x - iw / 2}" y="${n.y - iy}" width="${iw}" height="${ih}" preserveAspectRatio="none" style="image-rendering:pixelated" opacity="${b || n.o ? 1 : 0.5}"/>${fake ? `<rect x="${n.x - iw / 2 + 8}" y="${n.y - iy + 6}" width="${iw - 16}" height="${ih * 0.55}" fill="rgba(180,140,255,.35)"/>` : ''}`; }
        const col = HUB_ART.fc_rect ? (b || n.o ? '#2a1a08' : '#ffd36b') : n.o ? '#eef6f1' : b || on ? '#0b1410' : '#ffd36b';
        const words = txt.length > 18 ? [txt.slice(0, txt.lastIndexOf(' ', 18)), txt.slice(txt.lastIndexOf(' ', 18) + 1)] : [txt];
        return `<g class="${n.s ? 'fslot' : ''}" ${n.s ? `data-s="${n.id}"` : ''}>${sh}${words.map((w2, k) => `<text x="${n.x}" y="${n.y + 5 + (k - (words.length - 1) / 2) * 15}" class="ftx" style="fill:${col}">${esc(w2)}</text>`).join('')}</g>`;
      };
      let out = `<defs><marker id="ar" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="${HUB_ART.fc_rect ? '#c08a4a' : '#8fb0a3'}"/></marker></defs>`;
      L.edges.forEach(([a, b, lab, loop]) => {
        const A = N[a], B = N[b]; let d;
        if (loop === 'down') d = `M${A.x} ${A.y + 22} V${B.y} H${B.x + 77}`;
        else if (loop) d = `M${A.x - 75} ${A.y} H${A.x - 170} V${B.y} H${B.x - 88}`;
        else if (A.x === B.x) d = `M${A.x} ${A.y + (A.s === 'd' ? 30 : 20)} V${B.y - (B.s === 'd' ? 30 : 20)}`;
        else d = `M${A.x + (B.x > A.x ? (A.s === 'd' ? 86 : 75) : -(A.s === 'd' ? 86 : 75))} ${A.y} H${B.x} V${B.y - (B.o ? 18 : B.s === 'd' ? 30 : 22)}`;
        out += HUB_ART.fc_rect ? `<path d="${d}" stroke="#2a1608" stroke-width="7" fill="none"/><path d="${d}" stroke="#a06a3a" stroke-width="4" fill="none" marker-end="url(#ar)"/>` : `<path d="${d}" stroke="#8fb0a3" stroke-width="2.5" fill="none" marker-end="url(#ar)"/>`;
        if (lab) { const lx = A.x === B.x ? A.x + 12 : (A.x + B.x) / 2, ly = A.x === B.x ? A.y + 46 : A.y - 8; out += `<text x="${lx}" y="${ly}" class="flab">${lab}</text>`; }
      });
      L.nodes.forEach(n => { out += shape(n); });
      return `<svg viewBox="0 0 600 ${L.H}" width="100%" style="max-height:${L.H + 20}px">${out}</svg>`;
    }
    function beds(state) { if (li !== 2) return ''; return `<div class="fbeds">${[0, 1, 2, 3, 4, 5].map(i => `<div class="fbed ${state.wet[i] ? 'w' : 'd'} ${state.pos === i ? 'here' : ''}">${state.pos === i ? '🤖' : ''}</div>`).join('')}</div>`; }
    function render(msg, state, hi) {
      const L = levels[li], used = Object.values(g);
      openPanel(`<div class="wrap"><div class="phead"><h2>${esc(L.n)}</h2><span class="pchip">схема ${li + 1} из ${levels.length}</span></div>
        <p class="ctask">${esc(L.t)}</p>
        <div class="flow">${svg(L, hi)}</div>${beds(state || { wet: [0, 1, 0, 0, 1, 0], pos: null })}
        <div class="cpal"><span class="small muted">${sel == null ? 'Нажми на пустое гнездо, потом выбери блок нужной формы:' : 'Выбери блок для гнезда:'}</span>
        ${L.blocks.map(b => `<button class="chip gch fblk ${FL_BLOCKS[b][0]} ${li === 2 && FL_BLOCKS[b][2] ? 'fake' : ''}" data-b="${b}" type="button" ${sel == null || used.includes(b) ? 'disabled' : ''}>${FL_BLOCKS[b][0] === 'd' ? '◇ ' : '▭ '}${esc(FL_BLOCKS[b][1])}</button>`).join('')}
        ${sel != null && g[sel] ? '<button class="chip gch" data-b="" type="button">убрать</button>' : ''}</div>
        <div id="fmsg2">${msg || ''}</div>
        <div class="row"><button class="btn primary" id="fRun" type="button">▶ Запустить Поливалкина</button></div></div>`);
      document.querySelectorAll('.fslot').forEach(el => el.onclick = () => { if (simT) return; sel = el.dataset.s; sel = isNaN(+sel) ? sel : +sel; if (levels[li].pre && levels[li].pre[sel]) { sel = null; return; } render(); });
      document.querySelectorAll('.fblk, .gch[data-b=""]').forEach(b => b.onclick = () => {
        if (sel == null) return; const k = b.dataset.b;
        if (!k) { delete g[sel]; sel = null; render(); return; }
        const slot = L.nodes.find(n => n.id === sel);
        if (FL_BLOCKS[k][0] !== slot.s) { render(`<div class="info badb"><p>${slot.s === 'd' ? 'Это гнездо — ромб, сюда нужен вопрос (условие).' : 'Это гнездо — прямоугольник, сюда нужно действие.'}</p></div>`); return; }
        g[sel] = k; sel = null; render();
      });
      $('#fRun').onclick = run;
    }
    async function run() {
      const L = levels[li], slots = L.nodes.filter(n => n.s).map(n => n.id);
      if (slots.some(s => !g[s])) { render('<div class="info badb"><p>Есть пустые гнёзда. Поливалкин не знает, что делать дальше.</p></div>'); return; }
      if (li < 2) {
        const ok = slots.every(s => g[s] === FLOW_OK[li][s]);
        if (ok) return pass();
        const bad = slots.find(s => g[s] !== FLOW_OK[li][s]);
        const why = Object.values(g).includes('wcan') ? 'Полить лейку. Рекурсия садоводства. Оставим на главу 2.' : Object.values(g).includes('water2') ? 'Полить ещё раз — это лишнее. Грядку достаточно полить один раз.' : Object.values(g).includes('full') ? 'Проверять надо грядку, а не лейку. Иначе польём и мокрую.' : `Порядок не тот: шаг ${bad} — «${FL_BLOCKS[g[bad]][1]}». Подумай, что идёт раньше.`;
        topic('algo', false); render(`<div class="info badb"><p><b>Утюжок:</b> ${esc(why)}</p></div>`); if (!NOVICE()) await hurt(); return;
      }
      const r = runGarden(g);
      for (const st of r.trace.slice(0, 40)) { render('', st, st.node); await sleep(140); if (!$('#fRun')) return; }
      if (r.end && r.allWet && !r.off) return pass();
      hangs++; topic('algo', false);
      const v = Object.values(g); let why;
      if (r.off) why = 'У цикла нет выхода. Поливалкин уехал поливать соседнюю материнскую плату.';
      else if (v.includes('back')) why = 'Этот блок всегда откатывает нас назад. До конца сада мы не дойдём никогда.';
      else if (!v.includes('next') || !r.end) why = 'В цикле должно что-то меняться, иначе условие никогда не станет ложным. Именно так застревают программы.';
      else if (v.includes('fdry')) why = 'Условие смотрит не на ту грядку. Проверять надо ту, у которой стоишь.';
      else why = 'Сухие грядки остались. Посмотри, где стоит «Полить текущую грядку».';
      render(`<div class="info badb"><p>${!r.end ? '<b>⌛ Зависание!</b> ' : ''}<b>Утюжок:</b> ${esc(why)}</p></div>`, r.trace[r.trace.length - 1]);
      if (!NOVICE()) await hurt();
    }
    function pass() {
      topic('algo', true); li++;
      if (li >= levels.length) { panelKeys = null; gain(50, 30); if (!hangs) award('loopexit'); resolve(true); return; }
      init(); render('<div class="info good"><p><b>Работает!</b> Следующая схема.</p></div>');
    }
    init(); render();
  });
}
/* ---------- «Лабиринт корней»: выбираешь двери, решаешь задачи ---------- */
const ROGUE_Q = [
  { q: 'x = 3; пока x < 20: x = x × 2. Чему равен x после цикла?', o: ['20', '24', '12', '48'], a: 1 },
  { q: 'x = 3; пока x < 20: x = x × 2. Сколько раз выполнилось тело цикла?', o: ['2', '3', '4', '24'], a: 1 },
  { q: 's = 0; для i от 1 до 5: s = s + i. Чему равно s?', o: ['5', '10', '15', '20'], a: 2 },
  { q: 'Черепаха: повтори 4 [вперёд 10, направо 90]. Какая фигура?', o: ['Квадрат', 'Треугольник', 'Линия', 'Круг'], a: 0 },
  { q: 'Черепаха: повтори 3 [вперёд 10, направо 120]. Какая фигура?', o: ['Квадрат', 'Равносторонний треугольник', 'Шестиугольник', 'Звезда'], a: 1 },
  { q: 'for i in range(2, 10, 3): print(i) — сколько чисел напечатается?', o: ['2', '3', '4', '8'], a: 1 },
  { q: 'x = 7. Если x > 10 — «большое», иначе если x > 5 — «среднее», иначе «малое». Что выведется?', o: ['большое', 'среднее', 'малое', 'ничего'], a: 1 },
  { q: 'Ищем 7 перебором в [4, 9, 7, 1]. Сколько сравнений понадобится?', o: ['1', '2', '3', '4'], a: 2 }];
const ROGUE_UP = { cache: ['Кэш', '+15 секунд ко всем таймерам'], gc: ['Сборщик мусора', 'Сразу +1 ♥'], dbg: ['Отладчик', 'Один раз убирает неверный вариант'], dbl: ['Двойной байт', 'Байты за комнаты ×2'], tc: ['try/catch', 'Первая ошибка не снимает сердце'] };
const ROOM_T = { task: ['?', 'Задача'], chest: ['▣', 'Сундук'], rest: ['☾', 'Привал'], bug: ['✸', 'Баг'] };
function rootsSkin() {
  if (!HUB_ART.rt_soil0 || document.getElementById('rootsCss')) return;
  const st = document.createElement('style'); st.id = 'rootsCss';
  st.textContent = `#panel.rootsBg .wrap{background:linear-gradient(rgba(10,8,6,.55),rgba(10,8,6,.68)),url(${HUB_ART.rt_soil0}) !important;background-size:auto,96px 96px !important;image-rendering:pixelated;border-image:url(${HUB_ART.rt_wall0}) 16 / 14px round}
  #panel.rootsBg .rg-door{background:url(${HUB_ART.rt_exit}) center 8px/64px 72px no-repeat,#2a1c12 !important;padding-top:86px;image-rendering:pixelated}
  #panel.rootsBg .rg-door[data-t=chest]{background:url(${HUB_ART.rt_chest}) center 14px/60px 60px no-repeat,#2a1c12 !important}
  #panel.rootsBg .rg-door[data-t=rest]{background:url(${HUB_ART.rt_shroom}) center 14px/60px 60px no-repeat,#2a1c12 !important}
  #panel.rootsBg .rg-door .rg-ic{display:none}`;
  document.head.appendChild(st);
}
function rogueGame() {
  rootsSkin(); setTimeout(() => { const p = $('#panel'); if (p) p.classList.add('rootsBg'); }, 0);
  return new Promise(resolve => {
    const FL = 2, RM = 2; let fl = 0, rm = 0, ups = {}, bytes = 0, pool = [...ROGUE_Q].sort(() => Math.random() - 0.5), qn = 0, timer = null;
    const pick = () => { const r = Math.random(); return r < 0.5 ? 'task' : r < 0.7 ? 'chest' : r < 0.85 ? 'bug' : 'rest'; };
    const mapLine = () => `<div class="rg-map">${[0, 1].map(f2 => `<span class="small muted">этаж ${f2 + 1}</span>${[0, 1].map(r2 => `<i class="${f2 < fl || (f2 === fl && r2 < rm) ? 'done' : f2 === fl && r2 === rm ? 'now' : ''}"></i>`).join('')}`).join('<b>→</b>')}<b>→</b><i class="boss ${fl >= FL ? 'now' : ''}">☠</i></div>`;
    const head = () => `${mapLine()}<div class="phead"><h2>Лабиринт корней</h2><span class="pchip">этаж ${fl + 1} из ${FL} · комната ${rm + 1} из ${RM}</span></div><div class="rg-ups">${Object.keys(ups).map(k => `<span class="pchip">${esc(ROGUE_UP[k][0])}</span>`).join('') || '<span class="small muted">Улучшений пока нет</span>'}<span class="pchip">◆ ${bytes}</span></div>`;
    function doors() {
      if (fl >= FL) return boss();
      let a = pick(), b = pick(); while (b === a) b = pick();
      openPanel(`<div class="wrap">${head()}<p class="ctask">Перед тобой две двери в корнях. Значок показывает, что за ними.</p>
        <div class="rg-doors">${[a, b].map(t => `<button class="rg-door" data-t="${t}" type="button"><span class="rg-ic">${ROOM_T[t][0]}</span><span>${ROOM_T[t][1]}</span></button>`).join('')}</div></div>`);
      document.querySelectorAll('.rg-door').forEach(d => d.onclick = () => room(d.dataset.t));
    }
    function nextRoom() { rm++; if (rm >= RM) { rm = 0; fl++; } doors(); }
    function room(t) {
      if (t === 'rest') { S.hearts = Math.min(5, S.hearts + 1); save(); hud(); openPanel(`<div class="wrap">${head()}<div class="info good"><p>Привал. +1 ♥. <b>Утюжок:</b> «Режим ожидания. Только без Зависона, пожалуйста».</p></div><div class="row"><button class="btn primary" id="rgNext" type="button">Дальше</button></div></div>`); $('#rgNext').onclick = nextRoom; return; }
      if (t === 'chest') {
        const opts = Object.keys(ROGUE_UP).filter(k => !ups[k]).sort(() => Math.random() - 0.5).slice(0, 3);
        openPanel(`<div class="wrap">${head()}<p class="ctask">Сундук! Возьми одно улучшение на этот заход.</p><div class="cards">${opts.map(k => `<button class="card" data-u="${k}" type="button"><span class="t">${esc(ROGUE_UP[k][0])}</span><span class="d">${esc(ROGUE_UP[k][1])}</span></button>`).join('')}</div></div>`);
        document.querySelectorAll('.card[data-u]').forEach(b => b.onclick = () => { const k = b.dataset.u; ups[k] = 1; if (k === 'gc') { S.hearts = Math.min(5, S.hearts + 1); save(); hud(); } toast('Улучшение: ' + ROGUE_UP[k][0], ROGUE_UP[k][1]); nextRoom(); });
        return;
      }
      task(t === 'bug');
    }
    function task(isBug) {
      const Q = pool[qn++ % pool.length]; let hidden = -1;
      const TL = Math.round((45 + (ups.cache ? 15 : 0)) * slowK()); let left = TL;
      const draw = (msg, locked) => {
        openPanel(`<div class="wrap">${head()}${isBug ? '<div class="info badb"><p><b>Вечный Червячок</b> выполз из корней: «Да-нет-да-нет-да! Не могу решить, а ты?»</p></div>' : ''}
          <div class="qcard"><div class="kicker">${isBug ? 'Баг' : 'Задача'} · ${left} с</div><h3>${esc(Q.q)}</h3><div class="timer"><i id="rgT" style="width:${left / TL * 100}%"></i></div></div>
          <div class="answers">${Q.o.map((o, i) => `<button class="btn" data-k="${i}" type="button" ${i === hidden || locked ? 'disabled' : ''}><span class="key">${i + 1}</span><span>${esc(o)}</span></button>`).join('')}</div>
          ${ups.dbg && hidden < 0 && !locked ? '<div class="row"><button class="btn" id="rgDbg" type="button">Отладчик: убрать неверный</button></div>' : ''}<div>${msg || ''}</div>
          ${locked ? '<div class="row"><button class="btn primary" id="rgNext" type="button">Дальше</button></div>' : ''}</div>`);
        if (locked) { $('#rgNext').onclick = nextRoom; return; }
        document.querySelectorAll('.answers .btn').forEach(b => b.onclick = () => answer(+b.dataset.k));
        if ($('#rgDbg')) $('#rgDbg').onclick = () => { hidden = Q.o.findIndex((o, i) => i !== Q.a); delete ups.dbg; draw(); };
        panelKeys = (e, k) => { if (/^[1-4]$/.test(k)) { e.preventDefault(); answer(+k - 1); } };
      };
      async function answer(k) {
        clearInterval(timer); panelKeys = null;
        if (k === Q.a) { const got = 10 * (ups.dbl ? 2 : 1); bytes += got; topic('algo', true); draw(`<div class="info good"><p><b>Верно!</b> +${got} байт.</p></div>`, true); return; }
        topic('algo', false);
        if (ups.tc) { delete ups.tc; draw(`<div class="info tip"><p><b>Исключение поймано!</b> Ответ: ${esc(Q.o[Q.a])}. Сердце цело.</p></div>`, true); return; }
        draw(`<div class="info badb"><p>${k < 0 ? 'Время вышло.' : 'Мимо.'} Правильно: <b>${esc(Q.o[Q.a])}</b>.</p></div>`, true); if (!NOVICE()) await hurt();
      }
      draw();
      timer = setInterval(() => { if (!$('#rgT')) { clearInterval(timer); return; } left--; $('#rgT').style.width = (left / TL * 100) + '%'; const kk = document.querySelector('.qcard .kicker'); if (kk) kk.textContent = `${isBug ? 'Баг' : 'Задача'} · ${left} с`; if (left <= 0) answer(-1); }, 1000);
    }
    async function boss() {
      openPanel(`<div class="wrap">${npcHead('nullp', 'Ты… указываешь… на меня? А я указываю… в никуда.')}<p class="ctask">Последняя комната. Нулевой Указатель охраняет ключ. Лови верные значения — каждое попадание «разыменовывает» его.</p><div class="row"><button class="btn primary" id="rgB" type="button">В бой!</button></div></div>`);
      document.querySelectorAll('#panel .npcpic').forEach(cv => portrait(cv, cv.dataset.who));
      await new Promise(r => { $('#rgB').onclick = r; });
      await clickFight({ who: 'nullp', name: 'Нулевой Указатель', topic: 'algo', rounds: [
        { ask: 'x = 3; пока x &lt; 20: x = x × 2. Лови, чему равен <b>x</b> в конце', good: '24', bad: ['20', '12', '48', '6', '3'], e: '3 → 6 → 12 → 24: на 24 условие x < 20 ложно, цикл кончился.' },
        { ask: 's = 0; для i от 1 до 5: s = s + i. Лови <b>s</b>', good: '15', bad: ['10', '5', '14', '16', '20'], e: '1 + 2 + 3 + 4 + 5 = 15.' }] });
      gain(Math.round(bytes / 2), bytes); award('deref'); resolve(true);
    }
    openPanel(`<div class="wrap"><div class="phead"><h2>Ты в Лабиринте корней</h2></div>
      <p class="ctask">Ты спустился под старое дерево. Здесь <b>2 этажа по 2 комнаты</b>, а в самом конце — Нулевой Указатель с ключом от Загрузочного сектора.</p>
      <div class="info"><p>В каждой комнате выбираешь одну из двух дверей. Значок на двери показывает, что за ней:</p>
      <p><b>?</b> задача на время (+10 байт) · <b>▣</b> сундук с улучшением · <b>✸</b> баг-задача · <b>☾</b> привал (+1 ♥)</p>
      <p class="small muted">Улучшения из сундуков действуют только до выхода из лабиринта.</p></div>${mapLine()}
      <div class="row"><button class="btn primary" id="rgGo" type="button">Спуститься</button></div></div>`);
    $('#rgGo').onclick = doors;
  });
}
/* ---------- карта сада ---------- */
const G_WALK = 'grY';
function gIm(k) { return hubIm('gd_' + k); }
function drawRot(c, im, x, y, deg) { c.save(); c.translate(x + TS / 2, y + TS / 2); c.rotate(deg * Math.PI / 180); c.imageSmoothingEnabled = false; c.drawImage(im, -TS / 2, -TS / 2, TS, TS); c.restore(); }
function drawGardenTile(c, r, q, x, y, ty, h) {
  const put = k => { const im = gIm(k); if (!im) return false; c.imageSmoothingEnabled = false; c.drawImage(im, x, y, TS, TS); return true; };
  const fixed = S.flags.c1flow;
  const hp = k => { const im = hubIm(k); if (!im) return false; c.imageSmoothingEnabled = false; c.drawImage(im, x, y, TS, TS); return true; };
  if (ty === 'g') return hp(h % 3 ? 't_lw0' : 't_lw1');
  if (ty === 'e') return hp('t_hedge');
  if (ty === 'n') return hp('t_fence');
  if (ty === 'S') return put('start');
  if (ty === 'Y') return put('diamond');
  if ((ty === 'W' || ty === 'D') && hubIm('gd_bedS')) { hp(h % 3 ? 't_lw0' : 't_lw1'); const im = hubIm(fixed ? 'gd_bedS' : ty === 'W' ? 'gd_bedW' : 'gd_bedD'); c.drawImage(im, x, y, TS, TS); return true; }
  if (ty === 'W') return put(fixed ? 'bed' : 'flood');
  if (ty === 'D') return put(fixed ? 'bed' : 'dry');
  if (ty === 'r') {
    const pathy = (a, b) => 'rYS'.includes(tile(a, b)) || (b < C0);
    const N = pathy(r - 1, q), Sx = pathy(r + 1, q), E = pathy(r, q + 1), Wx = pathy(r, q - 1), n = N + Sx + E + Wx;
    if (n >= 3) return put('cross');
    const p = gIm('path'), cr = gIm('corner'); if (!p) return false;
    if ((N || Sx) && !(E || Wx)) { c.imageSmoothingEnabled = false; c.drawImage(p, x, y, TS, TS); return true; }
    if ((E || Wx) && !(N || Sx)) { drawRot(c, p, x, y, 90); return true; }
    // угол: картинка соединяет восток и юг
    const deg = E && Sx ? 0 : Sx && Wx ? 90 : Wx && N ? 180 : 270; drawRot(c, cr, x, y, deg); return true;
  }
  return hp('t_lw0');
}
const POLIV_RING = [[3, 5], [3, 6], [3, 7], [4, 7], [5, 7], [5, 6], [5, 5], [4, 5]];
function gardenTick(t) {
  const pv = W.objs.find(o => o.id === 'poliv'); if (!pv || S.flags.c1flow || W.locked || dlgBusy) return;
  if (t - (W.pvT || 0) < 700) return; W.pvT = t;
  W.pvI = ((W.pvI || 0) + 1) % POLIV_RING.length; const [r, c] = POLIV_RING[W.pvI];
  if ((r === P.r && c === P.c) || (r === F.r && c === F.c)) return;
  pv.fr = pv.r; pv.fc = pv.c; pv.r = r; pv.c = c; pv.t0 = performance.now();
}
function drawGardenDecor(c, t) { drawGardenMark(c, t); drawH(c, 'p_puddle', 13 * TS + 16, 5 * TS + 24, 1); }
function drawGardenObj(c, o, t) {
  if (LEVEL !== 'garden') return false;
  const x = o.c * TS, y = o.r * TS, cx = x + 16, by = y + TS;
  if (o.id === 'poliv') {
    let px = x, py = y; if (o.t0 != null && o.fr != null) { const k = Math.min(1, (performance.now() - o.t0) / 500); px = (o.fc + (o.c - o.fc) * k) * TS; py = (o.fr + (o.r - o.fr) * k) * TS; }
    if (!S.flags.c1flow && Math.floor(t / 300) % 2) { c.fillStyle = 'rgba(120,180,255,.6)'; c.fillRect(6 * TS + 8, 4 * TS + 4 + (t / 30) % 20, 2, 4); c.fillRect(6 * TS + 20, 4 * TS + 8 + (t / 25) % 18, 2, 4); }
    return drawChar(c, 'poliv', px + 16, py + TS + 2, t, 4 / 3, S.flags.c1flow ? undefined : Math.floor(t / 400) % 2);
  }
  if (o.id === 'roots' && hubIm('p_gateO')) { const cx2 = x + 16, by2 = y + TS;
    c.save(); c.globalCompositeOperation = 'lighter'; const gl = c.createRadialGradient(cx2, by2 - 18, 2, cx2, by2 - 18, 40); gl.addColorStop(0, `rgba(255,211,107,${(0.18 + 0.1 * Math.sin(t / 400)).toFixed(2)})`); gl.addColorStop(1, 'rgba(255,211,107,0)'); c.fillStyle = gl; c.fillRect(cx2 - 40, by2 - 60, 80, 80); c.restore();
    drawH(c, 't_hedge', cx2 - 34, by2, 1.4); drawH(c, 't_hedge', cx2 + 34, by2, 1.4); drawH(c, 'p_gateO', cx2, by2 + 2, 1.5); return true; }
  if (o.id === 'roots') {
    const R = (a, b, w, h, col) => { c.fillStyle = col; c.fillRect(x + a, y + b, w, h); };
    R(-20, -54, 72, 40, '#0b1410'); R(-18, -52, 68, 36, '#2f5a33'); R(-12, -60, 56, 14, '#0b1410'); R(-10, -58, 52, 12, '#3f7a42'); R(-14, -46, 20, 8, '#4f8f50'); R(14, -50, 18, 6, '#4f8f50');
    R(8, -18, 16, 40, '#0b1410'); R(10, -18, 12, 38, '#6b4a2b'); R(12, -18, 3, 38, '#8a6a44');
    R(-6, 18, 14, 4, '#6b4a2b'); R(24, 18, 14, 4, '#6b4a2b'); R(-10, 20, 6, 3, '#6b4a2b'); R(36, 20, 6, 3, '#6b4a2b');
    R(9, 6, 14, 14, '#0b1410'); R(11, 8, 10, 12, '#050806');
    const k = 0.5 + 0.5 * Math.sin(t / 400); c.fillStyle = `rgba(255,211,107,${(0.15 + 0.2 * k).toFixed(2)})`; c.fillRect(x + 11, y + 8, 10, 12);
    c.save(); c.font = '800 8px "Rubik", sans-serif'; c.textAlign = 'center'; c.fillStyle = '#0b1410'; c.fillRect(x - 14, y + 24, 60, 11); c.fillStyle = '#ffd36b'; c.fillText('ВХОД В ЛАБИРИНТ', x + 16, y + 32); c.restore();
    return true;
  }
  if (o.id === 'gost' && hubIm('p_notice')) return drawH(c, 'p_notice', x + 16, y + TS, 1);
  if (o.id === 'gnote' && hubIm('p_signpost')) return drawH(c, 'p_signpost', x + 16, y + TS, 1);
  if (o.id === 'gost') { const im = gIm('sign'); if (im) { c.imageSmoothingEnabled = false; c.drawImage(im, x, y - 4, TS, TS); } return true; }
  if (o.id === 'gnote') { c.fillStyle = '#0b1410'; c.fillRect(x + 14, y + 8, 4, 22); c.fillRect(x + 5, y + 2, 22, 14); c.fillStyle = '#6b4a2b'; c.fillRect(x + 15, y + 8, 2, 21); c.fillStyle = '#f2efe4'; c.fillRect(x + 6, y + 3, 20, 12); c.fillStyle = '#7d8a99'; for (let k = 0; k < 3; k++) c.fillRect(x + 8, y + 5 + k * 3, 14 - k * 3, 1); if (!S.flags.gdDone) { c.fillStyle = '#ffd36b'; c.fillRect(x + 22, y + 1, 3, 3); } return true; }
  if (o.id === 'stone' && hubIm('gd_stone')) return drawH(c, 'gd_stone', x + 16, y + TS, 1.1);
  if (o.id === 'stone') { c.fillStyle = '#0b1410'; c.fillRect(x + 4, y + 10, 24, 18); c.fillStyle = '#6f7480'; c.fillRect(x + 6, y + 12, 20, 14); c.fillStyle = '#8a909c'; c.fillRect(x + 6, y + 12, 20, 3); c.fillStyle = '#3a3f4a'; for (let k = 0; k < 3; k++) c.fillRect(x + 9, y + 17 + k * 3, 14 - k * 3, 1); return true; }
  if (o.id === 'carrot' && drawChar(c, 'carrot', x + 16, y + TS + 2, t, 1.1)) return true;
  if (o.id === 'carrot') { c.fillStyle = '#0b1410'; c.fillRect(x + 9, y + 6, 14, 22); c.fillStyle = '#ff8a3d'; c.fillRect(x + 11, y + 10, 10, 16); c.fillStyle = '#ffb36b'; c.fillRect(x + 12, y + 11, 3, 10); c.fillStyle = '#3f9e5a'; c.fillRect(x + 12, y + 2, 3, 8); c.fillRect(x + 17, y, 3, 10); return true; }
  return false;
}
function l4Goal() {
  const f = S.flags;
  if (!f.c1l4in) { W.marker = { r: 4, c: 8 }; setHint('Найди садовника Поливалкина: он кружит у грядки на северо-западе'); return; }
  if (!f.c1flow) { W.marker = { r: 4, c: 8 }; setHint('Почини алгоритм Поливалкина: подойди к нему'); return; }
  if (!f.c1rogue) { W.marker = { r: 9, c: 18 }; setHint('Спустись в Лабиринт корней у старого дерева на юго-востоке'); return; }
  W.marker = { r: 6, c: 0 }; setHint('Ключ у нас! Возвращайся в Оперативку через запад');
}
async function talkPoliv() {
  const f = S.flags;
  if (!f.c1l4in) {
    await say([{ who: 'poliv', emo: 2, text: 'Полить грядку. Грядка сухая? Не знаю. Полить грядку. Грядка сухая? Не знаю. Полить…' }, { who: 'iron', text: 'Поливалкин! Эй! …Не слышит. Он в цикле.' }]);
    const k = await choose(['Выдернуть его из розетки', 'Посмотреть его алгоритм']);
    await say(k === 0 ? [{ who: 'iron', text: 'Он работает от солнечной батареи. И вообще, перезагрузка не чинит ошибку в алгоритме. Он просто застрянет снова. Давай посмотрим код.' }] : [{ who: 'iron', text: 'Вот это подход настоящего инженера.' }]);
    await say([{ who: 'iron', text: 'Зависон перемешал блоки его алгоритма. Проверка не той грядки, и нет перехода к следующей. Расставь их правильно.' }]);
    f.c1l4in = true; save();
  }
  if (!f.c1flow) {
    await withExit(flowGame(), 'flow'); closePanel(); f.c1flow = true; save();
    W.objs.push({ id: 'carrot', r: 4, c: 6, vis: true, soft: () => true, on: () => stageSay('carrot', [{ who: 'carrot', text: 'Наконец-то тишина. И сухость. Обожаю сухость.' }]) });
    await say([{ who: 'poliv', emo: 1, text: 'Полить грядку. Следующая… Следующая! У меня есть СЛЕДУЮЩАЯ! Спасибо! Двадцать лет я видел только эту морковку.' },
      { who: 'carrot', text: 'Я тоже тебя видела. И скучать не буду.' },
      { who: 'poliv', text: 'Только беда: пока я крутился, корни старого дерева переплелись в лабиринт. Там внизу ключ от Загрузочного сектора. И живёт кто-то страшный. С пустыми глазами.' },
      { who: 'iron', text: 'Пустые глаза… Наверное, Нулевой Указатель. Указывает в никуда. Тем и страшен.' }]);
    l4Goal(); return;
  }
  if (f.c1rogue && storyStage() !== 'c1') return stageSay('poliv', []);
  await say([{ who: 'poliv', emo: 1, text: f.c1rogue ? 'Если что — возвращайтесь. Если не что — тоже возвращайтесь. Видите, у меня теперь есть ветка «иначе»!' : 'Лабиринт — у старого дерева. Осторожнее там.' }]);
}
async function enterRoots() {
  const f = S.flags;
  if (!f.c1flow) return say([{ who: 'iron', text: 'Корни старого дерева уходят под землю. Сначала поможем Поливалкину — он знает, что там.' }]);
  if (f.c1rogue) return say([{ who: 'iron', text: 'Лабиринт пройден. Ключ у нас, Нулевой Указатель — в null.' }]);
  await withExit(rogueGame(), 'rogue'); closePanel();
  f.c1rogue = true; f.c1l4done = true; (S.items || (S.items = {})).bootkey = 1; save();
  await say([{ who: 'nullp', emo: 2, text: 'Я… указываю… на… null…' },
    { who: 'iron', text: 'Ключ у нас. Внизу — Загрузочный сектор. И что-то мне подсказывает, что там нас ждут кракозябры. Все сразу.' }]);
  toast('Загрузка системы: ' + c1Load() + '%', 'Сад блок-схем пройден · Ключ Загрузочного сектора', 'lvl'); l4Goal();
}
async function sceneC1L4() {
  enterLevel('garden'); placePlayer(6, 1, 6, 0); camUpdate(true); W.pvI = 0;
  W.objs = [
    { id: 'poliv', r: 3, c: 5, fr: 3, fc: 5, t0: 0, vis: true, on: () => talkPoliv() },
    { id: 'roots', r: 9, c: 18, vis: true, on: () => enterRoots() },
    { id: 'gost', r: 2, c: 13, vis: true, soft: () => true, on: async () => { await say([{ who: 'iron', text: 'Табличка «ГОСТ 19.701-90». Овал — начало и конец, прямоугольник — действие, ромб — условие.' }]); findFile('gost'); } },
    { id: 'stone', r: 2, c: 6, vis: true, soft: () => true, on: async () => { await say([{ who: 'iron', text: 'Камень с надписью «аль-Хорезми». Из его имени и получилось слово «алгоритм».' }]); findFile('khwarizmi'); } },
    { id: 'flood', r: 8, c: 5, vis: true, soft: () => true, on: () => say(S.flags.c1flow ? [{ who: 'iron', text: 'Грядка в порядке. Полита ровно один раз.' }] : [{ who: 'sys', text: 'Буль.' }, { who: 'iron', text: 'Грядку полили 1 048 576 раз. Это 2 в двадцатой. Я посчитал, потому что утюги любят степени двойки.' }]) },
    { id: 'dryb', r: 8, c: 6, vis: true, soft: () => true, on: () => say(S.flags.c1flow ? [{ who: 'iron', text: 'Цветок ожил.' }] : [{ who: 'sys', text: 'Понурый цветок: «Водички… У него цикл не доходит до меня…»' }]) },
    ...gardenPuzzleObjs(),
    { id: 'puddle', r: 5, c: 13, vis: true, soft: () => true, on: () => say([{ who: 'iron', text: 'Вода и утюг. Не лучшее сочетание. Обойдём.' }]) },
    ...[['p_lamp', 5, 4], ['p_lamp', 5, 16], ['p_bench', 9, 8], ['p_plant', 2, 3], ['p_barrel', 11, 2], ['p_basket', 11, 15]].map(([spr, r, c]) => ({ id: 'deco', spr, r, c, vis: true }))];
  if (S.flags.c1flow) W.objs.push({ id: 'carrot', r: 4, c: 6, vis: true, soft: () => true, on: () => stageSay('carrot', [{ who: 'carrot', text: 'Наконец-то тишина. И сухость.' }]) });
  W.triggers = [{ repeat: true, test: (r, c) => c === 0 && r === 6, run: async () => { sceneHub('garden'); } }];
  W.mobs = spawnMobs('worm', [[11, 8], [7, 14], [9, 12]]);
  addProps([['gd_green', 3, 8, { w: 3 }], ['gd_well', 3, 15, { w: 2 }], ['gd_crow', 4, 12], ['gd_comp', 11, 4], ['gd_barrow', 11, 12], ['gd_tools', 4, 2], ['gd_seed0', 10, 13, { flat: 1 }], ['gd_seed1', 10, 14, { flat: 1 }], ['gd_seed2', 4, 18, { flat: 1 }]]);
  W.bytes = S.flags.c1l4bytes ? [] : [{ r: 7, c: 9 }, { r: 11, c: 9 }, { r: 3, c: 17 }];
  W.onByte = () => { if (!W.bytes.length) S.flags.c1l4bytes = true; };
  checkpoint('C1-L4'); hud(); l4Goal();
}

/* ================== Бои прямо на карте: стрельба битами ================== */
// Враги бродят по локации и бегут к Курсору. F (или кнопка ⚡ на телефоне) — выстрел битом туда, куда смотришь.
const MOB_KIND = {
  none: { n: 'Пустое значение', hp: 2, sp: 38, see: 4, steal: 0, xp: 5, bytes: 3 },
  thief: { n: 'Байтокрад', hp: 3, sp: 52, see: 5, steal: 5, xp: 6, bytes: 4 },
  worm: { n: 'Вечный Червячок', hp: 2, sp: 30, see: 4, steal: 0, xp: 4, bytes: 3 }
};
function spawnMobs(kind, spots) { return spots.map(([r, c], i) => ({ kind, i, home: [r, c], x: c * TS + 16, y: r * TS + 16, hp: MOB_KIND[kind].hp, tx: null, ty: null, hitT: 0, dead: 0, stolen: 0, dir: 1 })); }
function mobFree(x, y) { const r = Math.floor(y / TS), c = Math.floor(x / TS); return (r === P.r && c === P.c) || walkable(r, c); }
const IS_TOUCH = matchMedia('(pointer: coarse)').matches;
let lastShot = 0;
document.addEventListener('DOMContentLoaded', () => {});
setTimeout(() => { const ab = $('#atkBtn'); if (ab) ab.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); shoot(); }); }, 0);
function shoot() {
  if (MODE !== 'world' || W.locked || dlgBusy || !$('#panel').hidden || !W.mobs || !W.mobs.length) return;
  const now = performance.now(); if (now - lastShot < 330) return; lastShot = now;
  const d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[P.dir || 'right'];
  const [px, py] = W.pp || [P.c * TS + 16, P.r * TS + 16];
  sfx('shoot');
  (W.shots || (W.shots = [])).push({ x: px + d[0] * 10, y: py + d[1] * 10, vx: d[0] * 280, vy: d[1] * 280, t: now, ch: Math.random() < 0.5 ? '0' : '1' });
}
function mobTick(c, now) {
  const dt = Math.min(0.05, (now - (W.mobT || now)) / 1000); W.mobT = now;
  const paused = W.locked || dlgBusy || !$('#panel').hidden;
  const [px, py] = W.pp || [0, 0];
  if (!paused && !S.flags.combatTip && W.mobs.some(m => !m.dead && Math.hypot(m.x - px, m.y - py) < 5 * TS)) {
    S.flags.combatTip = true; save();
    cut(() => say([{ who: 'iron', text: `${MOB_KIND[W.mobs[0].kind].n}! Стреляй битами: клавиша F${matchMedia('(pointer: coarse)').matches ? ' или кнопка ⚡ внизу справа' : ''}. Бит летит туда, куда ты смотришь.` }]));
  }
  for (const m of W.mobs) {
    const K = MOB_KIND[m.kind];
    if (m.dead) { if (!paused && now - m.dead > 45000) { m.dead = 0; m.hp = K.hp; m.x = m.home[1] * TS + 16; m.y = m.home[0] * TS + 16; } continue; }
    if (!paused) {
      const dx = px - m.x, dy = py - m.y, dist = Math.hypot(dx, dy);
      let vx = 0, vy = 0;
      if (dist < K.see * TS) { vx = dx / dist; vy = dy / dist; }
      else { if (m.tx == null || Math.hypot(m.tx - m.x, m.ty - m.y) < 6 || Math.random() < 0.004) { m.tx = m.home[1] * TS + 16 + (Math.random() - 0.5) * 4 * TS; m.ty = m.home[0] * TS + 16 + (Math.random() - 0.5) * 3 * TS; }
        const ex = m.tx - m.x, ey = m.ty - m.y, ed = Math.hypot(ex, ey) || 1; vx = ex / ed * 0.6; vy = ey / ed * 0.6; }
      const sp = K.sp * (now - m.hitT < 250 ? -1.5 : 1) * dt;
      if (mobFree(m.x + vx * sp, m.y)) m.x += vx * sp; else m.tx = null;
      if (mobFree(m.x, m.y + vy * sp)) m.y += vy * sp; else m.tx = null;
      if (Math.abs(vx) > 0.1) m.dir = vx > 0 ? 1 : -1;
      // касание
      if (dist < 20 && now > (W.iframe || 0)) {
        W.iframe = now + 1400; m.hitT = now;
        if (K.steal && S.bytes > 0) { const st = Math.min(S.bytes, K.steal); S.bytes -= st; m.stolen += st; save(); hud(); toast(`${K.n} стащил ${st} байт!`, 'Догони и верни'); }
        if (!NOVICE() || !K.steal) hurt();
      }
    }
  }
  // выстрелы
  if (W.shots) {
    for (const s of W.shots) {
      if (!paused) { s.x += s.vx * dt; s.y += s.vy * dt; }
      if (!mobFree(s.x, s.y) || now - s.t > 900) { s.gone = true; continue; }
      for (const m of W.mobs) {
        if (m.dead || Math.hypot(m.x - s.x, m.y - s.y) > 16) continue;
        s.gone = true; m.hp--; m.hitT = now; sfx('hit'); (W.pops || (W.pops = [])).push({ x: m.x, y: m.y - 10, t: now, txt: '-1' });
        if (m.hp <= 0) { const K = MOB_KIND[m.kind]; m.dead = now; const back = m.stolen; m.stolen = 0; gain(K.xp, K.bytes + back); W.pops.push({ x: m.x, y: m.y - 22, t: now, txt: back ? `+${K.bytes + back} ◆ вернул!` : `+${K.bytes} ◆` }); S.flags.mobKills = (S.flags.mobKills || 0) + 1; if (S.flags.mobKills === 10) award('sheriff'); }
        break;
      }
    }
    W.shots = W.shots.filter(s => !s.gone);
  }
  // рисуем
  for (const m of W.mobs) {
    if (m.dead) continue;
    const flash = now - m.hitT < 140, bob = Math.sin(now / 150 + m.i) * 1.5;
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(m.x, m.y + 13, 10, 3, 0, 0, Math.PI * 2); c.fill();
    if (m.kind === 'worm' && hubIm('ps_bug0')) { const pk = LEVEL === 'garden' ? (W.mobs.indexOf(m) % 2 ? 'ps_weed' : 'ps_bug') : hubIm('ps2_bug0') ? (W.mobs.indexOf(m) % 2 ? 'ps2_weed' : 'ps2_bug') : (W.mobs.indexOf(m) % 2 ? 'ps_weed' : 'ps_bug'); c.save(); if (m.dir < 0) { c.translate(m.x * 2, 0); c.scale(-1, 1); } drawH(c, pk + (flash ? 1 : Math.floor(now / 300) % 2), m.x, m.y + 15, 1.1); c.restore(); }
    else if (m.kind === 'worm' && hubIm('m_worm_0')) { c.save(); if (m.dir < 0) { c.translate(m.x * 2, 0); c.scale(-1, 1); } drawH(c, 'm_worm_' + (flash ? 2 : Math.floor(now / 300) % 2), m.x, m.y + 15, 1.1); c.restore(); }
    else if (m.kind === 'none') { c.save(); c.globalAlpha = flash ? 1 : 0.85; drawGlyph(c, 'none', m.x, m.y + 14 + bob, 24, now); c.restore(); }
    else if (hubIm('m_thief_0')) { c.save(); if (m.dir > 0) { c.translate(m.x * 2, 0); c.scale(-1, 1); } drawH(c, 'm_thief_' + (flash ? 2 : Math.floor(now / 160) % 2), m.x, m.y + 15, 1.15); c.restore(); }
    else drawThief(c, m.x, m.y + bob, now, flash, m.dir, m.stolen);
    // сердечки над врагом
  }
  for (const s of W.shots || []) { c.save(); c.font = '800 13px "JetBrains Mono", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = '#5af28f'; c.shadowBlur = 8; c.fillStyle = '#c8ffd9'; c.fillText(s.ch, s.x, s.y); c.restore(); }
  W.pops = (W.pops || []).filter(p => now - p.t < 900);
  for (const p of W.pops) { const k = (now - p.t) / 900; c.save(); c.globalAlpha = 1 - k; c.font = '800 10px "Rubik", sans-serif'; c.textAlign = 'center'; c.fillStyle = '#ffd36b'; c.strokeStyle = '#0b1410'; c.lineWidth = 3; c.strokeText(p.txt, p.x, p.y - k * 16); c.fillText(p.txt, p.x, p.y - k * 16); c.restore(); }
  if (now < (W.iframe || 0) && Math.floor(now / 100) % 2) W.blink = true; else W.blink = false;
}
// Байтокрад: жучок в маске с мешком байтов (временная графика кодом)
function drawThief(c, x, y, t, flash, dir, stolen) {
  const R = (a, b, w, h, col) => { c.fillStyle = flash ? '#ffffff' : col; c.fillRect(Math.round(x + a * dir - (dir < 0 ? w : 0)), Math.round(y + b), w, h); };
  const leg = Math.floor(t / 120) % 2;
  R(-7, 8, 4, 4 + leg, '#0b1410'); R(3, 8, 4, 5 - leg, '#0b1410');
  R(-9, -6, 18, 15, '#0b1410'); R(-8, -5, 16, 13, '#3a3f4a');
  for (let k = 0; k < 3; k++) R(-8, -4 + k * 4, 16, 2, '#e8e4dc');
  R(-8, -16, 16, 11, '#0b1410'); R(-7, -15, 14, 9, '#5d6470');
  R(-7, -12, 14, 4, '#0b1410'); R(-5, -11, 3, 2, '#ffd36b'); R(2, -11, 3, 2, '#ffd36b');
  R(-4, -19, 2, 4, '#0b1410'); R(2, -19, 2, 4, '#0b1410');
  // мешок
  R(-16, -4, 9, 10, '#0b1410'); R(-15, -3, 7, 8, '#8a6a3a'); R(-13, -6, 3, 3, '#8a6a3a');
  if (stolen) { c.fillStyle = '#ffd36b'; c.fillRect(Math.round(x - 12 * dir - 1), Math.round(y), 3, 3); }
}

