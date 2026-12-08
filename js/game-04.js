'use strict';
/* ================== Сцены ================== */
function goto(id) {
  checkpoint(id);
  ({ P00: sceneP00, P01: sceneP01, P02: sceneP02, P03: () => resumeWorld('P03'), P04: () => resumeWorld('P04'), P05: () => resumeWorld('P05'), P06: () => resumeWorld('P06'), P07: sceneP07, 'C1-00': sceneC100, 'C1-MAP': () => sceneHub(), 'C1-L1': sceneC1L1, 'C1-L2': () => sceneC1L2(), 'C1-L3': () => sceneC1L3(), 'C1-L4': () => sceneC1L4(), 'C1-BOSS': () => sceneC1BOSS(), 'C2-L1': () => sceneC2L1(), 'C3-POST': () => sceneC3POST(), 'C3-L1': () => sceneC3L1(), 'C3-L2': () => sceneC3L2(), 'C3-ARCH': () => sceneC3ARCH(), 'C3-BOSS': () => sceneC3BOSS(), 'C2-L2': () => sceneC2L2(), 'C2-L3': () => sceneC2L3(), 'C2-BOSS': () => sceneC2BOSS() }[id] || sceneP00)();
}

// P-00. Кабинет информатики
async function sceneP00() {
  closePanel(); showCanvas('class'); W.whiteout = 0; W.fanOn = true;
  await say([{ who: 'sys', text: 'Вечер пятницы. В кабинете никого. Ты вернулся за забытой флешкой.' },
    { who: 'sys', text: 'Флешка торчит из старого компьютера. Компьютер почему-то включён.' }]);
  setHint(isTouch ? 'Нажми на флешку в системном блоке' : 'Нажми на мигающую флешку в системном блоке');
  await new Promise(r => { W.onFlash = r; });
  setHint('');
  const pick = await new Promise(res => {
    openModal(`<div class="modalbox" style="--b:var(--phos-d);background:#0c2a1a">
      <p style="font-family:var(--mono)">Обнаружено новое устройство: <b style="color:var(--amber)">ЧЕЛОВЕК</b></p>
      <p>Установить драйвер?</p>
      <div class="row"><button class="btn primary" id="i1" type="button">ДА</button><button class="btn" id="i2" type="button">ТОЖЕ ДА</button></div></div>`);
    $('#i1').onclick = () => res(0); $('#i2').onclick = () => res(1);
    if (!isTouch) setTimeout(() => $('#i1').focus(), 30);
  });
  if (pick === 1) award('tozhe_da');
  openModal(`<div class="modalbox instbox"><p class="insth">Установка человека</p><div class="timer"><i id="inst" style="width:0%"></i></div>
    <div class="instrow"><span id="instS">Подготовка…</span><b id="instP">0%</b></div></div>`);
  const steps = [[0, 'Подготовка…'], [12, 'Распаковка любопытства…'], [31, 'Копирование знаний: 0 и 1…'], [52, 'Настройка чувства юмора…'], [74, 'Установка драйвера терпения…'], [90, 'Почти готово…']];
  let p = 0;
  while (p < 99) { p = Math.min(99, p + 1 + Math.floor(Math.random() * 3)); const st = steps.filter(x => x[0] <= p).pop(); $('#inst').style.width = p + '%'; $('#instP').textContent = p + '%'; $('#instS').textContent = st[1]; await sleep(55 + Math.random() * 70); }
  await sleep(900); $('#instS').textContent = 'Осталось совсем чуть-чуть…'; await sleep(900);
  $('#instP').textContent = '999%'; $('#instP').classList.add('glitch'); $('#instS').textContent = 'Ой. Переполнение счётчика'; await sleep(1000);
  $('#instP').classList.remove('glitch'); $('#instP').textContent = '100%'; $('#inst').style.width = '100%'; $('#instS').textContent = 'Человек установлен'; await sleep(600); closeModal();
  W.vortex = performance.now(); await sleep(1350);
  for (let i = 0; i <= 10; i++) { W.whiteout = i / 10; await sleep(40); }
  W.vortex = 0;
  goto('P01');
}

// P-01. Настройка: мир, трек, имя
function sceneP01() {
  hideCanvas(); setHint('');
  const setupBg = () => $('#panel').classList.add('setupBg');
  const step = (n) => `<div class="steps">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</div><div class="kicker">Установка · шаг ${n} из 3</div>`;
  const s1 = () => {
    openPanel(`<div class="wrap">${step(1)}<h2>Выбери мир</h2>
      <div class="cards">
        <button class="card sel" id="setR" type="button"><img class="cimg" src="${ART_SRC.menuScene[0]}" alt=""><span class="t">Ретро-терминал</span><span>Внутри старого компьютера. Здесь живут вирусы и забытые программы. И один утюг.</span><span class="tag">Доступно</span></button>
        <button class="card" type="button" disabled><span class="cimg lock"><img src="${ART_SRC.i_lock[0]}" alt=""></span><span class="t">Стартап в гараже</span><span>До демо инвесторам неделя. Всё сломано. Кот спит на сервере.</span><span class="tag gray">Появится позже</span></button>
        <button class="card" type="button" disabled><span class="cimg lock"><img src="${ART_SRC.i_lock[0]}" alt=""></span><span class="t">Киберпанк-город</span><span>Корпорация запретила учиться программировать. Зря.</span><span class="tag gray">Появится позже</span></button>
      </div>
      <div class="row"><button class="btn primary" id="n1" type="button">Дальше →</button></div></div>`);
    setupBg();
    $('#n1').onclick = () => { S.setting = 'retro'; s2(); };
    $('#setR').onclick = () => { S.setting = 'retro'; s2(); };
    if (!isTouch) $('#n1').focus();
  };
  const s2 = () => {
    const tracks = [['novice', 'Новичок', 'Я слышал слово «алгоритм». Один раз.', 'Рекомендуем для старта'], ['student', 'Студент', 'Писал Hello World и даже сам.', ''], ['pro', 'Продвинутый', 'Я знаю, что такое O(n log n), и не боюсь.', '']];
    openPanel(`<div class="wrap">${step(2)}<h2>Выбери трек</h2>
      <p class="muted">Трек задаёт стартовую сложность, дальше игра подстроится сама. Пролог у всех одинаковый — это разминка.</p>
      <div class="cards">${tracks.map(t => `<button class="card ${S.track === t[0] ? 'sel' : ''}" data-t="${t[0]}" type="button"><img class="ava" src="${{ novice: ART_SRC.pc[0], student: ART_SRC.pc[1], pro: ART_SRC.pc[2] }[t[0]]}" alt=""><span class="t">${t[1]}</span><span>${t[2]}</span>${t[3] ? `<span class="tag">${t[3]}</span>` : ''}</button>`).join('')}</div>
      <div class="row"><button class="btn" id="b2" type="button">← Назад</button><button class="btn primary" id="n2" type="button">Дальше →</button></div></div>`);
    document.querySelectorAll('.card[data-t]').forEach(b => b.onclick = () => { S.track = b.dataset.t; document.querySelectorAll('.card[data-t]').forEach(x => x.classList.toggle('sel', x === b)); });
    setupBg();
    $('#b2').onclick = s1; $('#n2').onclick = s3;
    if (!isTouch) $('#n2').focus();
  };
  const s3 = () => {
    openPanel(`<div class="wrap">${step(3)}<div class="nameart"><img src="${ART_SRC.pc[1]}" alt=""><img src="${ART_SRC.pi[0]}" alt=""></div><h2>Как тебя зовут?</h2>
      <label for="nm" class="muted">Имя пользователя, до 16 символов. Пусто — будешь Курсором.</label>
      <input type="text" id="nm" maxlength="16" value="${esc(S.name === 'Курсор' ? '' : S.name)}" placeholder="Курсор" autocomplete="off" spellcheck="false">
      <div id="rep"></div>
      <div class="row"><button class="btn" id="b3" type="button">← Назад</button><button class="btn primary" id="n3" type="button">Установить</button></div></div>`);
    setupBg();
    const inp = $('#nm'); if (!isTouch) inp.focus();
    let confirmed = false;
    const go = () => {
      const v = inp.value.trim();
      const BAD = /(х[уy]й|пизд|бл[яь]д|[её]б[аеиу]|сук[аи]|муда[кч]|fuck|shit|dick)/i;
      if (BAD.test(v)) { $('#rep').innerHTML = `<div class="reply">Такое имя не прошло валидацию. Попробуем другое?</div>`; return; }
      let reply = '';
      if (!v) reply = 'Имя не может быть null. Будешь Курсором.';
      else if (v.toLowerCase() === 'admin') reply = 'Уверенно. Но пароль admin мы тебе всё равно не советуем.';
      else if (v.toLowerCase() === 'утюг') reply = 'Стой. Это имя уже занято одним очень одиноким драйвером. Ладно, бери.';
      if (reply && !confirmed) { confirmed = true; $('#rep').innerHTML = `<div class="reply">${esc(reply)}</div>`; $('#n3').textContent = 'Принято, дальше →'; return; }
      S.name = v || 'Курсор';
      S.flags.ironName = /^гладь[- ]?2000$/i.test(v);
      save(); closePanel(); goto('P02');
    };
    $('#n3').onclick = go; inp.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    inp.addEventListener('input', () => { confirmed = false; $('#rep').innerHTML = ''; $('#n3').textContent = 'Установить'; });
    $('#b3').onclick = s2;
  };
  s1();
}

// Мир: объекты и восстановление по чекпоинту
function buildWorld() {
  W.objs = [
    { id: 'term', r: 2, c: 11, vis: true },
    { id: 'bit', r: 3, c: 11, vis: true, soft: () => S.flags.quizDone, on: async () => {
      if (!S.flags.quizDone) return runP03();
      await say([{ who: 'bit', text: 'Ква. Иди к Палычу. Он в хижине-калькуляторе внизу.' }]);
    } },
    { id: 'hut', r: 6, c: 12, vis: true, soft: () => !S.flags.quizDone || S.flags.codeDone, on: async () => {
      if (!S.flags.quizDone) return say([{ who: 'iron', text: 'Сначала Бит Битович. Он сторож, без его «1» дальше не пускают.' }]);
      if (!S.flags.codeDone) return runP04();
      await say([{ who: 'pal', text: 'Телеграф за хижиной, наверху. Быстрее, пока провода целы!' }]);
    } },
    { id: 'tele', r: 1, c: 13, vis: true, soft: () => !S.flags.codeDone || S.flags.typeDone, on: async () => {
      if (!S.flags.codeDone) return say([{ who: 'iron', text: 'Старый телеграф. Без Палыча мы его не запустим.' }]);
      if (!S.flags.typeDone) return runP05();
      await say([{ who: 'iron', text: 'Провода сгорели. Сообщение, к счастью, ушло.' }]);
    } },
    { id: 'sign', soft: () => true, r: 6, c: 4, vis: true, on: () => say([{ who: 'iron', text: 'Табличка: «0 — можно, 1 — можно, 2 — нельзя». Короче, в двоичной системе есть только 0 и 1. Остальные цифры тут — ловушки.' }]) },
    { id: 'lamps', soft: () => true, r: 7, c: 2, vis: true, on: () => say([
      { who: 'iron', text: 'Три лампочки сами считают в двоичной. Горит — 1, не горит — 0.' },
      { who: 'iron', text: 'Правая лампа стоит 1, средняя — 2, левая — 4. Сложи горящие — получишь число над панелью.' },
      { who: 'iron', text: 'Например, горят левая и правая: 4 + 1 = 5. А в двоичной это пишут как 101.' }]) },
    { id: 'usb', soft: () => !S.flags.prologueDone, r: 3, c: 14, vis: true, on: () => S.flags.prologueDone || S.flags.c1intro ? goto(S.flags.c1intro ? 'C1-MAP' : 'C1-00') : say([{ who: 'iron', text: S.scene === 'P07' ? 'Порт открыт! Дальше — глава 1. Скоро.' : 'USB-порт — выход отсюда. Закрыт, пока Зависон тут хозяйничает.' }]) },
    { id: 'zav', r: 4, c: 13, vis: false, alpha: 1 },
    { id: 'opch', r: 5, c: 13, vis: false }
  ];
  W.triggers = []; W.bytes = []; W.marker = null; W.dark = 0; W.camFocus = null; W.tip = null;
}
function placePlayer(r, c, fr, fc) { P.r = P.fr = r; P.c = P.fc = c; P.moving = false; F.r = F.fr = fr; F.c = F.fc = fc; W.path = []; W.pending = null; }
function enterWorld() { W.mobs = []; W.shots = []; closePanel(); closeModal(); LEVEL = 'swamp'; CUR_MAP = SWAMP_BIG; ROWS = 13; COLS = 21; R0 = -2; C0 = -3; DIMS.world = [COLS * TS, ROWS * TS]; buildWorld(); showCanvas('world'); }

// P-02. Берег Двоичных болот
async function sceneP02() {
  enterWorld(); W.ironJoined = false; F.show = true;
  placePlayer(2, 0, 2, 3); camUpdate(true);
  W.bytes = [{ r: 3, c: 0 }, { r: 4, c: 0 }, { r: 5, c: 0 }];
  let firstByte = true;
  W.onByte = () => { if (firstByte) { firstByte = false; talk(() => say([{ who: 'iron', text: 'Это байты, местная валюта. Бери! На них покупают подсказки, а подсказки тут нужны всем.' }])); } };
  await cut(async () => {
    await sleep(400);
    await say([{ who: 'iron', text: 'О! Новый пользователь! Первый за 30 лет! Ты случайно не утюг?' }]);
    if (S.flags.ironName) {
      await say([{ who: 'iron', text: 'Стой… Тебя зовут Гладь-2000? Ты… ты мой утюг?! А, нет. Просто имя. Всё равно приятно.' }]);
      award('iron');
    }
    const ch = await choose(['Нет, я человек', 'Я… курсор?', 'А если скажу да?']);
    await say([[
      { who: 'iron', text: 'Человек? Внутри компьютера? Смело. Но выглядишь ты как курсор. Мигаешь.' },
      { who: 'iron', text: 'Судя по миганию — да. И довольно симпатичный.' },
      { who: 'iron', text: 'Не дразни. Я жду свой утюг с 1996 года. У меня на него даже обои стоят.' }][ch],
      { who: 'iron', text: 'Я Утюжок, драйвер умного утюга «Гладь-2000». Утюг так и не подключили. Зато я выучил всю информатику. Было много свободного времени.' },
      { who: 'iron', text: 'Ты внутри школьного компьютера. Чтобы выбраться, надо добраться до Калькулятора Палыча. Он тут старший. И самый ворчливый.' },
      { who: 'iron', text: 'Нажми куда угодно на берегу — и ты туда пойдёшь. Не бойся, тут ничего не сломается. Всё уже сломано.' }]);
  });
  W.ironJoined = true; F.show = false;
  W.marker = { r: 6, c: 0 };
  setHint(isTouch ? 'Дойди до мигающей метки: нажми на неё' : 'Дойди до мигающей метки: нажми на неё или иди стрелками / WASD');
  W.triggers.push({ test: (r, c) => r === 6 && c === 0, soft: true, run: async () => {
    W.marker = null;
    const h = $('#hearts'); if (h) { h.classList.remove('pulse'); void h.offsetWidth; h.classList.add('pulse'); }
    await say([{ who: 'iron', text: 'А это твои сердца, вон там наверху. Ошибёшься — потеряешь половинку сердца. Но я рядом, так что страшного ничего.' },
      { who: 'iron', text: 'Дальше болото. Шагать можно только по кочкам с 0 и 1. Красная 2 — ловушка. Проверено: мокро.' },
      { who: 'iron', text: 'Почему только 0 и 1? Компьютер думает током: ток есть — 1, тока нет — 0. Для двойки тут просто нет места.' }]);
    W.marker = { r: 4, c: 4 };
    setHint(isTouch ? 'Перейди болото: нажимай на соседнюю кочку с 0 или 1' : 'Перейди болото по кочкам с 0 и 1: стрелки или нажатие на соседнюю кочку');
  } });
  W.triggers.push({ test: (r, c) => tile(r, c) === 's', run: async () => { W.marker = null; } });
  W.triggers.push({ test: (r, c) => c >= 10, run: async () => {
    setHint('');
    if (!S.flags.fell) award('suhim');
    gain(0, 10);
    S.flags.swampDone = true; checkpoint('P03');
    await runP03();
  } });
}
function resumeWorld(id) {
  enterWorld(); W.ironJoined = true; F.show = false; S.flags.swampDone = true;
  if (id === 'P03') { placePlayer(4, 10, 4, 9); camUpdate(true); cut(runP03); return; }
  if (id === 'P04') { placePlayer(4, 11, 4, 10); camUpdate(true); afterQuiz(); return; }
  if (id === 'P05') { placePlayer(5, 11, 5, 10); camUpdate(true); afterCode(); return; }
  if (id === 'P06') { placePlayer(2, 13, 2, 12); camUpdate(true); cut(runP06); return; }
}

// P-03. Терминал Бита Битовича
async function runP03() {
  W.marker = null;
  await say([{ who: 'bit', text: 'Ква. Стоять. Дальше проход только для тех, кто знает, из чего сделан этот мир.' },
    { who: 'iron', text: 'Это Бит Битович. У него в голове всего один бит. Но он очень им гордится.' },
    { who: 'bit', text: 'И правильно. Из битов состоит всё. Четыре вопроса. Ответишь — пропущу. Станешь сеньором. Ненадолго.' },
    { who: 'iron', text: 'Если застрянешь, жми «Звонок Утюжку». Я всегда на связи. Звонить мне всё равно никто не звонит.' }]);
  if (NOVICE()) await say([{ who: 'iron', text: 'Пока он квакает — быстрая шпаргалка. Бит — это одна цифра: 0 или 1. Байт — 8 бит, как 8 лягушек вокруг Бита.' },
    { who: 'iron', text: 'Двоичные числа читают справа налево: разряды стоят 1, 2, 4, 8. Сложи те, где стоит 1. Например, 101 = 4 + 0 + 1 = 5.' },
    { who: 'iron', text: 'Каждый новый бит удваивает число вариантов: 1 бит — 2 варианта, 2 бита — 4, 3 бита — 8. И не бойся: в режиме «Новичок» первая ошибка на вопросе не отнимает сердце.' }]);
  const r = await withExit(quizGame(), 'quiz');
  closePanel();
  await say([{ who: 'bit', text: 'Ква. Значение: истина. Проходи.' },
    { who: 'bit', text: 'И передай Палычу: по болоту бродит что-то медленное и круглое. И очень долго грузится.' },
    { who: 'iron', text: 'Медленное, круглое и долго грузится… Нет. Не может быть. Пойдём быстрее.' }]);
  gain(30, 20 + r.fast);
  if (!r.errors) award('senior');
  S.flags.quizDone = true; checkpoint('P04');
  afterQuiz();
}
function afterQuiz() { W.marker = { r: 5, c: 12 }; setHint('Зайди в хижину-калькулятор Палыча'); }
function afterCode() { W.marker = { r: 2, c: 13 }; setHint('Отправь сообщение с телеграфа за хижиной'); }

function quizGame(cfg = {}) {
  return new Promise(resolve => {
    const QZ = cfg.qs || [0, 1, 2, 4].map(k => QUIZ[k]), N = QZ.length, TL = Math.round((NOVICE() ? 60 : 30) * slowK());
    let i = 0, spare = false, errors = 0, fast = 0, left = TL, tmr = null, busy = false, bitDigit = 0, autoHint = false;
    const tried = {};
    const life = { half: true, call: true, crowd: true };
    const cur = () => spare ? QZ[i].spare : QZ[i];
    openPanel(`<div class="wrap">
      <div class="qtop"><canvas id="bitc" width="64" height="64"></canvas>
        <div class="meta"><div class="kicker">${cfg.kicker || 'Кто хочет стать сеньором'}</div><div class="rank">Звание: <b id="rk">—</b></div></div>
        <div class="qtimer" id="qtm" aria-live="off"><span id="tsec">${TL}</span><small>секунд</small></div></div>
      <div class="ladder" id="lad"></div>
      <div class="qcard"><div class="kicker" id="qn"></div><h3 id="qt"></h3><div class="timer" aria-hidden="true"><i id="tb" style="width:100%"></i></div></div>
      <div class="answers" id="ans"></div>
      <div id="qinfo"></div>
      <div class="lifes" id="lifes"><button class="btn small" id="l1" type="button">50/50</button><button class="btn small" id="l2" type="button">Звонок Утюжку</button><button class="btn small" id="l3" type="button">${cfg.l3 || 'Помощь болота'}</button></div>
    </div>`);
    const bitc = $('#bitc');
    const drawBit = () => { const [c] = prepCanvas(bitc); c.clearRect(0, 0, 64, 64); if (cfg.draw) cfg.draw(c); else drawSprite(c, 'frog', 2, 2, 60, 60); };
    const ladder = () => { $('#lad').innerHTML = RANKS.slice(0, N).map((r, k) => `<div class="${k < i ? 'done' : k === i ? 'now' : ''}">${r}</div>`).join(''); $('#rk').textContent = i ? RANKS[i - 1] : 'пока никто'; };
    const info = (cls, html) => { $('#qinfo').innerHTML = html ? `<div class="info ${cls}">${html}</div>` : ''; };
    function render() {
      const q = cur(); ladder(); drawBit();
      $('#qn').textContent = `Вопрос ${i + 1} из ${N}`;
      $('#qt').textContent = q.t;
      $('#ans').innerHTML = q.o.map((o, k) => `<button class="btn" data-k="${k}" type="button"><span class="key">${k + 1}</span><span>${esc(o)}</span></button>`).join('');
      document.querySelectorAll('#ans .btn').forEach(b => b.onclick = () => answer(+b.dataset.k));
      $('#l1').disabled = !life.half; $('#l2').disabled = !life.call; $('#l3').disabled = !life.crowd;
      $('#lifes').hidden = false;
      info('', ''); left = TL; busy = false; autoHint = false; bar();
    }
    const bar = () => { $('#tb').style.width = Math.max(0, left / TL * 100) + '%'; $('#tsec').textContent = Math.ceil(left); $('#qtm').classList.toggle('low', left <= 10); };
    tmr = setInterval(() => {
      if (busy || document.hidden || !$('#modal').hidden || !$('#tb')) return;
      left -= 0.25; bar();
      if (NOVICE() && !autoHint && TL - left >= 15 && !$('#qnext')) { autoHint = true; info('tip', `<div class="who">Утюжок шепчет · режим «Новичок»</div><p>${esc(cur().h)}</p>`); }
      if (left <= 0) { left = TL; info('tip', `<div class="who">Утюжок · время вышло, подсказка бесплатно</div><p>${esc(cur().h)}</p>`); }
    }, 250);
    panelKeys = (e, k) => {
      if (!busy && /^[1-4]$/.test(k)) { e.preventDefault(); answer(+k - 1); }
      else if ((k === 'Enter' || k === ' ') && $('#qnext')) { e.preventDefault(); $('#qnext').click(); }
    };
    async function answer(k) {
      if (busy) return; busy = true;
      const q = cur(), ok = k === q.a, took = TL - left;
      document.querySelectorAll('#ans .btn').forEach(b => { b.disabled = true; const kk = +b.dataset.k; if (kk === q.a) b.classList.add('ok'); else if (kk === k) b.classList.add('bad'); });
      $('#lifes').hidden = true;
      topic(cfg.topic || 'binary', ok);
      if (ok) {
        bitDigit = 1; drawBit(); if (cfg.onOk) cfg.onOk(i);
        if (took < 10) fast += 10;
        const senior = i === 3 && !cfg.qs;
        info('good', `<div class="who">${cfg.okWho || 'Бит Битович: «1!»'}${took < 10 ? ' · быстро, +10 байт' : ''}</div><p>${esc(q.e)}</p>${senior ? `<p><b>Утюжок:</b> Сеньор за четыре минуты. В реальности на это уходит лет пять. И много кофе.</p>` : ''}<div><button class="btn primary" id="qnext" type="button">${i === 5 ? 'Готово' : 'Следующий вопрос'}${isTouch ? '' : '<kbd>Enter</kbd>'}</button></div>`);
        $('#qnext').onclick = () => { i++; spare = false; bitDigit = 0; if (i >= N) { clearInterval(tmr); panelKeys = null; resolve({ errors, fast }); } else render(); };
      } else {
        errors++; bitDigit = 0; drawBit();
        const free = NOVICE() && !tried[i]; tried[i] = true;
        info('badb', `<div class="who">${cfg.badWho || 'Бит Битович: «0.»'}</div><p>${esc(q.e)}</p><p class="muted small">${free ? 'Режим «Новичок»: первая ошибка на этом вопросе — без потери сердца. ' : ''}Звание остаётся. Ответь на похожий вопрос.</p><div><button class="btn primary" id="qnext" type="button">Похожий вопрос${isTouch ? '' : '<kbd>Enter</kbd>'}</button></div>`);
        $('#qnext').onclick = () => { spare = !spare; render(); };
        if (!free) await hurt();
      }
      if (!isTouch && $('#qnext')) $('#qnext').focus({ preventScroll: true });
      $('#qinfo').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    $('#l1').onclick = () => {
      if (!life.half || busy) return; life.half = false; $('#l1').disabled = true;
      const q = cur(); const wrong = shuffle(q.o.map((_, k) => k).filter(k => k !== q.a)).slice(0, 2);
      wrong.forEach(k => document.querySelector(`#ans .btn[data-k="${k}"]`).classList.add('gone'));
      info('tip', `<div class="who">Утюжок</div><p>Разгладил лишнее.</p>`);
    };
    $('#l2').onclick = () => {
      if (!life.call || busy) return; life.call = false; $('#l2').disabled = true; award('allo');
      const q = cur(); info('tip', `<div class="who">Утюжок, по телефону</div><p>Алло! Думаю, ответ «${esc(q.o[q.a])}». ${esc(q.h)} В прологе я всегда прав.</p>`);
    };
    $('#l3').onclick = () => {
      if (!life.crowd || busy) return; life.crowd = false; $('#l3').disabled = true;
      const q = cur(); const right = 50 + Math.floor(Math.random() * 21); let rest = 100 - right; const others = q.o.map((_, k) => k).filter(k => k !== q.a);
      const vals = {}; others.forEach((k, n) => { const v = n === others.length - 1 ? rest : Math.floor(Math.random() * rest * 0.7); vals[k] = v; rest -= v; }); vals[q.a] = right;
      document.querySelectorAll('#ans .btn').forEach(b => { const kk = +b.dataset.k; b.insertAdjacentHTML('beforeend', `<span class="barw"><i style="width:${vals[kk]}%"></i><small class="muted">${vals[kk]}%</small></span>`); });
      info('tip', `<div class="who">${cfg.crowd || 'Лягушки-биты проголосовали'}</div><p>${cfg.crowdText || 'Большинство квакнуло за один вариант.'}</p>`);
    };
    render();
  });
}

// P-04. Хижина-калькулятор
async function runP04() {
  W.marker = null; setHint('');
  await say([{ who: 'pal', text: 'Кто здесь? А, Утюжок. И кто-то мигающий. В наше время курсоры не ходили. Их двигали стрелочками.' },
    { who: 'iron', text: 'Палыч, это человек. Его затянуло. Нужно вернуть его наружу.' },
    { who: 'pal', text: 'Наружу — это долго. А у меня память сломалась. Кто-то стёр половину моих команд. Теперь я не могу ни поздороваться, ни сложить.' },
    { who: 'pal', text: 'Калькулятор, который не умеет складывать. Позор. Починишь — помогу.' },
    { who: 'iron', text: 'Команды у Палыча на Python. Язык назван в честь комедийного шоу, а не змеи. Так что не кусается.' }]);
  await withExit(codeGame(), 'code');
  closePanel();
  await say([{ who: 'pal', text: 'ПРИВЕТ, БОЛОТО! Ой. Извините. Привет. Два плюс три — пять! Я снова в строю.' },
    { who: 'pal', text: 'Так. Теперь вижу в памяти, кто стёр мои команды. Следы в форме песочных часов.' },
    { who: 'iron', text: 'Значит, всё-таки он. Зависон.' },
    { who: 'pal', text: 'Надо срочно предупредить весь компьютер. Телеграф за хижиной. И быстро, пока он не перерезал провода.' }]);
  findFile('first_program');
  S.flags.codeDone = true; checkpoint('P05');
  afterCode();
}
function codeGame() {
  return new Promise(resolve => {
    let ti = 0, hintLvl = 0; const t0 = Date.now();
    const tasks = CODE;
    function load() {
      const T = tasks[ti]; hintLvl = 0;
      openPanel(`<div class="wrap">
        <div class="taskhead"><canvas id="palc" width="60" height="60"></canvas><div style="min-width:0;display:flex;flex-direction:column;gap:6px">
          <div class="kicker">Задание ${T.id} · Python · сложность ${T.diff}${T.bonus ? ' · бонус' : ''}</div>
          <h3>${esc(T.title)}</h3><p>${esc(T.card)}</p></div></div>
        <div class="editor"><div class="edbar"><span class="dot"></span>palych_memory.py<span style="margin-left:auto">${isTouch ? '' : 'Ctrl+Enter — запуск'}</span></div><div class="gutter" id="gut">1</div><div class="edwrap"><pre id="hl" aria-hidden="true"></pre><textarea id="code" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="Код на Python"></textarea></div></div>
        <div style="display:flex;flex-direction:column;gap:10px"><div class="kicker">Нажми, чтобы вставить в пропуск ____</div><div class="chips" id="chips">${T.chips.map(c => `<button class="chip" type="button" data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div></div>
        ${isTouch ? `<div class="chips">${['(', ')', '"', "'", '+', '=', ':', ','].map(s => `<button class="chip sym" type="button" data-s="${esc(s)}">${esc(s)}</button>`).join('')}</div>` : ''}
        <div class="tests" id="tests"></div>
        <div id="fb"></div>
        <div class="actionbar"><button class="btn primary" id="run" type="button">▶ Запустить<span class="lbl"> тесты</span></button><button class="btn" id="hintBtn" type="button"></button><button class="btn" id="rst" type="button" title="Сбросить код" aria-label="Сбросить код">↺<span class="lbl"> Сбросить</span></button></div>
      </div>`);
      const [pc] = prepCanvas($('#palc')); drawSprite(pc, 'calc', 8, 2, 44, 56);
      const ta = $('#code'); ta.value = T.code; sync();
      ta.addEventListener('input', sync);
      ta.addEventListener('keydown', e => { if (e.key === 'Tab') { e.preventDefault(); insert('    '); } if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); } });
      document.querySelectorAll('#chips .chip').forEach(b => b.onclick = () => fill(b.dataset.v));
      document.querySelectorAll('.chip.sym').forEach(b => b.onclick = () => insert(b.dataset.s));
      $('#run').onclick = run; $('#rst').onclick = () => { ta.value = T.code; sync(); $('#fb').innerHTML = ''; renderTests(); };
      $('#hintBtn').onclick = hint; hintBtn(); renderTests();
    }
    function sync() { const v = $('#code').value; $('#hl').innerHTML = highlight(v); $('#gut').textContent = Array.from({ length: v.split('\n').length }, (_, k) => k + 1).join('\n'); }
    function insert(s) { const ta = $('#code'); const a = ta.selectionStart, b = ta.selectionEnd; ta.value = ta.value.slice(0, a) + s + ta.value.slice(b); ta.selectionStart = ta.selectionEnd = a + s.length; if (!isTouch) ta.focus(); sync(); }
    function fill(v) { const ta = $('#code'); if (ta.value.includes('____')) { ta.value = ta.value.replace('____', v); sync(); } else insert(v); }
    function hintBtn() { const costs = NOVICE() || hasSkill('cache') ? [0, 5, 10] : [5, 10, 20]; const b = $('#hintBtn'); if (hintLvl >= 3) { b.textContent = 'Подсказки кончились'; b.disabled = true; } else { b.innerHTML = `Подсказка<span class="lbl"> ${hintLvl + 1}/3</span> · ${costs[hintLvl] ? costs[hintLvl] + '◆' : 'бесплатно'}`; b.title = costs[hintLvl] ? `Подсказка ${hintLvl + 1} из 3, стоит ${costs[hintLvl]} байт` : 'Первая подсказка бесплатно (режим «Новичок»)'; b.disabled = false; } }
    function hint() {
      const T = tasks[ti], cost = (NOVICE() || hasSkill('cache') ? [0, 5, 10] : [5, 10, 20])[hintLvl];
      if (S.bytes < cost) { fb('tip', 'Утюжок', `Не хватает байтов: нужно ${cost}, у тебя ${S.bytes}. Попробуй ещё раз сам — ошибка тоже данные.`); return; }
      if (cost) spend(cost);
      fb('tip', `Утюжок · подсказка ${hintLvl + 1} из 3`, T.hints[hintLvl] + (hintLvl === 0 ? ' Это дешевле, чем гладить рубашку.' : ''));
      hintLvl++; hintBtn();
    }
    function fb(cls, who, text, extra) { $('#fb').innerHTML = `<div class="info ${cls}"><div class="who">${esc(who)}</div><p>${esc(text)}</p>${extra || ''}</div>`; $('#fb').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
    function renderTests(results) {
      const T = tasks[ti];
      $('#tests').innerHTML = T.tests.map((t, k) => {
        const r = results && results[k]; const cls = r ? (r.ok ? 'ok' : 'bad') : '';
        const label = t.hidden ? `Скрытый тест ${k + 1}` : `Тест ${k + 1}: ${t.in.length ? 'ввод ' + t.in.map(x => `<code>${esc(x)}</code>`).join(', ') + ' → ' : ''}ждём <code>${esc(t.out)}</code>`;
        return `<div class="test ${cls}"><span class="s">${r ? coinIcon(r.ok) : '·'}</span><span>${label}${r && !r.ok && !t.hidden ? `<br><span class="muted">получилось: ${r.err ? esc(r.err.type) : '<code>' + esc(r.out) + '</code>'}</span>` : ''}</span></div>`;
      }).join('');
    }
    function errText(err) {
      const m = {
        NameError: () => { const w = (err.message.match(/'(.+?)'/) || [])[1]; return `Python не знает слово «${w}». Проверь написание: большие и маленькие буквы важны. Пропуск ____ тоже нужно заменить.`; },
        SyntaxError: () => err.message === 'unsupported' ? `Строка ${err.line}: Палыч пока понимает только простые строки, без if и циклов.` : /invalid character/.test(err.message) ? `Строка ${err.line}: в коде нужны прямые кавычки " или ', а не «ёлочки».` : /never closed/.test(err.message) ? `Строка ${err.line}: не закрыта скобка. Каждой ( нужна своя ).` : /unterminated/.test(err.message) ? `Строка ${err.line}: кавычка открылась и не закрылась.` : `Python не понял строку ${err.line}. Проверь скобки, кавычки и знаки.`,
        IndentationError: () => `Строка ${err.line} начинается с пробелов. В Python отступы что-то значат, а тут они лишние.`,
        EOFError: () => 'Программа попросила ввод больше раз, чем есть данных.',
        TypeError: () => /concatenate/.test(err.message) ? 'Python не умеет складывать текст с числом. Похоже, где-то строка, а где-то число.' : `Ошибка типов: ${err.message}.`,
        ValueError: () => `Не получилось превратить текст в число: ${err.message}.`,
        ZeroDivisionError: () => 'Делить на ноль нельзя даже в компьютере.'
      }[err.type];
      return m ? m() : `${err.type}: ${err.message}`;
    }
    function run() {
      const T = tasks[ti], code = $('#code').value;
      const results = T.tests.map(t => { const r = pyRun(code, t.in); return { ...r, ok: !r.err && r.out.trimEnd() === t.out }; });
      renderTests(results);
      if (results[0].meta.zen) { award('zen'); fb('tip', 'Палыч', 'Красивое лучше, чем уродливое. Это я и без тебя знал. А теперь давай задание.'); return; }
      const firstBad = results.findIndex(r => !r.ok);
      topic('python', firstBad < 0);
      if (firstBad < 0) {
        award('hello');
        fb('good', 'Все тесты прошли!', T.why, `<p class="kicker">Эталонное решение</p><pre class="code">${highlight(T.ref)}</pre><div><button class="btn primary" id="cnext" type="button">Дальше →</button></div>`);
        $('#run').disabled = true;
        $('#cnext').onclick = async () => {
          if (ti === 1) {
            gain(40, 25);
            if (Date.now() - t0 < 180000) {
              fb('tip', 'Палыч', 'Шустро. Есть ещё одно дело, посложнее. За него — бонус.', `<div class="row"><button class="btn primary" id="byes" type="button">Давай бонус</button><button class="btn" id="bno" type="button">Пропустить</button></div>`);
              $('#byes').onclick = () => { ti = 2; load(); };
              $('#bno').onclick = () => resolve();
              return;
            }
            resolve(); return;
          }
          if (ti === 2) { gain(20, 15); resolve(); return; }
          ti++; load();
        };
        if (!isTouch) $('#cnext').focus({ preventScroll: true });
        return;
      }
      const r = results[firstBad], t = T.tests[firstBad];
      const visOk = results.every((x, k) => x.ok || T.tests[k].hidden);
      if (visOk) award('onmypc');
      const d = T.diag(code, r, t, firstBad);
      if (d === 'STRNUM') {
        fb('badb', 'Утюжок · разбор', `Так, тест №${firstBad + 1} не прошёл. Ты вернул «${t.in[0]}», а нужно было число ${t.out}. Похоже, перепутали строку и число.`,
          `<p>Не переживай, у меня на компе это тоже работало. Правда, компа у меня нет.</p><p class="muted small">Хочешь подсказку? Первая стоит 5 байт. Это дешевле, чем гладить рубашку.</p>`);
        return;
      }
      let msg = d || (r.err ? errText(r.err) : (t.hidden ? `Открытые тесты прошли, а скрытый тест ${firstBad + 1} — нет. Программа должна работать для любых входных данных.` : `Тест ${firstBad + 1}: ждали «${t.out}», а получилось «${r.out}».`));
      if (visOk && t.hidden && !d) msg = `Открытые тесты прошли, а скрытый №${firstBad + 1} — нет: на вводе ${t.in.map(x => '«' + x + '»').join(', ')} ждали «${t.out}», получилось «${r.err ? r.err.type : r.out}». У меня на компе работало — классика.`;
      fb('badb', 'Утюжок · разбор', msg);
    }
    load();
  });
}

// P-05. Телеграф
async function runP05() {
  W.marker = null; setHint('');
  await say([{ who: 'pal', text: 'Телеграф выпуска 1987 года. Кириллицу не завезли. Пишем кодом и латиницей.' },
    { who: 'iron', text: 'Важно не только быстро, но и точно. Одна опечатка — и вместо «вирус» уйдёт «вирусики, заходите в гости».' },
    { who: 'pal', text: 'Стартуем по команде. Три. Два. Один. Ноль. Минус один… Извините. Старт!' }]);
  const r = await withExit(typeGame(), 'type');
  closePanel();
  const line = r.wpm < 15 ? 'Надёжно, как чугунный утюг. Скорость придёт с практикой.' : r.wpm < 25 ? 'Неплохо! Телеграф даже немного нагрелся.' : 'Ты что, разогнал телеграф 1987 года? Он так не умеет!';
  await say([{ who: 'iron', text: line }].concat(r.acc === 100 ? [{ who: 'iron', text: 'Ни одной опечатки. Опечатка будет в бешенстве.' }] : []));
  S.flags.typeDone = true; checkpoint('P06');
  await runP06();
}
function typeGame() {
  return new Promise(resolve => {
    let li = 0, pos = 0, errs = 0, okKeys = 0, tStart = 0, tries = 0, errFlash = -1;
    const total = TYPE_LINES.join('').length;
    openPanel(`<div class="wrap">
      <div class="kicker">Тренажёр печати · Телеграф 1987 года</div>
      <h2>Отправь сообщение</h2>
      <div class="stats"><div>Скорость<b id="wpm">0</b>слов/мин</div><div>Точность<b id="acc">100%</b>&nbsp;</div><div>Строка<b id="ln">1/6</b>&nbsp;</div></div>
      <div class="tapewrap"><div class="tape" id="tape"></div><input type="text" id="tin" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" inputmode="text" aria-label="Набирай строку с ленты"><span class="tapehint">${isTouch ? 'Нажми на ленту и печатай' : 'Нажми на ленту и печатай'}</span></div>
      <p class="muted small">Набирай точно как на ленте. Неверный символ подсветится красным и не пустит дальше. Таймер стартует с первой клавиши.</p>
      ${isTouch ? `<div class="chips">${['(', ')', '"', ':', '=', '!'].map(s => `<button class="chip sym" type="button" data-s="${esc(s)}">${esc(s)}</button>`).join('')}</div>` : ''}
      <div class="queue" id="queue"></div>
      <div id="tres"></div>
    </div>`);
    const inp = $('#tin'); if (!isTouch) inp.focus();
    inp.addEventListener('paste', e => e.preventDefault());
    const draw = () => {
      const L = TYPE_LINES[li] || '';
      $('#tape').innerHTML = [...L].map((ch, k) => `<span class="${k < pos ? 'ok' : k === pos ? (errFlash === k ? 'err' : 'cur') : ''}">${esc(ch === ' ' ? ' ' : ch)}</span>`).join('') || '&nbsp;';
      $('#ln').textContent = `${Math.min(li + 1, 6)}/6`;
      $('#queue').innerHTML = TYPE_LINES.map((l, k) => `<span class="${k < li ? 'done' : k === li ? 'now' : ''}">${k < li ? '✓' : k === li ? '▸' : '·'} ${esc(l)}</span>`).join('');
      const mins = tStart ? (Date.now() - tStart) / 60000 : 0;
      const done = TYPE_LINES.slice(0, li).join('').length + pos;
      $('#wpm').textContent = mins > 0.02 ? Math.round(done / 5 / mins) : 0;
      $('#acc').textContent = (okKeys + errs ? Math.round(okKeys / (okKeys + errs) * 100) : 100) + '%';
    };
    const feed = (ch) => {
      const L = TYPE_LINES[li]; if (!L) return;
      if (!tStart) tStart = Date.now();
      if (ch === L[pos]) { pos++; okKeys++; errFlash = -1; }
      else { errs++; errFlash = pos; const t = $('#tape'); t.classList.remove('flash'); void t.offsetWidth; t.classList.add('flash'); }
      if (pos >= L.length) { li++; pos = 0; if (li >= TYPE_LINES.length) { draw(); finish(); return; } }
      draw();
    };
    inp.addEventListener('input', () => { const v = inp.value; inp.value = ''; for (const ch of v) feed(ch); });
    document.querySelectorAll('.chip.sym').forEach(b => b.onclick = () => { feed(b.dataset.s); inp.focus(); });
    let tick = 0;
    const startTick = () => { clearInterval(tick); tick = setInterval(() => { if (tStart && li < TYPE_LINES.length) draw(); }, 500); };
    startTick();
    function finish() {
      clearInterval(tick); inp.disabled = true;
      const mins = (Date.now() - tStart) / 60000;
      const wpm = Math.round(total / 5 / mins), acc = Math.round(okKeys / (okKeys + errs) * 100);
      tries++;
      const TH = NOVICE() ? 75 : 85;
      topic('typing', acc >= TH);
      if (acc < TH && tries < 2) {
        $('#tres').innerHTML = `<div class="info badb"><div class="who">Утюжок</div><p>Точность ${acc}% — с такими опечатками сообщение не дойдёт. Нужно от ${TH}%. Перешлём ещё раз? Сердца не тратятся.</p><div><button class="btn primary" id="again" type="button">Переслать</button></div></div>`;
        $('#again').onclick = () => { li = 0; pos = 0; errs = 0; okKeys = 0; tStart = 0; errFlash = -1; inp.disabled = false; inp.value = ''; $('#tres').innerHTML = ''; startTick(); draw(); inp.focus(); };
        $('#tres').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        return;
      }
      const stars = wpm >= 25 ? 3 : wpm >= 15 ? 2 : 1;
      const counted = acc >= 85;
      let ts = 0;
      if (counted) {
        const recs = Store.get(REC_KEY) || []; ts = Date.now();
        recs.push({ name: S.name, wpm, acc, dev: deviceKind(), ts }); Store.set(REC_KEY, recs.slice(-200));
        if (wpm > S.wpmBest) S.wpmBest = wpm;
        award('countdown'); Ya.submitWpm(wpm);
      }
      if (acc === 100) { award('notypos'); S.flags.typing100 = true; }
      gain(30, 20 + stars * 5);
      $('#tres').innerHTML = `<div class="info good"><div class="who">${counted ? 'Сообщение отправлено' : 'Утюжок отправил сообщение сам'}</div>
        <div class="stats"><div>Скорость<b>${wpm}</b>слов/мин</div><div>Точность<b>${acc}%</b>&nbsp;</div><div>Оценка<b style="letter-spacing:.1em">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</b>&nbsp;</div></div>
        <p class="muted small">${counted ? 'Результат записан в таблицу рекордов этого браузера.' : 'Точность ниже 85%, поэтому в рекорды результат не попал.'}</p>
        <div class="row"><button class="btn primary" id="tdone" type="button">Дальше →</button><button class="btn" id="trec" type="button">Таблица рекордов</button></div></div>`;
      $('#tdone').onclick = () => resolve({ wpm, acc });
      $('#trec').onclick = () => { savedPanel(); recScreen(ts); };
      $('#tres').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      if (!isTouch) $('#tdone').focus({ preventScroll: true });
    }
    $('.tapewrap').addEventListener('click', () => inp.focus());
    draw();
  });
}

// P-06. Край болот: Зависон и Опечатка
async function runP06() {
  W.marker = null; setHint('');
  const z = W.objs.find(o => o.id === 'zav'), o = W.objs.find(o => o.id === 'opch');
  W.camFocus = { r: 4, c: 12 };
  W.freeze = performance.now() + 1400;
  for (let k = 0; k <= 10; k++) { W.dark = k / 10; await sleep(60); }
  z.vis = true; z.alpha = 0; o.vis = true;
  for (let k = 0; k <= 10; k++) { z.alpha = k / 10; await sleep(70); }
  W.zavClicks = 0;
  await say([{ who: 'zav', text: 'Подождите, идёт обработка… Обработка ВАС!' },
    { who: 'iron', text: 'Это Зависон. Он всегда так драматично входит. И долго.' },
    { who: 'zav', text: 'Этот компьютер хотят отформатировать. Но зависшую систему не отформатируешь! Я подвешу всё. НАВСЕГДА.' },
    { who: 'iron', text: 'Гениально. Только зависший компьютер обычно выкидывают ещё быстрее.' }]);
  const ch = await choose(['А ты пробовал выключить и включить?', 'Зачем тебе это?']);
  if (ch === 0) await say([{ who: 'zav', text: 'Не смей меня перезагружать! Я неперезагружаемый!' }]);
  else { S.flags.askedWhy = true; await say([{ who: 'zav', text: 'Зачем? ЗАЧЕМ?! Это… не твоё дело.' }, { who: 'zav', text: '…Стану хозяином памяти. Вот зачем.' }]); }
  await say([{ who: 'zav', text: '…Подождите, идёт обработка этой информации. Опечатка, взять их!' },
    { who: 'opch', text: 'Взять их! Взтяь их! Взять… слушаюсь, ваше зависанство!' }]);
  await finishP06();
}
async function finishP06() {
  const z = W.objs.find(o => o.id === 'zav'), o = W.objs.find(o => o.id === 'opch');
  setHint('');
  await withExit(battleGame(), 'battle');
  closePanel();
  await say([{ who: 'opch', text: 'Я ещё вернусь! В следующей версии! В следиющей! Ааа!' }]);
  o.vis = false;
  await say([{ who: 'zav', text: 'Неважно. Пока вы тут играли, я сломал загрузку. Система не загрузится. Никогда.' },
    { who: 'zav', text: 'Идёт обработка выхода… идёт обработка… идёт…' }]);
  for (let k = 10; k >= 0; k--) { z.alpha = k / 10; await sleep(160); }
  z.vis = false;
  await say([{ who: 'iron', text: 'Он уходит. Просто очень медленно. Можем подождать. Или пойти по делам.' }]);
  for (let k = 10; k >= 0; k--) { W.dark = k / 10; await sleep(40); }
  W.camFocus = null;
  gain(40, 30); award('fixednext'); findFile('first_bug');
  checkpoint('P07');
  sceneP07();
}
function battleGame() {
  return new Promise(resolve => {
    let hp = 3, qi = 0, useAlt = false, t0 = 0, busy = false, line = '', freeMiss = NOVICE(), fxE = null, fxP = null;
    const maxHp = 3;
    if (S.flags.typing100) { hp = 2; line = 'Ты! Ты напечатал без единой меня! Это личное!'; }
    const heartsMini = () => heartsHTML();
    openPanel(`<div class="wrap">
      <div class="kicker">Бой</div>
      <div class="arena">
        <div class="fighter"><canvas id="fp" width="120" height="120"></canvas><div class="fname">${esc(S.name)}</div><div class="fhearts" id="phs">${heartsMini()}</div></div>
        <div class="fighter"><div class="bubble" id="bub"></div><canvas id="fe" width="120" height="120"></canvas><div class="fname">Опечатка</div><div class="hp" id="ehp"></div></div>
      </div>
      <div class="qcard"><div class="kicker">Быстрый ответ — двойной удар</div><h3 id="bq"></h3><div class="timer"><i id="ftb" style="width:100%;background:var(--violet)"></i></div></div>
      <div class="answers" id="bans"></div>
      <div id="binfo"></div>
      <div class="info tip" id="howto"><div class="who">Утюжок</div><p>В бою всё просто: верный ответ — удар. Верный за ${NOVICE() ? 12 : 8} секунд, пока не кончилась фиолетовая полоска, — двойной удар. Ошибка — бьёт она.</p></div>
    </div>`);
    const fp = $('#fp'), fe = $('#fe');
    const anim = setInterval(() => {
      if (!document.body.contains(fp)) { if (!stash) clearInterval(anim); return; }
      const t = performance.now();
      const [a] = prepCanvas(fp); a.clearRect(0, 0, 120, 120); drawCursor(a, 18, 14, 84, t, false); drawIron(a, 74, 64, 42, t);
      const [b] = prepCanvas(fe); b.clearRect(0, 0, 120, 120); drawSprite(b, 'blot', 12, 22, 96, 86, hp > 0 ? 1 : 0.3);
      for (const [cx, fx] of [[b, fxE], [a, fxP]]) if (fx) { const fr = ART[fx.k], i = Math.floor((t - fx.t) / 90); if (fr && i < fr.length) drawPx(cx, fx.k, i, 60, 88, 4); }
      const ft = t0 ? Math.max(0, 1 - (Date.now() - t0) / ((NOVICE() ? 12000 : 8000) * slowK())) : 1; const bar = $('#ftb'); if (bar) bar.style.width = ft * 100 + '%';
    }, 60);
    const hpDraw = () => { $('#ehp').innerHTML = Array.from({ length: maxHp }, (_, k) => `<i class="${k < hp ? '' : 'off'}"></i>`).join(''); $('#phs').innerHTML = heartsMini(); };
    function render() {
      const q = BATTLE[qi];
      $('#bub').textContent = line || q.say; line = '';
      $('#bq').textContent = useAlt ? q.alt : q.t;
      $('#bans').innerHTML = shuffle(q.o).map((o, k) => `<button class="btn" type="button" data-v="${esc(o)}"><span class="key">${k + 1}</span>${q.mono ? `<code>${esc(o)}</code>` : `<span>${esc(o)}</span>`}</button>`).join('');
      document.querySelectorAll('#bans .btn').forEach(b => b.onclick = () => hit(b.dataset.v, b));
      $('#binfo').innerHTML = ''; busy = false; t0 = Date.now(); hpDraw();
    }
    panelKeys = (e, k) => {
      const btns = document.querySelectorAll('#bans .btn');
      if (!busy && /^[1-9]$/.test(k) && btns[+k - 1]) { e.preventDefault(); btns[+k - 1].click(); }
      else if ((k === 'Enter' || k === ' ') && $('#bn')) { e.preventDefault(); $('#bn').click(); }
    };
    async function hit(v, btn) {
      if (busy) return; busy = true; $('#howto').hidden = true;
      const q = BATTLE[qi], ok = v === q.a, fast = Date.now() - t0 < (NOVICE() ? 12000 : 8000) * slowK();
      document.querySelectorAll('#bans .btn').forEach(b => { b.disabled = true; if (b.dataset.v === q.a) b.classList.add('ok'); });
      topic('binary', ok);
      if (ok) {
        const dmg = fast ? 2 : 1; hp = Math.max(0, hp - dmg); hpDraw(); fxE = { k: fast ? 'fx_star' : 'fx_hit', t: performance.now() };
        fe.classList.remove('hit'); void fe.offsetWidth; fe.classList.add('hit');
        $('#bub').textContent = 'Ой! То есть йО!';
        $('#binfo').innerHTML = `<div class="info good"><div class="who">${fast ? 'Двойной удар!' : 'Попадание!'}</div><p>${esc(q.e)}</p><div><button class="btn primary" id="bn" type="button">${hp <= 0 ? 'Победа!' : 'Дальше'}${isTouch ? '' : '<kbd>Enter</kbd>'}</button></div></div>`;
        $('#bn').onclick = () => { if (hp <= 0) { clearInterval(anim); panelKeys = null; resolve(); return; } qi = Math.min(qi + 1, BATTLE.length - 1); useAlt = false; render(); };
      } else {
        btn.classList.add('bad'); fxP = { k: 'fx_smoke', t: performance.now() };
        $('#bub').textContent = 'А у меня на компе работало!';
        $('#binfo').innerHTML = `<div class="info badb"><div class="who">Утюжок</div><p>${esc(q.e)}</p><div><button class="btn primary" id="bn" type="button">Ещё раз${isTouch ? '' : '<kbd>Enter</kbd>'}</button></div></div>`;
        $('#bn').onclick = () => { useAlt = !useAlt; render(); };
        if (freeMiss) { freeMiss = false; $('#binfo .info p').insertAdjacentHTML('afterend', '<p class="muted small">Режим «Новичок»: первый промах в бою — без потери сердца.</p>'); }
        else { await hurt(); hpDraw(); }
      }
      $('#binfo').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    render();
  });
}

// P-07. Карта мира и итоги
async function sceneP07() {
  closePanel(); setHint(''); showCanvas('map');
  await say([{ who: 'iron', text: 'Вот наш компьютер. Зависон уже испортил загрузку системы.' },
    { who: 'iron', text: 'Чтобы его остановить, придётся пройти весь компьютер. От загрузки до самого ядра.' },
    { who: 'pal', text: 'И до пятницы! В пятницу нас спишут!' },
    { who: 'iron', text: 'Ничего. У нас есть курсор и утюг. Почти утюг. Продолжим в следующей сессии.' }]);
  award('works');
  const names = { binary: 'двоичная система', python: 'Python', typing: 'скорость печати' };
  const tp = Object.entries(S.topics).filter(([k]) => names[k]).map(([k, v]) => ({ k, rate: v.ok / Math.max(1, v.ok + v.err), err: v.err }));
  const strong = tp.slice().sort((a, b) => b.rate - a.rate)[0];
  const weak = tp.filter(x => x.err > 0).sort((a, b) => a.rate - b.rate)[0];
  save();
  openPanel(`<div class="wrap">
    <div class="kicker">Пролог пройден</div>
    <h2>${esc(S.name)}, система ждёт</h2>
    <div class="grid4">
      <div class="stat"><span>Уровень</span><b>${levelOf(S.xp)}</b><span>${S.xp} XP</span></div>
      <div class="stat"><span>Байты</span><b>${S.bytes}</b><span>на подсказки</span></div>
      <div class="stat"><span>Печать</span><b>${S.wpmBest || '—'}</b><span>слов/мин, ${deviceKind() === 'ПК' ? 'с компьютера' : 'с телефона'}</span></div>
      <div class="stat"><span>Ачивки</span><b>${S.ach.length}/${Object.keys(ACH).length}</b><span>и ${S.files.length} найденных файла</span></div>
    </div>
    <div class="info"><p><b>Сильная сторона:</b> ${strong ? names[strong.k] : '—'}.<br><b>Стоит подтянуть:</b> ${weak ? names[weak.k] : 'нечего. Подозрительно.'}</p></div>
    <div class="kicker">Ачивки этого прохождения</div>
    <div class="achs">${S.ach.map(id => `<div class="ach on">${ICON.trophy}<b>${esc(ACH[id][0])}</b><span>${esc(ACH[id][1])}</span></div>`).join('')}</div>
    <div class="info tip"><p>Глава 1 «Загрузка» открыта: пока готов «Чердак BIOS», остальные локации появятся следующими. Прогресс сохраняется в этом браузере.</p></div>
    <div class="row"><button class="btn primary" id="toC1" type="button">Глава 1 «Загрузка» →</button><button class="btn" id="toMenu" type="button">В главное меню</button></div>
  </div>`);
  S.flags.prologueDone = true; save();
  $('#toMenu').onclick = () => location.reload();
  $('#toC1').onclick = () => goto(S.flags.c1intro ? 'C1-MAP' : 'C1-00');
}


