'use strict';
/* ================== Глава 1 «Загрузка» ================== */
const C1_LOCS = [
  { id: 'C1-L1', n: 'Чердак BIOS', t: 'из чего состоит компьютер', flag: 'c1l1done' },
  { id: 'C1-L2', n: 'Улица Кодировок', t: 'ASCII, Unicode, кракозябры', flag: 'c1l2done' },
  { id: 'C1-L3', n: 'Логические ворота', t: 'И, ИЛИ, НЕ, таблицы истинности', flag: 'c1l3done' },
  { id: 'C1-L4', n: 'Сад блок-схем', t: 'алгоритмы и блок-схемы', flag: 'c1l4done' },
  { id: 'C1-BOSS', n: 'Загрузочный сектор', t: 'босс — Кракозябр', flag: 'c1bossdone' }];
const C1_READY = ['C1-L1', 'C1-L2', 'C1-L3', 'C1-L4', 'C1-BOSS']; // локации, которые уже собраны
const SKILLS = {
  cache: ['Кэш подсказок', 'Первая подсказка в каждом задании бесплатна'],
  slow: ['Понижение частоты', 'Все таймеры длиннее на 20%'],
  backup: ['Резервная копия', 'Раз в главу: когда кончаются сердца, они восстанавливаются полностью']
};
Object.assign(ACH, {
  doctor: ['Доктор наук по пробуждению', 'Разбудить Винта только сильными аргументами'],
  ironlogic: ['Железная логика', 'Викторина на чердаке без ошибок'],
  leakfix: ['Течь устранена', 'Победить Утечку Памяти']
});
Object.assign(FILES, {
  save_icon: ['Иконка сохранения', 'Значок «Сохранить» во многих программах — это рисунок дискеты 3,5 дюйма, хотя дискеты сегодня почти никто не видел.'],
  ibm350: ['Первый жёсткий диск', 'IBM 350 (1956) был размером с шкаф и хранил около 3,75 Мбайта — меньше одной фотографии с телефона.']
});
Object.assign(WHO, {
  cmos: { n: 'Бабушка CMOS', sp: 'cmos', c: '#ffb3c0' },
  vint: { n: 'Винт Семёныч', sp: 'vint', c: '#c8ccd4' },
  bios: { n: 'BIOS', sp: 'bios', c: '#8fb4ff' },
  leak: { n: 'Утечка Памяти', sp: 'leak', c: '#8fa0d0' }
});
Object.assign(PAL, { A: '#c8ccd4', a: '#8a909c', R: '#d0455a', U: '#3a6fd8', O: '#7a4a2a', o: '#4a2a18' });
Object.assign(SPR, {
  cmos: ['...RRRRRR...', '..RRRRRRRR..', '.RRAAAAAARR.', '.RAAkAAkAAR.', '.RAAAAAAAAR.', '.RAAArrAAAR.', '..RAAAAAAR..', '...aAAAAa...', '..aaaaaaaa..', '.aaYaaaaYaa.', '..aaaaaaaa..', '...kkkkkk...'],
  vint: ['kkkkkkkkkkkk', 'kAAAAAAAAAAk', 'kAkkAAAAkkAk', 'kAAAAAAAAAAk', 'kAAAAmmAAAAk', 'kAAAAAAAAAAk', 'kaaaaaaaaaak', 'kaaUUUUUUaak', 'kaUbbbbbbUak', 'kaUbbkkbbUak', 'kaaUUUUUUaak', 'kkkkkkkkkkkk'],
  vintA: ['kkkkkkkkkkkk', 'kAAAAAAAAAAk', 'kAweAAAAweAk', 'kAAAAAAAAAAk', 'kAAAmmmmAAAk', 'kAAAAAAAAAAk', 'kaaaaaaaaaak', 'kaaUUUUUUaak', 'kaUbbbbbbUak', 'kaUbbkkbbUak', 'kaaUUUUUUaak', 'kkkkkkkkkkkk'],
  leak: ['....bb....', '...bbbb...', '..bbbbbb..', '.bbbbbbbb.', '.bwebbweb.', '.bbbbbbbb.', '.bbbrrbbb.', '..bbbbbb..', '...bbbb...', '....bb....']
});
Object.assign(LABELS, { cmos: ['Бабушка CMOS', 42], vint: ['Винт Семёныч', 42], bios: ['BIOS', 40], chest: ['Сундук', 42], hatch: ['Люк в Оперативку', 42], leak: ['Утечка Памяти', 42] });

let LEVEL = 'swamp', CUR_MAP = MAP;
const ATTIC_MAP = [
  'xxxxxxxxxxxxxxxxxxxxx',
  'tggtgggggggggggggtggt',
  'ggggggggggggggggggggg',
  'tgggggggggggggggggggt',
  'ggggggggggggggggggggg',
  'tggtggggggggggggggggt',
  'ggggggggggggggggggggg',
  'tggggggggggggggggtggt',
  'gggtggtgggggggggttggt',
  'tggggggggggggggggggtt',
  'tgggtgggggggggggggggt',
  'tgggggggggggtggggggtt',
  'ttttttttttttttttttttt'
];
function enterLevel(name) {
  W.flat = []; W.mobs = []; W.shots = []; W.pops = [];
  closePanel(); closeModal(); LEVEL = name; CUR_MAP = { attic: ATTIC_MAP, hub: HUB_MAP, street: STREET_MAP, logic: LOGIC_MAP, garden: GARDEN_MAP, boot: BOOT_MAP, ware: WARE_MAP, cross: CROSS_MAP, carousel: CAROUSEL_MAP, post: POST_MAP, archive: ARCH_MAP, loopa: LOOPARENA_MAP, fnshop: FNSHOP_MAP, lib: LIB_MAP, core: LOOPARENA_MAP }[name] || MAP;
  ROWS = CUR_MAP.length; COLS = CUR_MAP[0].length; [R0, C0] = { attic: [0, -3] }[name] || [0, 0]; DIMS.world = [COLS * TS, ROWS * TS];
  W.objs = []; W.triggers = []; W.bytes = []; W.marker = null; W.dark = 0; W.camFocus = null; W.tip = null; W.onByte = null;
  W.ironJoined = true; F.show = false;
  showCanvas('world');
  const lv = name; setTimeout(() => { if (LEVEL === lv) levelExtras(); }, 60);
}

/* ---------- плитка и объекты чердака (временная графика, рисуется кодом) ---------- */
function drawLevelTile(c, r, q, t, x, y, ty, h) {
  if (typeof hubIm === 'function' && hubIm('a_fl0')) {
    const put = k => { const im = hubIm(k); c.imageSmoothingEnabled = false; c.drawImage(im, x, y, TS, TS); return true; };
    if (ty === 'x') return put(q === 1 || q === 14 ? 'a_wl1' : q === -3 || q === 17 ? 'a_wl2' : q === 5 ? 'a_wl3' : 'a_wl0');
    if (ty === 't') return put(['a_boxes', 'a_crate', 'a_crt', 'a_cables', 'a_crate'][h % 5]);
    if ((r === 1 && (q === 1 || q === 14)) || (r === 2 && (q === 2 || q === 15))) return put('a_beam');
    if (r === 4 && q === 4) return put('a_rug');
    return put(h % 31 === 0 ? 'a_trace' : h % 29 === 0 ? 'a_dust' : h % 11 === 0 ? 'a_fl1' : h % 13 === 0 ? 'a_fl3' : 'a_fl0');
  }
  if (ty === 'x') {
    c.fillStyle = '#2b1c13'; c.fillRect(x, y, TS, TS);
    for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#34231a' : '#2f1f16'; c.fillRect(x + i * 8, y, 8, TS - 6); c.fillStyle = '#1a110b'; c.fillRect(x + i * 8, y, 1, TS - 6); }
    c.fillStyle = '#4a3020'; c.fillRect(x, y + TS - 6, TS, 5); c.fillStyle = '#1a110b'; c.fillRect(x, y + TS - 1, TS, 1);
    return true;
  }
  for (let i = 0; i < 4; i++) {
    c.fillStyle = ['#5b3b25', '#553722', '#60402a'][(h + i) % 3]; c.fillRect(x, y + i * 8, TS, 8);
    c.fillStyle = '#3b2416'; c.fillRect(x, y + i * 8 + 7, TS, 1); c.fillRect(x + (h * 7 + i * 11) % TS, y + i * 8, 1, 7);
  }
  c.fillStyle = '#2a1a10'; c.fillRect(x + 3, y + 3, 1, 1); c.fillRect(x + 27, y + 19, 1, 1);
  if (h % 4 === 0) { c.fillStyle = '#8a7440'; c.fillRect(x + 4, y + 12, 18, 1); c.fillRect(x + 21, y + 12, 1, 8); c.fillRect(x + 20, y + 19, 3, 2); }
  if (ty === 't') {
    const big = h % 2;
    c.fillStyle = '#0b1410'; c.fillRect(x + 4, y + 8, 24, 20);
    c.fillStyle = big ? '#8a6a44' : '#6e6a62'; c.fillRect(x + 5, y + 9, 22, 18);
    c.fillStyle = big ? '#a6825a' : '#8a867c'; c.fillRect(x + 5, y + 9, 22, 4);
    c.fillStyle = big ? '#c9b38a' : '#3a3a3a'; c.fillRect(x + 14, y + 9, 4, 18);
  }
  return true;
}
function drawLevelDecor(c, t) {
  // пыль в луче света
  for (let i = 0; i < 10; i++) {
    const px = 80 + ((i * 47 + t / 60) % 320), py = 40 + ((i * 83 + t / 90) % 220);
    c.fillStyle = 'rgba(255,236,190,' + (0.18 + 0.12 * Math.sin(t / 600 + i)).toFixed(2) + ')'; c.fillRect(Math.round(px), Math.round(py), 1, 1);
  }
}
function drawLevelObj(c, o, t) {
  const x = o.c * TS, y = o.r * TS;
  if (LEVEL === 'attic' && hubIm('a_fl0')) {
    const cx = x + 16, by = y + TS;
    if (o.id === 'photo') return drawH(c, 'a_photo', cx, by - 3, 0.9);
    if (o.id === 'cooler') return drawH(c, Math.floor(t / 90) % 2 ? 'a_fanA' : 'a_fanB', cx, by - 3, 0.9);
    if (o.id === 'cmos') { const sw = Math.round(Math.sin(t / 500) * 2); drawH(c, 'a_chair', cx + 10 + sw, by - 2, 1.05); if (!drawChar(c, 'cmos', cx - 6, by + 2, t, 1.2)) drawSprite(c, 'cmos', x + 5 + sw, y - 4, 22, 22); return true; }
    if (o.id === 'vint') {
      const awake = S.flags.c1rpg; drawH(c, 'a_bed', cx + 22, by - 2, 1.05);
      if (!drawChar(c, 'vint', cx - 2, by + 4, t, 1.4, awake ? (Math.floor(t / 900) % 3 ? 2 : 2) : Math.floor(t / 900) % 2)) drawSprite(c, awake ? 'vintA' : 'vint', x + 6, y - 2, 20, 20);
      if (!awake) { const k = (t / 1400) % 1; c.fillStyle = 'rgba(207,227,214,' + (1 - k).toFixed(2) + ')'; c.font = '700 9px "Pixelify Sans", monospace'; c.fillText('z', x + 24 + k * 6, y - 4 - k * 12); }
      return true;
    }
    if (o.id === 'floppy') return drawH(c, 'a_floppy', cx, by, 0.95);
    if (o.id === 'chest') {
      drawH(c, S.flags.c1chest ? 'a_chestO' : 'a_chestC', cx, by, 1);
      if (!S.flags.c1chest && S.flags.c1quiz) { const k = 0.3 + 0.3 * Math.sin(t / 250); c.fillStyle = 'rgba(255,211,107,' + k.toFixed(2) + ')'; c.fillRect(x + 6, y + 30, 20, 2); }
      return true;
    }
    if (o.id === 'hatch') return drawH(c, 'a_hatch', cx, by, 0.85);
    if (L1_ITEMS.some(i => i.id === o.id)) { c.fillStyle = 'rgba(255,211,107,' + (0.18 + 0.12 * Math.sin(t / 300)).toFixed(2) + ')'; c.fillRect(x + 4, y + 22, 24, 6); drawItemIcon(c, o.id, cx, y + 18 + Math.sin(t / 400 + o.c) * 1.5); return true; }
    if (o.id === 'shelfR' || o.id === 'shelfD') {
      const ram = o.id === 'shelfR', sk = ram ? 'at_shG' : 'at_shB';
      c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(cx, by - 2, 24, 5, 0, 0, Math.PI * 2); c.fill();
      if (hubIm(sk)) drawH(c, sk, cx, by, 1.25); else { const im = hubIm('a_shelves'); if (im) { const hw = im.naturalWidth, hh = Math.floor(im.naturalHeight / 2); c.imageSmoothingEnabled = false; c.drawImage(im, 0, ram ? 0 : hh, hw, hh, cx - 24, by - 30, 48, 30); } }
      const top = by - (hubIm(sk) ? hubIm(sk).naturalHeight * 1.25 : 30);
      plaque(c, ram ? 'ОПЕРАТИВКА' : 'ДИСК', cx, top - 9, ram ? 'green' : 'slate', true, 9);
      plaque(c, ram ? 'пропадёт без тока' : 'сохранится', cx, by + 8, 'wood', true, 7);
      const pl = l1Placed(), mine = L1_ITEMS.filter(i => pl[i.id] === (o.id === 'shelfR' ? 'ram' : 'disk'));
      mine.forEach((it, k) => drawItemIcon(c, it.id, cx - 12 + k * 12, by - 18));
      return true;
    }
    if (o.id === 'lever') return drawH(c, W.leverDown || S.flags.c1lever ? 'a_leverD' : 'a_leverU', cx, by - 2, 1.1);
  }
  if (o.id === 'bios') {
    const L = x + 16 - 43, T = y - 1, im = hubIm('a_biosw'), n = S.flags.c1bios || 0;
    if (im) { c.imageSmoothingEnabled = false; c.drawImage(im, L, T, 86, 46); } else { c.fillStyle = '#1d3fa8'; c.fillRect(L + 8, T + 6, 70, 32); }
    c.font = '700 7px "JetBrains Mono", monospace'; c.textBaseline = 'top';
    ['MAIN', 'DISK', 'BOOT', 'EXIT'].forEach((it, k) => { const on = it === 'EXIT' || k < n; c.fillStyle = on ? '#ffffff' : '#5068b0'; c.fillText(it, L + 14 + (k % 2) * 30, T + 12 + Math.floor(k / 2) * 8); });
    c.fillStyle = S.flags.c1quiz ? '#ffd36b' : (Math.floor(performance.now() / 600) % 2 ? '#ff7a7a' : '#5068b0');
    c.fillText(S.flags.c1quiz ? '01.01.2000' : 'NO DISK', L + 14, T + 28);
    return true;
  }
  if (o.id === 'photo') {
    c.fillStyle = '#0b1410'; c.fillRect(x + 7, y + 4, 18, 20); c.fillStyle = '#8a6a44'; c.fillRect(x + 8, y + 5, 16, 18);
    c.fillStyle = '#cfc6a8'; c.fillRect(x + 10, y + 7, 12, 14); c.fillStyle = '#6e6a62'; c.fillRect(x + 12, y + 9, 8, 11); c.fillStyle = '#4a4740'; c.fillRect(x + 13, y + 11, 6, 1); c.fillRect(x + 13, y + 14, 6, 1); c.fillRect(x + 13, y + 17, 6, 1);
    return true;
  }
  if (o.id === 'cooler') {
    const cx = x + 16, cy = y + 13, a = t / 300;
    c.fillStyle = '#0b1410'; c.fillRect(x + 4, y + 1, 24, 24); c.fillStyle = '#5a5e66'; c.fillRect(x + 5, y + 2, 22, 22); c.fillStyle = '#23262b'; c.beginPath(); c.arc(cx, cy, 10, 0, 7); c.fill();
    c.strokeStyle = '#a7adb8'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { const b = a + i * Math.PI / 2; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(b) * 9, cy + Math.sin(b) * 9); c.stroke(); }
    c.fillStyle = '#c8ccd4'; c.fillRect(cx - 2, cy - 2, 4, 4);
    return true;
  }
  if (o.id === 'cmos') {
    const sw = Math.round(Math.sin(t / 500) * 2);
    c.fillStyle = '#0b1410'; c.fillRect(x + 3, y + 2, 26, 30); c.fillStyle = '#7a4a2a'; c.fillRect(x + 4, y + 3, 24, 22); c.fillStyle = '#4a2a18'; c.fillRect(x + 4, y + 26, 24, 3);
    c.strokeStyle = '#4a2a18'; c.lineWidth = 2; c.beginPath(); c.arc(x + 16, y + 18, 16, 0.25 * Math.PI, 0.75 * Math.PI); c.stroke();
    drawSprite(c, 'cmos', x + 4 + sw, y + 4, 24, 24);
    return true;
  }
  if (o.id === 'vint') {
    const awake = S.flags.c1rpg;
    drawSprite(c, awake ? 'vintA' : 'vint', x + 2, y + 2, 28, 28);
    if (!awake) { const k = (t / 1400) % 1; c.fillStyle = 'rgba(207,227,214,' + (1 - k).toFixed(2) + ')'; c.font = '700 9px "Pixelify Sans", monospace'; c.fillText('z', x + 26 + k * 6, y + 4 - k * 14); c.fillText('Z', x + 30 + k * 4, y - 6 - k * 10); }
    else if (Math.floor(t / 120) % 2) { c.fillStyle = '#5af28f'; c.fillRect(x + 25, y + 26, 2, 2); }
    return true;
  }
  if (o.id === 'floppy') {
    c.fillStyle = '#0b1410'; c.fillRect(x + 4, y + 10, 24, 18); c.fillStyle = '#8a6a44'; c.fillRect(x + 5, y + 11, 22, 16);
    ['#3a6fd8', '#d0455a', '#5bd36f', '#ffb84d'].forEach((col, i) => { c.fillStyle = col; c.fillRect(x + 7 + i * 5, y + 5 + (i % 2) * 2, 4, 8); });
    return true;
  }
  if (o.id === 'chest') {
    const open = S.flags.c1chest;
    c.fillStyle = '#0b1410'; c.fillRect(x + 4, y + 10, 24, 18); c.fillStyle = '#7a4a2a'; c.fillRect(x + 5, y + 11, 22, 16);
    c.fillStyle = '#c9a24a'; c.fillRect(x + 5, y + 17, 22, 2); c.fillRect(x + 14, y + 15, 4, 5);
    if (open) { c.fillStyle = '#4a2a18'; c.fillRect(x + 5, y + 4, 22, 7); c.fillStyle = '#ffd36b'; c.fillRect(x + 9, y + 11, 3, 3); c.fillRect(x + 18, y + 12, 3, 3); }
    else if (S.flags.c1quiz) { const k = 0.5 + 0.5 * Math.sin(t / 250); c.fillStyle = 'rgba(255,211,107,' + k.toFixed(2) + ')'; c.fillRect(x + 15, y + 16, 2, 3); }
    return true;
  }
  if (o.id === 'hatch') {
    c.fillStyle = '#0b1410'; c.fillRect(x + 3, y + 3, 26, 26); c.fillStyle = '#1a110b'; c.fillRect(x + 4, y + 4, 24, 24);
    c.fillStyle = '#8a6a44'; for (let i = 0; i < 4; i++) c.fillRect(x + 8, y + 7 + i * 6, 16, 2);
    c.fillStyle = '#6b4628'; c.fillRect(x + 7, y + 5, 2, 22); c.fillRect(x + 23, y + 5, 2, 22);
    return true;
  }
  if (o.id === 'leak') {
    const k = Math.min(1, (performance.now() - (o.t0 || 0)) / 600), px = (o.fc + (o.c - o.fc) * k) * TS, py = (o.fr + (o.r - o.fr) * k) * TS;
    const bob = Math.round(Math.sin(t / 200) * 2);
    shadowAt(c, px + 16, py + 29, 8);
    if (!drawChar(c, 'leak', px + 16, py + TS + bob, t, 1.15)) drawSprite(c, 'leak', px + 6, py + 6 + bob, 20, 20);
    const d = (t / 900) % 1; c.fillStyle = 'rgba(143,160,208,' + (1 - d).toFixed(2) + ')'; c.fillRect(Math.round(px + 16), Math.round(py + 26 + d * 6), 2, 3);
    return true;
  }
  return false;
}

/* ---------- баг бродит по чердаку ---------- */
let bugTick = 0;
function levelTick(t) {
  if (LEVEL !== 'attic') return;
  const b = W.objs.find(o => o.id === 'leak' && o.vis); if (!b) return;
  if (W.locked || dlgBusy || !$('#panel').hidden || t - bugTick < 1300) return;
  bugTick = t;
  const opts = DIRS.map(([dr, dc]) => [b.r + dr, b.c + dc]).filter(([r, c]) => tile(r, c) === 'g' && !objAt(r, c) && !(r === P.r && c === P.c) && !(r === F.r && c === F.c) && r >= 2 && Math.abs(r - P.r) + Math.abs(c - P.c) > 1);
  if (!opts.length) return;
  const [r, c] = opts[Math.floor(Math.random() * opts.length)];
  b.fr = b.r; b.fc = b.c; b.r = r; b.c = c; b.t0 = performance.now();
}
function levelStep(r, c) { if (LEVEL === 'street' && typeof streetStep === 'function') streetStep(r, c); if (LEVEL === 'garden' && typeof gardenStep === 'function') gardenStep(r, c); if (LEVEL === 'cross') crossStep(r, c); if (LEVEL === 'carousel') carouselStep(r, c); }
const BUG_TAUNT = ['Баг на горизонте. Разгладим?', 'Это не баг, это фича. Шучу, баг. Бьём.', 'Время дебага!'];
let bugN = 0;
async function bugEncounter() {
  const b = W.objs.find(o => o.id === 'leak'); if (!b || !b.vis) return;
  W.path = []; W.pending = null;
  await say([{ who: 'iron', text: BUG_TAUNT[bugN++ % BUG_TAUNT.length] }, { who: 'leak', text: 'Я всего чуть-чуть заберу. Каждую секунду. Навсегда.' }]);
  await withExit(bugFight(), 'bug');
  closePanel();
  b.vis = false; S.flags.c1bugAt = Date.now(); save();
  await say([{ who: 'leak', emo: 2, text: 'Всё, всё, освобождаюсь…' }, { who: 'iron', text: 'Утечка памяти — это когда программа берёт память и забывает вернуть. Компьютер со временем тупит. Этот больше не будет.' }]);
  l1Goal();
}
const BUG_Q = [
  { t: 'Что будет с данными в оперативке, если выключить ток?', o: ['Пропадут', 'Останутся', 'Переедут на диск'], a: 0, e: 'Оперативка энергозависимая: без тока она всё забывает.' },
  { t: 'Кто в компьютере вычисляет?', o: ['Процессор', 'Жёсткий диск', 'Монитор'], a: 0, e: 'Процессор считает, диск хранит, монитор показывает.' },
  { t: 'Где лежат программы, когда компьютер выключен?', o: ['На жёстком диске', 'В оперативке', 'В кулере'], a: 0, e: 'Диск — постоянная память, он помнит всё и без тока.' },
  { t: 'Что делает BIOS при включении?', o: ['Проверяет железо и ищет диск', 'Показывает мультики', 'Охлаждает процессор'], a: 0, e: 'BIOS просыпается первым, проверяет устройства и находит, откуда загружаться.' }];
function bugFight() {
  return clickFight({ who: 'leak', name: 'Утечка Памяти', topic: 'binary', rounds: [
    { ask: 'Лови капли с числом <b>5</b> в двоичном коде', good: '101', bad: ['110', '011', '100', '111', '1001'], e: '5 = 4 + 1, поэтому 101.' },
    { ask: 'Теперь капли с числом <b>6</b> в двоичном коде', good: '110', bad: ['101', '011', '111', '1100', '100'], e: '6 = 4 + 2, поэтому 110.' }] });
}
// звуки: маленький синтезатор, без файлов
let AC = null;
function sfx(kind) {
  if (OPTS.mute) return;
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { return; }
  const P = { ok: [[660, .07], [880, .1]], bad: [[220, .12, 'sawtooth'], [160, .16, 'sawtooth']], coin: [[988, .05], [1318, .09]], shoot: [[880, .04, 'square'], [440, .04, 'square']],
    hit: [[180, .06, 'square']], hurt: [[300, .08, 'sawtooth'], [140, .18, 'sawtooth']], win: [[523, .09], [659, .09], [784, .09], [1046, .2]], blip: [[740, .025, 'square']], push: [[150, .12, 'sine'], [110, .14, 'sine']], thud: [[90, .08, 'sine']], door: [[392, .06], [523, .1]] }[kind];
  if (!P) return; let t = AC.currentTime;
  for (const [f, d, type] of P) { const o = AC.createOscillator(), g = AC.createGain(); o.type = type || 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(kind === 'blip' ? .03 : kind === 'push' ? .06 : kind === 'thud' ? .04 : .09, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d + .02); t += d * .9; }
}
// верно/неверно в любом задании: смотрим, какой класс получила нажатая кнопка
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.answers .btn, #pans .btn, .rg-door, .bitbtn, .pk-card, .gch, .kpad .btn'); if (!b) return;
  setTimeout(() => { if (b.classList.contains('ok')) sfx('ok'); else if (b.classList.contains('bad')) sfx('bad'); else sfx('blip'); }, 30); }, true);
// пиксельное сердечко 7×6
const HEART_PX = ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'];
function drawHeartPx(c, x, y, k, full) {
  HEART_PX.forEach((row, ry) => [...row].forEach((v, rx) => { if (v === '1') { c.fillStyle = full ? (ry === 1 && rx === 1 ? '#ffb3c0' : '#ff4d6d') : '#3a2a33'; c.fillRect(x + rx * k, y + ry * k, k, k); } }));
}
// Драка «клики»: ловишь верные капли, пока утечка не переполнилась. Раунд = одно сердце врага.
function clickFight(cfg) {
  return new Promise(resolve => {
    const R = cfg.rounds, need = NOVICE() ? 2 : 3, slow = NOVICE() ? 0.7 : 1 / slowK();
    let ri = 0, hits = 0, leak = 0, items = [], last = 0, spawnT = 0, flash = 0, hitFx = 0, pause = 0, done = false, free = NOVICE(), errs = 0, pops = [];
    openPanel(`<div class="wrap fightw"><div class="fhead"><canvas id="fpor" width="56" height="56"></canvas><div class="fmeta"><div class="kicker">Драка · жми на верные капли</div><div class="rank">${esc(cfg.name)}</div></div><canvas id="fhp" width="120" height="24"></canvas></div>
      <div class="fask" id="fask"></div><div class="farena"><canvas id="farena"></canvas><div class="fmsg" id="fmsg" hidden></div></div>
      <div class="fbar"><span>Утечка</span><div class="lbar"><i id="fleak"></i></div><span id="fcnt"></span></div></div>`);
    const por = $('#fpor'), [pc] = prepCanvas(por); portrait(por, cfg.who);
    const cv2 = $('#farena'), box = cv2.parentElement;
    let AW = 0, AH = 0, ctx = null;
    const fit = () => { AW = box.clientWidth; AH = Math.max(240, Math.min(380, Math.round(AW * 0.5))); const d = Math.min(2, window.devicePixelRatio || 1); cv2.width = AW * d; cv2.height = AH * d; cv2.style.height = AH + 'px'; ctx = cv2.getContext('2d'); ctx.setTransform(d, 0, 0, d, 0, 0); };
    fit();
    const hpDraw = () => { const [h] = prepCanvas($('#fhp')); h.clearRect(0, 0, 120, 24); for (let k = 0; k < R.length; k++) drawHeartPx(h, 120 - (k + 1) * 26, 3, 3, k < R.length - ri); };
    const ui = () => { $('#fask').innerHTML = R[Math.min(ri, R.length - 1)].ask; $('#fleak').style.width = Math.min(100, leak) + '%'; $('#fcnt').textContent = `${hits} / ${need}`; hpDraw(); };
    const msg = (html, ms) => { const m = $('#fmsg'); m.innerHTML = html; m.hidden = false; clearTimeout(m._t); if (ms) m._t = setTimeout(() => { m.hidden = true; }, ms); };
    window.__fight = { items: () => items, canvas: cv2 }; // для автотестов
    ui(); msg('Капли падают сверху. Жми только на <b>верные</b>.', 1800); pause = performance.now() + 900;
    function spawn() {
      const q = R[ri], good = Math.random() < 0.42 || !items.some(it => it.ok);
      const t = good ? q.good : q.bad[Math.floor(Math.random() * q.bad.length)];
      items.push({ x: 30 + Math.random() * (AW - 60), y: -20, vy: (38 + Math.random() * 22) * slow * (AH / 300), t, ok: good, r: 22 });
    }
    async function onHit(it) {
      if (it.ok) {
        hits++; hitFx = performance.now(); pops.push({ x: it.x, y: it.y, t: performance.now(), ok: true }); sfx('ok');
        if (hits >= need) {
          topic(cfg.topic, true); ri++; hits = 0; items = [];
          if (ri >= R.length) { done = true; ui(); msg(`<b>Победа!</b> ${esc(R[ri - 1].e)}`); finish(); return; }
          msg(`<b>Минус сердце!</b> ${esc(R[ri - 1].e)}`, 2200); pause = performance.now() + 2000;
        }
      } else {
        errs++; leak += 30; flash = performance.now(); pops.push({ x: it.x, y: it.y, t: performance.now(), ok: false }); sfx('bad'); topic(cfg.topic, false);
        msg(`Мимо: <b>${esc(it.t)}</b> — не то.`, 1200);
      }
      ui(); await overflow();
    }
    async function overflow() {
      if (leak < 100 || done) return;
      leak = 0; ui();
      if (free) { free = false; msg('Утечка переполнилась! Режим «Новичок»: в этот раз без потери сердца.', 2000); }
      else { msg('Утечка переполнилась! −1 сердце', 1600); await hurt(); }
      pause = performance.now() + 1200; items = [];
    }
    function finish() { setTimeout(() => { if (!document.body.contains(cv2)) return; panelKeys = null; gain(20, 10); if (!errs) award('leakfix'); resolve({ errs }); }, 1600); }
    cv2.addEventListener('pointerdown', e => {
      if (done) return; const rc = cv2.getBoundingClientRect(), mx = e.clientX - rc.left, my = e.clientY - rc.top;
      let best = null, bd = 1e9; items.forEach(it => { const d = Math.hypot(it.x - mx, it.y - my); if (d < it.r + 10 && d < bd) { bd = d; best = it; } });
      if (best) { items.splice(items.indexOf(best), 1); onHit(best); }
    });
    function frame(now) {
      if (!document.body.contains(cv2)) return;
      if (!last) last = now; const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (box.clientWidth !== AW) fit();
      if (!done && now > pause) {
        if (now - spawnT > 800 / slow) { spawnT = now; spawn(); }
        items.forEach(it => { it.y += it.vy * dt; });
        const fell = items.filter(it => it.y > AH + 20); items = items.filter(it => it.y <= AH + 20);
        if (fell.some(it => it.ok)) { leak += 15 * fell.filter(it => it.ok).length; ui(); overflow(); }
      }
      // рисуем
      const c = ctx; c.clearRect(0, 0, AW, AH);
      c.fillStyle = '#0a1622'; c.fillRect(0, 0, AW, AH);
      c.fillStyle = '#12233a'; for (let gx = 0; gx < AW; gx += 24) c.fillRect(gx, 0, 1, AH); for (let gy = 0; gy < AH; gy += 24) c.fillRect(0, gy, AW, 1);
      // лужа утечки внизу
      c.fillStyle = 'rgba(120,110,230,.55)'; c.fillRect(0, AH - Math.round(leak / 100 * 40), AW, 40);
      // враг сверху
      const ek = hubIm('m_' + cfg.who + '_' + (now - hitFx < 300 ? 2 : Math.floor(now / 500) % 2));
      if (!ek && GLYPHS[cfg.who]) drawGlyph(c, cfg.who, AW / 2 + Math.sin(now / 600) * 30, 60, 48, now);
      if (ek) { c.imageSmoothingEnabled = false; const sc = AW < 500 ? 2 : 3, w = ek.naturalWidth * sc, h = ek.naturalHeight * sc; c.globalAlpha = done ? 0.35 : 1; c.drawImage(ek, Math.round(AW / 2 - w / 2 + Math.sin(now / 600) * 30), 4, w, h); c.globalAlpha = 1; }
      items.forEach(it => {
        c.fillStyle = '#0b1410'; c.beginPath(); c.ellipse(it.x, it.y + 2, it.r + 2, it.r, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#6f78e8'; c.beginPath(); c.ellipse(it.x, it.y, it.r, it.r - 2, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#a9b2ff'; c.fillRect(Math.round(it.x - it.r / 2), Math.round(it.y - it.r / 2), 5, 3);
        c.fillStyle = '#ffffff'; c.font = '700 15px "JetBrains Mono", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(it.t, it.x, it.y + 1); c.textAlign = 'left';
      });
      pops = pops.filter(p => now - p.t < 450);
      pops.forEach(p => { const k = (now - p.t) / 450; c.strokeStyle = p.ok ? 'rgba(90,242,143,' + (1 - k) + ')' : 'rgba(255,90,110,' + (1 - k) + ')'; c.lineWidth = 3; c.beginPath(); c.arc(p.x, p.y, 10 + k * 26, 0, Math.PI * 2); c.stroke(); });
      if (now - flash < 220) { c.fillStyle = 'rgba(255,60,80,.18)'; c.fillRect(0, 0, AW, AH); }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  });
}

/* ---------- загадка «Рубильник»: что забудет оперативка, а что запомнит диск ---------- */
const L1_ITEMS = [
  { id: 'it_doc', n: 'Несохранённое сочинение', ram: true, r: 5, c: 1, e: 'Пока не нажал «Сохранить», текст живёт только в оперативке. Выключили ток — сочинения нет.' },
  { id: 'it_tab', n: 'Запущенная игра', ram: true, r: 6, c: 15, e: 'Пока игра запущена, она работает в оперативке. Выключили ток — несохранённый уровень пропал.' },
  { id: 'it_game', n: 'Папка с сохранённой домашкой', ram: false, r: 10, c: 6, e: 'Сохранённые файлы лежат на диске и ждут, когда их откроют. Им ток не нужен.' },
  { id: 'it_photo', n: 'Фото в папке «Выпускной»', ram: false, r: 9, c: 13, e: 'Файлы в папках хранятся на диске годами, даже без тока.' }];
function drawItemIcon(c, id, cx, cy) {
  const nk = { it_doc: 'it_note', it_tab: 'it_cart', it_game: 'it_folder', it_photo: 'it_photo' }[id];
  if (typeof hubIm === 'function' && nk && hubIm(nk)) { drawH(c, nk, cx, cy + 9, 1.05); return; }
  if (typeof hubIm === 'function' && hubIm('ic_' + id)) { drawH(c, 'ic_' + id, cx, cy + 9, 1); return; }
  const x = Math.round(cx - 7), y = Math.round(cy - 7), R = (a, b, w, h, col) => { c.fillStyle = col; c.fillRect(x + a, y + b, w, h); };
  R(-1, -1, 16, 16, '#0b1410');
  if (false) {} else if (id === 'it_doc') { R(0, 0, 14, 14, '#f2efe4'); R(2, 3, 10, 1, '#7d8a99'); R(2, 6, 10, 1, '#7d8a99'); R(2, 9, 7, 1, '#7d8a99'); R(10, 9, 3, 4, '#ff5a6e'); }
  else if (id === 'it_tab') { R(0, 0, 14, 14, '#dfe8f5'); R(0, 0, 14, 4, '#3d6fd8'); R(1, 1, 4, 2, '#dfe8f5'); R(2, 6, 10, 2, '#9fb0c8'); R(2, 10, 6, 2, '#9fb0c8'); }
  else if (id === 'it_game') { R(0, 2, 14, 10, '#5d6470'); R(2, 6, 4, 2, '#cfd6df'); R(3, 5, 2, 4, '#cfd6df'); R(9, 5, 2, 2, '#ff5a6e'); R(11, 7, 2, 2, '#5af28f'); }
  else if (id === 'it_photo') { R(0, 0, 14, 14, '#c79a5a'); R(2, 2, 10, 10, '#8fd0ff'); R(2, 8, 10, 4, '#3f9e5a'); R(5, 6, 4, 2, '#3f9e5a'); R(9, 3, 2, 2, '#ffd36b'); }
}
function l1Placed() { return S.flags.c1items || (S.flags.c1items = {}); }
function l1ItemObjs() {
  const pl = l1Placed();
  return [
    ...L1_ITEMS.map(it => ({ id: it.id, r: it.r, c: it.c, vis: !S.flags.c1lever && !pl[it.id], soft: () => true, on: () => pickItem(it) })),
    { id: 'shelfR', r: 4, c: 12, vis: true, soft: () => true, on: () => putItem('ram') },
    { id: 'shelfD', r: 4, c: 15, vis: true, soft: () => true, on: () => putItem('disk') },
    { id: 'lever', r: 0, c: 5, vis: true, soft: () => true, on: () => pullLever() }];
}
async function pickItem(it) {
  if (!S.flags.c1rpg) return say([{ who: 'iron', text: `${it.n}. Потом разберёмся — сначала разбудим Семёныча.` }]);
  if (S.flags.c1lever) return;
  if (W.carry) return say([{ who: 'iron', text: 'Руки заняты. Сначала положи то, что несёшь, на полку.' }]);
  W.carry = it.id; const ob = W.objs.find(o => o.id === it.id); if (ob) ob.vis = false; toast('Взял: ' + it.n, 'Отнеси на полку «Оперативка» или «Диск»'); l1Goal();
}
async function putItem(kind) {
  const pl = l1Placed(), on = Object.keys(pl).filter(k => pl[k] === kind).map(k => L1_ITEMS.find(i => i.id === k).n);
  if (!W.carry) {
    // руки пустые: забираем последнюю вещь с полки обратно, чтобы можно было передумать
    const last = Object.keys(pl).filter(k => pl[k] === kind).pop();
    if (!last || S.flags.c1lever) return say([{ who: 'iron', text: `Полка «${kind === 'ram' ? 'Оперативка' : 'Диск'}» — ${kind === 'ram' ? 'то, что пропадёт без тока' : 'то, что сохранится без тока'}. ${on.length ? 'Лежит: ' + on.join(', ') + '.' : 'Пока пусто.'}` }]);
    delete pl[last]; W.carry = last; save(); toast('Снял с полки: ' + L1_ITEMS.find(i => i.id === last).n, 'Положи на другую полку'); l1Goal(); return;
  }
  pl[W.carry] = kind; W.carry = null; save();
  if (L1_ITEMS.every(i => pl[i.id])) toast('Все вещи на полках', 'Теперь дёрни рубильник');
  l1Goal();
}
async function pullLever() {
  if (S.flags.c1lever) return say([{ who: 'iron', text: 'Рубильник своё отработал. Свет горит, диск крутится.' }]);
  const pl = l1Placed();
  if (CREATOR() && S.flags.c1rpg && !L1_ITEMS.every(i => pl[i.id])) { L1_ITEMS.forEach(i => { pl[i.id] = i.ram ? 'ram' : 'disk'; const ob = W.objs.find(o => o.id === i.id); if (ob) ob.vis = false; }); W.carry = null; toast('Вещи разложены', 'Режим создателя'); }
  if (!S.flags.c1rpg || !L1_ITEMS.every(i => pl[i.id])) return say([{ who: 'iron', text: 'Рубильник выключает ток. Сначала разложи все четыре вещи по полкам — потом проверим.' }]);
  await cut(async () => {
    W.leverDown = true; const cvs = $('#view canvas') || document.querySelector('canvas'); if (cvs) { cvs.style.transition = 'filter .25s'; cvs.style.filter = 'brightness(.18)'; }
    await sleep(1000);
    const gone = L1_ITEMS.filter(i => pl[i.id] === 'ram'); gone.forEach(i => { pl[i.id] = 'gone'; });
    if (cvs) cvs.style.filter = ''; await sleep(300); W.leverDown = false;
    const wrong = L1_ITEMS.filter(i => (pl[i.id] === 'gone') !== i.ram);
    if (!wrong.length) {
      S.flags.c1lever = true; topic('hardware', true); gain(30, 15); save();
      await say([{ who: 'iron', text: 'Свет включили. С полки «Оперативка» всё исчезло, а «Диск» на месте. Всё как в жизни.' },
        { who: 'cmos', text: 'Умница, солнышко! Оперативка забывает при выключении, диск помнит. Теперь садись, проверим BIOS.' }]);
    } else {
      topic('hardware', false);
      const rows = L1_ITEMS.map(i => { const put = pl[i.id] === 'gone' ? 'ram' : 'disk', ok = (put === 'ram') === i.ram;
        return `<div class="lvrow ${ok ? 'ok' : 'bad'}"><b>${ok ? '✓' : '✗'}</b><div><div class="lvn">${esc(i.n)}</div><div class="small muted">положил(а) на «${put === 'ram' ? 'Оперативку' : 'Диск'}» · правильно: «${i.ram ? 'Оперативка' : 'Диск'}»</div>${ok ? '' : `<p>${esc(i.e)}</p>`}</div></div>`; }).join('');
      L1_ITEMS.forEach(i => { delete pl[i.id]; const ob = W.objs.find(o => o.id === i.id); if (ob) ob.vis = true; }); save();
      await new Promise(res => { npcPanel(`<div class="wrap">${npcHead('cmos', `Свет включился, солнышко, но ${wrong.length === 1 ? 'одна вещь лежала' : 'несколько вещей лежали'} не на той полке.`)}
        <div class="phead"><h2>Что случилось без тока</h2><span class="pchip">верно ${4 - wrong.length} из 4</span></div>
        <p class="ctask">«Оперативка» — для того, что пропадёт при выключении. «Диск» — для того, что сохранится.</p>${rows}
        <div class="row"><button class="btn primary" id="lvOk" type="button">Разложить заново</button></div></div>`, () => { panelKeys = null; closePanel(); res(); });
        $('#lvOk').onclick = () => { panelKeys = null; closePanel(); res(); }; });
      if (!NOVICE()) await hurt();
    }
  });
  l1Goal();
}

/* ---------- текстовая RPG «Разбуди Винта» ---------- */
const RPG_ROUNDS = [
  { q: 'Тррр… Зачем мне просыпаться? Есть же оперативка. Пусть она всё и хранит.', h: 'Подумай, что будет с оперативкой без тока.',
    o: [['Оперативка всё забывает, когда выключают ток', 35, 'Хм. А я помню годами, даже без тока. Да, это про меня.'], ['Оперативка слишком маленькая для всего этого', 15, 'Правда. Но главное не это, а то, что без тока она всё забывает.'], ['Оперативка — это и есть жёсткий диск, только новый', 0, 'Обидно. Оперативка — быстрая и временная. А я — постоянное хранилище.']] },
  { q: 'Пусть процессор сам хранит программы. Он же у нас умный.', h: 'Процессор — это мозг. Мозг думает или хранит?',
    o: [['Процессор только считает, программы ему кто-то даёт', 35, 'Верно. Он думает, я помню. Разделение труда.'], ['У процессора есть кэш, но туда ничего не влезет', 15, 'Да, кэш крошечный. И при выключении он тоже очищается.'], ['Процессор и есть главная память компьютера', 0, 'Нет. Процессор — мозг, который считает. Хранить — работа памяти.']] },
  { q: 'Я медленный. Меня везде меняют на SSD. Кому я нужен?', h: 'Где сейчас лежит вся система этого компьютера?',
    o: [['Вся система этого компьютера лежит именно в тебе', 35, 'Ну… да. Без меня тут никто не загрузится.'], ['SSD когда-нибудь тоже устареет, не переживай', 15, 'Утешил… Но ведь правда.'], ['Зато ты быстрее оперативки, это важнее', 0, 'Хотелось бы. Оперативка в тысячи раз быстрее меня.']] },
  { q: 'Ну проснусь. А дальше что? Кто меня вообще запустит?', h: 'Вспомни, кто просыпается первым и ищет диск.',
    o: [['BIOS найдёт тебя и возьмёт у тебя загрузчик', 35, 'Точно. Я же храню загрузчик системы. Как я мог забыть.'], ['Пользователь нажмёт кнопку включения', 15, 'Кнопка даст ток. А дальше-то работает BIOS.'], ['Тебя запустит монитор, он же главный', 0, 'Монитор только показывает. Он устройство вывода, а не начальник.']] }];
const RPG_SPARE = { q: 'Почти уговорили… А зачем мне столько места? У меня целый гигабайт.', h: 'Что ещё, кроме программ, хранится в компьютере школы?',
  o: [['На тебе лежат ещё и файлы всех учеников', 35, 'И правда. Сочинения, презентации… Без меня всё пропадёт.'], ['Гигабайт — это 1024 мегабайта, немало', 15, 'Верно, но при чём тут это?'], ['Свободное место ускоряет процессор', 0, 'Нет, объём диска на скорость процессора не влияет.']] };
function rpgGame() {
  return new Promise(resolve => {
    let trust = 0, ri = 0, busy = false, allStrong = true, free = NOVICE(), spareUsed = false;
    openPanel(`<div class="wrap"><div class="kicker">Разбуди Винта · текстовая RPG</div>
      <div class="qtop"><canvas id="vintc" width="64" height="64"></canvas><div class="meta"><div class="rank">Доверие Винта: <b id="trv">0</b> / 100</div><div class="timer" style="width:220px"><i id="trb" style="width:0%"></i></div></div></div>
      <div class="qcard"><div class="kicker" id="rn"></div><h3 id="rq"></h3></div><div id="rhint"></div><div class="answers" id="rans"></div><div id="rinf"></div></div>`);
    const drawV = () => { const cvv = $('#vintc'); if (hubIm('q_vint_0')) { const [c] = prepCanvas(cvv); c.clearRect(0, 0, 64, 64); const im = hubIm(trust >= 100 ? 'q_vint_2' : 'm_vint_0'); c.imageSmoothingEnabled = false; const k = Math.min(60 / im.naturalWidth, 60 / im.naturalHeight); c.drawImage(im, Math.round(32 - im.naturalWidth * k / 2), Math.round(62 - im.naturalHeight * k), Math.round(im.naturalWidth * k), Math.round(im.naturalHeight * k)); return; } const [c] = prepCanvas(cvv); c.clearRect(0, 0, 64, 64); drawSprite(c, trust >= 100 ? 'vintA' : 'vint', 4, 4, 56, 56); };
    const bar = () => { $('#trv').textContent = Math.min(100, trust); $('#trb').style.width = Math.min(100, trust) + '%'; };
    function round() { return ri < RPG_ROUNDS.length ? RPG_ROUNDS[ri] : RPG_SPARE; }
    function render() {
      const R = round(); busy = false; drawV(); bar(); $('#rinf').innerHTML = '';
      $('#rn').textContent = ri < RPG_ROUNDS.length ? `Раунд ${ri + 1} из ${RPG_ROUNDS.length}` : 'Дополнительный раунд';
      $('#rq').textContent = 'Винт: «' + R.q + '»';
      $('#rhint').innerHTML = NOVICE() ? `<div class="info tip"><div class="who">Утюжок шепчет</div><p>${esc(R.h)}</p></div>` : '';
      const order = shuffle([0, 1, 2]);
      $('#rans').innerHTML = order.map((k, n) => `<button class="btn" data-k="${k}" type="button"><span class="key">${n + 1}</span><span>${esc(R.o[k][0])}</span></button>`).join('');
      document.querySelectorAll('#rans .btn').forEach(b => b.onclick = () => pick(+b.dataset.k, b));
    }
    panelKeys = (e, k) => { if (!busy && /^[1-3]$/.test(k)) { const bt = document.querySelectorAll('#rans .btn')[+k - 1]; if (bt) { e.preventDefault(); bt.click(); } } else if ((k === 'Enter' || k === ' ') && $('#rnext')) { e.preventDefault(); $('#rnext').click(); } };
    async function pick(k, bt) {
      if (busy) return; busy = true;
      const R = round(), [, pts, reply] = R.o[k];
      document.querySelectorAll('#rans .btn').forEach(x => { x.disabled = true; });
      if (pts === 35) bt.classList.add('ok'); else if (!pts) bt.classList.add('bad'); else bt.classList.add('half');
      if (pts < 35) allStrong = false;
      trust += pts; topic('hardware', pts === 35);
      bar(); drawV();
      const woke = trust >= 100, last = ri + 1 >= RPG_ROUNDS.length;
      const next = woke ? 'Винт просыпается!' : (last && spareUsed) ? 'Винт встаёт' : 'Следующий аргумент';
      $('#rinf').innerHTML = `<div class="info ${pts === 35 ? 'good' : pts ? 'tip' : 'badb'}"><div class="who">Винт Семёныч · ${pts ? '+' + pts : 'доверие не выросло'}</div><p>«${esc(reply)}»</p>${!pts && free ? '<p class="muted small">Режим «Новичок»: ошибка без потери сердца.</p>' : ''}<div class="row"><button class="btn primary" id="rnext" type="button">${next}</button></div></div>`;
      $('#rnext').onclick = () => {
        if (trust >= 100) { panelKeys = null; resolve({ allStrong }); return; }
        if (ri < RPG_ROUNDS.length - 1) { ri++; render(); return; }
        if (!spareUsed) { spareUsed = true; ri = RPG_ROUNDS.length; render(); return; }
        panelKeys = null; resolve({ allStrong: false }); // «почти уговорили» — Винт всё равно встаёт
      };
      $('#rinf').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      if (!pts) { if (!NOVICE()) await hurt(); }
      if (!isTouch && $('#rnext')) $('#rnext').focus({ preventScroll: true });
    }
    render();
  });
}

/* ---------- викторина «Железный сеньор» ---------- */
const L1_QUIZ = [
  { t: 'Какое устройство выполняет вычисления?', o: ['Процессор', 'Жёсткий диск', 'Монитор', 'Блок питания'], a: 0, h: 'Мозг компьютера. Винт сам говорил: «Он думает, я помню».', e: 'Процессор (CPU) выполняет команды программ. Остальные хранят, показывают или питают.',
    spare: { t: 'Что в компьютере называют «мозгом»?', o: ['Процессор', 'Кулер', 'Колонки', 'Клавиатуру'], a: 0, h: 'Тот, кто вычисляет.', e: 'Процессор выполняет команды — он и есть «мозг».' } },
  { t: 'Что случится с данными в оперативной памяти при выключении?', o: ['Сохранятся', 'Пропадут', 'Перейдут в BIOS', 'Сожмутся'], a: 1, h: 'Первый аргумент для Винта — про ток.', e: 'Оперативная память энергозависимая: без тока данные теряются.',
    spare: { t: 'Какая память помнит данные без электричества?', o: ['Оперативная', 'Жёсткий диск', 'Кэш процессора', 'Никакая'], a: 1, h: 'Винт помнит годами.', e: 'Жёсткий диск — постоянная (энергонезависимая) память.' } },
  { t: 'Что из этого — устройство ввода?', o: ['Сканер', 'Принтер', 'Колонки', 'Проектор'], a: 0, h: 'Ввод — информация идёт В компьютер.', e: 'Сканер передаёт картинку в компьютер, остальные выводят информацию из него.',
    spare: { t: 'Что из этого — устройство вывода?', o: ['Монитор', 'Клавиатура', 'Мышь', 'Микрофон'], a: 0, h: 'Вывод — информация идёт ИЗ компьютера к человеку.', e: 'Монитор показывает картинку — это вывод. Остальные вводят данные.' } },
  { t: 'Где хранится BIOS?', o: ['На жёстком диске', 'В оперативной памяти', 'В микросхеме на материнской плате', 'В процессоре'], a: 2, h: 'BIOS должен проснуться раньше диска.', e: 'BIOS записан в постоянную память на плате, поэтому запускается раньше диска.',
    spare: { t: 'Что просыпается первым при включении компьютера?', o: ['BIOS', 'Браузер', 'Игра', 'Принтер'], a: 0, h: 'Маленькая программа на чердаке.', e: 'Первым запускается BIOS: он проверяет железо и ищет, откуда загрузить систему.' } }];
const L1_RANKS = ['Стажёр', 'Джун', 'Мидл', 'Железный сеньор'];

/* ---------- сцены главы ---------- */
async function sceneC100() {
  hideCanvas(); setHint(''); inGame = true; hud();
  S.flags.prologueDone = true;
  openPanel(`<div class="c1boot"><div class="crt"><div class="crtlogo">ЭЛЕКТРОН-486</div><pre id="bootl"></pre>
    <div class="crtbar"><i id="bootb"></i></div><div class="crtst" id="boots">&nbsp;</div></div>
    <div class="c1title" id="c1t"><div class="kicker">Глава 1</div><div class="c1h">Загрузка</div><p>Компьютер школы не может проснуться. Почини его по шагам — от BIOS до загрузочного сектора.</p></div></div>`);
  $('#panel').classList.add('setupBg');
  let skip = false; const sk = () => { skip = true; }; $('#panel').addEventListener('pointerdown', sk, { once: true });
  const w = ms => skip ? Promise.resolve() : sleep(ms);
  const el = $('#bootl'), type = async ln => { for (let i = 0; i <= ln.length; i++) { el.textContent = el.textContent.replace(/[^\n]*$/, '') + ln.slice(0, i); if (!skip) await sleep(14); } el.textContent += '\n'; };
  await type('BIOS v1.0  (c) 1999'); await w(200);
  for (let k = 0; k <= 640; k += 32) { el.textContent = el.textContent.replace(/[^\n]*$/, '') + `Проверка памяти: ${k} Кб`; await w(25); } el.textContent += '  OK\n'; await w(250);
  await type('Клавиатура ........ OK'); await w(150);
  await type('Жёсткий диск ...... НЕ ОТВЕЧАЕТ'); await w(350);
  for (let p = 0; p <= 37; p += 1) { $('#bootb').style.width = p + '%'; $('#boots').textContent = `Загрузка системы ${p}%`; await w(30); }
  $('#boots').textContent = 'Подождите, идёт обработка… ⌛'; $('.crt').classList.add('stuck'); await w(1300);
  $('#c1t').classList.add('on'); await w(2400);
  S.flags.c1intro = true;
  if (!S.flags.c1point) { S.flags.c1point = true; S.skillPts = (S.skillPts || 0) + 1; }
  save(); goto('C1-MAP');
}
function c1Load() { return C1_LOCS.filter(l => S.flags[l.flag]).length * 20; }
function c1Map(silent) {
  hideCanvas(); LEVEL = 'swamp'; CUR_MAP = MAP;
  if (!silent) { setHint('Выбери локацию: загрузка идёт по порядку'); checkpoint('C1-MAP'); }
  const load = c1Load();
  const open = i => CREATOR() || i === 0 || S.flags[C1_LOCS[i - 1].flag];
  openPanel(`<div class="wrap"><div class="kicker">Глава 1 · Зона «Загрузка»</div>
    <h2>Загрузка системы: ${load}%</h2>
    <div class="loadbar"><i style="width:${load}%"></i></div>
    <div class="loccards">${C1_LOCS.map((l, i) => {
      const done = S.flags[l.flag], ready = C1_READY.includes(l.id), can = open(i) && ready;
      return `<button class="card ${done ? 'sel' : ''}" data-l="${l.id}" type="button" ${can ? '' : 'disabled'}><span class="t">${i + 1}. ${esc(l.n)}</span><span class="d">${esc(l.t)}</span><span class="tag">${done ? 'пройдено' : !ready ? 'в разработке' : can ? 'открыто' : 'закрыто'}</span></button>`; }).join('')}</div>
    <div class="row"><button class="btn" id="c1sk" type="button">Навыки${S.skillPts ? ' · есть очко!' : ''}</button><button class="btn" id="c1menu" type="button">В главное меню</button></div></div>`);
  $('#panel').classList.add('setupBg');
  document.querySelectorAll('.loccards .card').forEach(b => b.onclick = () => goto(b.dataset.l));
  $('#c1sk').onclick = () => skillTree(() => c1Map());
  $('#c1menu').onclick = () => location.reload();
}
function skillTree(back, line) {
  const pts = S.skillPts || 0, my = S.skills || (S.skills = []);
  const close = () => { panelKeys = null; back(); };
  npcPanel(`<div class="wrap">${line ? npcHead('solder', line) : ''}<div class="phead"><h2>Навыки</h2><span class="pchip">Очков: ${pts}</span></div>
    <div class="cards">${Object.entries(SKILLS).map(([k, v]) => `<button class="card ${my.includes(k) ? 'sel' : ''}" data-s="${k}" type="button" ${my.includes(k) || !pts ? 'disabled' : ''}><span class="t">${esc(v[0])}</span><span class="d">${esc(v[1])}</span><span class="tag">${my.includes(k) ? '✓ изучен' : pts ? 'изучить' : 'нужно очко'}</span></button>`).join('')}</div>
    <p class="muted small">Очки дают за пролог и за боссов глав. Навык действует до конца игры.</p>
    <div class="row"><button class="btn primary" id="skOk" type="button">${pts ? 'Потом' : 'Готово'}</button></div></div>`, close);
  document.querySelectorAll('.cards .card[data-s]').forEach(b => b.onclick = () => { if (!(S.skillPts > 0)) return; S.skillPts--; my.push(b.dataset.s); save(); toast('Навык изучен', SKILLS[b.dataset.s][0]); skillTree(back, line); });
  $('#skOk').onclick = close;
}
function l1Goal() {
  const f = S.flags;
  if (!f.c1rpg) { W.marker = { r: 2, c: 10 }; setHint('Разбуди Винта Семёныча — он храпит в углу'); }
  else if (!f.c1lever) {
    const pl = l1Placed(), left = L1_ITEMS.filter(i => !pl[i.id]);
    if (W.carry) { W.marker = { r: 5, c: 13 }; setHint('Неси к двум полкам справа: зелёная «Оперативка» — если пропадёт без тока, синяя «Диск» — если сохранится'); }
    else if (left.length) { W.marker = { r: left[0].r, c: left[0].c }; setHint(`Разложи вещи по полкам у стены (осталось ${left.length}), потом дёрни рубильник`); }
    else { W.marker = { r: 1, c: 5 }; setHint('Дёрни рубильник на стене — проверим, что пропадёт без тока'); }
  }
  else if (!f.c1quiz) { W.marker = { r: 3, c: 5 }; setHint('Поговори с Бабушкой CMOS: она поможет починить BIOS'); }
  else if (!f.c1chest) { W.marker = { r: 7, c: 11 }; setHint('Открой сундук в углу — там награда'); }
  else { W.marker = { r: 7, c: 1 }; setHint('Чердак готов! Спустись через люк в Оперативку'); }
}
async function sceneC1L1() {
  enterLevel('attic');
  placePlayer(7, 2, 7, 1); camUpdate(true);
  const bugUp = !S.flags.c1bugAt || Date.now() - S.flags.c1bugAt > 30 * 60 * 1000;
  W.objs = [
    { id: 'bios', r: 0, c: 8, vis: true, soft: () => true, on: () => say([{ who: 'bios', text: S.flags.c1quiz ? 'Жёсткий диск обнаружен. Порядок загрузки восстановлен. Дата: 01.01.2000.' : 'Выход без сохранения?' },
      { who: 'iron', text: S.flags.c1quiz ? 'Работает! Дату оставим. Бабушке так спокойнее.' : 'Только не это. Это самая страшная кнопка в мире. Из меню работает только «Выход» — остальное сломано.' }]) },
    { id: 'photo', r: 0, c: 3, vis: true, soft: () => true, on: async () => { await say([{ who: 'iron', text: 'Старая фотография. Это не шкаф, это первый жёсткий диск. Серьёзно.' }]); findFile('ibm350'); } },
    { id: 'cooler', r: 0, c: 11, vis: true, soft: () => true, on: () => say([{ who: 'sys', text: 'Вжжж.' }, { who: 'iron', text: 'Кулер охлаждает процессор. Без него тут было бы жарче, чем у меня на максимуме.' }]) },
    { id: 'cmos', r: 3, c: 4, vis: true, soft: () => !S.flags.c1rpg || S.flags.c1quiz, on: async () => {
      if (!S.flags.c1rpg) return say([{ who: 'cmos', text: 'Сначала Семёныча разбудите, солнышко. Без диска мне и проверять нечего.' }]);
      if (!S.flags.c1lever) return say([{ who: 'cmos', text: 'Сперва полки и рубильник, солнышко. Хочу видеть, что ты отличаешь оперативку от диска.' }]);
      if (!S.flags.c1quiz) return runL1Quiz();
      await say([{ who: 'cmos', text: 'Кушай пирожок, не стесняйся. Он с девяносто девятого, но цифровой.' }]);
    } },
    { id: 'vint', r: 2, c: 11, vis: true, soft: () => S.flags.c1rpg, on: async () => {
      if (!S.flags.c1rpg) return runL1Rpg();
      await say([{ who: 'vint', text: 'Тррр… Кручусь, кручусь. 5400 оборотов, как в молодости.' }]);
    } },
    { id: 'floppy', r: 6, c: 13, vis: true, soft: () => true, on: async () => { await say([{ who: 'iron', text: 'Коробка дискет 3,5 дюйма. Видел значок «Сохранить»? Вот он, оригинал.' }]); findFile('save_icon'); } },
    { id: 'chest', r: 7, c: 12, vis: true, soft: () => true, on: async () => {
      if (!S.flags.c1quiz) return say([{ who: 'iron', text: 'Заперт. Бабушка CMOS сказала: откроется, когда BIOS заработает.' }]);
      if (S.flags.c1chest) return say([{ who: 'iron', text: 'Пусто. Мы уже всё забрали. Утюги не жадные, утюги рациональные.' }]);
      S.flags.c1chest = true; gain(0, 15); save();
      await say([{ who: 'iron', text: 'Пятнадцать байтов! Бабушка копила. На подсказки пригодятся.' }]); l1Goal();
    } },
    { id: 'hatch', r: 8, c: 1, vis: true, on: async () => { sceneHub('attic'); } },
    { id: 'leak', r: 5, c: 8, fr: 5, fc: 8, t0: 0, vis: bugUp, on: () => bugEncounter() },
    ...l1ItemObjs(),
    ...[['a_battery', 3, 3], ['a_web', 0, 16]].map(([spr, r, c]) => ({ id: 'deco', spr, r, c, vis: true }))
  ];
  W.bytes = S.flags.c1l1bytes ? [] : [{ r: 6, c: 4 }, { r: 5, c: 6 }, { r: 4, c: 9 }];
  W.onByte = () => { if (!W.bytes.length) S.flags.c1l1bytes = true; };
  checkpoint('C1-L1');
  if (!S.flags.c1l1in) {
    S.flags.c1l1in = true; save();
    await cut(async () => {
      await sleep(300);
      await say([{ who: 'cmos', text: 'Ой, гости! С Новым годом вас! С двухтысячным!' },
        { who: 'iron', text: 'Бабушка CMOS — батарейка. Хранит настройки и часы, пока компьютер выключен. Села давно, вот часы и сбились.' },
        { who: 'cmos', text: 'Вы к Семёнычу? Спит он. Зависон ему нашептал, что в пятницу всё равно конец. Вот он и решил: зачем просыпаться?' },
        { who: 'iron', text: 'Без диска система не загрузится: все программы лежат у него. Надо его уговорить. Аргументами. Только правильными — Семёныч дотошный.' }]);
    });
  }
  l1Goal();
}
async function runL1Rpg() {
  W.marker = null; setHint('');
  await say([{ who: 'vint', text: 'Хррр… Кто там? Не буду я просыпаться. Уговаривайте, если сможете.' }]);
  const r = await withExit(rpgGame(), 'rpg');
  closePanel();
  S.flags.c1rpg = true; WHO.vint.sp = 'vintA';
  gain(50, 30); if (r.allStrong) award('doctor'); save();
  await say([{ who: 'vint', emo: 2, text: 'Тррр… ладно. Раскручиваюсь. 5400 оборотов в минуту, как в молодости.' },
    { who: 'vint', text: 'Только BIOS меня не видит. У него сбились настройки. Пусть кто-нибудь ему напомнит, что такое компьютер.' },
    { who: 'cmos', emo: 2, text: 'Это я могу! Только сперва проверим, отличаешь ли ты память от памяти. Разложи вещи по полкам и дёрни рубильник.' }]);
  l1Goal();
}
async function runL1Quiz() {
  W.marker = null; setHint('');
  await say([{ who: 'cmos', text: 'Садись, солнышко. Четыре вопроса — и BIOS вспомнит, что он компьютер.' }]);
  const r = await withExit(quizGame({
    qs: L1_QUIZ, kicker: 'Железный сеньор', topic: 'hardware',
    okWho: 'Бабушка CMOS: «Умница!»', badWho: 'Бабушка CMOS: «Ой, не то, солнышко»', l3: 'Совет чердака', crowd: 'Детали на чердаке проголосовали', crowdText: 'Кулер прожужжал за один вариант.',
    draw: c => { if (hubIm('q_cmos_0')) { c.imageSmoothingEnabled = false; c.drawImage(hubIm('q_cmos_0'), 6, 4, 52, 56); } else drawSprite(c, 'cmos', 4, 4, 56, 56); },
    onOk: i => { S.flags.c1bios = Math.max(S.flags.c1bios || 0, i + 1); }
  }), 'quiz1');
  closePanel();
  S.flags.c1bios = 4; S.flags.c1quiz = true;
  await say([{ who: 'bios', text: 'Жёсткий диск обнаружен. Порядок загрузки восстановлен. Дата: 01.01.2000.' },
    { who: 'iron', text: 'Дату оставим. Бабушке так спокойнее.' },
    { who: 'cmos', text: 'Спасибо, солнышко. Вот, возьми пирожок. Он из девяносто девятого, но цифровой, не испортится.' },
    { who: 'iron', text: 'Дальше — Улица Кодировок. Диск проснулся, теперь надо, чтобы текст читался.' }]);
  gain(40, 25 + r.fast);
  if (!r.errors) award('ironlogic');
  S.items = S.items || {}; S.items.pie = (S.items.pie || 0) + 1;
  S.flags.c1l1done = true; save();
  toast('Цифровой пирожок', 'Восстанавливает 1 сердце. Съесть — в меню паузы');
  toast('Загрузка системы: ' + c1Load() + '%', 'Чердак BIOS пройден', 'lvl');
  l1Goal();
}
// сердца копятся сами: одно за 10 минут (с главы 1)
setInterval(() => {
  if (!inGame || !S.flags.c1intro || S.hearts >= S.max) { if (S) S.heartT = Date.now(); return; }
  if (!S.heartT) S.heartT = Date.now();
  if (Date.now() - S.heartT >= 10 * 60 * 1000) { S.hearts++; S.heartT = Date.now(); hud(); toast('+1 сердце', 'Сердца восстанавливаются: одно за 10 минут'); save(); }
}, 5000);


