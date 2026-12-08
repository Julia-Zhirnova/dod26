'use strict';
/* ================== Хаб «Оперативка» ================== */
// городок Оперативка: e — изгородь, n — забор, f — клумба, k — ящики, h — дом (не пройти),
// g — газон, r — мостовая, p — площадь, d — шина данных (главная улица)
const HUB_MAP = [
  'ennnnnnnnnhnnnnnnnnne',
  'eeeeefeeefhfhhhfeeefe',
  'ehhhgghhhgrghhhghhhge',
  'ehhhgghhhgrggrgghhhge',
  'errrrrrrrrrrrrrrrrrre',
  'egrgggggpppppggggrgge',
  'ddddddddddddddddddddd',
  'egrgggggpppppggggrgge',
  'egrgggghhppppggggrgge',
  'efrghhghhgrgghhhgrkfe',
  'efrghhggggrkghhhgrgfe',
  'errrrrrrrrrrrrrrrrrre',
  'ennnnrnnnnrnnnnrnnnne'];
const HUB_HI = {};
const HUB_IM = {};
const HUB_OK = {}, HUB_BAD = {};
for (const k in HUB_ART) { const im = new Image(); const f = HUB_HI[k];
  im.onload = () => { if (f) { const w = im.naturalWidth, h = im.naturalHeight; Object.defineProperty(im, 'naturalWidth', { value: w / f }); Object.defineProperty(im, 'naturalHeight', { value: h / f }); } HUB_OK[k] = 1; };
  im.onerror = () => { HUB_BAD[k] = 1; }; im.src = HUB_ART[k]; HUB_IM[k] = im; }
function hubIm(k) { const im = HUB_IM[k]; return im && HUB_OK[k] ? im : null; }
// спрайт городка: центр по x, низ по y
function drawH(c, k, cx, by, sc) { const im = hubIm(k); if (!im) return false; sc = sc || 4 / 3; const w = Math.round(im.naturalWidth * sc), h = Math.round(im.naturalHeight * sc);
  const hf = HUB_HI[k]; c.imageSmoothingEnabled = !!hf && SCALE * DPR * sc < hf * 1.6; c.imageSmoothingQuality = 'high'; c.drawImage(im, Math.round(cx - w / 2), Math.round(by - h), w, h); c.imageSmoothingEnabled = false; return true; }
const HUB_WALK = 'grpd', TOWN_LV = ['hub', 'street', 'logic', 'garden', 'cross', 'carousel', 'post'];
// персонаж с листа: кадры 0/1 — покой, 2 — говорит/особый; низ по by
function drawChar(c, who, cx, by, t, sc, fr) { if (!hubIm('m_' + who + '_0')) return false; fr = fr ?? (Math.floor((t + cx * 7) / 650) % 2); return drawH(c, 'm_' + who + '_' + fr, cx, by, sc || 4 / 3); }
Object.assign(SPR, {
  solder: ['.....rr.....', '.....YY.....', '....kAAk....', '....kAAk....', '...kAAAAk...', '..kAweAwek..', '..kAAAAAAk..', '..kAAmmAAk..', '..kOOOOOOk..', '..kOOOOOOk..', '..kOOOOOOk..', '...kkkkkk...'],
  buffer: ['....kAAk....', 'kkkkAAAAkkkk', 'kOOOOOOOOOOk', 'kOTTTTTTTTOk', 'kOTweTTweTOk', 'kOTTTTTTTTOk', 'kOTTTmmTTTOk', 'kOTkkkkkkTOk', 'kOTTTTTTTTOk', 'kOTkkkkTTTOk', 'kOOOOOOOOOOk', 'kkkkkkkkkkkk'],
  help: ['kkkkkkkkkkkk', 'kAAAAAAAAAAk', 'kAkkkAAkAAAk', 'kAkAAAkkAAAk', 'kAkkAAAkAAAk', 'kAkAAAAkAAAk', 'kAkAAAkkkAAk', 'kAAAAAAAAAAk', 'kAAweAAweAAk', 'kAAAAmmAAAAk', 'kaaaaaaaaaak', 'kkkkkkkkkkkk'],
  bin: ['...kkkkkk...', '.kkaaaaaakk.', 'kaaaaaaaaaak', '.kAAAAAAAAk.', '.kAkAkAkAAk.', '.kAweAAweAk.', '.kAAAAAAAAk.', '.kAAAmmAAAk.', '.kAkAkAkAAk.', '.kAAAAAAAAk.', '..kAAAAAAk..', '...kkkkkk...']
});
Object.assign(WHO, {
  solder: { n: 'Паяльник', sp: 'solder', c: '#ffb84d' },
  buffer: { n: 'Буфер обмена', sp: 'buffer', c: '#e8c48a' },
  help: { n: 'Справка F1', sp: 'help', c: '#c8ccd4' },
  bin: { n: 'Корзина', sp: 'bin', c: '#a7adb8' }
});
Object.assign(LABELS, { svet: ['Светофор Иф', 64], school: ['Школа', 42], board2: ['Программа оценок', 36], forkSign: ['Указатель с кодом', 40], car: ['Машина', 32], modem: ['Модем Дозвонович', 44], booth: ['Будка карусельщика', 40], rideSign: ['Афиша карусели', 36], loopboss: ['Бесконечный Цикл', 90], tram: ['Портал данных', 52], iks: ['Икс Иксович', 44], shA: ['Ячейка a', 44], shB: ['Ячейка b', 44], shT: ['Ячейка tmp', 44], term: ['Отладчик', 36], sstash: ['Бочка с запиской', 30], lvA: ['Рычаг A', 30], lvB: ['Рычаг B', 30], lvC: ['Рычаг C', 30], lgstash: ['Тайник', 32], gnote: ['Записка', 34], krakboss: ['Кракозябр', 90], poliv: ['Поливалкин', 44], roots: ['Лабиринт корней', 40], gost: ['ГОСТ 19.701-90', 36], stone: ['Камень', 36], flood: ['Затопленная грядка', 34], dryb: ['Засохшая грядка', 34], puddle: ['Лужа', 30], carrot: ['Морковка', 34], gAnd: ['Ворота И', 30], gOr: ['Ворота ИЛИ', 30], gNot: ['Ворота НЕ', 30], bAnd: ['И Вентилев', 40], bOr: ['ИЛИ Вентилев', 40], bNot: ['НЕ Вентилев', 40], rules: ['Правила прохода', 40], boole: ['Портрет', 40], bench: ['Скамейка', 36], table: ['Карточный стол', 36], hs1: ['Дом с замком', 42], hs2: ['Дом с замком', 42], hs3: ['Дом с замком', 42], hs4: ['Типография', 42], shrift: ['Шрифтина', 44], poster: ['Афиша', 40], krak1: ['Кракозябрик', 34], krak2: ['Кракозябрик', 34], yo: ['Житель «Ё»', 34], repl: ['Символ замены', 34], smile: ['Смайлик', 34], it_doc: ['Несохранённое сочинение', 34], it_tab: ['Открытая вкладка', 34], it_game: ['Установленная игра', 34], it_photo: ['Фото «Выпускной»', 34], lever: ['Рубильник', 36], tower: ['Башня · Чердак BIOS', 42], fount: ['Фонтан', 40], tentA: ['Палатка шрифтов', 40], tentB: ['Лавка фонариков', 40], solder: ['Мастерская Паяльника', 42], buffer: ['Лавка Буфера', 42], charger: ['Кафе «Зарядка»', 42], help: ['Библиотека Справки', 42], bin: ['Свалка Корзины', 42], palnpc: ['Палыч', 42],
  g_street: ['Улица Кодировок', 42], g_logic: ['Логические ворота', -6], g_garden: ['Сад блок-схем', -6], g_boot: ['Загрузочный сектор', -6] });
const HUB_DECO = [['p_lamp', 5, 8], ['p_lamp', 5, 12], ['p_bench', 5, 9], ['p_bench', 8, 12], ['p_charge', 3, 5], ['p_barrel', 3, 9], ['p_mailbox', 3, 11], ['p_basket', 3, 15], ['p_plant', 2, 5], ['p_plant', 2, 15], ['p_signpost', 7, 1], ['p_exitsign', 5, 1], ['p_cat', 8, 4], ['p_lamp', 10, 9], ['p_bin', 10, 16], ['p_lamp', 7, 18]];
const HUB_GATES = { g_street: { r: 6, c: 20, loc: 1 }, g_garden: { r: 12, c: 5, loc: 3 }, g_boot: { r: 12, c: 10, loc: 4 }, g_logic: { r: 12, c: 15, loc: 2 } };
let PRACTICE = false;

function hubGoal() {
  const f = S.flags;
  if (S.skillPts > 0 && !f.hubSolder) { W.marker = { r: 4, c: 2 }; setHint('Зайди в мастерскую навыков: у тебя есть очко навыка'); return; }
  if (!f.c1l1done) { W.marker = { r: 2, c: 10 }; setHint('Иди к башне на севере: по лестнице — на Чердак BIOS'); return; }
  if (!f.c1l2done) { W.marker = { r: 6, c: 19 }; setHint('Ворота на востоке открыты: иди на Улицу Кодировок'); return; }
  if (!f.c1l3done) { W.marker = { r: 11, c: 15 }; setHint('Южные ворота справа открыты: там Логические ворота'); return; }
  if (!f.c1l4done) { W.marker = { r: 11, c: 5 }; setHint('Южные ворота слева открыты: там Сад блок-схем'); return; }
  if (!f.c1bossdone) { W.marker = { r: 11, c: 10 }; setHint('Ключ у нас! Средние южные ворота — Загрузочный сектор. Там Кракозябр'); return; }
  if (!f.c2l1done) { W.marker = { r: 6, c: 15 }; setHint(f.c2intro ? 'Заходи в портал: следующая локация ждёт' : 'Глава 2! Иди к порталу у шины данных'); return; }
  if (!f.c2done) { W.marker = { r: 6, c: 15 }; setHint('Портал ждёт: ' + (C2_LOCS.find(l => !S.flags[l.flag]) || {}).n); return; }
  if (!f.c3done) { W.marker = { r: 6, c: 15 }; setHint('Глава 3 «Ядро»! Портал ждёт: ' + (C3_LOCS.find(l => !S.flags[l.flag]) || {}).n); return; }
  W.marker = null; setHint('Игра пройдена! Город открыт: загадки, навыки, лавка и тренировка в Корзине. Реванш с Зависоном — в портале'); return;
  W.marker = null; setHint('Глава 1 пройдена! Глава 2 скоро. А пока — навыки у Паяльника, лавка Буфера и тренировка в Корзине');
}
async function sceneHub(from) {
  enterLevel('hub'); if (!S.flags.c1t0) S.flags.c1t0 = Date.now();
  const spawn = { attic: [2, 10, 3, 10], swamp: [6, 1, 6, 2], street: [6, 19, 6, 18], logic: [11, 15, 11, 14], garden: [11, 5, 11, 4], boot: [11, 10, 10, 10], c2: [6, 15, 6, 14] }[from] || [6, 10, 7, 10];
  placePlayer(...spawn); camUpdate(true);
  checkpoint('C1-MAP'); hud();
  W.objs = [
    { id: 'tram', r: 5, c: 15, vis: true, on: () => useTram() },
    { id: 'board', r: 5, c: 13, vis: true, soft: () => true, on: () => say([{ who: 'iron', text: `Табло показывает загрузку системы: ${c1Load()}%. Каждый починенный район добавляет 20%.` }]) },
    { id: 'tower', r: 1, c: 10, fp: [[0, 10], [1, 10]], vis: true, on: () => goto('C1-L1') },
    { id: 'fount', r: 8, c: 10, vis: true, soft: () => true, on: () => stageSay('fount', [{ who: 'iron', text: 'Фонтан из старого кулера. Раньше охлаждал процессор, теперь — площадь.' }]) },
    { id: 'tentA', r: 10, c: 4, dx: 16, fp: [[9, 4], [9, 5], [10, 5]], vis: true, soft: () => true, on: () => say([{ who: 'iron', text: 'Палатка закрыта. Торговцы шрифтами приедут, когда починим Улицу Кодировок.' }]) },
    { id: 'tentB', r: 9, c: 7, dx: 16, fp: [[8, 7], [8, 8], [9, 8]], vis: true, soft: () => true, on: () => say([{ who: 'iron', text: 'Лавка фонариков. Висит табличка: «Ушли на перезагрузку».' }]) },
    { id: 'solder', r: 3, c: 2, dx: -2, fp: [[2, 1], [2, 2], [2, 3], [3, 1], [3, 3]], vis: true, on: () => { S.flags.hubSolder = true; skillTree(() => { closePanel(); hubGoal(); }, S.skillPts ? 'Пш-ш! Очко навыка? Давай впаяю апгрейд. Выбирай.' : 'Пш-ш. Очков нет. Принеси очко — впаяю что-нибудь полезное.'); } },
    { id: 'buffer', r: 3, c: 17, dx: 6, fp: [[2, 16], [2, 17], [2, 18], [3, 16], [3, 18]], vis: true, on: () => shopPanel() },
    { id: 'charger', r: 3, c: 7, dx: 4, fp: [[2, 6], [2, 7], [2, 8], [3, 6], [3, 8]], vis: true, soft: () => true, on: () => useCharger() },
    { id: 'help', r: 2, c: 13, fp: [[1, 12], [1, 13], [1, 14], [2, 12], [2, 14]], vis: true, on: () => helpPanel() },
    { id: 'bin', r: 10, c: 14, fp: [[9, 13], [9, 14], [9, 15], [10, 13], [10, 15]], vis: true, on: () => binPanel() },
    { id: 'bit', r: 7, c: 6, vis: true, soft: () => true, on: () => stageSay('bit', [{ who: 'bit', text: 'Ква. Переехал из болота. Тут шина данных — мух больше.' }, { who: 'bit', text: 'Совет: багов можно обходить. Но за них дают байты.' }]) },
    { id: 'palnpc', r: 7, c: 14, vis: true, soft: () => true, on: () => stageSay('palnpc', [{ who: 'pal', text: 'Оперативка — быстрая память. Всё, что сейчас работает, живёт здесь. Выключат ток — все забудем.' }, { who: 'pal', text: 'Так что торопись. Пятница близко.' }]) },
    ...Object.entries(HUB_GATES).map(([id, g]) => ({ id, r: g.r, c: g.c, vis: true, soft: () => !(C1_READY.includes(C1_LOCS[g.loc].id) && S.flags[C1_LOCS[g.loc - 1].flag]), on: () => C1_READY.includes(C1_LOCS[g.loc].id) && (S.flags[C1_LOCS[g.loc - 1].flag] || CREATOR()) ? goto(C1_LOCS[g.loc].id) : say([{ who: 'iron', text: `${C1_LOCS[g.loc].n}. ${S.flags[C1_LOCS[g.loc - 1].flag] ? 'Ворота на ремонте — этот район ещё строят.' : 'Заперто. Сначала починим ' + C1_LOCS[g.loc - 1].n + '.'}` }]) })),
    ...HUB_DECO.map(([spr, r, c]) => ({ id: 'deco', spr, r, c, vis: true }))
  ];
  W.triggers = [
    { repeat: true, test: (r, c) => r === 6 && c === 0, run: async () => { swampVisit(); } }
  ];
  if (!S.flags.hubIntro) {
    S.flags.hubIntro = true; save();
    await cut(async () => {
      await sleep(300);
      await say([{ who: 'iron', text: 'Видишь? Диск спит, буквы сломаны, ворота закрыты. Зависон сломал загрузку в четырёх местах.' },
        { who: 'iron', text: 'Предлагаю прогрузить систему вручную. Шаг за шагом. Как гладят рубашку: сначала воротник, потом рукава.' }]);
      const k = await choose(['С чего начинается загрузка?', 'Поехали!']);
      await say([k === 0 ? { who: 'iron', text: 'С BIOS. Это маленькая программа, которая просыпается первой, проверяет железо и будит остальных. Живёт наверху, на чердаке.' }
        : { who: 'iron', text: 'Вот это настрой. Начинаем с чердака, там BIOS.' }]);
      await say([{ who: 'iron', text: 'Это Оперативка. Тут живёт всё, что компьютер делает прямо сейчас.' },
        { who: 'iron', text: 'Отсюда дороги во все районы загрузки. Чинить начнём с чердака — лестница на севере.' },
        { who: 'iron', text: 'У тебя очко навыка за пролог. Мастерская — вон там, у Паяльника.' }]);
    });
  }
  hubGoal(); if (S.flags.c3done && !S.flags.epilogue) setTimeout(() => hubEpilogue(), 600); else if (S.flags.c2l2done && !S.flags.c2done && !S.flags.zavShadow) setTimeout(() => zavShadow(), 700);
}
function swampVisit() {
  enterWorld(); W.ironJoined = true; F.show = false; S.flags.swampDone = true;
  const z = W.objs.find(o => o.id === 'zav'), op = W.objs.find(o => o.id === 'opch'); if (z) z.vis = false; if (op) op.vis = false;
  placePlayer(3, 13, 3, 12); camUpdate(true);
  W.marker = { r: 3, c: 14 }; setHint('Обратно в город — через USB-порт справа: подойди и нажми E (или просто нажми на порт)');
}
function useCharger() {
  const left = 10 * 60 * 1000 - (Date.now() - (S.flags.chargeT || 0));
  if (S.hearts >= S.max) return say([{ who: 'iron', text: 'Сердца полные. Зарядка нужна, когда устанешь.' }]);
  if (left > 0) return say([{ who: 'iron', text: `Зарядка остывает. Ещё ${Math.ceil(left / 60000)} мин.` }]);
  S.flags.chargeT = Date.now(); S.hearts++; hud(); save();
  toast('+1 сердце', 'Зарядка — раз в 10 минут');
  return say([{ who: 'iron', text: 'Ж-ж-ж… Подзарядились. Одно сердце есть.' }]);
}
const SHOP = [
  { id: 'pie', n: 'Цифровой пирожок', d: '+1 сердце, когда понадобится', p: 30 },
  { id: 'rainbow', n: 'Мигание радугой', d: 'Курсор переливается всеми цветами', p: 80, cos: true },
  { id: 'steam', n: 'Паровой Утюжок', d: 'Утюжок пыхтит паром в два раза бодрее', p: 120, cos: true }];
function shopPrice(it) { return S.flags.keshDone ? Math.round(it.p * 0.8) : it.p; }
function shopPanel() {
  S.items = S.items || {}; S.cos = S.cos || {};
  const close = () => { panelKeys = null; closePanel(); hubGoal(); };
  npcPanel(`<div class="wrap">${npcHead('buffer', 'Скопировано — значит, продаётся! Всё, что когда-то вставляли.')}<div class="phead"><h2>Магазин</h2><span class="pchip">◆ ${S.bytes} байт</span></div>
    <div class="cards">${SHOP.map(it => { const own = it.cos && S.cos[it.id]; return `<button class="card" data-i="${it.id}" type="button" ${own ? 'disabled' : ''}><span class="t">${esc(it.n)}</span><span class="d">${esc(it.d)}</span><span class="tag">${own ? 'куплено' : shopPrice(it) + ' байт'}${!it.cos && S.items[it.id] ? ' · есть ' + S.items[it.id] : ''}</span></button>`; }).join('')}</div>
    <div class="row"><button class="btn primary" id="shopOk" type="button">Уйти</button></div></div>`, close);
  document.querySelectorAll('.cards .card[data-i]').forEach(b => b.onclick = () => {
    const it = SHOP.find(x => x.id === b.dataset.i);
    const pr = shopPrice(it); if (S.bytes < pr && !CREATOR()) { toast('Не хватает байтов', `Нужно ${pr}, есть ${S.bytes}`); return; }
    spend(pr); if (it.cos) S.cos[it.id] = true; else S.items[it.id] = (S.items[it.id] || 0) + 1;
    save(); toast('Куплено', it.n); shopPanel();
  });
  $('#shopOk').onclick = close;
}
const HELP_TOPICS = [
  { n: 'Двоичная система', f: () => true, t: ['Бит — одна цифра: 0 или 1. Байт — 8 бит.', 'Двоичное число читают справа налево: разряды 1, 2, 4, 8… Складывают те, где 1: 101 = 4 + 1 = 5.', 'Каждый новый бит удваивает число вариантов: 3 бита — 8 вариантов.'] },
  { n: 'Python: первые команды', f: () => S.flags.codeDone, t: ['print(…) выводит текст на экран.', 'input() читает строку, которую ввёл человек.', 'int(s) превращает строку в число, int(s, 2) — двоичную строку в число.'] },
  { n: 'Устройство компьютера', f: () => S.flags.c1rpg || S.flags.c1l1done, t: ['Процессор вычисляет. Оперативка быстро держит то, с чем работают сейчас, и всё забывает без тока.', 'Жёсткий диск — постоянная память: помнит годами. BIOS живёт в микросхеме на плате и просыпается первым.', 'Ввод — информация В компьютер (клавиатура, мышь, сканер). Вывод — ИЗ него (монитор, принтер, колонки).'] },
  { n: 'Кодировки', f: () => S.flags.c1l2done, t: ['Компьютер хранит буквы числами. Таблица «буква ↔ число» называется кодировкой.', 'ASCII: 128 символов, латиница и цифры. «A» = 65, «a» = 97 (строчная на 32 больше), «0» = 48.', 'Unicode (UTF-8) вмещает все алфавиты и смайлики. Кракозябры — это текст, прочитанный не той кодировкой.'] },
  { n: 'Логика: И, ИЛИ, НЕ', f: () => S.flags.c1l3done, t: ['И (and) — истина, только если истинны оба. ИЛИ (or) — если истинен хотя бы один. НЕ (not) — переворачивает.', 'Таблица истинности перечисляет все варианты входов: для двух входов их 4 (00, 01, 10, 11).', 'В Python: True and False → False, True or False → True, not True → False.'] },
  { n: 'Алгоритмы и блок-схемы', f: () => S.flags.c1l4done, t: ['Алгоритм — точная последовательность шагов, которая приводит к результату.', 'В блок-схеме: овал — начало и конец, прямоугольник — действие, ромб — условие (да/нет), параллелограмм — ввод/вывод.', 'Ветвление — выбор по условию. Цикл — повтор, пока условие верно.'] },
  { n: 'Переменные', f: () => S.flags.c2l1done, t: ['Переменная — ячейка с именем. x = 5 кладёт 5 в ячейку x (это присваивание, а не «равно»).', 'Типы: int — целое (5), float — дробное (2.5), str — строка ("кот"), bool — True/False.', 'x = x + 1 — взять старое значение, прибавить 1 и положить обратно.'] },
  { n: 'Условия if', f: () => S.flags.c2l2done, t: ['if условие: — выполнить блок, если условие истинно. else: — иначе.', 'elif — «иначе если»: проверяется, только когда предыдущие условия ложны.', 'Сравнения: == равно, != не равно, <, >, <=, >=. Блок внутри if пишется с отступом.'] },
  { n: 'Циклы', f: () => S.flags.c2l3done, t: ['for i in range(5): — повторить 5 раз, i = 0, 1, 2, 3, 4.', 'range(a, b, шаг): range(0, 10, 2) → 0, 2, 4, 6, 8. Конец b не входит!', 'while условие: — повторять, пока верно. Если условие никогда не станет ложным — цикл бесконечный. break — выйти из цикла.'] },
  { n: 'Списки и строки', f: () => S.flags.postDone, t: ['Список: a = [3, 8, 1]. Нумерация с нуля: a[0] = 3, a[-1] — последний. len(a) — длина.', 'a.append(5) — добавить в конец. for x in a: — пройти по всем элементам.', 'Строка — тоже последовательность: s = "кот", s[0] = "к", len(s) = 3, s[1:3] = "от", s.upper() — заглавными.'] },
  { n: 'Функции', f: () => S.flags.c3l1done, t: ['def имя(параметры): — объявить функцию. Её тело пишется с отступом.', 'return возвращает результат: def sq(x): return x * x → sq(4) = 16.', 'Функция без return возвращает None. Параметры — это входы, аргументы — значения, с которыми её вызвали.'] },
  { n: 'Поиск и сортировка', f: () => S.flags.c3l2done, t: ['Линейный поиск — смотреть элементы по очереди. Бинарный поиск — делить отсортированный список пополам: быстро!', 'Сортировка пузырьком: сравниваем соседей и меняем местами, если стоят неправильно; повторяем, пока есть обмены.', 'Максимум списка: m = a[0]; for x in a: if x > m: m = x.'] }];
function helpPanel() {
  const close = () => { panelKeys = null; closePanel(); hubGoal(); };
  npcPanel(`<div class="wrap">${npcHead('help', 'Справка слушает. Забыл тему? Вот коротко.')}<div class="phead"><h2>Конспекты</h2></div>
    ${HELP_TOPICS.map(tp => tp.f() ? `<div class="info"><h3>${esc(tp.n)}</h3>${tp.t.map(x => `<p>${esc(x)}</p>`).join('')}</div>` : `<div class="info"><h3>${esc(tp.n)}</h3><p class="muted">Откроется, когда пройдёшь эту тему.</p></div>`).join('')}
    <div class="row"><button class="btn primary" id="helpOk" type="button">Спасибо, Справка</button></div></div>`, close);
  $('#helpOk').onclick = close;
}
const BIN_TASKS = [
  { n: 'Викторина Бита Битовича', f: () => S.flags.quizDone, run: () => quizGame() },
  { n: 'Разбуди Винта', f: () => S.flags.c1rpg, run: () => rpgGame() },
  { n: 'Железный сеньор', f: () => S.flags.c1quiz, run: () => quizGame({ qs: L1_QUIZ, kicker: 'Железный сеньор', topic: 'hardware', okWho: 'Бабушка CMOS: «Умница!»', badWho: 'Бабушка CMOS: «Ой, не то»', l3: 'Совет чердака', draw: c => drawSprite(c, 'cmos', 4, 4, 56, 56) }) }];
function binPanel() {
  const close = () => { panelKeys = null; closePanel(); hubGoal(); };
  npcPanel(`<div class="wrap">${npcHead('bin', 'Тут лежат выброшенные задания. Достань любое: сердца не тратятся, +10 XP.')}<div class="phead"><h2>Тренировка</h2></div>
    <div class="cards">${BIN_TASKS.map((tk, i) => `<button class="card" data-b="${i}" type="button" ${tk.f() ? '' : 'disabled'}><span class="t">${esc(tk.n)}</span><span class="tag">${tk.f() ? 'достать' : 'ещё не пройдено'}</span></button>`).join('')}</div>
    <div class="row"><button class="btn primary" id="binOk" type="button">Закрыть</button></div></div>`, close);
  document.querySelectorAll('.cards .card[data-b]').forEach(b => b.onclick = () => cut(async () => {
    PRACTICE = true; panelKeys = null; panelClose = null;
    try { await withExit(BIN_TASKS[+b.dataset.b].run(), 'bin'); gain(10, 0); toast('Тренировка пройдена', '+10 XP'); }
    finally { PRACTICE = false; closePanel(); hubGoal(); }
  }));
  $('#binOk').onclick = close;
}

/* ---------- рисование хаба ---------- */
function drawHubTile(c, r, q, x, y, ty, h) {
  const put = k => { const im = hubIm(k); if (!im) return false; c.imageSmoothingEnabled = false; c.drawImage(im, x, y, TS, TS); return true; };
  const lawn = () => put(h % 3 ? 't_lw0' : 't_lw1');
  if (ty === 'r') return put(h % 9 === 1 ? 't_st1' : h % 11 === 2 ? 't_st2' : h % 13 === 3 ? 't_st3' : 't_st0');
  if (ty === 'p') return put(r === 7 && q === 10 ? 't_plz0' : 't_plz1');
  if (ty === 'd') { const k = q === 3 || q === 10 || q === 17 ? 'rd2_busx' : 'rd2_bus'; if (hubIm(k)) { tilePut(c, k, x, y, 1); return true; } return put(q === 3 || q === 10 || q === 17 ? 't_busx' : 't_bus'); }
  if (ty === 'g' || ty === 'h') return lawn();
  if (ty === 'e') return put('t_hedge');
  if (ty === 'n') return put('t_fence');
  if (ty === 'f') return put('t_flowers');
  if (ty === 'k') return put('t_crates');
  return false;
}
function drawHubDecor(c, t) {
  // пакеты бегут по шине данных
  for (let i = 0; i < 6; i++) { const x = ((t / 12 + i * 120) % (COLS * TS)); c.fillStyle = i % 2 ? '#7ff0ff' : '#ffbe5c'; c.globalAlpha = 0.7; c.fillRect(Math.round(x), 6 * TS + 15, 4, 2); c.globalAlpha = 1; }
  drawH(c, 'p_puddle', 5 * TS + 16, 5 * TS + 26, 1);
  // гирлянды между домами
  for (const gx of [5, 9, 11, 15]) drawH(c, 'p_garland', gx * TS + 16, 2 * TS + 10, 1);
}
const HUB_SPR = { tower: 'h_tower', solder: 'h_workshop', charger: 'h_cafe', help: 'h_library', buffer: 'h_shop', bin: 'h_yard', tentA: 'b_tentA', tentB: 'b_tentB', fount: 'p_fountA', board: 'p_board' };
const HUB_NPC = { solder: 'solder', buffer: 'buffer', help: 'help', bin: 'bin' };
function drawHubObj(c, o, t) {
  const x = o.c * TS, y = o.r * TS, cx = x + 16 + (o.dx || 0), by = y + TS;
  if (o.id === 'deco') { const sw = DECO_SWAP[LEVEL] && DECO_SWAP[LEVEL][o.spr]; return drawH(c, sw && hubIm(sw) ? sw : o.spr, cx, by - 2); }
  if (o.id === 'fount') return drawH(c, Math.floor(t / 350) % 2 ? 'p_fountA' : 'p_fountB', cx, by);
  if (o.id === 'board') {
    if (!drawH(c, 'p_board', cx, by)) return false;
    const L = cx - 21, load = c1Load();
    c.fillStyle = '#5af28f'; c.font = '700 6px "Pixelify Sans", monospace'; c.textBaseline = 'top'; c.textAlign = 'center';
    c.fillText('ЗАГРУЗКА', cx, by - 43);
    c.fillStyle = '#06140c'; c.fillRect(L + 4, by - 33, 34, 6); c.fillStyle = '#5af28f'; c.fillRect(L + 5, by - 32, Math.round(32 * load / 100), 4);
    c.fillStyle = '#ffd36b'; c.font = '700 8px "Pixelify Sans", monospace'; c.fillText(load + '%', cx, by - 25); c.textAlign = 'left';
    return true;
  }
  if (HUB_SPR[o.id]) {
    if (!drawH(c, HUB_SPR[o.id], cx, by + 2 + (o.dy || 0), o.id === 'tower' ? 1.5 : o.id.startsWith('tent') ? 1.3 : 1.45)) return false;
    const npc = HUB_NPC[o.id];
    if (npc && !drawChar(c, npc, x + 34, y + TS + 4, t, 1.15)) drawSprite(c, npc, x + 20, y + 10 + Math.round(Math.sin(t / 400 + o.c)), 16, 16);
    if (o.id === 'charger' && Date.now() - (S.flags.chargeT || 0) < 10 * 60 * 1000) { c.fillStyle = 'rgba(10,16,24,.45)'; c.fillRect(x - 24, y - 34, 80, 26); }
    return true;
  }
  if (o.id === 'palnpc') { if (!drawPx(c, 'pal', Math.floor(t / 700) % 2, x + 16, y + 31, 4 / 3)) drawSprite(c, 'calc', x + 6, y + 2, 20, 28); return true; }
  if (HUB_GATES[o.id] && o.c === 20 && S.flags.c1l1done) return drawH(c, 'p_gateO', cx, by, 1);
  if (o.id === 'tram') return drawTram(c, o, t);
  if (HUB_GATES[o.id] && o.c !== 20) { const g = HUB_GATES[o.id], open = C1_READY.includes(C1_LOCS[g.loc].id) && S.flags[C1_LOCS[g.loc - 1].flag];
    drawH(c, 'b_gate', cx, by + 6, 1.15); if (open) { c.fillStyle = `rgba(90,242,143,${0.3 + 0.15 * Math.sin(t / 300)})`; c.fillRect(cx - 12, by - 34, 24, 34); } return true; }
  if (HUB_GATES[o.id]) return drawH(c, o.c === 20 ? 'p_gateL' : 'b_gate', cx, by + (o.c === 20 ? 0 : 6), o.c === 20 ? 1 : 1.15);
  return false;
}

/* ================== Глава 1 · L2 «Улица Кодировок» ================== */
// ночная улица: та же брусчатка, что в Оперативке, но темнее и с неоновыми вывесками
const STREET_MAP = [
  'ennnnnnnnnnnnnnnnnnne',
  'eeeefehhhefeeefehhhee',
  'ehhhgghhhgghhhgghhhge',
  'ehhhgggrggghhhgggrgge',
  'errrrrrrrrrrrrrrrrrre',
  'egggggggggrggggggggge',
  'rrrrrrrrrrrrrrrrrrrre',
  'rrrrrrrrrrrrrrrrrrrre',
  'eggggggpppppppggggfge',
  'egfggggpppppppgggggge',
  'eggggggggggggggggggke',
  'eeeeeeeeeeeeeeeeeeeee',
  'ennnnnnnnnnnnnnnnnnne'];
// жители-символы и персонажи улицы рисуются буквами с глазками
const GLYPHS = {
  shrift: { ch: 'Ш', col: '#f2e6c9', serif: true, glasses: true },
  resA: { ch: 'A', col: '#ffd36b' }, resa: { ch: 'a', col: '#ffb3c0' }, res0: { ch: '0', col: '#8fd0ff' }, ressp: { ch: '␣', col: '#cfe3da' },
  yo: { ch: 'Ё', col: '#c9b8ff' }, repl: { ch: '?', col: '#ffffff', diamond: true }, smile: { ch: '☺', col: '#ffe08a' },
  krak: { ch: 'Ð', col: '#d58cff', glitch: true }
};
Object.assign(WHO, {
  shrift: { n: 'Шрифтина', sp: null, c: '#f2e6c9' }, resA: { n: 'Житель «A»', sp: null, c: '#ffd36b' }, resa: { n: 'Жительница «a»', sp: null, c: '#ffb3c0' },
  res0: { n: 'Житель «0»', sp: null, c: '#8fd0ff' }, ressp: { n: 'Пробел', sp: null, c: '#cfe3da' }, yo: { n: 'Житель «Ё»', sp: null, c: '#c9b8ff' },
  repl: { n: 'Символ замены', sp: null, c: '#ffffff' }, smile: { n: 'Смайлик', sp: null, c: '#ffe08a' }, krak: { n: 'Кракозябрик', sp: null, c: '#d58cff' }
});
Object.assign(ACH, {
  lockpick: ['Взломщик с лицензией', 'Открыть все двери Улицы Кодировок без ловушек'],
  nozav: ['Зависон не пройдёт', 'Пройти «Прыжки по буквам» без падений']
});
Object.assign(FILES, {
  ascii: ['Откуда ASCII', 'Таблицу ASCII приняли в 1963 году. В ней 128 символов: латиница, цифры и знаки. Кириллицы там нет — для неё потом придумывали свои таблицы, отсюда и кракозябры.']
});
function drawGlyph(c, who, cx, by, size, t) {
  t = t || performance.now();
  if (who === 'ressp' && !hubIm('m_ressp_0')) { const bl = Math.floor(t / 2600) % 7 === 0, ey = by - size * 0.55; c.fillStyle = '#e6f6ec'; if (bl) { c.fillRect(cx - 7, ey + 2, 5, 1); c.fillRect(cx + 2, ey + 2, 5, 1); } else { c.fillRect(cx - 6, ey, 3, 4); c.fillRect(cx + 3, ey, 3, 4); } return true; }
  if (who === 'krak' && hubIm('m_krak_0')) { drawH(c, 'm_krak_' + (Math.floor(t / 420) % 2), cx, by + 2, 4 / 3); return true; }
  if (who === 'krak' && hubIm('m_krakboss_0')) { drawH(c, 'm_krakboss_' + (Math.floor(t / 300) % 3), cx, by, size / 70); return true; }
  if (typeof hubIm === 'function' && hubIm('m_' + who + '_0') && drawChar(c, who, cx, by + 2, t || performance.now())) return true;
  const g = GLYPHS[who]; if (!g) return false;
  t = t || performance.now();
  const bob = Math.round(Math.sin(t / 380 + cx) * size * 0.03), jx = g.glitch ? (Math.random() < 0.15 ? 2 : 0) : 0;
  c.save(); c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  // ножки
  c.fillStyle = '#0b1410'; c.fillRect(Math.round(cx - size * 0.22), by - 3, Math.round(size * 0.14), 3); c.fillRect(Math.round(cx + size * 0.08), by - 3, Math.round(size * 0.14), 3);
  if (g.diamond) { c.fillStyle = '#0b1410'; c.beginPath(); c.moveTo(cx, by - size * 1.05 + bob); c.lineTo(cx + size * 0.45, by - size * 0.55 + bob); c.lineTo(cx, by - 4 + bob); c.lineTo(cx - size * 0.45, by - size * 0.55 + bob); c.fill(); }
  c.font = `${g.serif ? '700' : '800'} ${Math.round(size)}px ${g.serif ? 'Georgia, "Times New Roman", serif' : '"Rubik", Arial, sans-serif'}`;
  c.lineWidth = Math.max(2, size / 9); c.strokeStyle = '#0b1410'; c.lineJoin = 'round';
  const y = by - 3 + bob;
  c.strokeText(g.ch, cx + jx, y); c.fillStyle = g.diamond ? '#ffffff' : g.col; c.fillText(g.ch, cx + jx, y);
  if (g.glitch) { c.globalAlpha = 0.5; c.fillStyle = '#5af2ff'; c.fillText(g.ch, cx + jx + 2, y); c.globalAlpha = 1; }
  // глазки
  const ey = by - size * 0.52 + bob, ex = size * 0.13, er = Math.max(1.5, size * 0.07);
  const blink = Math.floor((t + cx * 37) / 2600) % 7 === 0;
  c.fillStyle = '#0b1410';
  if (blink) { c.fillRect(Math.round(cx - ex - er), Math.round(ey), Math.round(er * 2), 2); c.fillRect(Math.round(cx + ex - er), Math.round(ey), Math.round(er * 2), 2); }
  else { c.beginPath(); c.arc(cx - ex, ey, er, 0, Math.PI * 2); c.arc(cx + ex, ey, er, 0, Math.PI * 2); c.fill(); }
  if (g.glasses) { c.strokeStyle = '#3a3f4a'; c.lineWidth = Math.max(1, size / 30); c.beginPath(); c.arc(cx - ex, ey, er * 2.2, 0, Math.PI * 2); c.moveTo(cx + ex + er * 2.2, ey); c.arc(cx + ex, ey, er * 2.2, 0, Math.PI * 2); c.stroke(); }
  c.restore(); return true;
}
// замки на дверях: житель называет код, ты набираешь его битами
const L2_DOORS = [
  { id: 'hs1', r: 3, c: 2, b: 'h_bakery', bd: [0.28, 0.4, 0.62, 0.54], who: 'resA', code: 65, ok: 'Пекарня', bad: 'РџРµРєР°СЂРЅСЏ', line: 'Я первая буква алфавита, а мой номер — 65. Не спрашивай почему.', e: '65 = 64 + 1 → 01000001.', fp: [[2, 1], [2, 2], [2, 3], [3, 1], [3, 3]] },
  { id: 'hs2', r: 2, c: 7, b: 'h_pharmacy', bd: [0.28, 0.45, 0.64, 0.6], who: 'resa', code: 97, ok: 'Аптека', bad: 'РђРїС‚РµРєР°', line: 'Я маленькая сестра «A». Мой код ровно на 32 больше.', e: 'У строчных латинских букв включён бит 32: 65 + 32 = 97 → 01100001.', fp: [[1, 6], [1, 7], [1, 8], [2, 6], [2, 8]], hard: true },
  { id: 'hs3', r: 3, c: 12, b: 'h_coffee', bd: [0.3, 0.48, 0.67, 0.61], who: 'res0', code: 48, ok: 'Кофейня', bad: 'РљРѕС„РµР№РЅСЏ', line: 'Думаешь, мой код — ноль? Нет! У меня 48.', e: 'Символ «0» и число 0 — разные вещи. Цифры в ASCII начинаются с 48 → 00110000.', fp: [[2, 11], [2, 12], [2, 13], [3, 11], [3, 13]] },
  { id: 'hs4', r: 2, c: 17, b: 'h_printing', bd: [0.29, 0.34, 0.64, 0.49], who: 'ressp', code: 32, ok: 'Типография', bad: 'РўРёРїРѕРіСЂР°С„РёСЏ', line: '…', iron: 'Он стеснительный. Это Пробел, его код 32.', e: 'Пробел — тоже символ и тоже занимает байт: 32 → 00100000.', fp: [[1, 16], [1, 17], [1, 18], [2, 16], [2, 18]] }];
function l2Doors() { return L2_DOORS.filter(d => !(d.hard && NOVICE())); }
function l2Open() { return S.flags.c1doors || (S.flags.c1doors = {}); }
function doorLock(d) {
  return new Promise(resolve => {
    const bits = [0, 0, 0, 0, 0, 0, 0, 0], W8 = [128, 64, 32, 16, 8, 4, 2, 1];
    let showSum = NOVICE(), hints = 0;
    const close = () => { panelKeys = null; closePanel(); resolve(false); };
    const sum = () => bits.reduce((a, b, k) => a + b * W8[k], 0);
    function render(msgHtml) {
      npcPanel(`<div class="wrap">${npcHead(d.who, d.line)}${d.iron ? `<div class="info tip"><p><b>Утюжок:</b> ${esc(d.iron)}</p></div>` : ''}
        <div class="phead"><h2>Кодовый замок</h2><span class="pchip">нужно: ${d.code}</span></div>
        <div class="bitlock">${bits.map((b, k) => `<button class="bitbtn ${b ? 'on' : ''}" data-k="${k}" type="button">${HUB_ART.ui_lamp0 ? `<img class="bimg" src="${HUB_ART[b ? 'ui_lamp1' : 'ui_lamp0']}" alt="">` : ''}<span class="bw">${W8[k]}</span>${HUB_ART.ui_sw0 ? `<img class="bsw" src="${HUB_ART[b ? 'ui_sw1' : 'ui_sw0']}" alt="${b}">` : `<span class="bv">${b}</span>`}</button>`).join('')}</div>
        <p class="bsum">${showSum ? `Сейчас набрано: <b>${sum()}</b>` : '&nbsp;'}</p>
        <div id="lmsg">${msgHtml || ''}</div>
        <div class="row"><button class="btn primary" id="lOpen" type="button">Открыть</button><button class="btn" id="lHint" type="button">Подсказка${hints >= 2 ? '' : ''}</button><button class="btn" id="lBack" type="button">Отойти</button>${CREATOR() ? '<button class="btn" id="lSkip" type="button">⏭ Пропустить</button>' : ''}</div></div>`, close);
      if ($('#lSkip')) $('#lSkip').onclick = () => { panelKeys = null; closePanel(); resolve(true); };
      document.querySelectorAll('.bitbtn').forEach(bt => bt.onclick = () => { const k = +bt.dataset.k; bits[k] ^= 1; render(); });
      $('#lBack').onclick = close;
      $('#lHint').onclick = async () => {
        hints++;
        if (hints === 1) render(`<div class="info tip"><p>Разложи ${d.code} на сумму чисел с подписей, начиная с самого большого.</p></div>`);
        else if (hints === 2) { const k = W8.findIndex(w => w <= d.code); bits.fill(0); bits[k] = 1; render(`<div class="info tip"><p>Утюжок включил старший бит: ${W8[k]}. Добери остальное.</p></div>`); }
        else { showSum = true; render(); }
      };
      $('#lOpen').onclick = async () => {
        if (sum() === d.code) { panelKeys = null; closePanel(); topic('encoding', true); resolve(true); return; }
        topic('encoding', false); S.flags.c1trap = true;
        render(`<div class="info badb"><p>Набрано ${sum()}, а нужно ${d.code}. Плитка под ногами провалилась! Где-то в кустах хихикает Кракозябрик.</p></div>`);
        if (!NOVICE()) await hurt();
      };
      panelKeys = (e, k) => { if (/^[1-8]$/.test(k)) { e.preventDefault(); bits[+k - 1] ^= 1; render(); } else if (k === 'Enter') { e.preventDefault(); $('#lOpen').click(); } else if (k === 'Escape') { e.preventDefault(); close(); } };
    }
    render();
  });
}
async function useDoor(d) {
  const op = l2Open();
  if (op[d.id]) return say([{ who: d.who, text: S.flags.c1l2done ? `Вывеска снова читается: «${d.ok}». Красота!` : 'Спасибо, я дома! Теперь бы ещё вывеску починить.' }]);
  if (!S.flags.c1l2in) return say([{ who: 'iron', text: 'Сначала поговорим со Шрифтиной — она тут главная по буквам.' }]);
  const ok = await doorLock(d);
  if (!ok) return;
  op[d.id] = true; gain(10, 5); save();
  await say([{ who: d.who, text: 'Щёлк! Я дома. Спасибо!' }, { who: 'iron', text: d.e }]);
  if (l2Doors().every(x => op[x.id]) && !S.flags.c1doorsDone) {
    S.flags.c1doorsDone = true; if (!S.flags.c1trap) award('lockpick'); gain(20, 15); save();
    await say([{ who: 'shrift', text: 'Двери открыты! Теперь вывески. В наборной кассе все буквы перемешались и разлетелись по небу.' },
      { who: 'iron', text: 'Придётся попрыгать. Чувствую себя в платформере. Надеюсь, принцесса в другом замке не понадобится.' }]);
  }
  l2Goal();
}
/* ---------- «Прыжки по буквам»: жми на платформу с верным ответом ---------- */
const PLAT_RUNS = [
  { name: 'Собери HELLO', sign: true, qs: [
    { q: 'Символ с кодом 72?', o: ['G', 'H', 'I'], a: 1, e: '72 — это H.' },
    { q: 'Символ с кодом 69?', o: ['E', 'F', 'D'], a: 0, e: '69 — это E.' },
    { q: 'Символ с кодом 76?', o: ['K', 'L', 'M'], a: 1, e: '76 — это L.' },
    { q: 'И снова 76. Внимательно!', o: ['L', 'l', 'I'], a: 0, e: 'Строчная l — это 108, а I — 73. Нужна L.' },
    { q: 'Символ с кодом 79?', o: ['O', '0', 'Q'], a: 0, e: 'Буква O — 79, а цифра 0 — 48.' }] },
  { name: 'Диагноз вывесок', qs: [
    { q: 'Вывеска «РџРµРєР°СЂРЅСЏ». Что случилось?', o: ['UTF-8 прочитали как Windows-1251', 'Windows-1251 прочитали как UTF-8', 'Текст зашифрован'], a: 0, e: 'Частые «Р» и «С» — признак UTF-8, открытого в Windows-1251.' },
    { q: 'Вывеска «ÐŸÑ€Ð¸Ð²ÐµÑ‚». Что случилось?', o: ['UTF-8 прочитали как Windows-1251', 'UTF-8 прочитали как Windows-1252', 'Это французский'], a: 1, e: '«Ð» и «Ñ» — UTF-8, прочитанный в западноевропейской кодировке.' },
    { q: 'Сколько байт занимает буква «Я» в UTF-8?', o: ['1', '2', '3'], a: 1, e: 'UTF-8 — кодировка переменной длины: латиница 1 байт, кириллица 2.' },
    { q: 'А смайлик с улыбкой?', o: ['1', '2', '4'], a: 2, e: 'Большинство эмодзи в UTF-8 занимают 4 байта.' }] }];
function platGame() {
  return new Promise(resolve => {
    const runs = NOVICE() ? [PLAT_RUNS[0], { name: PLAT_RUNS[1].name, qs: PLAT_RUNS[1].qs.slice(2) }] : PLAT_RUNS;
    const TL = Math.round((NOVICE() ? 25 : 15) * slowK());
    let ri = 0, qi = 0, falls = 0, busy = false, t0 = performance.now(), anim = null, signTxt = '', crumble = -1;
    openPanel(`<div class="wrap fightw"><div class="fhead"><div class="fmeta"><div class="kicker" id="pk"></div><div class="rank" id="pq"></div></div><div class="pchip" id="psign"></div></div>
      <div class="farena"><canvas id="parena"></canvas><div class="fmsg" id="pmsg" hidden></div></div>
      <div class="answers" id="pans"></div><div class="fbar"><span>Платформа держит</span><div class="lbar"><i id="ptime"></i></div></div></div>`);
    const cv2 = $('#parena'), box = cv2.parentElement; let AW = 0, AH = 0, ctx;
    const fit = () => { AW = box.clientWidth; AH = Math.max(220, Math.min(320, Math.round(AW * 0.42))); const d = Math.min(2, window.devicePixelRatio || 1); cv2.width = AW * d; cv2.height = AH * d; cv2.style.height = AH + 'px'; ctx = cv2.getContext('2d'); ctx.setTransform(d, 0, 0, d, 0, 0); };
    fit();
    const run = () => runs[ri], Q = () => run().qs[qi];
    const msg = (h, ms) => { const m = $('#pmsg'); m.innerHTML = h; m.hidden = false; clearTimeout(m._t); if (ms) m._t = setTimeout(() => { m.hidden = true; }, ms); };
    const plat = k => ({ x: AW * (0.42 + k * 0.2), y: AH * (0.72 - [0.18, 0.34, 0.1][k]) });
    function render() {
      const q = Q(); busy = false; t0 = performance.now(); crumble = -1;
      $('#pk').textContent = `Забег ${ri + 1} из ${runs.length} · ${run().name} · прыжок ${qi + 1} из ${run().qs.length}`;
      $('#pq').textContent = q.q; $('#psign').textContent = run().sign ? (signTxt || '…') : '';
      $('#pans').innerHTML = q.o.map((o, k) => `<button class="btn" data-k="${k}" type="button"><span class="key">${k + 1}</span><span>${esc(o)}</span></button>`).join('');
      document.querySelectorAll('#pans .btn').forEach(b => b.onclick = () => jump(+b.dataset.k));
    }
    async function jump(k) {
      if (busy) return; busy = true; const q = Q(), ok = k === q.a;
      anim = { k, t: performance.now(), ok };
      document.querySelectorAll('#pans .btn').forEach(b => { b.disabled = true; if (+b.dataset.k === k) b.classList.add(ok ? 'ok' : 'bad'); });
      topic('encoding', ok);
      await sleep(650);
      if (!document.body.contains(cv2)) return;
      if (ok) {
        if (run().sign) signTxt += q.o[q.a];
        msg(`<b>Держит!</b> ${esc(q.e)}`, 1600); await sleep(900); anim = null;
        qi++;
        if (qi >= run().qs.length) {
          ri++; qi = 0;
          if (ri >= runs.length) { panelKeys = null; gain(60, 35); if (!falls) award('nozav'); resolve({ falls }); return; }
          msg(ri === 1 ? '<b>HELLO горит!</b> Утюжок: «И тебе HELLO». Дальше — диагноз вывесок.' : 'Забег пройден!', 2200); await sleep(1200);
        }
        render();
      } else {
        falls++; crumble = k; msg(`<b>Платформа рассыпалась в кракозябры!</b> ${esc(q.e)}`, 2400);
        if (!NOVICE()) await hurt();
        await sleep(1300); anim = null; render();
      }
    }
    panelKeys = (e, k) => { if (/^[1-3]$/.test(k)) { e.preventDefault(); jump(+k - 1); } };
    cv2.addEventListener('pointerdown', e => {
      const rc = cv2.getBoundingClientRect(), mx = e.clientX - rc.left, my = e.clientY - rc.top;
      for (let k = 0; k < 3; k++) { const p = plat(k); if (Math.abs(mx - p.x) < AW * 0.09 && Math.abs(my - p.y) < 34) { jump(k); return; } }
    });
    async function timeout() { if (busy) return; busy = true; falls++; crumble = 9; msg('<b>Время вышло — платформа крошится!</b> Падаем и пробуем снова.', 2000); if (!NOVICE()) await hurt(); await sleep(1200); render(); }
    function frame(now) {
      if (!document.body.contains(cv2)) return;
      if (box.clientWidth !== AW) fit();
      const left = Math.max(0, 1 - (now - t0) / (TL * 1000)); $('#ptime').style.width = (busy ? 100 : left * 100) + '%';
      if (!busy && left <= 0) timeout();
      const c = ctx, q = Q();
      // ночное небо и буквы-звёзды
      c.fillStyle = '#0c1030'; c.fillRect(0, 0, AW, AH);
      c.fillStyle = '#1c2458'; for (let i = 0; i < 26; i++) { const sx = (i * 97 + now / 60) % AW, sy = (i * 53) % (AH * 0.6); c.fillRect(Math.round(sx), Math.round(sy), 2, 2); }
      c.font = '700 12px "JetBrains Mono", monospace'; c.fillStyle = 'rgba(213,140,255,.25)'; ['Р', 'С', 'Ð', 'Ñ', 'Ѓ', '\uFFFD'].forEach((g, i) => c.fillText(g, (i * 131 + now / 30) % AW, 20 + (i * 41) % (AH * 0.5)));
      // своя платформа слева
      const me = { x: AW * 0.16, y: AH * 0.72 };
      const platDraw = (p, label, state) => {
        const w = Math.round(AW * 0.15), h = 14;
        if (state === 'crumble') { c.fillStyle = '#d58cff'; for (let i = 0; i < 8; i++) c.fillText('Ð', p.x - w / 2 + i * w / 8, p.y + 10 + ((now - (anim ? anim.t : now)) / 6) % 60); return; }
        c.fillStyle = '#0b1410'; c.fillRect(Math.round(p.x - w / 2 - 2), Math.round(p.y - 2), w + 4, h + 4);
        c.fillStyle = '#6b6055'; c.fillRect(Math.round(p.x - w / 2), Math.round(p.y), w, h); c.fillStyle = '#8a7d70'; c.fillRect(Math.round(p.x - w / 2), Math.round(p.y), w, 3);
        if (label) { c.font = `700 ${label.length > 2 ? 14 : 26}px "JetBrains Mono", monospace`; c.textAlign = 'center'; c.fillStyle = '#ffd36b'; c.fillText(label, p.x, p.y - 8); c.textAlign = 'left'; }
      };
      platDraw(me, '', 'ok');
      q.o.forEach((o, k) => platDraw(plat(k), run().sign ? o : String(k + 1), (anim && !anim.ok && anim.k === k) || crumble === k ? 'crumble' : 'ok'));
      // Курсор прыгает
      let cx = me.x, cy = me.y - 30;
      if (anim) { const p = plat(anim.k), kk = Math.min(1, (now - anim.t) / 600); cx = me.x + (p.x - me.x) * kk; cy = (me.y + (p.y - me.y) * kk) - 30 - Math.sin(kk * Math.PI) * 50; if (!anim.ok && kk >= 1) cy += Math.min(120, (now - anim.t - 600) / 3); }
      drawCursor(c, Math.round(cx - 15), Math.round(cy), 30, now, false);
      requestAnimationFrame(frame);
    }
    render(); requestAnimationFrame(frame);
  });
}
/* ---------- Кракозябрики: драка-клики с буквами ---------- */
const KRAK_FIGHTS = [
  [{ ask: 'Лови букву с кодом <b>72</b>', good: 'H', bad: ['G', 'I', 'h', 'Н', 'N'], e: '72 — это латинская H. Строчная h — 104, а русская Н в ASCII вообще нет.' },
   { ask: 'Теперь символ с кодом <b>48</b>', good: '0', bad: ['O', 'o', '8', 'Q', 'D'], e: 'Цифра «0» — это 48, а буква O — 79.' }],
  [{ ask: 'Лови букву с кодом <b>65</b>', good: 'A', bad: ['a', 'А', '4', 'B', 'Λ'], e: '65 — латинская A. Русская А похожа, но это другой символ из другой таблицы.' },
   { ask: 'Теперь букву с кодом <b>97</b>', good: 'a', bad: ['A', 'а', 'q', 'o', 'e'], e: '97 = 65 + 32: строчная латинская a.' }]];
async function krakEncounter(o) {
  W.path = []; W.pending = null;
  await say([{ who: 'krak', text: 'Р—Р°РІРёСЃРѕРЅ РЅР°СЃ РїСЂРёСЃР»Р°Р»!' }, { who: 'iron', text: 'Говорит, его прислал Зависон. Разгладим!' }]);
  await withExit(clickFight({ who: 'krak', name: 'Кракозябрик', topic: 'encoding', rounds: KRAK_FIGHTS[o.n % 2] }), 'bug');
  closePanel(); o.vis = false; (S.flags.c1krak || (S.flags.c1krak = {}))[o.id] = Date.now(); save();
  await say([{ who: 'krak', text: 'Простите…' }, { who: 'iron', text: 'Рассыпался в слово «простите». Кракозябры — это не злые буквы, а прочитанные не в той кодировке.' }]);
  l2Goal();
}
function streetTick(t) {
  if (W.locked || dlgBusy || !$('#panel').hidden || t - (W.krakT || 0) < 1100) return; W.krakT = t;
  W.objs.filter(o => o.id.startsWith('krak') && o.vis).forEach(b => {
    const opts = DIRS.map(([dr, dc]) => [b.r + dr, b.c + dc]).filter(([r, c]) => r >= 8 && walkable(r, c) && !(r === P.r && c === P.c) && !(r === F.r && c === F.c) && Math.abs(r - P.r) + Math.abs(c - P.c) > 1);
    if (!opts.length || Math.random() < 0.3) return;
    const [r, c] = opts[Math.floor(Math.random() * opts.length)]; b.fr = b.r; b.fc = b.c; b.r = r; b.c = c; b.t0 = performance.now();
  });
}
function streetStep() {}
/* ---------- карта, рисование ---------- */
function drawStreetTile(c, r, q, x, y, ty, h) {
  const ok = drawHubTile(c, r, q, x, y, ty === 'd' ? 'r' : ty, h);
  c.fillStyle = 'rgba(10,14,48,.42)'; c.fillRect(x, y, TS, TS);
  return ok;
}
function drawStreetDecor(c, t) {
  // фонари бросают тёплые круги
  for (const [r, q] of [[8, 4], [8, 16]]) { const g = c.createRadialGradient(q * TS + 16, r * TS + 20, 4, q * TS + 16, r * TS + 20, 60); g.addColorStop(0, 'rgba(255,200,110,.22)'); g.addColorStop(1, 'rgba(255,200,110,0)'); c.fillStyle = g; c.fillRect(q * TS - 50, r * TS - 40, 132, 120); }
  for (const gx of [5, 10, 15]) drawH(c, 'p_garland', gx * TS + 16, 2 * TS + 14, 1);
  // арка входа с вывеской
  neon(c, S.flags.c1l2done ? 'Улица Кодировок' : 'РЈР»РёС†Р° РљРѕРґРёСЂРѕРІРѕРє', 3 * TS, 6 * TS - 6, '#5af2ff', t, 8);
}
function neon(c, txt, cx, by, col, t, size) {
  c.save(); c.font = `700 ${size || 8}px "JetBrains Mono", monospace`; c.textAlign = 'center'; c.textBaseline = 'bottom';
  const w = c.measureText(txt).width + 8;
  c.fillStyle = 'rgba(5,8,20,.85)'; c.fillRect(Math.round(cx - w / 2), by - (size || 8) - 5, Math.round(w), (size || 8) + 6);
  const flick = Math.floor((t + cx * 13) / 140) % 23 === 0 ? 0.35 : 1;
  c.globalAlpha = flick; c.shadowColor = col; c.shadowBlur = 6; c.fillStyle = col; c.fillText(txt, cx, by - 1); c.restore();
}
// неоновый текст внутри пустой доски вывески
function signText(c, txt, x, y, w, h, col, t) {
  c.save(); let fs = 9; c.font = `700 ${fs}px "JetBrains Mono", monospace`;
  while (fs > 4 && c.measureText(txt).width > w - 4) { fs--; c.font = `700 ${fs}px "JetBrains Mono", monospace`; }
  const flick = Math.floor((t + x * 13) / 140) % 23 === 0 ? 0.35 : 1;
  c.globalAlpha = flick; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = col; c.shadowBlur = 6; c.fillStyle = col; c.fillText(txt, Math.round(x + w / 2), Math.round(y + h / 2) + 1); c.restore();
}
function drawStreetObj(c, o, t) {
  if (LEVEL !== 'street') return false;
  const x = o.c * TS, y = o.r * TS, cx = x + 16, by = y + TS;
  const d = L2_DOORS.find(q => q.id === o.id);
  if (d) {
    const im = hubIm(d.b), sc = 1.45; drawH(c, d.b, cx, by + 2, sc);
    const fixed = S.flags.c1l2done || (l2Open()[d.id] && S.flags.c1signs);
    if (im) { const w = im.naturalWidth * sc, h = im.naturalHeight * sc, L = Math.round(cx - w / 2), T = by + 2 - Math.round(h);
      signText(c, fixed ? d.ok : d.bad, L + w * d.bd[0], T + h * d.bd[1], w * (d.bd[2] - d.bd[0]), h * (d.bd[3] - d.bd[1]), fixed ? '#ffd36b' : '#ff6ad5', t); }
    else neon(c, fixed ? d.ok : d.bad, cx, y - 30, fixed ? '#ffd36b' : '#ff6ad5', t, 7);
    if (!l2Open()[d.id] && !(d.hard && NOVICE())) {
      drawGlyph(c, d.who, x + 38, by + 6, 20, t);
      c.fillStyle = '#0b1410'; c.fillRect(x + 8, y + 10, 16, 12); c.fillStyle = '#3a4250'; c.fillRect(x + 9, y + 11, 14, 10);
      for (let k = 0; k < 4; k++) { c.fillStyle = (Math.floor(t / 300) + k) % 3 ? '#5af28f' : '#1d3a2a'; c.fillRect(x + 10 + k * 3, y + 15, 2, 3); }
    }
    return true;
  }
  if (GLYPHS[o.id] || o.id.startsWith('krak')) {
    const who = o.id.startsWith('krak') ? 'krak' : o.id;
    let px = x, py = y;
    if (o.t0 != null && o.fr != null) { const k = Math.min(1, (performance.now() - o.t0) / 400); px = (o.fc + (o.c - o.fc) * k) * TS; py = (o.fr + (o.r - o.fr) * k) * TS; }
    if (o.id === 'smile') drawH(c, 'p_bench', px + 16, py + TS, 4 / 3);
    if (o.id === 'shrift' && drawChar(c, 'shrift', px + 16, py + TS + 2, t, 1.25)) return true;
    return drawGlyph(c, who, px + 16, py + TS - (o.id === 'smile' ? 6 : 0), o.id === 'shrift' ? 30 : 22, t);
  }
  if (o.id === 'poster') return drawH(c, 'p_notice', cx, by, 1.1);
  if (o.id.startsWith('slamp')) return drawStreetLamp(c, o, t);
  if (o.id === 'sstash') { drawH(c, 'p_barrel', cx, by, 4 / 3); if (S.flags.slDone) { c.fillStyle = '#ffd36b'; c.fillRect(cx - 3, by - 26, 6, 4); } else if (slSum() === SL_GOAL) { c.fillStyle = `rgba(255,211,107,${(0.3 + 0.3 * Math.sin(t / 200)).toFixed(2)})`; c.fillRect(cx - 12, by - 4, 24, 4); } return true; }
  if (o.id === 'archL') { drawH(c, 'p_exitsign', cx, by, 1); return true; }
  return false;
}
const L2_LAMPS = [[8, 4], [8, 16]];
function l2Goal() {
  const f = S.flags, op = l2Open();
  if (!f.c1l2in) { W.marker = { r: 5, c: 7 }; setHint('Поговори со Шрифтиной у входа'); return; }
  const left = l2Doors().filter(d => !op[d.id]);
  if (left.length) { W.marker = { r: left[0].r + 1, c: left[0].c }; setHint(`Открой двери жителям: набери код буквы битами (осталось ${left.length})`); return; }
  if (!f.c1signs) { W.marker = { r: 5, c: 7 }; setHint('Шрифтина ждёт: собери буквы для вывесок'); return; }
  W.marker = { r: 6, c: 0 }; setHint('Улица читается! Возвращайся в Оперативку через арку на западе');
}
async function sceneC1L2(from) {
  enterLevel('street');
  placePlayer(6, 1, 6, 0); camUpdate(true);
  const kt = S.flags.c1krak || {}, krakUp = id => !kt[id] || Date.now() - kt[id] > 30 * 60 * 1000;
  W.objs = [
    ...L2_DOORS.map(d => ({ id: d.id, r: d.r, c: d.c, fp: d.fp, vis: true, on: () => useDoor(d) })),
    { id: 'shrift', r: 5, c: 7, vis: true, on: () => talkShrift() },
    { id: 'yo', r: 9, c: 12, vis: true, soft: () => true, on: () => stageSay('yo', [{ who: 'yo', text: 'Меня вечно заменяют на «Е». А теперь ещё и на странные значки. Жизнь больше не ё.' }]) },
    { id: 'repl', r: 8, c: 5, vis: true, soft: () => true, on: () => stageSay('repl', [{ who: 'repl', text: 'Я символ замены. Меня ставят, когда никто не понял, что тут должно быть. Работы сейчас — завал.' }]) },
    { id: 'smile', r: 9, c: 16, vis: true, soft: () => true, on: () => stageSay('smile', [{ who: 'smile', text: 'В Unicode для меня есть место! А в ASCII нет: там всего 128 мест, и они заняты.' }]) },
    { id: 'poster', r: 8, c: 10, vis: true, soft: () => true, on: async () => { await say([{ who: 'iron', text: 'Афиша: «Таблица ASCII — с 1963 года. 128 символов. Кириллицы нет, извините».' }]); findFile('ascii'); } },
    { id: 'krak1', n: 0, r: 9, c: 7, fr: 9, fc: 7, t0: 0, vis: krakUp('krak1'), on: () => krakEncounter(W.objs.find(o => o.id === 'krak1')) },
    { id: 'krak2', n: 1, r: 10, c: 14, fr: 10, fc: 14, t0: 0, vis: krakUp('krak2'), on: () => krakEncounter(W.objs.find(o => o.id === 'krak2')) },
    ...L2_LAMPS.map(([r, c]) => ({ id: 'deco', spr: 'p_lamp', r, c, vis: true })),
    ...streetPuzzleObjs(),
    ...[['p_plant', 3, 9], ['p_plant', 3, 10], ['p_basket', 10, 18], ['p_bench', 10, 8], ['p_bench', 10, 12], ['p_plant', 5, 1], ['p_mailbox', 9, 17], ['p_cat', 10, 10], ['p_charge', 3, 15], ['p_floppysign', 3, 5], ['p_barrel', 9, 18], ['p_plant', 9, 1]].map(([spr, r, c]) => ({ id: 'deco', spr, r, c, vis: true }))
  ];
  W.triggers = [{ repeat: true, test: (r, c) => c === 0 && r === 6, run: async () => { sceneHub('street'); } }];
  W.mobs = spawnMobs('thief', [[10, 6], [9, 15], [5, 12]]);
  W.bytes = S.flags.c1l2bytes ? [] : [{ r: 7, c: 9 }, { r: 10, c: 5 }, { r: 5, c: 18 }];
  W.onByte = () => { if (!W.bytes.length) S.flags.c1l2bytes = true; };
  checkpoint('C1-L2'); hud();
  if (!S.flags.c1l2in) await cut(async () => { await sleep(300); await talkShrift(); });
  l2Goal();
}
async function talkShrift() {
  if (!S.flags.c1l2in) {
    await say([{ who: 'shrift', text: 'Не смотрите на вывески! Это кошмар. Это… кракозябры!' },
      { who: 'iron', text: 'Шрифтина, спокойно. Что случилось?' },
      { who: 'shrift', text: 'Зависон перепутал таблицы. Вывески написаны в одной кодировке, а читаются в другой. Те же байты — другие буквы.' }]);
    const k = await choose(['А что такое кодировка?', 'Понятно, давай чинить']);
    await say(k === 0 ? [{ who: 'shrift', text: 'Таблица, где у каждой буквы свой номер. Компьютер хранит не буквы, а номера. В ASCII «A» — это 65. Перепутал таблицу — получил кракозябры.' }]
      : [{ who: 'shrift', text: 'Люблю людей дела. И курсоры дела.' }]);
    await say([{ who: 'shrift', text: 'Начните с дверей. Кодовые замки принимают только двоичный код буквы, а жители не могут попасть домой.' }]);
    S.flags.c1l2in = true; save(); l2Goal(); return;
  }
  if (!S.flags.c1doorsDone) return say([{ who: 'shrift', text: 'Сначала двери, дорогуша. Жители мёрзнут.' }]);
  if (!S.flags.c1signs) {
    W.marker = null; setHint('');
    const r = await withExit(platGame(), 'plat');
    closePanel();
    S.flags.c1signs = true; S.flags.c1l2done = true; save();
    await say([{ who: 'sys', text: 'Вывески по очереди мигают — и превращаются в «Пекарня», «Аптека», «Кофейня», «Типография».' },
      { who: 'shrift', text: 'Какая красота. Читается! Всё читается!' },
      { who: 'shrift', text: 'Только… часть кракозябр не исчезла. Они сползли вниз, к Загрузочному сектору. И слиплись в одно большое…' },
      { who: 'iron', text: 'В одно большое что?' },
      { who: 'shrift', text: 'Не знаю. Но оно писало «Р—Р°РІРёСЃРѕРЅ».' },
      { who: 'iron', text: 'Это же «Зависон», только в неправильной кодировке. Плохой знак.' }]);
    toast('Загрузка системы: ' + c1Load() + '%', 'Улица Кодировок пройдена', 'lvl');
    l2Goal(); return;
  }
  await stageSay('shrift', [{ who: 'shrift', text: 'Заходи ещё. В типографии всегда пахнет свежими шрифтами.' }]);
}

