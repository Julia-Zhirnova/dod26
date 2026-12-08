'use strict';
/* ================== Утилиты, хранилище, Яндекс SDK ================== */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const isTouch = matchMedia('(pointer: coarse)').matches;
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

const KEY = 'debugquest.save', REC_KEY = 'debugquest.records', OPT_KEY = 'debugquest.opts';
const SAVE_VERSION = 1;
const Store = {
  get(k) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} }
};
// Адаптер Яндекс Игр: на Яндексе подключается SDK (/sdk.js), здесь его нет — тогда всё работает локально.
const Ya = {
  sdk: null, player: null,
  async init() {
    try { if (window.YaGames) { this.sdk = await window.YaGames.init(); try { this.player = await this.sdk.getPlayer({ scopes: false }); } catch (e) {} } } catch (e) {}
  },
  async saveCloud(d) { try { if (this.player) await this.player.setData({ save: d }); } catch (e) {} },
  async submitWpm(w) {
    try {
      if (!this.sdk) return false;
      if (this.sdk.leaderboards && this.sdk.leaderboards.setScore) { await this.sdk.leaderboards.setScore('typingWpm', w); return true; }
      const lb = await this.sdk.getLeaderboards(); await lb.setLeaderboardScore('typingWpm', w); return true;
    } catch (e) { return false; }
  }
};

function fresh() {
  return { v: SAVE_VERSION, name: 'Курсор', setting: 'retro', track: 'novice', hearts: 5, max: 5, bytes: 0, xp: 0,
    ach: [], files: [], scene: 'P00', flags: {}, topics: {}, wpmBest: 0, items: {}, skills: [], skillPts: 0 };
}
function migrate(d) {
  if (!d || typeof d !== 'object') return null;
  if (!d.v) d.v = 1; // будущие версии формата мигрируются здесь
  return Object.assign(fresh(), d);
}
let S = fresh();
let OPTS = Object.assign({ speed: 'normal' }, Store.get(OPT_KEY) || {});
function save() { Store.set(KEY, S); Ya.saveCloud(S); }
function checkpoint(id) { S.scene = id; save(); }

const LEVELS = [0, 100, 300, 600, 1000];
function levelOf(xp) { let l = 1; for (let i = 1; i < LEVELS.length; i++) if (xp >= LEVELS[i]) l = i + 1; if (xp >= 1000) l = 5 + Math.floor((xp - 1000) / 500); return l; }
function levelProgress(xp) { const l = levelOf(xp); const lo = l <= 5 ? LEVELS[l - 1] : 1000 + (l - 5) * 500; const hi = l < 5 ? LEVELS[l] : lo + 500; return (xp - lo) / (hi - lo); }

/* ================== Пиксельные иконки (SVG) ================== */
function pixSvg(rows, pal) {
  const w = rows[0].length, h = rows.length; let r = '';
  rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') r += `<rect x="${x}" y="${y}" width="1.04" height="1.04" fill="${pal[ch]}"/>`; }));
  return `<svg viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;
}
const HEART_ROWS = ['.XX.XX.', 'XwXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];
const ICON = {
  heart: pixSvg(HEART_ROWS, { X: '#ff6275', w: '#ffd0d6' }),
  heartOff: pixSvg(HEART_ROWS, { X: '#3a2328', w: '#3a2328' }),
  heartHalf: pixSvg(HEART_ROWS.map(r => [...r].map((ch, x) => ch !== '.' && x >= 4 ? 'o' : ch).join('')), { X: '#ff6275', w: '#ffd0d6', o: '#3a2328' }),
  byte: pixSvg(['...X...', '..XYX..', '.XYwYX.', 'XYYYYYX', '.XYYYX.', '..XYX..', '...X...'], { X: '#b97f22', Y: '#ffbe5c', w: '#fff1cf' }),
  trophy: pixSvg(['X.YYYYYY.X', 'XYYwYYYYYX', 'X.YYYYYY.X', '..YYYYYY..', '...YYYY...', '....YY....', '....YY....', '...XXXX...', '..XXXXXX..'], { X: '#b97f22', Y: '#ffbe5c', w: '#fff1cf' }),
  lock: pixSvg(['...XXXX...', '..X....X..', '..X....X..', '.YYYYYYYY.', '.YYYYYYYY.', '.YYYXXYYY.', '.YYYXXYYY.', '.YYYYYYYY.', '.YYYYYYYY.'], { X: '#6a8b78', Y: '#2b4c3b' }),
  file: pixSvg(['XXXXXX..', 'XwwwwXX.', 'XwYYwwXX', 'XwwwwwwX', 'XwYYYYwX', 'XwwwwwwX', 'XwYYYYwX', 'XwwwwwwX', 'XXXXXXXX'], { X: '#6cc9ff', w: '#e6f6ec', Y: '#6a8b78' }),
  star: pixSvg(['....X....', '....X....', '...XXX...', 'XXXXwXXXX', '.XXXXXXX.', '..XXXXX..', '..XX.XX..', '.XX...XX.'], { X: '#b48cff', w: '#efe4ff' }),
  pause: pixSvg(['XXXXXXX', '.......', 'XXXXXXX', '.......', 'XXXXXXX'], { X: '#e6f6ec' })
};

/* ================== HUD, уведомления, награды ================== */
let inGame = false;
function heartsHTML() { S.hearts = Math.min(S.max, Math.round(S.hearts * 2) / 2); let h = ''; for (let i = 0; i < S.max; i++) h += S.hearts >= i + 1 ? ICON.heart : S.hearts >= i + 0.5 ? ICON.heartHalf : ICON.heartOff; return h; }
function hud() {
  const h = $('#hud');
  if (!inGame) { h.hidden = true; return; }
  h.hidden = false;
  let hearts = '';
  hearts = heartsHTML();
  h.innerHTML = `<div class="hpill"><div class="hearts" id="hearts" role="img" aria-label="Сердца: ${S.hearts} из ${S.max}">${hearts}</div></div>
    <div class="hpill bytes" id="hudBytes" title="Байты — местная валюта">${ICON.byte}<span>${S.bytes}</span></div>
    <div class="hpill lvl" id="hudLvl" title="Уровень и опыт"><span class="badge">УР ${levelOf(S.xp)}</span><span class="xpbar"><i style="width:${Math.round(levelProgress(S.xp) * 100)}%"></i></span><span class="xptext">${S.xp} XP</span></div>
    ${S.flags.c1intro ? (S.flags.c2done && typeof c3Load === 'function' ? `<div class="hpill hload" title="Ядро процессора"><b>ЯДРО</b><span class="lbar"><i style="width:${c3Load()}%"></i></span><span>${c3Load()}%</span></div>` : S.flags.c1done && typeof c2Load === 'function' ? `<div class="hpill hload" title="Запуск программ"><b>ЗАПУСК</b><span class="lbar"><i style="width:${c2Load()}%"></i></span><span>${c2Load()}%</span></div>` : `<div class="hpill hload" title="Загрузка системы"><b>ЗАГРУЗКА</b><span class="lbar"><i style="width:${c1Load()}%"></i></span><span>${c1Load()}%</span></div>`) : ''}
    ${OPTS.creator ? '<div class="hpill" style="color:var(--amber);font-family:var(--head)" title="Режим создателя включён">создатель</div>' : ''}
    <div class="sp"></div>
    ${isTouch && fsCan() ? `<button class="iconbtn" id="fsBtn" type="button" aria-label="На весь экран" style="font:800 18px var(--mono);color:#cfe3da">${fsOn() ? '⤡' : '⛶'}</button>` : ''}
    <button class="iconbtn" id="pauseBtn" type="button" aria-label="Пауза и меню">${ICON.pause}</button>`;
  $('#pauseBtn').onclick = pauseMenu; if ($('#fsBtn')) $('#fsBtn').onclick = () => fsToggle();
}
function floatAt(sel, text, cls) {
  const el = $(sel); if (!el) return;
  const f = document.createElement('span'); f.className = 'float ' + (cls || ''); f.textContent = text;
  el.appendChild(f); setTimeout(() => f.remove(), 1500);
}
const TQ = []; let tBusy = false;
function toast(title, sub, kind) {
  TQ.push([title, sub, kind]);
  if (TQ.length > 4) TQ.splice(0, TQ.length - 4);
  if (!tBusy) nextToast();
}
function nextToast() {
  const it = TQ.shift(); if (!it) { tBusy = false; return; }
  tBusy = true;
  const [title, sub, kind] = it;
  const ico = { ach: ICON.trophy, lvl: ICON.star, file: ICON.file }[kind] || '';
  const t = document.createElement('div');
  t.className = 'toast ' + (kind || '');
  t.innerHTML = `${ico ? `<span class="ico">${ico}</span>` : ''}<div><b>${esc(title)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</div>`;
  $('#toasts').appendChild(t);
  setTimeout(() => t.classList.add('out'), 2300);
  setTimeout(() => { t.remove(); nextToast(); }, 2650);
}
const ACH = {
  tozhe_da: ['Тоже ДА', 'Нажать «ТОЖЕ ДА» при установке'],
  mokro: ['Проверено: мокро', 'Оступиться на болоте'],
  suhim: ['Сухим из болота', 'Пройти болото с первого раза'],
  senior: ['Сеньор за 4 минуты', 'Викторина без ошибок'],
  allo: ['Алло, это Утюг?', 'Позвонить Утюжку'],
  hello: ['Hello, World!', 'Первая строчка кода'],
  onmypc: ['У меня на компе работало', 'Открытые тесты прошли, скрытый упал'],
  countdown: ['Три, два, один, ноль, минус один', 'Первый результат в таблице рекордов'],
  notypos: ['Без опечаток', 'Точность 100% в телеграфе'],
  fixednext: ['Исправлено в следиющей версии', 'Первая победа в бою'],
  works: ['Работает — не трогай', 'Пройти пролог'],
  iron: ['Наконец-то утюг', 'Секрет: особое имя'],
  multiclick: ['Многократный клик', 'Секрет: настойчивость'],
  zen: ['Дзен Python', 'Секрет: импортировать дзен'],
  konami: ['Старый чит-код', 'Секрет: код из восьмидесятых']
};
const SECRET = ['iron', 'multiclick', 'zen', 'konami'];
const FILES = {
  first_program: ['Первая программа', 'В 1843 году Ада Лавлейс опубликовала алгоритм для Аналитической машины Бэббиджа — её считают первой программисткой.'],
  first_bug: ['Первый баг', 'В 1947 году в компьютере Mark II нашли настоящую моль и вклеили её в журнал с подписью «first actual case of bug being found».']
};
function award(id) {
  if (!(S.ach || []).includes(id) && typeof sfx === 'function') setTimeout(() => sfx('win'), 0);
  if (S.ach.includes(id)) return;
  S.ach.push(id); const a = ACH[id];
  toast(a[0], 'Ачивка · ' + a[1], 'ach'); save();
}
function findFile(id) { if (S.files.includes(id)) return; S.files.push(id); toast('Найден файл: ' + FILES[id][0], 'Прочитать можно в «Достижениях»', 'file'); save(); }
function gain(xp, bytes) {
  const before = levelOf(S.xp);
  S.xp += xp; S.bytes += bytes;
  hud();
  if (bytes) floatAt('#hudBytes', `+${bytes}`);
  if (xp) floatAt('#hudLvl', `+${xp} XP`, 'xp');
  if (levelOf(S.xp) > before) toast('Уровень ' + levelOf(S.xp) + '!', 'Утюжок гордится тобой', 'lvl');
  save();
}
function spend(bytes) { if (CREATOR()) return; S.bytes -= bytes; hud(); floatAt('#hudBytes', `−${bytes}`, 'neg'); save(); }
function topic(t, ok) { const o = S.topics[t] || (S.topics[t] = { ok: 0, err: 0 }); ok ? o.ok++ : o.err++; }
const NOVICE = () => S.track === 'novice';
const hasSkill = k => (S.skills || []).includes(k);
const slowK = () => hasSkill('slow') ? 1.2 : 1;
async function hurt() {
  if (PRACTICE) return;
  if (typeof sfx === 'function') sfx('hurt');
  if (CREATOR()) { toast('Режим создателя', 'Сердце не потрачено'); return; }
  if ((S.items || {}).shield > 0) { S.items.shield--; save(); toast('Антивирус сработал', 'Сердце цело'); return; }
  S.hearts = Math.max(0, S.hearts - 0.5); hud();
  const h = $('#hearts'); if (h) { h.classList.remove('pulse'); void h.offsetWidth; h.classList.add('pulse'); }
  const v = $('#view'); v.classList.remove('shake'); void v.offsetWidth; v.classList.add('shake');
  if (S.hearts <= 0) {
    if (hasSkill('backup') && !S.flags.backupUsed) { S.flags.backupUsed = true; S.hearts = S.max; hud(); await say([{ who: 'iron', text: 'Сработала резервная копия! Все сердца восстановлены. Один раз за главу — береги.' }]); }
    else if ((S.items || {}).pie) { S.items.pie--; S.hearts = 1; hud(); await say([{ who: 'iron', text: 'Сердца кончились — съедаем цифровой пирожок бабушки CMOS. Одно сердце есть!' }]); }
    else { await say([{ who: 'iron', text: S.flags.c1intro ? 'Сердца кончились. Перезагружаю тебя… Три сердца — и вперёд. Дальше сердца копятся сами: одно за 10 минут.' : 'Сердца кончились. Перезагружаю тебя… Готово. Три сердца — и вперёд. В прологе я добрый.' }]); S.hearts = 3; hud(); }
  }
  save();
}

/* ================== Пиксельные спрайты ================== */
// иконки интерфейса из пиксельного листа (подменяют старые SVG)
const pxIcon = k => ART_SRC[k] ? `<svg viewBox="0 0 12 12" aria-hidden="true"><image href="${ART_SRC[k][0]}" width="12" height="12" preserveAspectRatio="xMidYMid meet" style="image-rendering:pixelated"/></svg>` : null;
for (const [a, b] of [['heart', 'i_heart'], ['heartOff', 'i_heartOff'], ['byte', 'i_byte'], ['trophy', 'i_trophy'], ['lock', 'i_lock'], ['file', 'i_file'], ['star', 'i_star'], ['pause', 'i_pause']]) { const v = pxIcon(b); if (v) ICON[a] = v; }
{ const st = document.createElement('style');
  st.textContent = `.tapewrap{background:#f1e6c8 url(${ART_SRC.tape[0]}) 0 0/100% 100% no-repeat;image-rendering:pixelated}
.arena{background:#120a24 url(${ART_SRC.arena[0]}) center bottom/cover no-repeat!important;image-rendering:pixelated}
.qtop{background:#0b1220 url(${ART_SRC.stage[0]}) center/cover no-repeat;image-rendering:pixelated;padding:12px 14px}
.qtop .meta,.qtop .qtimer{text-shadow:0 2px 0 #000}
.logo img{display:block;margin:0 auto;width:256px;max-width:70vw;height:auto;image-rendering:pixelated}`;
  (document.body || document.documentElement).appendChild(st); }
{ const st = document.createElement('style'); st.textContent = `
/* ===== Пиксельный набор интерфейса: рамки и кнопки через 9-slice ===== */
:root{--fE:url(${K.fE});--fG:url(${K.fG});--fA:url(${K.fA});--fR:url(${K.fR});--fV:url(${K.fV})}
.info,.card,.test,.stat,.ach,.toast,.qcard,.reply,#dlg,#hint,.hpill,.modalbox,input[type=text],
.editor,.arena,.tapewrap,#view,#dlgPortrait{box-shadow:none!important;border:0 solid transparent;image-rendering:pixelated;
  border-image-source:var(--fr,var(--fE));border-image-slice:9 fill;border-image-width:18px;border-image-outset:5px;border-image-repeat:stretch}
.info,.card,.test,.stat,.ach,.toast,.qcard,.reply,#dlg,#hint,.hpill,.modalbox,input[type=text]{background:transparent!important}
.editor,.arena,.tapewrap,#view,#dlgPortrait{border-image-slice:9}
.info.good,.toast,.card.sel,.card:hover:not(:disabled),#hint,.test.ok,.editor:focus-within,#dlg,#dlgPortrait,.qcard{--fr:var(--fG)}
.info.tip,.toast.ach,.reply,.modalbox,.tapewrap{--fr:var(--fA)}
.info.badb,.test.bad{--fr:var(--fR)}
.toast.lvl,.arena{--fr:var(--fV)}
.btn,.chip,.iconbtn{box-shadow:none!important;background:transparent!important;border:0 solid transparent;image-rendering:pixelated;
  border-image:url(${K.bN}) 5 5 7 5 fill / 10px 10px 14px 10px stretch}
.btn:hover:not(:disabled),.chip:hover,.iconbtn:hover{border-image-source:url(${K.bH});color:#06140c}
.btn:active:not(:disabled),.chip:active,.iconbtn:active{border-image-source:url(${K.bP})}
.btn.primary{border-image-source:url(${K.bG});color:#06140c}
.btn.primary:hover:not(:disabled){border-image-source:url(${K.bG});filter:brightness(1.12)}
.btn:disabled{border-image-source:url(${K.bD});color:#2a2f33;opacity:.75}
.answers .btn.ok{border-image-source:url(${K.bG})!important;color:#06140c}
.answers .btn.bad{border-image-source:url(${K.bR})!important;color:#fff}
.btn .key,.answers .btn .key{background:rgba(0,0,0,.35)}
.chip{color:#bfffd6}.chip.sym{color:var(--fg)}
.xpbar{background:url(${K.barE}) 0 0/100% 100% no-repeat;box-shadow:none;height:12px;image-rendering:pixelated}
.xpbar i{background:url(${K.barF}) 0 0/90px 100% no-repeat;image-rendering:pixelated}
.timer{background:url(${K.barE}) 0 0/100% 100% no-repeat;height:12px;image-rendering:pixelated}
.timer i{background:url(${K.barF}) 0 0/100% 100% no-repeat!important;filter:hue-rotate(var(--hr,0deg))}
.qcard .timer i{--hr:-95deg}
/* фон экранов — та же плата, что и на карте, но приглушённая */
#panel,body{background:linear-gradient(rgba(5,11,9,.88),rgba(5,11,9,.88)),url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAAYCAIAAABvFaqvAAACPklEQVR42n1Vu27jMBCcISmDVpJCQJrgrr1fue7+v0gbI00AAWdLJkSRe8VKFGU7x0oi9zEzu0uy+/PbeQCIXwFlHQ+4TqhW8+p3Bvsj31n3/GbXHR+HDIDWPL/Zy6fJOR9aAyCO4jsL+DgKAIiAXD6uE4Dz+2Dq2LSGdtmRLBrFd1ZENqMSBVBjRer+fkQABEDSULJA5HxaPH1nQ5+4BRFWiSVlHA8C8Do5XqeXX0+hT3HIztN3To3Op3ka8qRkC4QCamOxnLmaF4DQJwVSPAXYUVv9bzacHA/lR8VunvbC3USwRhUsOqBGtEKw/wnhO1uQAjh/xB0iApfPBED7QL8XYUsscttXN4+Xn035Db1xAiALDVWgnLIKs4MjIklAFiJzuBXUlQy6FYcMqajVolYdpPZzUDgpfgVHgIYbeU1b/Ovvu0qp6nEEACOAZFGQoU8QoTVNy6YlDW+dRQDQULE4j6blyw/HZ79Qi6PMIWla5xfaoU/TIKzg0BrJIinTmtCnYiaXsASi4UqbDzqABNC0XPc4B8wB59Nc5saVosSRWrt5vS3mgKUDRACU6dEBupkVZ6ypS6Dr8pm0a4lvVhVimbVyH4U+zWHp/ZXIFmcOqEXZlbWMSLGQLKVN6mlQjNOQpzEDIHiPy+1m3bDk39hZs92isl0p2F8J7vw+SHuo82xjfdeBRfj7I9O8ek0l62gUgjc5eS82CVKvHVdrMQ2Z/LZQj5+QVsfLu/ohehhDgNB7uTx+i+IIwMev8A9EI1CL/GIDtgAAAABJRU5ErkJggg==) 0 0/48px 48px;image-rendering:pixelated}
/* диалог: бумажное окно с тёмным текстом, как в старых RPG */
#dlgMore{bottom:22px;right:28px} /* ===== крупнее: диалог, верхняя панель, цель ===== */ #stage{position:relative} #dlg{position:absolute;left:14px;right:14px;bottom:14px;z-index:7;grid-template-columns:auto minmax(0,1fr);gap:22px;padding:22px 26px;min-height:168px;background:transparent} #dlgPortrait{width:120px;height:120px} #dlgName{font-size:16px;padding:4px 12px} #dlgText{font-size:22px;line-height:1.5;min-height:72px;color:var(--fg)} #modal{z-index:9} #stage.talking #panel .wrap{padding-bottom:230px} #hud{min-height:52px;gap:16px} .hpill{height:48px;padding:0 16px;gap:10px} .hearts svg{width:26px;height:22px} .bytes{font-size:20px}.bytes svg{width:22px;height:22px} .xpbar{width:130px;height:14px}.xpbar i{background-size:130px 100%!important} .iconbtn{width:56px;height:48px}.iconbtn svg{width:24px;height:24px} .badge{font-size:14px} .xptext{font-size:15px} #hint{top:14px;left:14px;padding:12px 18px;font-size:18px;font-weight:600;color:#f2fff6;gap:12px;align-items:center} #hint b{font-size:13px;padding:4px 8px;background:var(--amber)} #hint.pop{animation:hpop .6s ease-out} @keyframes hpop{0%{transform:scale(1.12);filter:brightness(1.6)}100%{transform:none;filter:none}} /* экраны выбора: фон «установки в компьютер» и картинки */ #panel.setupBg{background:linear-gradient(rgba(4,8,22,.78),rgba(4,8,22,.9)),var(--setupImg) center/cover no-repeat;image-rendering:pixelated} .cimg{display:block;width:100%;aspect-ratio:3/2;object-fit:cover;image-rendering:pixelated;margin-bottom:6px;box-shadow:0 0 0 2px #050a07} .cimg.lock{display:grid;place-items:center;background:#0a1410} .cimg.lock img{width:44px;height:auto;opacity:.6;image-rendering:pixelated} .card .ava{width:64px;height:auto;image-rendering:pixelated;margin-bottom:4px} .nameart{display:flex;gap:18px;align-items:flex-end}.nameart img{height:72px;width:auto;image-rendering:pixelated} .menu .foot{background:none;padding:0;color:#cfe3d6;text-shadow:0 2px 0 #000} @media (max-width:640px){   #dlg{left:8px;right:8px;bottom:8px;gap:14px;padding:16px 18px;min-height:132px}   #dlgPortrait{width:72px;height:72px}   #dlgText{font-size:18px;min-height:56px}   #stage.talking #panel .wrap{padding-bottom:190px}   #hud{gap:8px}.hpill{height:44px;padding:0 10px}   .hearts svg{width:19px;height:16px}   .bytes{font-size:17px}.bytes svg{width:18px;height:18px}   .xpbar{width:56px}.xpbar i{background-size:56px 100%!important}   .iconbtn{width:48px;height:44px}   #hint{font-size:15.5px;padding:10px 14px;top:10px;left:10px} } 
#exitBtn{position:absolute;top:12px;right:14px;z-index:6;min-height:40px}
#skipBtn{position:absolute;top:60px;right:14px;z-index:6;min-height:40px}
#atkBtn{position:absolute;right:16px;bottom:16px;z-index:5;width:68px;height:68px;font-size:30px;border-radius:50%;touch-action:manipulation}
#view.task #panel .wrap{padding-top:68px}
body{-webkit-user-select:none;user-select:none}
input,textarea,#code{-webkit-user-select:text;user-select:text}
#dlgName{box-shadow:0 0 0 3px #0b1410;margin-bottom:10px}
/* меню: картинка на весь экран, кнопки — в рамке */
.menu{position:relative;isolation:isolate;justify-content:center}
#menuArt{position:absolute!important;inset:0;width:100%!important;height:100%!important;aspect-ratio:auto!important;z-index:-1}
.menu .logo img{width:300px;max-width:76vw;filter:drop-shadow(0 4px 0 #050a07)}
.menu .sub{background:#050a07;padding:4px 10px;box-shadow:0 0 0 3px #050a07}
.menu-list{position:relative;padding:26px 24px!important;width:min(380px,100%)}
.menu-list::before{content:'';position:absolute;inset:0;z-index:-1;background:rgba(5,12,10,.78);backdrop-filter:blur(3px);border-left:4px solid var(--phos)}
.menu-list .btn{justify-content:flex-start;text-align:left;padding-left:18px}.menu-list .btn.primary{justify-content:center}
.menu .sub{font-size:13px;letter-spacing:.08em}.menu .foot{opacity:.7}
.bootlog,.foot{background:rgba(5,10,7,.85);padding:6px 10px}
.menu .logo img{animation:logoFloat 3.2s ease-in-out infinite}
@keyframes logoFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
.menu-list .btn[data-ic]{white-space:nowrap}.menu-list .btn[data-ic]::before{content:attr(data-ic);display:inline-block;width:1em;margin-right:6px;flex:none;text-align:center;color:var(--amber);font-family:var(--pixel)}
.menu-list .btn.primary[data-ic]::before{color:inherit}
.menu .sub{border-left:3px solid var(--amber)}
@media (prefers-reduced-motion:reduce){.menu .logo img{animation:none}}
/* оформление меню под фон «Двоичное болото» */
.menu .logo img{filter:drop-shadow(0 0 16px rgba(169,92,255,.45)) drop-shadow(0 4px 0 #040817)}
.menu .sub{background:rgba(6,10,30,.9);color:#ffc95c;border-left:3px solid #ffc95c;box-shadow:0 0 0 3px rgba(6,10,30,.9)}
.menu-list::before{background:linear-gradient(180deg,rgba(9,16,44,.82),rgba(6,12,30,.86))!important;border-left:4px solid #7dff9a!important;box-shadow:inset 0 0 0 2px rgba(63,198,255,.22),0 0 24px rgba(125,255,154,.12)}
.menu-list .btn[data-ic]::before{color:#6fd8ff}
.menu-list .btn.primary[data-ic]::before{color:inherit}
.menu .foot{background:rgba(6,10,30,.75);padding:3px 10px;color:#9fd8c0;opacity:1!important}
@media (min-width:900px){.menu{padding-left:max(32px,4vw)!important}.menu-list{width:min(330px,100%)!important}}
@media (min-width:900px){.menu{align-items:flex-start;padding-left:max(48px,8vw)}.menu .logo img{margin:0}.bootlog{width:380px}}
 /* ===== верхняя строка — крупно ===== */ #hud{min-height:64px;gap:18px} .hpill{height:60px;padding:0 20px;gap:12px} .hearts{gap:4px}.hearts svg{width:34px;height:29px} .bytes{font-size:26px}.bytes svg{width:30px;height:30px} .lvl .badge{font-size:12px;padding:7px 8px 6px} .xpbar{width:170px;height:18px}.xpbar i{background-size:170px 100%!important} .xptext{font-size:17px;color:#cfe3d6} .iconbtn{width:68px;height:60px}.iconbtn svg{width:30px;height:30px} #dlgSkip{top:12px;right:16px;color:#cfe3d6;font-size:14px;font-weight:600;background:rgba(0,0,0,.35);padding:6px 12px;min-height:34px} body.talking #toasts{bottom:calc(200px + env(safe-area-inset-bottom,0px))} @media (max-width:640px){   #hud{min-height:50px;gap:6px}   .hpill{height:48px;padding:0 8px;gap:5px}   .hearts{gap:2px}.hearts svg{width:18px;height:16px}   .bytes{font-size:18px}.bytes svg{width:18px;height:18px}   .lvl .badge{font-size:9px;padding:4px 5px 3px}   .xpbar{width:40px;height:12px}.xpbar i{background-size:40px 100%!important}   .iconbtn{width:46px;height:48px}.iconbtn svg{width:22px;height:22px}   .toast{pointer-events:none} } /* ===== глава 1 ===== */ .bootscr{position:absolute;inset:0;background:#000;display:flex;align-items:center;justify-content:center;padding:24px} .bootscr pre{font-family:var(--mono);color:#e8e8e8;font-size:clamp(14px,2.4vw,22px);line-height:1.6;margin:0;white-space:pre-wrap;min-width:min(560px,100%)} .bootscr pre.shake{animation:bshake .35s steps(2) 2} @keyframes bshake{0%{transform:translate(0)}50%{transform:translate(3px,-2px)}100%{transform:translate(0)}} .loadbar{height:22px;background:url(${K.barE}) 0 0/100% 100% no-repeat;image-rendering:pixelated;margin:4px 0 18px;position:relative} .loadbar i{display:block;height:100%;background:url(${K.barF}) 0 0/100% 100% no-repeat;image-rendering:pixelated} .loccards{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:18px;margin-bottom:18px} .card .d{display:block;color:var(--dim);font-size:15px;margin:4px 0 8px} .card .tag{display:inline-block;font-family:var(--head);font-size:12px;padding:3px 8px;background:#0a1410;color:#cfe3d6} .card.sel .tag{background:var(--phos);color:#06140c} .answers .btn.half{border-image-source:url(${K.bA})!important;color:#06140c}  .hload b{font-family:var(--head);font-size:12px;color:#cfe3d6}.hload .lbar{width:90px;height:14px;background:url(${K.barE}) 0 0/100% 100% no-repeat;image-rendering:pixelated}.hload .lbar i{display:block;height:100%;background:url(${K.barF}) 0 0/90px 100% no-repeat;image-rendering:pixelated}.hload span:last-child{font-family:var(--head);color:var(--amber);font-size:16px} @media (max-width:640px){.hload{display:none}} `; (document.body || document.documentElement).appendChild(st); }
{ const st = document.createElement('style'); st.textContent = `
/* ===== Окна поверх мира и спокойные задания ===== */
#panel.over:not(.setupBg){background:rgba(3,9,7,.55)!important;backdrop-filter:blur(2px);display:flex;flex-direction:column;padding:16px 0}
#panel.over:not(.setupBg) .wrap{margin:auto;width:min(980px,calc(100% - 40px));max-width:none;background:#0d1a16f5;padding:30px 34px 32px;gap:22px;
  border:3px solid #3f8a63;box-shadow:0 0 0 3px #050b08,0 0 0 6px #1d3a2e,0 18px 40px rgba(0,0,0,.6)}
#panel .wrap{font-size:18px}
/* шапка окна персонажа */
.npchead{display:flex;gap:18px;align-items:center;padding-bottom:18px;border-bottom:2px solid #1f3a31}
.npcpic{width:88px;height:88px;flex:none;image-rendering:pixelated;background:#050a07}
.npcsay{display:flex;flex-direction:column;gap:6px;min-width:0}
.npcsay b{font-size:16px;letter-spacing:.02em}
.npcsay p{font-size:20px;line-height:1.4;color:#e8f2ec;margin:0}
.phead{display:flex;align-items:center;gap:14px;flex-wrap:wrap}
.phead h2{font-family:var(--head);font-size:30px;line-height:1.1;color:#fff;margin:0}
.pchip{font-family:var(--mono);font-size:17px;color:var(--amber);background:#17261f;padding:6px 12px}
/* карточки: плоские, рамка только у выбранной */
#panel .card{border-image:none!important;border:2px solid #2a4a3f!important;background:#14251f!important;padding:18px;min-height:0;gap:10px}
#panel .card:hover:not(:disabled){border-color:var(--amber)!important;background:#1b3029!important}
#panel .card.sel{border-color:var(--phos)!important}
#panel .card:disabled{opacity:.6}
#panel .card .t{font-size:20px}
#panel .card .d{font-size:16px;color:#b9cdc4}
/* инфо-блоки: полоска слева вместо рамки */
#panel .info{border-image:none!important;border:0!important;border-left:4px solid #3a6a5a!important;background:#12221d!important;padding:14px 18px;margin:0}
#panel .info.good{border-left-color:var(--phos)!important}
#panel .info.tip{border-left-color:var(--amber)!important}
#panel .info.badb{border-left-color:var(--red)!important}
#panel .info h3{font-size:20px;color:#fff}
#panel .info p{font-size:17px;line-height:1.5}
/* викторина: одна точка внимания — вопрос */
#panel .qtop{background:none!important;padding:0!important;gap:16px}
#panel .qtop .meta,#panel .qtop .qtimer{text-shadow:none}
#panel .qtop .kicker{font-size:13px}
#panel .qtop .rank{font-size:17px}
#panel .qtimer{font-size:34px}
#panel .ladder{gap:4px}
#panel .ladder div{border-top-width:4px;font-size:13px;color:#5f7a70}
#panel .ladder div.now{color:var(--amber)}
#panel .ladder div.done{color:var(--phos)}
#panel .qcard{border-image:none!important;background:none!important;padding:6px 0 0;margin:0;gap:14px}
#panel .qcard .kicker{font-size:14px;color:#7fa596}
#panel .qcard h3{font-size:28px;line-height:1.3;color:#fff;font-weight:700}
#panel .qcard .timer{height:8px}
#panel .answers{gap:14px;padding:0}
#panel .answers .btn{border-image:none!important;border:2px solid #2f5a4c;background:#16302a!important;color:#eef6f1!important;font-size:20px;min-height:66px;padding:12px 16px;box-shadow:0 4px 0 #07110d}
#panel .answers .btn:hover:not(:disabled){border-color:var(--amber);background:#1d3a32!important;color:#fff!important}
#panel .answers .btn:active:not(:disabled){transform:translateY(2px);box-shadow:0 2px 0 #07110d}
#panel .answers .btn .key{background:#0b1a15;color:var(--amber);min-width:30px;height:30px;display:inline-grid;place-items:center;font-size:15px}
#panel .answers .btn.ok{background:#1b5a34!important;border-color:var(--phos)!important;color:#fff!important}
#panel .answers .btn.bad{background:#5a1c26!important;border-color:var(--red)!important;color:#fff!important}
#panel .answers .btn.half{background:#4a3a14!important;border-color:var(--amber)!important;color:#fff!important}
#panel .answers .btn:disabled:not(.ok):not(.bad):not(.half){opacity:.4}
#panel .lifes{gap:10px;padding:0;align-items:center}
#panel .lifes::before{content:'Подсказки';font-size:13px;letter-spacing:.1em;text-transform:uppercase;color:#6f8c81;font-weight:700;margin-right:4px}
#panel .lifes .btn{border-image:none!important;border:2px dashed #35584c;background:transparent!important;color:#cfe3da!important;min-height:38px;font-size:15px}
#panel .lifes .btn:hover:not(:disabled){border-color:var(--amber);color:var(--amber);background:transparent}
#panel .lifes .btn:disabled{opacity:.3;text-decoration:line-through}
.instbox{min-width:min(420px,86vw)}.insth{font:700 20px var(--head);color:#fff;margin:0 0 10px}.instbox .timer{height:16px}
.instrow{display:flex;justify-content:space-between;gap:12px;margin-top:10px;font-size:15px;color:#9fb8ad}.instrow b{font:700 18px var(--mono);color:var(--phos);font-variant-numeric:tabular-nums}
.instrow b.glitch{color:#ff6ad5;animation:shk .1s infinite}@keyframes shk{50%{transform:translateX(2px)}}
.c1boot{min-height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:28px;padding:30px 16px}
.crt{width:min(620px,100%);background:#0a1030;border:4px solid #0b1410;box-shadow:0 0 0 4px #2a3566,0 0 40px rgba(80,120,255,.25) inset;padding:22px 24px;position:relative;overflow:hidden}
.crt::after{content:'';position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.18) 0 2px,transparent 2px 4px);pointer-events:none}
.crtlogo{font-family:var(--pixel);font-size:18px;color:#ffd36b;letter-spacing:.06em;margin-bottom:14px}
.crt pre{font:600 15px/1.6 var(--mono);color:#cfe0ff;margin:0;min-height:120px;white-space:pre-wrap}
.crtbar{height:14px;border:2px solid #5068b0;margin-top:14px;background:#050820}.crtbar i{display:block;height:100%;width:0;background:repeating-linear-gradient(90deg,#7fb0ff 0 10px,#5068b0 10px 12px)}
.crtst{font:600 14px var(--mono);color:#9fb0e0;margin-top:8px}.crt.stuck{animation:shk .12s 6}
.c1title{text-align:center;opacity:0;transform:translateY(10px);transition:all .6s;max-width:520px}.c1title.on{opacity:1;transform:none}
.c1h{font-family:var(--pixel);font-size:clamp(26px,6vw,44px);color:#5af28f;text-shadow:0 4px 0 #0b1410;margin:6px 0 12px}.c1title p{color:#cfe3da;font-size:17px;line-height:1.5;margin:0}
.ctlhelp{display:grid;grid-template-columns:1fr 1fr;gap:6px 14px;margin-top:14px;font-size:14px;color:#cfe3da}.ctlhelp b{color:var(--amber)}
.dbg{display:grid;grid-template-columns:1.6fr 1fr;gap:14px}.dcode{background:#0a1622;border:2px solid #1f3a31;padding:8px 0}
.dl{display:flex;gap:12px;align-items:center;padding:6px 14px;font:600 18px var(--mono);color:#cfe3da}.dl.done{opacity:.55}.dl.cur{background:#1b3029;box-shadow:inset 4px 0 0 var(--amber)}
.dn{color:#5f7a70;width:18px;text-align:right}.dq{margin-left:auto;color:var(--amber)}
.dvars{background:#12221d;padding:12px;display:flex;flex-direction:column;gap:8px}.dv{display:flex;justify-content:space-between;font:600 18px var(--mono);border-bottom:1px solid #2a4a3f;padding-bottom:4px}.dv b{color:var(--amber)}
@media (max-width:640px){.dbg{grid-template-columns:1fr}.dl{font-size:15px}}
.sigs{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.sig{display:flex;flex-direction:column;align-items:center;gap:8px;padding:14px 6px;background:#14251f;border:2px solid #2a4a3f;color:#eef6f1;font:700 17px var(--ui);cursor:pointer;box-shadow:0 4px 0 #07110d}
.sig i{width:44px;height:44px;border-radius:50%;background:var(--c);border:3px solid #0b1410;box-shadow:0 0 14px var(--c)}.sig:hover{border-color:var(--amber)}
.pcode{font:600 18px/1.55 var(--mono);color:#cfe3da;background:#0a1622;border:2px solid #1f3a31;padding:12px 16px;margin:0;white-space:pre-wrap}
.seq{display:flex;gap:8px;flex-wrap:wrap;min-height:46px;align-items:center;background:#0a1622;padding:8px 12px;border:2px dashed #2a4a3f}.seq b{font:700 22px var(--mono);color:var(--amber);background:#1b3029;padding:2px 10px}
.numpad{grid-template-columns:repeat(5,1fr);max-width:none}
.tword{font:800 30px var(--mono);color:#ff8ad8;text-align:center;letter-spacing:.04em}.tin{font:700 26px var(--mono);padding:10px 14px;width:100%;background:#0a1622;color:#fff;border:2px solid #2a4a3f}.tin.bad{border-color:var(--red);color:#ffb3c0}
.wrap.spin{animation:spinw .9s}@keyframes spinw{30%{transform:rotate(-1.5deg)}60%{transform:rotate(1.5deg)}}
.ordl{justify-content:space-between}.ob{display:flex;gap:6px}.answers.one{grid-template-columns:1fr}
/* итог рубильника */
.lvrow{display:flex;gap:14px;padding:12px 14px;background:#12221d;border-left:4px solid #3a6a5a}.lvrow.ok{border-left-color:var(--phos)}.lvrow.bad{border-left-color:var(--red);background:#22161a}
.lvrow>b{font-size:22px;width:22px}.lvrow.ok>b{color:var(--phos)}.lvrow.bad>b{color:var(--red)}.lvn{font-weight:700;font-size:18px;color:#fff}.lvrow p{margin:6px 0 0;font-size:16px}
/* босс */
.bhead{display:flex;gap:16px;align-items:center;padding-bottom:12px;border-bottom:2px solid #2a1f40}
#bossc{width:96px;height:96px;image-rendering:pixelated;background:#0c0818;flex:none}
.bmeta{display:flex;flex-direction:column;gap:6px;flex:1}.bname{font:700 24px var(--head);color:#d9c6ff}
.bhp{display:flex;gap:6px}.bhp i{flex:1;max-width:110px;height:14px;background:#2a1f33;border:2px solid #0b1410}.bhp i.on{background:#b04cff}
.bphase{font-size:13px;color:#9a8fb8;font-weight:700;letter-spacing:.06em;text-transform:uppercase}
.moji{color:#d58cff!important;font-family:var(--mono)!important}
.shields{display:flex;gap:12px;flex-wrap:wrap}.shield{font:700 22px var(--mono);padding:10px 16px;border:3px solid #5af2ff;color:#c8f6ff;background:#0c1830;border-radius:30px}
.shield.cur{border-color:#d58cff;box-shadow:0 0 14px #b04cff}.shield.gone{opacity:.25;text-decoration:line-through}
.mono{font-family:var(--mono)}
.kinput{display:flex;justify-content:space-between;align-items:center;background:#0a1622;border:2px solid #2a4a3f;padding:10px 16px;font:700 30px var(--mono);color:#fff;max-width:340px}.kinput small{font-size:14px;color:#8fb0a3}
.kpad{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-width:340px}.kpad .btn{font:700 22px var(--mono);min-height:54px;justify-content:center}
.scream{font:800 clamp(26px,6vw,54px) var(--mono);color:#d58cff;text-align:center;letter-spacing:.04em;text-shadow:0 0 18px #7a3cff;padding:8px 0;word-break:break-all}
.bootsplash{align-items:center;justify-content:center;min-height:80vh;text-align:center}.eos{font:700 46px var(--head);color:#cfe3da;letter-spacing:.06em}
.dots{display:flex;gap:14px;justify-content:center;font-size:40px}.dots i{width:14px;height:14px;background:#5af28f;animation:dq 1s infinite}.dots i:nth-child(2){animation-delay:.2s}.dots i:nth-child(3){animation-delay:.4s}
@keyframes dq{50%{opacity:.2}}.cameo{color:#8fb0a3;font-size:15px;max-width:560px}.hg{display:inline-block;animation:sp 1s linear infinite}@keyframes sp{to{transform:rotate(360deg)}}
.books{display:flex;align-items:flex-end;gap:6px;flex-wrap:wrap;padding:12px;background:#0a1622;border:2px solid #1f3a31;min-height:150px}.book{width:46px;display:flex;align-items:flex-start;justify-content:center;padding-top:6px;background:hsl(var(--h) 45% 42%);border:2px solid #0b1410;box-shadow:inset -6px 0 0 rgba(0,0,0,.2)}.book b{font:800 18px var(--mono);color:#fff4d6}.books .sw{min-width:34px;padding:6px 4px;align-self:center}
.glog{display:flex;flex-wrap:wrap;gap:6px;min-height:20px}.glog span{font:700 14px var(--mono);padding:4px 8px;border:2px solid #2a4a3f;background:#0a1622}.glog .up{color:#8fd0ff}.glog .down{color:#ffb38a}.glog .ok{color:#5af28f;border-color:#5af28f}
.bugl{display:flex;gap:12px;width:100%;text-align:left;background:none;border:0;border-bottom:1px solid #12261f;padding:8px 12px;color:#cfe3da;font:600 16px var(--mono);cursor:pointer}.bugl:hover{background:#13302a}.bugl .dn{color:#4a7a5f;min-width:18px}.bugl code{white-space:pre}.endscr .cards{grid-template-columns:repeat(4,1fr)}@media (max-width:700px){.endscr .cards{grid-template-columns:repeat(2,1fr)}}
@keyframes frz{0%,100%{filter:none}20%,80%{filter:grayscale(1) brightness(.6)}}.wrap.frozen{animation:frz 2.5s;pointer-events:none}
.endscr .cards .card{cursor:default}
.trow{display:grid;grid-template-columns:160px 1fr 50px;gap:12px;align-items:center;font-size:16px}.trow b{color:var(--amber);font-family:var(--mono)}
/* карта лабиринта */
.rg-map{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.rg-map i{width:22px;height:22px;border:2px solid #4a3a28;background:#1a120b;display:inline-grid;place-items:center;font-style:normal}
.rg-map i.done{background:#5a4326}.rg-map i.now{border-color:var(--amber);background:#3a2a1a}.rg-map i.boss{width:28px;color:#c9a8ff}.rg-map b{color:#6b5a44}
/* блок-схемы и лабиринт */
.flow{background:#0a1622;border:2px solid #1f3a31;padding:6px}.flow .ftx{font:700 13px var(--ui);text-anchor:middle}.flow .flab{font:700 12px var(--ui);fill:#ffd36b}.flow .fslot{cursor:pointer}
.fblk.fake{background:#2a2140;border-color:#6b5aa0}
.fbeds{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}.fbed{height:34px;border:2px solid #0b1410;display:grid;place-items:center;font-size:18px}.fbed.d{background:#7a5a33}.fbed.w{background:#2f6a3a}.fbed.here{outline:3px solid #ffd36b}
.rg-ups{display:flex;gap:8px;flex-wrap:wrap}
.rg-doors{display:grid;grid-template-columns:1fr 1fr;gap:16px}.rg-door{display:flex;flex-direction:column;align-items:center;gap:10px;padding:26px 10px;background:#3a2a1a;border:3px solid #0b1410;border-radius:60px 60px 4px 4px;color:#f2e6c9;font:700 18px var(--ui);cursor:pointer;box-shadow:0 5px 0 #07110d}
.rg-door:hover{border-color:var(--amber)}.rg-ic{font-size:40px;line-height:1;color:var(--amber)}
/* схемы и покер */
.ctask{font-size:18px;line-height:1.45;margin:0;color:#e8f2ec}
.circ{background:#0a1622;border:2px solid #1f3a31;padding:8px}
.circ .cin{font:700 18px var(--mono);fill:#e8f2ec}.circ .cv{font:700 16px var(--mono);fill:#5f7a70}.circ .cv.on{fill:#5af28f}
.circ .csym{font:800 26px var(--mono);fill:#0b1410;text-anchor:middle}.circ .csym.q{fill:#ffd36b}
.circ .clab{font:700 12px var(--ui);fill:#9fb8ad;text-anchor:middle}.circ .cslot{cursor:pointer}.circ .cslot:hover rect{stroke:#ffd36b}
.cpal{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.chip.gch{font:700 17px var(--ui);padding:8px 14px;background:#16302a;border:2px solid #2f5a4c;color:#eef6f1;cursor:pointer}.chip.gch:disabled{opacity:.4}.chip.gch small{color:#8fb0a3}
.ttab{border-collapse:collapse;font:600 16px var(--mono)}.ttab th,.ttab td{border:1px solid #2a4a3f;padding:5px 12px;text-align:center}.ttab th{color:#8fb0a3;font-size:13px}.ttab tr.cur{background:#1b3029}
.okc{color:var(--phos)}.badc{color:var(--red)}
.pk-task{display:flex;gap:10px;flex-wrap:wrap}.pk-v{background:#14251f;padding:8px 14px;font:600 17px var(--mono);color:#cfe3da}.pk-v b{color:#fff}.pk-v.goal{background:#3a2f12}.pk-v.goal b{color:var(--amber)}
.pk-row{display:flex;flex-direction:column;gap:8px}.pk-slot,.pk-hand{display:flex;gap:8px;flex-wrap:wrap;min-height:66px;align-items:center;padding:8px;background:#0a1622;border:2px dashed #2a4a3f}.pk-hand{background:transparent;border-style:solid}
.pk-card{min-width:54px;height:62px;padding:0 10px;background:#f2efe4;color:#0b1410;border:3px solid #0b1410;font:800 18px var(--ui);cursor:pointer;box-shadow:0 4px 0 #07110d}
.pk-card.op{background:#dfe8f5}.pk-card.fn{background:#ffe7b0}.pk-card.dm{background:#d9c8ff}.pk-card:active{transform:translateY(2px)}
.pk-prev{font:700 18px var(--mono);color:var(--amber)}
/* кодовый замок */
.bitlock{display:grid;grid-template-columns:repeat(8,1fr);gap:8px}
.bitbtn{display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px 0 12px;background:#14251f;border:2px solid #2a4a3f;color:#cfe3da;font-family:var(--mono);cursor:pointer;box-shadow:0 4px 0 #07110d}
.bitbtn .bw{font-size:13px;color:#8fb0a3}.bitbtn .bv{font-size:30px;font-weight:700;line-height:1}
.bitbtn.on{background:#1b5a34;border-color:var(--phos);color:#fff}.bitbtn.on .bw{color:#d8ffe6}
.bitbtn .bimg{width:34px;height:34px;image-rendering:pixelated}.bitbtn .bsw{width:24px;height:auto;image-rendering:pixelated}
.bitbtn:hover{border-color:var(--amber)}.bitbtn:active{transform:translateY(2px);box-shadow:0 2px 0 #07110d}
.bsum{font-size:18px;color:#cfe3da;margin:0}.bsum b{color:var(--amber);font-family:var(--mono)}
/* драка «клики» */
.fhead{display:flex;align-items:center;gap:14px}
.fhead #fpor{width:56px;height:56px;background:#050a07;image-rendering:pixelated;flex:none}
.fmeta{flex:1;min-width:0}.fmeta .rank{font-size:20px;font-weight:700;color:#fff}
#fhp{width:120px;height:24px;image-rendering:pixelated}
.fask{font-size:22px;line-height:1.35;color:#e8f2ec}.fask b{color:var(--amber);font-family:var(--mono)}
.farena{position:relative;width:100%;touch-action:manipulation;user-select:none}
#farena{display:block;width:100%;cursor:crosshair;border:2px solid #1f3a31}
.fmsg{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);background:#0d1a16f0;border-left:4px solid var(--amber);padding:8px 14px;font-size:16px;max-width:90%;color:#e8f2ec}
.fmsg b{color:var(--amber)}
.fbar{display:flex;align-items:center;gap:12px;font-size:14px;color:#9fb8ad;text-transform:uppercase;letter-spacing:.08em;font-weight:700}
.lbar{flex:1;height:10px;background:#12221d;border:2px solid #2a4a3f}.lbar i{display:block;height:100%;width:0;background:#7a6fe0;transition:width .2s}
@media (max-width:640px){
  .fask{font-size:18px}
  .bitlock{gap:4px}.bitbtn .bv{font-size:22px}.bitbtn .bw{font-size:10px}.bitbtn .bimg{width:24px;height:24px}.bitbtn .bsw{width:18px}
  #panel .answers .btn{flex-wrap:nowrap}
  .fmsg{font-size:13px;bottom:6px;padding:6px 10px;max-width:96%}
  .fhead .kicker{display:none}.fhead #fpor{width:44px;height:44px}
  #panel.over:not(.setupBg){padding:8px 0}
  #view.task #panel.over:not(.setupBg){padding-top:58px}
  #panel .qtop .kicker{font-size:11px;letter-spacing:.06em}
  #panel .qtop .rank{font-size:15px}
  #panel.over:not(.setupBg) .wrap{width:calc(100% - 16px);padding:20px 16px 22px;gap:16px}
  .npcpic{width:64px;height:64px}.npcsay p{font-size:17px}
  .phead h2{font-size:24px}
  #panel .answers{grid-template-columns:1fr}
  #panel .qcard h3{font-size:22px}
  #panel .answers .btn{font-size:18px;min-height:56px}
  #panel .ladder div{font-size:11px}
}
`; (document.body || document.documentElement).appendChild(st); }
document.documentElement.style.setProperty('--setupImg', `url(${ART_SRC.vortex[1]})`);
window.addEventListener('resize', () => { if ($('#menuArt')) requestAnimationFrame(drawMenuArt); });
const ART = {}, ART_MAP = { iron: 'iron', frog: 'bit', calc: 'pal', zav: 'zav', blot: 'opc', cursor: 'cur' };
for (const k in ART_SRC) ART[k] = ART_SRC[k].map(src => { const i = new Image(); i.src = src; return i; });
function artIm(key, i) { const fr = ART[key]; if (!fr) return null; const im = fr[((i % fr.length) + fr.length) % fr.length]; return im.complete && im.naturalWidth ? im : null; }
// пиксельный спрайт: центр по x, низ по y, k — размер одного пикселя спрайта
function drawPx(c, key, i, cx, by, k, alpha) {
  const im = artIm(key, i); if (!im) return false;
  const w = Math.round(im.naturalWidth * k), h = Math.round(im.naturalHeight * k);
  c.save(); if (alpha != null) c.globalAlpha *= alpha; c.imageSmoothingEnabled = false;
  c.drawImage(im, Math.round(cx - w / 2), Math.round(by - h), w, h); c.restore(); return true;
}
function drawArt(c, key, x, y, w, h, alpha, bottom, period) {
  const fr = ART[key]; if (!fr) return false;
  const im = fr[Math.floor(performance.now() / (period || 600)) % fr.length];
  if (!im.complete || !im.naturalWidth) return false;
  const s = Math.min(w / im.naturalWidth, h / im.naturalHeight), dw = im.naturalWidth * s, dh = im.naturalHeight * s;
  const dx = x + (w - dw) / 2, dy = bottom ? y + h - dh : y + (h - dh) / 2;
  c.save(); if (alpha != null) c.globalAlpha *= alpha;
  const dev = s * (c.getTransform ? c.getTransform().a : 1);
  c.imageSmoothingEnabled = dev < 1; c.imageSmoothingQuality = 'high';
  c.drawImage(im, Math.round(dx), Math.round(dy), dw, dh); c.restore(); return true;
}

const PAL = { k: '#0b1410', H: '#a8dcd4', h: '#5f9e98', w: '#ffffff', e: '#0b1410', S: '#ff8a3d', m: '#3a1f1f', g: '#5bd36f', G: '#2f8f45',
  D: '#163023', L: '#bfe6a8', B: '#5a6a98', b: '#8fa0d0', r: '#ff5d6e', p: '#b48cff', P: '#6c3fc0', Y: '#ffb84d', T: '#cfc6a8', c: '#5af28f', n: '#2b3768' };
const SPR = {
  iron: ['....kkkk....', '...k....k...', '..kkkkkkkkk.', '.kHHHHHHHHk.', 'kHHweHHweHHk', 'kHHHHHHHHHHk', 'kHHHHmmmHHHk', 'kSSSSSSSSSSk', '.kkkkkkkkkk.'],
  frog: ['..GG....GG..', '.GweGGGGweG.', 'GggggggggggG', 'GgkkkkkkkkgG', 'GggggggggggG', 'GgggDDDDgggG', '.GggDDDDggG.', 'GG.GG..GG.GG'],
  calc: ['kkkkkkkkkk', 'kLLLLLLLLk', 'kLkkLLkkLk', 'kLLLLLLLLk', 'kLLLmmLLLk', 'kkkkkkkkkk', 'kBBkBBkrrk', 'kBBkBBkrrk', 'kkkkkkkkkk', 'kBBkBBkBBk', 'kBBkBBkBBk', 'kkkkkkkkkk', '.kk....kk.'],
  zav: ['PPPPPPPPPP', '.pYYYYYYp.', '.pYweYwep.', '.pYYYYYYp.', '..pYYYYp..', '...pYYp...', '....pp....', '...p.Y.p..', '..p..Y..p.', '.p..YYY..p', '.pYYYYYYp.', 'PPPPPPPPPP'],
  blot: ['...nn.n...', '.nnnnnnn..', 'nnwennwenn', 'nnnnnnnnnn', '.nnrrrrnn.', 'nnnnnnnnn.', '.nnnnnnnnn', '..nn.nn.n.', '...n...n..'],
  term: ['TTTTTTTTTTTT', 'TDDDDDDDDDDT', 'TDccDDcDDDDT', 'TDDDDDDDDDDT', 'TDcccDDDDDDT', 'TDDDDDDDDDDT', 'TTTTTTTTTTTT', '....TTTT....', '..TTTTTTTT..']
};
PAL.n = '#3d4f99';
function coinIcon(ok) { const k = ok ? 'ui_ok' : 'ui_no'; return HUB_ART[k] ? `<img src="${HUB_ART[k]}" alt="${ok ? '✓' : '✗'}" style="width:18px;height:18px;image-rendering:pixelated;vertical-align:middle">` : (ok ? '✓' : '✗'); }
function plaque(c, txt, cx, cy, kind, on, size) {
  txt = String(txt); const im = typeof hubIm === 'function' && hubIm('pl_' + kind + (on ? 1 : 0)); size = size || 9;
  c.save(); c.font = `800 ${size}px "JetBrains Mono", monospace`; c.textAlign = 'center'; c.textBaseline = 'middle';
  const H = size + 6, tw = c.measureText(txt).width + 10;
  if (im) { const iw = im.naturalWidth, ih = im.naturalHeight, cap = Math.round(ih * 0.6), dc = Math.max(3, Math.round(cap * H / ih)), w = Math.max(Math.round(tw), dc * 2 + 4), x = Math.round(cx - w / 2), y = Math.round(cy - H / 2);
    c.imageSmoothingEnabled = false; c.drawImage(im, 0, 0, cap, ih, x, y, dc, H); c.drawImage(im, cap, 0, iw - 2 * cap, ih, x + dc, y, w - 2 * dc, H); c.drawImage(im, iw - cap, 0, cap, ih, x + w - dc, y, dc, H);
    c.fillStyle = kind === 'green' || kind === 'slate' ? (on ? '#c8ffd9' : '#a8bcb2') : '#2a1a08'; }
  else { c.fillStyle = '#0b1410'; c.fillRect(Math.round(cx - tw / 2), Math.round(cy - H / 2), Math.round(tw), H); c.fillStyle = on ? '#ffd36b' : '#8fb0a3'; }
  c.fillText(txt, Math.round(cx), Math.round(cy) + 1); c.restore();
}
function drawSprite(c, name, x, y, w, h, alpha) {
  if (ART_MAP[name] && drawArt(c, ART_MAP[name], x, y, w, h, alpha)) return;
  const a = SPR[name], rows = a.length, cols = a[0].length;
  const px = Math.min(w / cols, h / rows);
  const ox = x + (w - cols * px) / 2, oy = y + (h - rows * px) / 2;
  c.save(); if (alpha != null) c.globalAlpha = alpha;
  for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
    const ch = a[r][q]; if (ch === '.') continue;
    c.fillStyle = PAL[ch]; c.fillRect(ox + q * px, oy + r * px, Math.ceil(px), Math.ceil(px));
  }
  c.restore();
}
function drawCursor(c, x, y, s, t, ibeam, dir, walking) {
  if (!ibeam) {
    const base = 0; // один и тот же спрайт в любую сторону
    const idx = base + (walking ? Math.floor(t / 130) % 2 : 0);
    if (S.cos && S.cos.rainbow && dir !== undefined) c.filter = `hue-rotate(${Math.round(t / 8) % 360}deg) saturate(3)`;
    const okc = drawPx(c, 'cur', idx, x + s / 2, y + s + (walking ? 0 : Math.round(Math.sin(t / 400))), s / 24); c.filter = 'none';
    if (okc) return;
  }
  const on = Math.floor(t / 520) % 2 === 0;
  c.save();
  c.globalAlpha = on ? 1 : 0.6;
  c.shadowColor = '#5af28f'; c.shadowBlur = s * 0.35;
  c.fillStyle = '#5af28f';
  if (ibeam) {
    c.fillRect(x + s * 0.46, y + s * 0.12, s * 0.08, s * 0.76);
    c.fillRect(x + s * 0.34, y + s * 0.12, s * 0.32, s * 0.06);
    c.fillRect(x + s * 0.34, y + s * 0.82, s * 0.32, s * 0.06);
  } else {
    c.fillRect(x + s * 0.3, y + s * 0.1, s * 0.4, s * 0.8);
    c.shadowBlur = 0; c.fillStyle = '#0b1410';
    c.fillRect(x + s * 0.37, y + s * 0.28, s * 0.08, s * 0.1);
    c.fillRect(x + s * 0.55, y + s * 0.28, s * 0.08, s * 0.1);
  }
  c.restore();
}
function drawIron(c, x, y, s, t) {
  if (drawPx(c, 'iron', Math.floor(t / 450) % 2, x + s / 2, y + s, s / 32)) {
    const k = (t % 1400) / 1400;
    drawPx(c, 'steam', Math.floor(t / 300) % 2, x + s * 0.14, y + s * (0.42 - 0.35 * k), s / 32, 1 - k);
    if (S.cos && S.cos.steam) { const k2 = ((t + 700) % 1400) / 1400; drawPx(c, 'steam', Math.floor(t / 250) % 2, x + s * 0.3, y + s * (0.38 - 0.4 * k2), s / 28, 1 - k2); }
    return;
  }
  drawSprite(c, 'iron', x + s * 0.08, y + s * 0.2, s * 0.84, s * 0.7);
  c.save(); c.fillStyle = 'rgba(220,240,255,.55)';
  for (let i = 0; i < 3; i++) {
    const k = ((t / 900) + i / 3) % 1;
    c.globalAlpha = 1 - k; c.beginPath();
    c.arc(x + s * (0.15 + 0.05 * Math.sin(k * 6 + i)), y + s * (0.55 - 0.5 * k), s * 0.05 * (1 + k), 0, Math.PI * 2); c.fill();
  }
  c.restore();
}
function prepCanvas(cv) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = cv.clientWidth || cv.width, h = cv.clientHeight || cv.height;
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.imageSmoothingEnabled = false;
  return [c, w, h];
}
function portrait(cv, who, t) {
  if (who === 'kesh' && !(typeof hubIm === 'function' && hubIm('q_kesh_0'))) who = 'thief'; if (who === 'echo' && !(typeof hubIm === 'function' && hubIm('q_echo_0'))) who = 'zav';
  const [c, sz] = prepCanvas(cv);
  c.clearRect(0, 0, sz, sz); c.fillStyle = '#050a07'; c.fillRect(0, 0, sz, sz);
  t = t || performance.now();
  const PK = { cursor: 'pc', iron: 'pi', calc: 'pp', zav: 'pz', blot: 'po' }[who], pim = PK && artIm(PK, dlgEmo || 0);
  if (who === 'krak' && hubIm('q_krakboss_0')) who = 'krakboss';
  if (who === 'bios' && hubIm('a_bios')) { const im = hubIm('a_bios'); c.imageSmoothingEnabled = false; const s2 = (sz - 8) / Math.max(im.naturalWidth, im.naturalHeight); c.drawImage(im, Math.round((sz - im.naturalWidth * s2) / 2), Math.round((sz - im.naturalHeight * s2) / 2), Math.round(im.naturalWidth * s2), Math.round(im.naturalHeight * s2)); return; }
  if (typeof GLYPHS !== 'undefined' && GLYPHS[who] && !(typeof hubIm === 'function' && hubIm('q_' + who + '_0'))) { drawGlyph(c, who, sz / 2, sz - 6, sz * 0.62, t); return; }
  const cq = typeof hubIm === 'function' && hubIm('q_' + who + '_0') ? (who === 'vint' && !S.flags.c1rpg && dlgEmo !== 2 ? hubIm('m_vint_0') : hubIm('q_' + who + '_' + (dlgEmo || 0)) || hubIm('q_' + who + '_0')) : null;
  if (cq) { const s2 = Math.min((sz - 6) / cq.naturalWidth, (sz - 6) / cq.naturalHeight), w2 = cq.naturalWidth * s2, h2 = cq.naturalHeight * s2;
    c.imageSmoothingEnabled = false; c.drawImage(cq, Math.round((sz - w2) / 2), Math.round(sz - h2 - 3), Math.round(w2), Math.round(h2)); return; }
  if (pim && !(who === 'cursor' && W.ibeam > performance.now())) {
    const s2 = Math.min((sz - 6) / pim.naturalWidth, (sz - 6) / pim.naturalHeight), w2 = pim.naturalWidth * s2, h2 = pim.naturalHeight * s2;
    c.imageSmoothingEnabled = false; c.drawImage(pim, Math.round((sz - w2) / 2), Math.round(sz - h2 - 3), Math.round(w2), Math.round(h2)); return;
  }
  if (who === 'iron') drawIron(c, 4, 4, sz - 8, t);
  else if (who === 'frog') drawSprite(c, 'frog', 6, 10, sz - 12, sz - 20);
  else if (who === 'calc') drawSprite(c, 'calc', 10, 6, sz - 20, sz - 12);
  else if (who === 'zav') drawSprite(c, 'zav', 8, 6, sz - 16, sz - 12);
  else if (who === 'blot') drawSprite(c, 'blot', 6, 10, sz - 12, sz - 20);
  else if (who === 'cursor') drawCursor(c, 8, 8, sz - 16, t, W.ibeam > performance.now());
  else if (who && SPR[who]) drawSprite(c, who, 8, 8, sz - 16, sz - 16);
  else { c.fillStyle = '#4a7a5f'; c.font = `${sz * 0.42}px "JetBrains Mono", monospace`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('>_', sz / 2, sz / 2); }
}

/* ================== Диалоги ================== */
const WHO = { iron: { n: 'Утюжок', sp: 'iron', c: '#a8dcd4' }, bit: { n: 'Бит Битович', sp: 'frog', c: '#5bd36f' }, pal: { n: 'Палыч', sp: 'calc', c: '#c9e8a8' },
  zav: { n: 'Зависон', sp: 'zav', c: '#b48cff' }, opch: { n: 'Опечатка', sp: 'blot', c: '#8fa0e0' }, sys: { n: '', sp: null, c: '#4a7a5f' }, me: { n: null, sp: 'cursor', c: '#5af28f' } };
let dlgAdvance = null, dlgSkip = false, dlgBusy = 0, dlgWho = null, dlgEmo = 0;
const dlg = $('#dlg'), dlgText = $('#dlgText'), dlgName = $('#dlgName'), dlgMore = $('#dlgMore'), dlgOpts = $('#dlgOpts'), dlgP = $('#dlgPortrait');
dlg.addEventListener('click', e => { if (e.target.closest('#dlgOpts') || e.target.closest('#dlgSkip')) return; if (dlgAdvance) dlgAdvance(); });
$('#dlgSkip').addEventListener('click', e => { e.stopPropagation(); dlgSkip = true; if (dlgAdvance) { dlgAdvance(); if (dlgAdvance) dlgAdvance(); } });
setInterval(() => { if (!dlg.hidden && dlgWho) portrait(dlgP, dlgWho); }, 120);
function dlgOpen() { dlgBusy++; dlg.hidden = false; $('#stage').classList.add('talking'); document.body.classList.add('talking'); }
function dlgClose() { dlgBusy--; setTimeout(() => { if (!dlgBusy) { dlg.hidden = true; $('#stage').classList.remove('talking'); document.body.classList.remove('talking'); } }, 60); }
function dlgStyle(key) { const w = WHO[key] || WHO.sys; dlg.style.setProperty('--who', w.c); dlg.classList.toggle('narr', key === 'sys'); $('#dlgPortrait').style.display = key === 'sys' ? 'none' : ''; return w; }
function sayOne(l) {
  return new Promise(res => {
    const w = dlgStyle(l.who);
    dlgName.textContent = l.who === 'me' ? S.name : (w.n || '');
    const full = l.text.replace(/\{name\}/g, S.name);
    dlgEmo = l.emo ?? (/!/.test(full) ? (l.who === 'zav' ? 2 : 1) : (/\?$/.test(full) && (l.who === 'me' || (typeof GLYPHS !== 'undefined' && GLYPHS[l.who] && l.who !== 'krak') || l.who === 'none') ? 2 : 0));
    dlgWho = w.sp || (l.who !== 'sys' ? l.who : null); portrait(dlgP, dlgWho);
    const sp = { normal: 22, fast: 8, instant: 0 }[OPTS.speed] ?? 22;
    let done = false, timer = null, i = 0;
    dlgOpts.hidden = true; dlgMore.hidden = true; dlgText.textContent = '';
    let tReady = performance.now();
    const finish = () => { done = true; clearInterval(timer); dlgText.textContent = full; dlgMore.hidden = false; tReady = performance.now(); };
    if (!sp || dlgSkip) finish(); else timer = setInterval(() => { i++; dlgText.textContent = full.slice(0, i); if (i >= full.length) finish(); }, sp);
    dlgAdvance = () => { if (!dlgSkip && performance.now() - tReady < 220) return; if (!done) { finish(); return; } dlgAdvance = null; dlgMore.hidden = true; res(); };
    if (dlgSkip) { dlgAdvance = null; res(); }
  });
}
// Все реплики идут строго по очереди: два разговора одновременно больше не открывают одно окно.
// Свободные разговоры, отменённые сюжетной сценой, из очереди выбрасываются.
let sayChain = Promise.resolve(), softEpoch = 0, curSoft = false, runSoft = false;
function queueDlg(fn, soft) {
  const ep = softEpoch;
  const run = async () => { if (soft && ep !== softEpoch) return; runSoft = soft; try { return await fn(); } finally { runSoft = false; } };
  const pr = sayChain.then(run, run); sayChain = pr.then(() => {}, () => {}); return pr;
}
function say(lines) { return queueDlg(() => sayNow(lines), curSoft); }
async function sayNow(lines) {
  dlgOpen(); dlgSkip = false; $('#dlgSkip').hidden = false;
  try { for (const l of lines) { if (dlgSkip) break; await sayOne(l); } }
  finally { dlgSkip = false; dlgClose(); }
}
let chooseKeys = null;
function choose(opts, prompt) { return queueDlg(() => chooseNow(opts, prompt), false); }
function chooseNow(opts, prompt) {
  return new Promise(res => {
    dlgOpen(); $('#dlgSkip').hidden = true;
    dlgStyle('me');
    dlgName.textContent = S.name; dlgWho = 'cursor'; dlgEmo = 0; portrait(dlgP, 'cursor');
    dlgText.textContent = prompt || 'Что ответить?'; dlgMore.hidden = true; dlgAdvance = null;
    dlgOpts.innerHTML = '';
    const pick = i => { chooseKeys = null; dlgOpts.hidden = true; dlgOpts.innerHTML = ''; dlgClose(); res(i); };
    opts.forEach((o, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'btn';
      b.innerHTML = `<span class="k">${i + 1}</span>${esc(o)}`;
      b.onclick = () => pick(i);
      dlgOpts.appendChild(b);
    });
    chooseKeys = k => { const n = parseInt(k, 10); if (n >= 1 && n <= opts.length) pick(n - 1); };
    dlgOpts.hidden = false;
    setTimeout(() => { const f = dlgOpts.querySelector('button'); if (f && !isTouch) f.focus(); }, 30);
  });
}

