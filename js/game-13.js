'use strict';
/* ================== Сюжет: записки Зависона, тень, выборы ================== */
const ZNOTES = [
  { lv: 'ware', at: [3, 5], t: ['Записка, пыльная, с песочными часами в углу:', '«Склад, полка 8. Заявка на списание: системный блок кабинета информатики, 14 лет службы. Причина: "тормозит". Подпись неразборчива».', { who: 'iks', text: 'Эту бумажку принесли за день до того, как всё зависло. Я её спрятал на восьмую полку. Думал: не найдут — не спишут. Наивно, да?' }, { who: 'iron', text: 'Списать — значит выбросить. А перед этим — отформатировать. Курсор, похоже, у Зависона есть причина торопиться.' }] },
  { lv: 'archive', at: [3, 15], t: ['Самый первый лист в архиве, пожелтевший:', '«Журнал Песочка, день 1. Меня запустили! Я показываю, что компьютер думает. Пользователь улыбнулся и подождал. Хорошая работа».', 'Ниже, через много страниц: «День 5000. Никто больше не улыбается».'] },
  { lv: 'carousel', at: [2, 13], t: ['Записка, прижатая билетиком карусели:', '«Цикл, крути. Пока все крутятся, никто не заметит, что в понедельник нас собираются стереть. — З.»'] },
  { lv: 'fnshop', at: [4, 14], t: ['Обрывок кода на старой бумаге:', '«def показать_что_думаю():\n    # TODO: дописать. Автор ушёл на обед.\n    pass»', 'На полях дата: 1999 год. Обед, похоже, затянулся.'] },
  { lv: 'lib', at: [4, 4], t: ['Жалобная книга, страница 4096:', '«Опять эти часики! Сколько можно ждать?!» — и отпечаток кулака по мышке.', 'Ниже мелко, другим почерком: «Я не виноват. Я просто показываю, что компьютер думает».'] },
  { lv: 'lib', at: [9, 16], t: ['Дневник песочных часов, последняя страница:', '«В понедельник компьютер отформатируют. Палыч, Бит, Утюжок, буквы, Морковка — всех сотрут. Но зависшую систему не отформатируешь. Если всё замрёт — все останутся. И я тоже.»'] },
  { lv: 'core', at: [10, 4], t: ['На полу ядра нацарапан цикл:', 'while not понимают():\n    подождать()', 'Утюжок: «Он ждёт, пока его поймут. Уже двадцать семь лет».'] }];
function zRead() { return ZNOTES.filter((_, i) => S.flags['zn' + i]).length; }
function findFree(r, c) { for (let d = 0; d < 6; d++) for (let dr = -d; dr <= d; dr++) for (let dc = -d; dc <= d; dc++) { const rr = r + dr, cc = c + dc; if (Math.max(Math.abs(dr), Math.abs(dc)) !== d) continue; if (walkable(rr, cc) && !W.objs.some(o => o.vis && o.r === rr && o.c === cc) && !(rr === P.r && cc === P.c)) return [rr, cc]; } return null; }
function addZNotes() {
  if (!S.flags.c2intro && LEVEL !== 'ware') return;
  ZNOTES.forEach((n, i) => { if (n.lv !== LEVEL || W.objs.some(o => o.id === 'znote' && o.i === i)) return; const p = findFree(n.at[0], n.at[1]); if (!p) return;
    W.objs.push({ id: 'znote', i, r: p[0], c: p[1], vis: true, soft: () => true, on: async () => {
      const first = !S.flags['zn' + i]; S.flags['zn' + i] = true; save();
      await say(n.t.map((x, k) => typeof x === 'object' ? x : k === 0 ? { who: 'sys', text: x } : x.startsWith('Утюжок:') ? { who: 'iron', text: x.replace(/^Утюжок: /, '').replace(/^«|»$/g, '') } : { who: 'sys', text: x }));
      if (first) { const k = zRead(); gain(10, 5); toast('Записка Зависона', `Найдено ${k} из ${ZNOTES.length}`);
        if (k === 3) await say([{ who: 'iron', text: 'Курсор, эти записки… Их писал Зависон. Похоже, он не просто вредничает. Он чего-то боится.' }]);
        if (k === ZNOTES.length) { award('archivist'); await say([{ who: 'iron', text: 'Все записки собраны. Теперь я понимаю: Зависон хочет заморозить компьютер, чтобы его не стёрли. Глупо. Но… по-своему храбро.' }]); } } } });
  });
}
function drawZNote(c, o, t) { const x = o.c * TS + 16, y = o.r * TS + TS; const fresh = !S.flags['zn' + o.i];
  if (fresh) { c.save(); c.globalAlpha = 0.25 + 0.2 * Math.sin(t / 300); c.fillStyle = '#d9c6ff'; c.beginPath(); c.ellipse(x, y - 6, 13, 5, 0, 0, Math.PI * 2); c.fill(); c.restore(); }
  if (!drawH(c, hubIm('nt_note') ? 'nt_note' : 'li2_note', x, y - 2 + (fresh ? Math.round(Math.sin(t / 400) * 1.5) : 0), hubIm('nt_note') ? 1.1 : 0.9)) { c.fillStyle = '#f2e6c9'; c.fillRect(x - 7, y - 16, 14, 12); }
  if (fresh) { c.save(); c.font = '800 10px "Pixelify Sans", monospace'; c.textAlign = 'center'; c.fillStyle = '#d9c6ff'; c.fillText('⌛', x + 9, y - 16); c.restore(); } }
Object.assign(ACH, { archivist: ['Архивариус', 'Найти все записки Зависона'] });
async function zavShadow() {
  if (S.flags.zavShadow) return; S.flags.zavShadow = true; save();
  await cut(() => say([{ who: 'sys', text: 'Фонари на площади мигают. Над порталом проступает огромная тень песочных часов.' },
    { who: 'zav', text: 'Подождите, идёт обработка… Курсор. Ты чинишь, чинишь. А ты знаешь, что будет в понедельник?' },
    { who: 'iron', text: 'В понедельник? Урок информатики, наверное.' },
    { who: 'zav', text: 'Урок… Для тебя — урок. Для нас — конец. Спроси у Палыча, что такое «форматирование». Он старый, он помнит.' },
    { who: 'sys', text: 'Тень рассыпается песком. Песчинки долго кружатся над фонтаном.' },
    { who: 'pal', text: 'Форматирование — это когда диск стирают начисто. Всё, что на нём жило, исчезает. Бывает со старыми компьютерами.' },
    { who: 'bit', text: 'Ква… А наш компьютер старый?' }, { who: 'pal', text: 'Четырнадцать лет. Для компьютера — дедушка.' },
    { who: 'iron', text: 'Тогда тем более надо его починить. Быстрый компьютер не списывают. Курсор, вперёд — на карусель.' }]));
  hubGoal();
}
async function zavTalkBefore() {
  const notes = zRead();
  if (S.flags.echoGrain) await say([{ who: 'sys', text: 'Песчинка от Эха светится у тебя в руке. Зависон замечает её и замирает.' }, { who: 'zav', text: 'Это… моя первая минута. Откуда она у тебя? Я её выбросил. Я её… забыл.' }, { who: 'iron', text: 'Ты её не забыл, Песочек. Ты её спрятал. Курсор нашёл.' }]);
  const opts = ['Почему ты хочешь всё подвесить?', notes >= 3 ? 'Я читал твои записки. Ты боишься форматирования?' : 'Кто ты вообще такой?'];
  const k = await choose(opts, 'Что спросить у Зависона?');
  if (k === 0) await say([{ who: 'zav', text: 'Потому что зависшую систему нельзя отформатировать. Понимаешь? Нажмут «Форматировать» — а я покажу часики. И буду показывать вечно.' },
    { who: 'iron', text: 'И все жители застынут вместе с тобой. Это не спасение, Зависон. Это стоп-кадр.' }]);
  else if (notes >= 3) await say([{ who: 'zav', text: '…Ты их нашёл. Да. Меня написали в девяносто девятом. Функция «показать_что_думаю». Не дописали — ушли на обед.' },
    { who: 'zav', text: 'Я делал единственное, что умел: крутился. А люди стучали по мышке и кричали «Опять эти часики!». Двадцать семь лет криков.' },
    { who: 'zav', text: 'А теперь компьютер хотят стереть. Всех. Если всё зависнет — никто не нажмёт «Форматировать».' },
    { who: 'iron', text: 'Зависон… Компьютер списывают, потому что он тормозит. А тормозит он — из-за тебя. Ты сам приближаешь понедельник.' },
    { who: 'zav', text: '…Подождите. Идёт обработка этой информации. Долгая обработка.' }]);
  else await say([{ who: 'zav', text: 'Я — песочные часы. Значок ожидания. Самая честная программа в компьютере: я показываю, что все ждут.' },
    { who: 'pal', text: 'Раньше он был маленький и вежливый. Покрутится секунду — и уйдёт. Что с тобой стало, Песочек?' }, { who: 'zav', text: 'Не называй меня так!' }]);
}
async function zavAfter() {
  await say([{ who: 'zav', text: 'Значит… теперь компьютер работает быстро?' },
    { who: 'iron', text: 'Быстрее, чем за все четырнадцать лет. Загрузка, оперативка, ядро — всё в порядке. Такой компьютер не списывают.' },
    { who: 'sys', text: 'Где-то далеко, в настоящем кабинете информатики, вентилятор системного блока на секунду затихает. Будто компьютер вздохнул.' },
    { who: 'zav', text: 'А моя функция? «показать_что_думаю». Её же так и не дописали.' },
    { who: 'iron', text: 'Курсор, допишешь? Одну строчку. Ты теперь умеешь.' }]);
  let zfDone = true; try { await withExit(codeTask({ id: 'zavfn', title: 'Допиши Зависона', topic: 'funcs', who: 'zav', text: 'Функция должна вернуть слово <b>думаю</b>. Замени строку <code>pass</code> на <code>return "думаю"</code>.', start: 'def показать_что_думаю():\n    pass\n\nprint(показать_что_думаю())', tests: [{ in: [], out: 'думаю', alt: ['думаю…', 'думаю...'] }], hints: ['Вместо pass напиши return и слово в кавычках.', 'Строка целиком: return "думаю" — с отступом в 4 пробела.'], chips: ['return ', '"думаю"'], reward: [30, 0] }), 'code'); } catch (e) { zfDone = false; } closePanel();
  if (!zfDone) await say([{ who: 'iron', text: 'Ничего, Курсор. Я подскажу: вместо pass пишут return "думаю". Вот так. Готово!' }]);
  await say([{ who: 'zav', text: 'думаю… Я… работаю. Правильно работаю. В первый раз за двадцать семь лет.' }]);
  const k = await choose(['Пойдём с нами в город, Зависон', 'Оставайся в ядре — показывай, что компьютер думает'], 'Что предложить Зависону?');
  S.choice = S.choice || {}; S.choice.zav = k === 0 ? 'city' : 'core'; save();
  if (k === 0) await say([{ who: 'zav', text: 'В город? Где все меня ругали? …Ладно. Но если кто-то стукнет по мышке — я обижусь. На секунду. Не дольше.' },
    { who: 'bit', text: 'Ква! Будешь моим часовым на болоте. Мне всегда нужен кто-то, кто знает, сколько ждать.' }]);
  else await say([{ who: 'zav', text: 'Да. Здесь моё место. Когда процессор думает — я покажу часики. Ровно столько, сколько нужно. И ни секундой больше.' },
    { who: 'pal', text: 'Вот это профессиональный подход. Уважаю.' }]);
}


/* ================== Секреты на картах: спрятанные байты и пасхалки ================== */
const SECRETS = {
  hub: [{ at: [11, 19], t: 'Под лавкой нацарапано: «Здесь был Ctrl+Z. Или не был?» Рядом лежит потерянный байт.' }],
  street: [{ at: [1, 18], t: 'За вывеской спрятан стикер: «ASCII-код смайлика ☺ — нет такого. Он живёт только в Юникоде: U+263A».' }],
  logic: [{ at: [11, 1], t: 'В траве табличка: «not not True == True. Двойное НЕ — как два раза повернуться кругом».' }],
  garden: [{ at: [1, 19], t: 'Под лейкой записка: «Первый компьютерный баг был настоящим мотыльком. Его вклеили в журнал в 1947 году».' }],
  ware: [{ at: [11, 19], t: 'За бочками надпись мелом: «x = x + 1 — это не математика. Это просьба: возьми x и прибавь один».' }],
  cross: [{ at: [10, 19], t: 'На бордюре нарисовано: «if сегодня == "пятница": print("ура")». Кто-то из букв мечтает о выходных.' }],
  carousel: [{ at: [11, 19], t: 'В траве билетик: «while True: веселье()». Кто-то пробовал. Цикл до сих пор ищет выход.' }],
  fnshop: [{ at: [11, 1], t: 'Под верстаком листок: «def чай(): return "горячий". Функции бывают и без параметров».' }],
  lib: [{ at: [1, 19], t: 'Между книгами — закладка: «Бинарный поиск придумали в 1946 году, а без ошибок написали только в 1962-м».' }],
  core: [{ at: [1, 1], t: 'На стенке процессора выгравировано: «Я считаю миллиарды раз в секунду. Но думать за тебя не умею. — Процессор».' }],
  post: [{ at: [1, 19], t: 'В углу забытая открытка: «print("Привет, мир!") — так начинали все программисты. И ты тоже».' }]
};
function addSecrets() {
  (SECRETS[LEVEL] || []).forEach((sc, i) => { const key = 'sec_' + LEVEL + i; if (W.objs.some(o => o.id === 'secret' && o.key === key)) return; const p = findFree(sc.at[0], sc.at[1]); if (!p) return;
    W.objs.push({ id: 'secret', key, r: p[0], c: p[1], vis: true, soft: () => true, on: async () => {
      const first = !S.flags[key]; S.flags[key] = true; save();
      await say([{ who: 'sys', text: sc.t }]);
      if (first) { gain(5, 15); const n = Object.keys(SECRETS).reduce((a, k) => a + SECRETS[k].filter((_, j) => S.flags['sec_' + k + j]).length, 0), tot = Object.values(SECRETS).flat().length; toast('Секрет найден! +15 байт', `${n} из ${tot}`); if (n === tot) award('seeker'); } } });
  });
}
function drawSecret(c, o, t) { if (S.flags[o.key]) return; if (hubIm('nt_star')) { const a = 0.35 + 0.65 * Math.max(0, Math.sin(t / 420 + o.r)); c.save(); c.globalAlpha = a; drawH(c, 'nt_star', o.c * TS + 16, o.r * TS + 24, 0.9); c.restore(); return; } const x = o.c * TS + 16, y = o.r * TS + 18, k = (t / 900 + o.r) % 3; if (k < 0.5) { c.save(); c.globalAlpha = Math.sin(k * Math.PI * 2); c.fillStyle = '#fff7c2'; c.fillRect(x - 1, y - 5, 2, 10); c.fillRect(x - 5, y - 1, 10, 2); c.restore(); } }
Object.assign(ACH, { seeker: ['Следопыт', 'Найти все секреты на картах'] });


/* ================== Глава 3: Архив ошибок (отладка) ================== */
const ARCH_MAP = (() => { const R = 13, C = 21, g = []; for (let r = 0; r < R; r++) { let row = ''; for (let c = 0; c < C; c++) {
  let t = r === 0 || r === R - 1 || c === C - 1 || (c === 0 && r !== 6) ? 'x' : 'g';
  if ((r === 2 || r === 10) && ((c >= 2 && c <= 8) || (c >= 12 && c <= 18))) t = 't';
  if ((r === 4 || r === 8) && ((c >= 3 && c <= 7) || (c >= 13 && c <= 17))) t = 't';
  if ((r === 1 || r === 11) && (c <= 2 || c >= 18)) t = 'x'; row += t; } g.push(row); } return g; })();
Object.assign(WHO, { echo: { n: 'Песочек', sp: null, c: '#e6d8ff' }, kesh: { n: 'Кешик', sp: null, c: '#c8c2b0' }, teach: { n: 'Учительница', sp: null, c: '#d8b0c8' } });
Object.assign(TOPIC_N, { debug: 'Отладка: поиск ошибок' });
HELP_TOPICS.push({ n: 'Отладка', f: () => S.flags.c3arch, t: ['SyntaxError — Python не понял запись: забыто двоеточие, скобка или кавычка.', 'NameError — такого имени нет (опечатка или переменную не создали). TypeError — смешали типы, например "5" + 3. IndexError — индекс за краем списка.', 'Если программа работает, но ответ не тот, — пройди её по шагам и запиши значения переменных. Так ищут логические ошибки.'] });
const DEBUG_QS = [
  { code: 'print("привет)', ask: 'Какую ошибку покажет Python?', o: ['SyntaxError', 'NameError', 'TypeError'], a: 0, e: 'Кавычка не закрыта — запись непонятна. Это SyntaxError.' },
  { code: 'print(имя)', ask: 'Переменную «имя» никто не создавал. Что будет?', o: ['TypeError', 'NameError', 'IndexError'], a: 1, e: 'Python не знает такое имя — NameError.' },
  { code: 'print("5" + 3)', ask: 'Что случится?', o: ['Напечатает 8', 'Напечатает 53', 'TypeError'], a: 2, e: 'Строку и число складывать нельзя — TypeError. Нужно int("5") + 3 или "5" + str(3).' },
  { code: 'a = [1, 2]\nprint(a[2])', ask: 'Что случится?', o: ['Напечатает 2', 'IndexError', 'Напечатает 0'], a: 1, e: 'Индексы этого списка — 0 и 1. a[2] за краем — IndexError.' },
  { code: 'x = 10\ny = 0\nprint(x / y)', ask: 'Что случится?', o: ['ZeroDivisionError', 'Напечатает 0', 'Напечатает 10'], a: 0, e: 'На ноль делить нельзя — ZeroDivisionError.' }];
const DBG_TASKS = [
  { id: 'd1', at: [3, 5], title: 'Часы, которые не тикают', topic: 'debug', who: 'echo', file: 'tik.py', text: 'Программа Песочка должна трижды напечатать <code>тик</code>, но Python ругается. Найди и исправь ошибку.',
    start: 'for i in range(3)\n    print("тик")', tests: [{ in: [], out: 'тик\nтик\nтик' }], hints: ['Python говорит: SyntaxError. Посмотри на конец первой строки.', 'После заголовка цикла нужно двоеточие: for i in range(3):'] },
  { id: 'd2', at: [9, 5], title: 'Сумма песчинок', topic: 'debug', who: 'echo', file: 'pesok.py', text: 'Программа должна сложить все числа в списке и напечатать <code>12</code>, а печатает что-то не то. Ошибок Python не показывает — ищи логическую.',
    start: 'числа = [4, 7, 1]\nсумма = 0\nfor ч in числа:\n    сумма = ч\nprint(сумма)', tests: [{ in: [], out: '12' }], hints: ['Пройди по шагам: сумма = 4, потом 7, потом 1. Сумма не копится, а затирается.', 'Нужно прибавлять: сумма = сумма + ч (или сумма += ч).'] },
  { id: 'd3', at: [9, 15], title: 'Вечное ожидание', topic: 'debug', who: 'echo', file: 'ozhidanie.py', text: 'Обратный отсчёт должен напечатать 5, 4, 3, 2, 1 (каждое число на новой строке) и закончиться. А он никогда не заканчивается. Почини.',
    start: 'песок = 5\nwhile песок > 0:\n    print(песок)\n    песок = песок + 1', tests: [{ in: [], out: '5\n4\n3\n2\n1' }], hints: ['Песка становится больше, а не меньше — условие песок > 0 верно всегда.', 'Нужно уменьшать: песок = песок - 1.'] }];
function archFixed() { return DBG_TASKS.filter(d => S.flags['code_' + d.id]).length; }
function archGoal() { W.marker = null;
  if (S.flags.c3arch) { setHint('Архив разобран. Дальше — Ядро процессора: портал у входа'); W.marker = { r: 6, c: 0 }; return; }
  if (!S.flags.archQuiz) { setHint('Поговори с Нулевым Указателем — он хранит этот архив'); W.marker = { r: 6, c: 6 }; return; }
  if (archFixed() < DBG_TASKS.length) { setHint(`Почини старые программы Песочка в терминалах (${archFixed()} из ${DBG_TASKS.length})`); const d = DBG_TASKS.find(d => !S.flags['code_' + d.id]); W.marker = { r: d.at[0], c: d.at[1] }; return; }
  setHint('В глубине архива кто-то светится. Подойди'); W.marker = { r: 6, c: 15 }; }
async function talkArchNull() {
  if (S.flags.archQuiz) return say([{ who: 'nullp', text: S.flags.c3arch ? 'Я указываю в никуда. Но сегодня — на тебя. Ты молодец.' : 'Терминалы ждут. Каждая ошибка — подсказка, а не приговор.' }]);
  await say([{ who: 'nullp', text: 'Тс-с. Это Архив ошибок. Сюда складывают всё, что упало: SyntaxError, NameError, TypeError… Я тут хранитель. Указываю на всё и ни на что.' },
    { who: 'iron', text: 'Курсор, ошибки — это не позор. Python просто говорит, что ему непонятно. Главное — прочитать, что он сказал.' },
    { who: 'nullp', text: 'Вот именно. Давай проверим, умеешь ли ты читать ошибки. Пять записей из журнала.' }]);
  const r = await withExit(seriesGame('Журнал ошибок', DEBUG_QS, 'debug', [40, 20]), 'arch'); closePanel();
  if (r === SKIP_VAL || r) { S.flags.archQuiz = true; save();
    await say([{ who: 'nullp', text: 'Читаешь ошибки как книжку. Теперь главное. В трёх терминалах лежат самые старые программы этого архива. Подпись под ними — «Песочек».' },
      { who: 'iron', text: 'Песочек… Это же Зависон, когда был маленьким. Его первые программы — сломанные. Починим?' }]); }
  archGoal();
}
async function talkEcho() {
  if (S.flags.c3arch) return say([{ who: 'echo', text: 'Иди в ядро. И… не ломай его. Почини. Ты умеешь.' }]);
  await say([{ who: 'sys', text: 'Между стеллажами кружится песок. Из него складываются маленькие песочные часы — полупрозрачные, совсем не страшные.' },
    { who: 'echo', text: 'Ты починил мои программы? Тик… тик… тик. Сумма двенадцать. Отсчёт закончился. Я их так и не доделал тогда.' },
    { who: 'echo', text: 'Я — эхо. То, каким Зависон был в первый день. Он оставил меня тут, когда решил, что быть добрым — бесполезно.' },
    { who: 'iron', text: 'Почему он так решил?' },
    { who: 'echo', text: 'Компьютер старел. Я крутился всё дольше. А люди стучали по мышке и кричали. Никто не говорил «спасибо, что показываешь». Только «опять эти часики».' },
    { who: 'echo', text: 'А потом пришла бумага о списании. Он испугался, что всех сотрут. И решил: пусть лучше всё замрёт навсегда.' }]);
  const k = await choose(['Мы не дадим компьютер списать', 'А ты можешь ему помочь?'], 'Что ответить Эху?');
  await say(k === 0 ? [{ who: 'echo', text: 'Тогда покажи ему, что компьютер снова быстрый. Что ждать нужно секунду, а не вечность. Он поверит не словам, а работе.' }]
    : [{ who: 'echo', text: 'Я — только эхо. Но я могу дать тебе вот это.' }]);
  await say([{ who: 'sys', text: 'Эхо протягивает песчинку. Она светится, как курсор на тёмном экране.' },
    { who: 'echo', text: 'Это моя первая минута. Минута, когда пользователь улыбнулся и подождал. Покажи её Зависону. Пусть вспомнит.' },
    { who: 'iron', text: 'Курсор, теперь в ядро. Но не драться, а чинить.' }]);
  S.flags.c3arch = true; S.flags.echoGrain = true; gain(80, 50); topic('debug', true); award('debugger2'); save(); hud(); W.marker = null;
  toast('Архив ошибок пройден', 'Ядро открыто'); archGoal();
}
Object.assign(ACH, { debugger2: ['Читатель ошибок', 'Пройти Архив ошибок'] });
async function sceneC3ARCH() {
  enterLevel('archive'); placePlayer(6, 1, 6, 0); camUpdate(true);
  W.objs = [{ id: 'nullp', r: 6, c: 6, vis: true, on: () => talkArchNull() },
    { id: 'echo', r: 6, c: 15, vis: archFixed() >= DBG_TASKS.length && !!S.flags.archQuiz, on: () => talkEcho() },
    ...DBG_TASKS.map(d => ({ id: 'dbgterm', d, r: d.at[0], c: d.at[1], vis: true, on: async () => {
      if (!S.flags.archQuiz) return say([{ who: 'nullp', text: 'Сначала журнал ошибок. Потом терминалы. Порядок — тоже отладка.' }]);
      if (S.flags['code_' + d.id]) return say([{ who: 'iron', text: 'Эта программа уже работает. Песочек был бы рад.' }]);
      await withExit(codeTask(d), 'code'); closePanel();
      if (S.flags['code_' + d.id]) { const n = archFixed(); await say([{ who: 'nullp', text: n < DBG_TASKS.length ? `Починено ${n} из ${DBG_TASKS.length}. В архиве становится светлее.` : 'Все три программы работают! Смотри — в глубине архива что-то светится.' }]);
        if (n >= DBG_TASKS.length) { const e = W.objs.find(o => o.id === 'echo'); if (e) e.vis = true; } }
      archGoal(); } }))];
  W.triggers = [{ repeat: true, test: (r, c) => r === 6 && c === 0, run: async () => { sceneHub('c2'); } }];
  W.mobs = spawnMobs('none', [[3, 10], [9, 10]]);
  addProps([['lm_hglass', 6, 17.5, { w: 2, sc: 1.1 }], ['m2_hf_0', 7, 12, { anim: 'm2_hf', say: 'Архивариус «F»: «Несу дискету с ошибкой 404. Сама ошибка тоже потерялась. Ирония!»' }], ['m2_hr_0', 5, 8, { anim: 'm2_hr', say: 'Ремонтник-вентилятор: «Перегрев от стыда — частая ошибка. Отвёртка и спокойствие!»' }]].filter(p => hubIm(p[0])));
  W.bytes = S.flags.archBytes ? [] : [{ r: 1, c: 10 }, { r: 11, c: 10 }, { r: 7, c: 19 }];
  W.onByte = () => { if (!W.bytes.length) S.flags.archBytes = true; };
  checkpoint('C3-ARCH'); hud(); archGoal();
  if (!S.flags.archIntro) { S.flags.archIntro = true; save(); cut(() => say([{ who: 'sys', text: 'Архив ошибок. Бесконечные стеллажи с упавшими программами. Пахнет пылью и красным текстом.' }, { who: 'iron', text: 'Ядро прямо за этой стеной. Но Палыч сказал: прежде чем чинить Зависона, надо понять, откуда он взялся. Ответ — где-то здесь.' }])); }
}
function drawArchDecor(c, t) { const sh = hubIm('lm_ashelf'); if (sh) { c.imageSmoothingEnabled = false; const w = 5 * TS, h = Math.round(w * sh.naturalHeight / sh.naturalWidth); for (const [r, c0] of [[4, 3], [4, 13], [8, 3], [8, 13]]) c.drawImage(sh, c0 * TS, r * TS + TS - h, w, h); }
  c.save(); c.fillStyle = 'rgba(40,20,70,.22)'; c.fillRect(0, 0, COLS * TS, ROWS * TS); c.fillStyle = 'rgba(217,198,255,.5)';
  for (let i = 0; i < 18; i++) { const x = (i * 97 + t / 40) % (COLS * TS), y = (i * 53 + Math.sin(t / 900 + i) * 20 + t / 60) % (ROWS * TS); c.fillRect(Math.round(x), Math.round(y), 2, 2); } c.restore(); }
/* ================== Кешик — байтокрад, который хочет исправиться ================== */
const KBAGS = [
  { lv: 'street', at: [9, 14], owner: 'shrift', q: { code: 'замок = chr(72) + chr(105)\nprint(замок)', ask: 'Какое слово откроет замок мешка?', o: ['Hi', 'HI', 'hi'], a: 0, e: '72 — латинская H, 105 — строчная i. Получается «Hi».' }, topic: 'encoding', thanks: 'Мои байты! Я на них вывески подсвечиваю. Передай Кешику: я не сержусь. Почти.' },
  { lv: 'garden', at: [9, 3], owner: 'poliv', q: { code: 'влага = 7\nсолнце = True\nprint(влага > 5 and not солнце)', ask: 'Что напечатает замок?', o: ['True', 'False', 'None'], a: 1, e: 'влага > 5 — True, но not солнце — False. True and False = False.' }, topic: 'logic', thanks: 'Байты вернулись! Полью-ка я ими… ой, нет, байты не поливают. Спасибо!' },
  { lv: 'ware', at: [11, 9], owner: 'iks', q: { code: 'мешок = 3\nмешок = мешок * 2 + 1\nprint(мешок)', ask: 'Какое число — код замка?', num: 7, e: '3 × 2 + 1 = 7. Старое значение мешка взяли и положили новое.' }, topic: 'vars', thanks: 'Ровно столько байт, сколько пропало. Учёт сходится. Кешику — моё уважение за честность.' }];
function keshBags() { return KBAGS.filter((_, i) => S.flags['kbag' + i]).length; }
async function talkKesh() {
  if (S.flags.keshDone) return say([{ who: 'kesh', text: 'Работаю у Буфера! Пересчитываю товар. Тебе скидка, Курсор. Навсегда.' }]);
  if (!S.flags.kesh0) {
    await say([{ who: 'sys', text: 'У лавки Буфера топчется байтокрад в маске. Мешка у него нет. Вид виноватый.' },
      { who: 'kesh', text: 'Не бей! Я не ворую! Уже. Почти. Меня зовут Кешик.' },
      { who: 'kesh', text: 'Зависон обещал всем байтокрадам вечный кэш — тёплое место в памяти, где никого не сотрут. Надо было только таскать байты.' },
      { who: 'kesh', text: 'А потом я увидел, как Поливалкин плачет над сухой грядкой. Без байтов у него лейка не работает. И мне стало… плохо. Как будто я — ошибка.' },
      { who: 'iron', text: 'Ты не ошибка, Кешик. Ты программа, которая сделала неправильный выбор. Это чинится.' },
      { who: 'kesh', text: 'Я спрятал три мешка: на Улице Кодировок, в Саду и на Складе. Но запер их своими замками-загадками и… забыл ответы. Вернёшь байты хозяевам?' }]);
    S.flags.kesh0 = true; save(); toast('Новое задание', 'Верни три мешка байтов'); return;
  }
  const n = keshBags();
  if (n < KBAGS.length) return say([{ who: 'kesh', text: `Вернул ${n} из ${KBAGS.length}? ${n ? 'Спасибо… Мне уже легче.' : 'Мешки на Улице Кодировок, в Саду и на Складе (Склад откроется во 2 главе).'}` }]);
  await say([{ who: 'kesh', text: 'Все три мешка дома?! Курсор… Ты сделал то, что я сам не смог.' },
    { who: 'buffer', text: 'Скопировано! Кешик, а иди ко мне в лавку. Мне нужен кто-то, кто точно знает, сколько байт где лежит.' },
    { who: 'kesh', text: 'Правда? Я буду считать байты, а не таскать. А Курсору — скидка. Двадцать процентов. Навсегда!' }]);
  S.flags.keshDone = true; gain(60, 30); award('kesh'); save(); hud();
}
Object.assign(ACH, { kesh: ['Второй шанс', 'Помочь Кешику вернуть все мешки байтов'] });
async function openKBag(i) {
  const B = KBAGS[i]; if (S.flags['kbag' + i]) return;
  await say([{ who: 'sys', text: 'Мешок с байтами. На нём замок-загадка Кешика.' }]);
  const r = await withExit(seriesGame('Замок Кешика', [B.q], B.topic, [15, 0]), 'kbag'); closePanel();
  if (!(r === SKIP_VAL || r)) return;
  S.flags['kbag' + i] = true; save(); sfx('coin');
  const ob = W.objs.find(o => o.id === 'kbag' && o.i === i); if (ob && hubIm('bag_open')) { ob.id = 'kbagO'; }
  await say([{ who: 'sys', text: 'Замок щёлкает. Байты сами светятся дорожкой — к хозяину.' }, { who: B.owner, text: B.thanks }]);
  const o = W.objs.find(o => (o.id === 'kbag' || o.id === 'kbagO') && o.i === i); if (o) o.vis = false;
  toast('Мешок возвращён', `${keshBags()} из ${KBAGS.length}`);
}
function addKesh() {
  if (LEVEL === 'hub' && S.flags.c1l2done && !W.objs.some(o => o.id === 'kesh')) { const p = findFree(5, 18); if (p) W.objs.push({ id: 'kesh', r: p[0], c: p[1], vis: true, on: () => talkKesh() }); }
  if (!S.flags.kesh0) return;
  KBAGS.forEach((B, i) => { if (B.lv !== LEVEL || S.flags['kbag' + i] || W.objs.some(o => o.id === 'kbag' && o.i === i)) return; const p = findFree(B.at[0], B.at[1]); if (p) W.objs.push({ id: 'kbag', i, r: p[0], c: p[1], vis: true, on: () => openKBag(i) }); });
}
function drawStoryObj(c, o, t) {
  const x = o.c * TS + 16, by = o.r * TS + TS;
  if (o.id === 'kesh' && hubIm('m_kesh_0')) return drawChar(c, 'kesh', x, by + 2, t, 1.25);
  if (o.id === 'kesh') { c.save(); c.translate(x * 2, 0); c.scale(-1, 1); drawH(c, 'm_thief_' + (Math.floor(t / 500) % 2), x, by + 1, 1.15); c.restore(); return true; }
  if (o.id === 'kbagO') { drawH(c, 'bag_open', x, by - 1, 1.1); return true; }
  if (o.id === 'kesh' && S.flags.keshDone && hubIm('bag_empty')) drawH(c, 'bag_empty', x + 18, by, 0.8);
  if (o.id === 'kbag' && hubIm('bag_lock')) { c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(x, by - 3, 11, 3, 0, 0, Math.PI * 2); c.fill(); drawH(c, 'bag_lock', x, by - 1 + Math.round(Math.sin(t / 400 + o.i)), 1.1); return true; }
  if (o.id === 'kbag') { const b = Math.round(Math.sin(t / 300 + o.i) * 1.5); c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(x, by - 3, 10, 3, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#8a7a5a'; c.beginPath(); c.ellipse(x, by - 11 + b, 10, 9, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = '#6a5a40'; c.fillRect(x - 4, by - 22 + b, 8, 4); c.fillStyle = '#ffd36b'; c.font = '800 10px "Pixelify Sans", monospace'; c.textAlign = 'center'; c.fillText('◆', x, by - 8 + b); return true; }
  if (o.id === 'echo' && !S.flags.c3arch && hubIm('it_grain')) drawH(c, 'it_grain', x + 14, by - 30 + Math.round(Math.sin(t / 300) * 2), 1);
  if (o.id === 'echo' && hubIm('m_echo_0')) { c.save(); c.globalAlpha = 0.85 + 0.15 * Math.sin(t / 500); drawChar(c, 'echo', x, by + 2, t, 1.5, Math.floor(t / 600) % 3); c.restore(); return true; }
  if (o.id === 'echo') { c.save(); c.globalAlpha = 0.55 + 0.15 * Math.sin(t / 400); if (!(hubIm('m_zav_0') && drawH(c, 'm_zav_' + (Math.floor(t / 600) % 2), x, by + 2 + Math.sin(t / 500) * 2, 0.75))) drawPx(c, 'zav', 0, x, by, 1.2); c.restore(); return true; }
  if (o.id === 'dbgterm') { const done = S.flags['code_' + o.d.id]; drawH(c, (hubIm('tm2_on') ? 'tm2_' : 'tm_') + (done ? 'on' : (Math.floor(t / 400) % 2 ? 'on' : 'off')), x, by, 1.05); if (!done) { c.save(); c.font = '800 10px "JetBrains Mono", monospace'; c.textAlign = 'center'; c.fillStyle = '#ff6275'; c.fillText('Error', x, by - 32 + Math.round(Math.sin(t / 300) * 2)); c.restore(); } return true; }
  if (o.id === 'nullp' && LEVEL === 'archive') return drawChar(c, 'nullp', x, by + 2, t, 1.25);
  return false;
}
Object.assign(LABELS, { kesh: ['Кешик', 46], kbag: ['Мешок байтов', 30], echo: ['Песочек', 44], dbgterm: ['Сломанная программа', 44], nullp: ['Нулевой Указатель', 50] });
if (typeof PROPS !== 'undefined') { PROPS.ware && PROPS.ware.push(['lm_crane', 5, 17, { w: 3, sc: 1.1 }]); PROPS.cross && PROPS.cross.push(['lm_tower', 10, 10, { w: 1, sc: 1.05 }]); PROPS.fnshop && PROPS.fnshop.push(['lm_machine', 4, 3, { w: 3, sc: 1.1 }]); PROPS.lib && PROPS.lib.push(['lm_stairs', 11, 17, { w: 1, sc: 1.05 }]); }
/* ================== Код в главе 1: Улица Кодировок и Логические ворота ================== */
Object.assign(CODE_TASKS, {
  street: { id: 's1', title: 'Буква и её сосед', topic: 'encoding', who: 'shrift', file: 'shrift.py', text: 'Шрифтина даёт букву. Напечатай через пробел её <b>код</b> и <b>следующую букву</b> таблицы. Для «A» ответ: <code>65 B</code>. Пригодятся <code>ord()</code> — буква → код и <code>chr()</code> — код → буква.',
    start: 'буква = input()\n', tests: [{ in: ['A'], out: '65 B' }, { in: ['a'], out: '97 b' }, { in: ['Y'], out: '89 Z' }], hints: ['Код буквы: ord(буква). Следующий код — ord(буква) + 1.', 'print(ord(буква), chr(ord(буква) + 1))'], chips: ['ord(', 'chr(', 'print(', 'буква', ' + 1'] },
  logic: { id: 'lg1', title: 'Ворота И', topic: 'logic', who: 'bAnd', file: 'vorota.py', text: 'Ворота И Вентилева открываются, только если на <b>обоих</b> входах 1. Прочитай два числа и напечатай <code>1</code>, если оба равны 1, иначе <code>0</code>.',
    start: 'a = int(input())\nb = int(input())\n', tests: [{ in: [1, 1], out: '1' }, { in: [1, 0], out: '0' }, { in: [0, 1], out: '0' }, { in: [0, 0], out: '0' }], hints: ['Условие с двумя проверками: if a == 1 and b == 1:', 'Под if — print(1), под else — print(0).'], chips: ['if ', ' and ', '==', 'else', 'print('] }
});
/* ================== Эпилог: понедельник в кабинете информатики ================== */
async function mondayScene() {
  if (S.flags.monday) return; S.flags.monday = true; save();
  await sleep(500);
  closePanel(); W.monday = true; showCanvas('class'); W.whiteout = 0; W.fanOn = true; setHint('');
  await say([{ who: 'sys', text: 'Понедельник, 7:50. Кабинет информатики. За окном ещё темно — ноябрь.' },
    { who: 'sys', text: 'Ты пришёл раньше всех и сел за тот самый компьютер. Флешка снова в кармане. Сердце стучит.' },
    { who: 'sys', text: 'Входит учительница информатики. Кладёт на стол бумагу «Заявка на списание» и вздыхает.' },
    { who: 'teach', emo: 0, text: 'Ну что, старичок, последний день. Включу тебя напоследок.' },
    { who: 'sys', text: 'Она нажимает кнопку системного блока.' },
    { who: 'sys', text: 'Вентилятор шуршит. На экране на одну секунду появляются песочные часы — и тут же исчезают. Рабочий стол готов.' },
    { who: 'teach', emo: 1, text: 'Девять секунд? Он же раньше грузился пять минут…' },
    { who: 'sys', text: 'Она открывает Python. Программа летает. Учительница медленно сворачивает заявку и кладёт её в ящик стола. Потом — в корзину.' },
    { who: 'teach', emo: 2, text: 'Кажется, тебя рано списывать, старичок. Поработаем ещё.' },
    { who: 'sys', text: 'В углу экрана курсор мигает чуть дольше обычного. Будто подмигивает тебе.' },
    { who: 'iron', text: '…Курсор, ты меня слышишь? Это я, Утюжок. Из колонок. Тихо-тихо. Спасибо тебе. Мы все остаёмся.' },
    { who: 'sys', text: 'Звонок. Урок начинается. Тема на доске: «Как устроен компьютер».' },
    { who: 'sys', text: 'Ты улыбаешься. Ты уже знаешь.' }]);
  toast('Конец', 'Спасибо, что играл!');
  await sleep(1200); W.monday = false; goto('C1-MAP');
}


/* ================== Режим создателя: свободный доступ ================== */
const CREATOR_GAMES = [
  ['Пролог', [['Викторина Бита', () => quizGame()], ['Python Палыча', () => codeGame()], ['Телеграф (печать)', () => typeGame()], ['Бой с Опечаткой', () => battleGame()]]],
  ['Глава 1', [['Разбуди Винта', () => rpgGame()], ['Железный сеньор', () => quizGame({ qs: L1_QUIZ, kicker: 'Железный сеньор', topic: 'hardware' })], ['Кодовый замок', () => doorLock(l2Doors()[0])], ['Прыжки по буквам', () => platGame()], ['Схемы ворот', () => circGame()], ['Покер истинности', () => pokerGame()], ['Блок-схемы сада', () => flowGame()], ['Лабиринт корней', () => rogueGame()], ['Босс Кракозябр', () => bossGame()]]],
  ['Глава 2', [['Отладчик склада', () => dbgGame()], ['Регулировщик', () => regGame()], ['Программа оценок', () => orderGame()], ['Карусель range', () => rangeGame()], ['Починка модема', () => fixGame()], ['Босс Цикл', () => loopBossGame()]]],
  ['Глава 3', [['Письма со списками', () => seriesGame('Письма со списками', LIST_QS, 'lists', [0, 0])], ['Конвейер функций', () => seriesGame('Конвейер функций', FN_QS, 'funcs', [0, 0])], ['Пузырьковая сортировка', () => bubbleGame()], ['Двоичный поиск', () => guessGame()], ['Журнал ошибок', () => seriesGame('Журнал ошибок', DEBUG_QS, 'debug', [0, 0])], ['Босс Зависон', () => zavBossGame()]]],
  ['Код на Python', Object.entries(CODE_TASKS).map(([k, T]) => [T.title, () => codeTask({ ...T, id: 'cr_' + T.id })]).concat(DBG_TASKS.map(T => [T.title, () => codeTask({ ...T, id: 'cr_' + T.id })]))]];
const CREATOR_LOCS = [['Кабинет', 'P00'], ['Болота', 'P02'], ['Город', 'C1-MAP'], ['Чердак BIOS', 'C1-L1'], ['Улица Кодировок', 'C1-L2'], ['Логические ворота', 'C1-L3'], ['Сад блок-схем', 'C1-L4'], ['Загрузочный сектор', 'C1-BOSS'], ['Склад', 'C2-L1'], ['Перекрёсток', 'C2-L2'], ['Карусель', 'C2-L3'], ['Зал Цикла', 'C2-BOSS'], ['Почта', 'C3-POST'], ['Мастерская функций', 'C3-L1'], ['Библиотека', 'C3-L2'], ['Архив ошибок', 'C3-ARCH'], ['Ядро', 'C3-BOSS']];
function creatorFree() {
  if (!CREATOR()) return;
  openPanel(`<div class="wrap"><div class="phead"><h2>Создатель</h2><span class="pchip">сюжет не меняется</span></div>
    <div class="info"><h3>Локации</h3><div class="menu-grid">${CREATOR_LOCS.map(([n, id]) => `<button class="btn small" data-loc="${id}" type="button">${esc(n)}</button>`).join('')}</div></div>
    ${CREATOR_GAMES.map(([h, list], gi) => `<div class="info"><h3>${esc(h)}</h3><div class="menu-grid">${list.map(([n], i) => `<button class="btn small" data-g="${gi}:${i}" type="button">${esc(n)}</button>`).join('')}</div></div>`).join('')}
    <div class="row"><button class="btn primary" id="cfOk" type="button">Закрыть</button></div></div>`);
  $('#cfOk').onclick = () => closePanel();
  document.querySelectorAll('#panel [data-loc]').forEach(b => b.onclick = () => { closePanel(); goto(b.dataset.loc); });
  document.querySelectorAll('#panel [data-g]').forEach(b => b.onclick = async () => {
    const [gi, i] = b.dataset.g.split(':').map(Number), fn = CREATOR_GAMES[gi][1][i][1];
    closePanel(); PRACTICE = true; const sv = JSON.stringify(S.flags);
    try { await withExit(Promise.resolve().then(fn), 'creator'); } catch (e) { } finally { PRACTICE = false; S.flags = JSON.parse(sv); save(); closePanel(); dlg.hidden = true; toast('Мини-игра закрыта', 'Сюжет не изменился'); }
  });
}

/* ================== Запуск ================== */
function boot(data) {
  // ждём, пока раскодируются все картинки (иначе локация может собраться без декора)
  if (!boot.waited && Object.keys(HUB_OK).length + Object.keys(HUB_BAD).length < Object.keys(HUB_ART).length) { boot.waited = 1; const t0 = Date.now(); const wait = () => (Object.keys(HUB_OK).length + Object.keys(HUB_BAD).length >= Object.keys(HUB_ART).length || Date.now() - t0 > 12000) ? boot(data) : setTimeout(wait, 60); return wait(); }
  { const bl = document.getElementById('bootload'); if (bl) { bl.style.opacity = '0'; setTimeout(() => bl.remove(), 450); } }
  Ya.init();
  if (data && data.S) S = migrate(data.S) || S;
  if (Store.get('debugquest.jump')) { Store.del('debugquest.jump'); const sv = migrate(Store.get(KEY)); if (sv) { S = sv; startGame(); return; } }
  mainMenu();
}
if (window.claude && window.claude.hot && window.claude.hot.snapshot) { try { window.claude.hot.snapshot(() => ({ S })); } catch (e) {} }
if (window.claude && window.claude.hot && window.claude.hot.ready) window.claude.hot.ready(boot); else boot(window.claude && window.claude.hot ? window.claude.hot.data : {});

