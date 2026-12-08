'use strict';
/* ================== Мини-интерпретатор Python ================== */
// Подмножество: присваивание, print, input, int(x, base), str, len, abs, float, арифметика и сравнения.
// Без циклов и файлов, поэтому выполнение безопасно и мгновенно.
class PyErr extends Error { constructor(type, msg, line) { super(msg); this.type = type; this.line = line; } }
class PyFloat { constructor(v) { this.v = v; } }
const ZEN = 'The Zen of Python, by Tim Peters\n\nBeautiful is better than ugly.\nExplicit is better than implicit.\nSimple is better than complex.\n...';
function pyRun(src, inputs) {
  const out = [], env = Object.create(null); let inIdx = 0; const meta = { zen: false };
  const E = (t, m, l) => new PyErr(t, m, l);
  const tname = x => typeof x === 'string' ? 'str' : x instanceof PyFloat ? 'float' : typeof x === 'boolean' ? 'bool' : x === null ? 'NoneType' : 'int';
  const isNum = x => typeof x === 'number' || typeof x === 'boolean' || x instanceof PyFloat;
  const nv = x => x instanceof PyFloat ? x.v : typeof x === 'boolean' ? +x : x;
  const pyStr = x => x === null ? 'None' : typeof x === 'boolean' ? (x ? 'True' : 'False') : x instanceof PyFloat ? (Number.isInteger(x.v) ? x.v.toFixed(1) : String(x.v)) : String(x);
  const mk = (v, fl) => fl ? new PyFloat(v) : v;
  function tokenize(s, line) {
    const t = []; let i = 0;
    while (i < s.length) {
      const ch = s[i];
      if (ch === ' ' || ch === '\t') { i++; continue; }
      if (ch === '#') break;
      if (/[0-9]/.test(ch)) { let j = i; while (j < s.length && /[0-9_.]/.test(s[j])) j++; const txt = s.slice(i, j).replace(/_/g, ''); if (!/^\d+(\.\d+)?$/.test(txt)) throw E('SyntaxError', 'invalid decimal literal', line); t.push({ k: 'num', v: Number(txt), f: txt.includes('.') }); i = j; continue; }
      if (/[A-Za-z_А-Яа-яЁё]/.test(ch)) { let j = i; while (j < s.length && /[A-Za-z_0-9А-Яа-яЁё]/.test(s[j])) j++; t.push({ k: 'name', v: s.slice(i, j) }); i = j; continue; }
      if (ch === '"' || ch === "'") { let j = i + 1, v = ''; while (j < s.length && s[j] !== ch) { if (s[j] === '\\' && j + 1 < s.length) { const n = s[j + 1]; v += n === 'n' ? '\n' : n === 't' ? '\t' : n; j += 2; continue; } v += s[j]; j++; } if (j >= s.length) throw E('SyntaxError', 'unterminated string literal', line); t.push({ k: 'str', v }); i = j + 1; continue; }
      if ('«»“”„'.includes(ch)) throw E('SyntaxError', 'invalid character «' + ch + '»', line);
      const two = s.slice(i, i + 2);
      if (['==', '!=', '<=', '>=', '//', '**'].includes(two)) { t.push({ k: 'op', v: two }); i += 2; continue; }
      if ('+-*/%()=,<>'.includes(ch)) { t.push({ k: 'op', v: ch }); i++; continue; }
      throw E('SyntaxError', 'invalid character «' + ch + '»', line);
    }
    return t;
  }
  function binop(op, a, b, line) {
    if (op === '+') {
      if (typeof a === 'string' && typeof b === 'string') return a + b;
      if (isNum(a) && isNum(b)) return mk(nv(a) + nv(b), a instanceof PyFloat || b instanceof PyFloat);
      if (typeof a === 'string') throw E('TypeError', `can only concatenate str (not "${tname(b)}") to str`, line);
      throw E('TypeError', `unsupported operand type(s) for +: '${tname(a)}' and '${tname(b)}'`, line);
    }
    if (op === '*') {
      if (typeof a === 'string' && typeof b === 'number') return a.repeat(Math.max(0, b));
      if (typeof b === 'string' && typeof a === 'number') return b.repeat(Math.max(0, a));
    }
    if (['-', '*', '/', '//', '%', '**'].includes(op)) {
      if (!isNum(a) || !isNum(b)) throw E('TypeError', `unsupported operand type(s) for ${op}: '${tname(a)}' and '${tname(b)}'`, line);
      const fl = a instanceof PyFloat || b instanceof PyFloat, x = nv(a), y = nv(b);
      if ((op === '/' || op === '//' || op === '%') && y === 0) throw E('ZeroDivisionError', 'division by zero', line);
      if (op === '-') return mk(x - y, fl);
      if (op === '*') return mk(x * y, fl);
      if (op === '/') return new PyFloat(x / y);
      if (op === '//') return mk(Math.floor(x / y), fl);
      if (op === '%') return mk(((x % y) + y) % y, fl);
      if (op === '**') return mk(Math.pow(x, y), fl || y < 0);
    }
    if (op === '==') return isNum(a) && isNum(b) ? nv(a) === nv(b) : a === b;
    if (op === '!=') return isNum(a) && isNum(b) ? nv(a) !== nv(b) : a !== b;
    if (['<', '>', '<=', '>='].includes(op)) {
      const ok = (isNum(a) && isNum(b)) || (typeof a === 'string' && typeof b === 'string');
      if (!ok) throw E('TypeError', `'${op}' not supported between instances of '${tname(a)}' and '${tname(b)}'`, line);
      const x = nv(a), y = nv(b);
      return op === '<' ? x < y : op === '>' ? x > y : op === '<=' ? x <= y : x >= y;
    }
    throw E('SyntaxError', 'invalid syntax', line);
  }
  const BUILTINS = {
    print: (args) => { out.push(args.map(pyStr).join(' ')); return null; },
    input: () => { if (inIdx >= inputs.length) throw E('EOFError', 'EOF when reading a line'); return String(inputs[inIdx++]); },
    int: (args, line) => {
      const [x, base] = args;
      if (base !== undefined) {
        if (typeof x !== 'string') throw E('TypeError', "int() can't convert non-string with explicit base", line);
        const b = nv(base); const s = x.trim().toLowerCase();
        const digits = '0123456789abcdefghijklmnopqrstuvwxyz'.slice(0, b);
        const body = s.replace(/^[-+]/, '');
        if (!body || [...body].some(ch => !digits.includes(ch))) throw E('ValueError', `invalid literal for int() with base ${b}: '${x}'`, line);
        return parseInt(s, b);
      }
      if (typeof x === 'string') { const s = x.trim(); if (!/^[-+]?\d+$/.test(s)) throw E('ValueError', `invalid literal for int() with base 10: '${x}'`, line); return parseInt(s, 10); }
      if (isNum(x)) return Math.trunc(nv(x));
      throw E('TypeError', `int() argument must be a string or a number, not '${tname(x)}'`, line);
    },
    float: (args, line) => { const x = args[0]; const v = typeof x === 'string' ? Number(x.trim()) : nv(x); if (Number.isNaN(v)) throw E('ValueError', `could not convert string to float: '${x}'`, line); return new PyFloat(v); },
    str: (args) => pyStr(args[0] === undefined ? '' : args[0]),
    len: (args, line) => { if (typeof args[0] !== 'string') throw E('TypeError', `object of type '${tname(args[0])}' has no len()`, line); return args[0].length; },
    abs: (args) => { const x = args[0]; return mk(Math.abs(nv(x)), x instanceof PyFloat); }
  };
  const CONST = { True: true, False: false, None: null };
  function parser(toks, line) {
    let i = 0;
    const peek = () => toks[i], isOp = v => toks[i] && toks[i].k === 'op' && toks[i].v === v;
    const need = v => { if (!isOp(v)) throw E('SyntaxError', v === ')' ? "'(' was never closed" : 'invalid syntax', line); i++; };
    function expr() { let a = arith(); while (toks[i] && toks[i].k === 'op' && ['==', '!=', '<', '>', '<=', '>='].includes(toks[i].v)) { const op = toks[i++].v; a = binop(op, a, arith(), line); } return a; }
    function arith() { let a = term(); while (isOp('+') || isOp('-')) { const op = toks[i++].v; a = binop(op, a, term(), line); } return a; }
    function term() { let a = unary(); while (isOp('*') || isOp('/') || isOp('//') || isOp('%')) { const op = toks[i++].v; a = binop(op, a, unary(), line); } return a; }
    function unary() { if (isOp('-')) { i++; const v = unary(); if (!isNum(v)) throw E('TypeError', `bad operand type for unary -: '${tname(v)}'`, line); return mk(-nv(v), v instanceof PyFloat); } if (isOp('+')) { i++; return unary(); } return power(); }
    function power() { const a = primary(); if (isOp('**')) { i++; return binop('**', a, unary(), line); } return a; }
    function primary() {
      const t = peek();
      if (!t) throw E('SyntaxError', 'invalid syntax', line);
      if (t.k === 'num') { i++; return t.f ? new PyFloat(t.v) : t.v; }
      if (t.k === 'str') { i++; return t.v; }
      if (isOp('(')) { i++; const v = expr(); need(')'); return v; }
      if (t.k === 'name') {
        i++;
        if (isOp('(')) {
          i++; const args = [];
          if (!isOp(')')) { args.push(expr()); while (isOp(',')) { i++; args.push(expr()); } }
          need(')');
          if (BUILTINS[t.v]) return BUILTINS[t.v](args, line);
          if (t.v in env) throw E('TypeError', `'${tname(env[t.v])}' object is not callable`, line);
          throw E('NameError', `name '${t.v}' is not defined`, line);
        }
        if (t.v in CONST) return CONST[t.v];
        if (t.v in env) return env[t.v];
        if (BUILTINS[t.v]) return '<built-in function ' + t.v + '>';
        throw E('NameError', `name '${t.v}' is not defined`, line);
      }
      throw E('SyntaxError', 'invalid syntax', line);
    }
    return { expr, end() { if (i < toks.length) throw E('SyntaxError', 'invalid syntax', line); } };
  }
  try {
    const lines = src.replace(/\r/g, '').split('\n');
    for (let n = 0; n < lines.length; n++) {
      const raw = lines[n], line = n + 1;
      const toks = tokenize(raw, line); if (!toks.length) continue;
      if (/^[ \t]+\S/.test(raw)) throw E('IndentationError', 'unexpected indent', line);
      if (toks[0].k === 'name' && ['if', 'for', 'while', 'def', 'else', 'elif', 'return', 'class', 'try'].includes(toks[0].v)) throw E('SyntaxError', 'unsupported', line);
      if (toks[0].k === 'name' && toks[0].v === 'import') {
        if (toks[1] && toks[1].v === 'this') { out.push(ZEN); meta.zen = true; continue; }
        throw E('ModuleNotFoundError', `No module named '${toks[1] ? toks[1].v : ''}'`, line);
      }
      if (toks.length >= 2 && toks[0].k === 'name' && toks[1].k === 'op' && toks[1].v === '=') {
        const p = parser(toks.slice(2), line); const v = p.expr(); p.end(); env[toks[0].v] = v; continue;
      }
      const p = parser(toks, line); p.expr(); p.end();
    }
    return { out: out.join('\n'), err: null, meta };
  } catch (e) {
    if (e instanceof PyErr) return { out: out.join('\n'), err: e, meta };
    return { out: out.join('\n'), err: new PyErr('RuntimeError', String(e.message || e)), meta };
  }
}
// Подсветка синтаксиса для редактора
function highlight(src) {
  const KW = new Set(['import', 'if', 'else', 'elif', 'for', 'while', 'def', 'return', 'and', 'or', 'not', 'in', 'True', 'False', 'None']);
  const FN = new Set(['print', 'input', 'int', 'str', 'len', 'float', 'abs']);
  let out = '', i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (src.startsWith('____', i)) { out += '<span class="t-blank">____</span>'; i += 4; continue; }
    if (ch === '#') { let j = src.indexOf('\n', i); if (j < 0) j = src.length; out += `<span class="t-com">${esc(src.slice(i, j))}</span>`; i = j; continue; }
    if (ch === '"' || ch === "'") { let j = i + 1; while (j < src.length && src[j] !== ch && src[j] !== '\n') j++; j = Math.min(src.length, j + 1); out += `<span class="t-str">${esc(src.slice(i, j))}</span>`; i = j; continue; }
    if (/[0-9]/.test(ch)) { let j = i; while (j < src.length && /[0-9.]/.test(src[j])) j++; out += `<span class="t-num">${src.slice(i, j)}</span>`; i = j; continue; }
    if (/[A-Za-z_]/.test(ch)) { let j = i; while (j < src.length && /[A-Za-z_0-9]/.test(src[j])) j++; const w = src.slice(i, j); out += KW.has(w) ? `<span class="t-kw">${w}</span>` : FN.has(w) ? `<span class="t-fn">${w}</span>` : esc(w); i = j; continue; }
    out += esc(ch); i++;
  }
  return out + '\n';
}

/* ================== Контент пролога ================== */
const QUIZ = [
  { t: 'Какие цифры есть в двоичной системе?', o: ['0 и 1', '1 и 2', '0–9', 'только 1'], a: 0,
    e: 'Двоичная — значит две цифры: 0 (тока нет) и 1 (ток есть). Как кочки на болоте.', h: 'Вспомни болото: на какие кочки можно было наступать?',
    spare: { t: 'Что меньше всего?', o: ['бит', 'байт', 'килобайт', 'мегабайт'], a: 0, e: 'Бит — самая маленькая единица информации: один ноль или одна единица.', h: 'Звучит как имя нашего сторожа.' } },
  { t: 'Сколько бит в одном байте?', o: ['2', '8', '10', '1024'], a: 1,
    e: 'Байт — это 8 бит. Именно столько нужно, чтобы записать одну латинскую букву.', h: 'Это степень двойки, меньше десяти.',
    spare: { t: 'Байт — это сколько бит?', o: ['4', '16', '8', '1000'], a: 2, e: 'Байт = 8 бит. Запомни, Опечатка любит путать это число.', h: '2 × 2 × 2.' } },
  { t: 'Чему равно двоичное число 101?', o: ['сто одному', '3', '5', '11'], a: 2,
    e: 'Разряды справа налево стоят 1, 2, 4. 101 = 4 + 0 + 1 = 5.', h: 'Разряды справа налево: 1, 2, 4. Сложи те, где стоит единица.',
    spare: { t: 'Чему равно двоичное число 1111?', o: ['4', '11', '15', '1111'], a: 2, e: '8 + 4 + 2 + 1 = 15.', h: 'Разряды: 8, 4, 2, 1 — все включены.' } },
  { t: 'Как записать число 6 в двоичной системе?', o: ['101', '110', '111', '1100'], a: 1,
    e: '6 = 4 + 2 + 0, то есть «1 четвёрка, 1 двойка, 0 единиц» — 110.', h: '6 = 4 + 2.',
    spare: { t: 'Как записать число 2 в двоичной системе?', o: ['2', '01', '10', '11'], a: 2, e: 'Двойки нет, поэтому переносим в следующий разряд: 10. Как 9 + 1 = 10 у людей.', h: 'Цифры 2 нет. Что делают, когда цифры кончились?' } },
  { t: 'Сколько разных значений можно записать тремя битами?', o: ['3', '6', '8', '9'], a: 2,
    e: 'Каждый бит удваивает число вариантов: 2 × 2 × 2 = 8 (от 000 до 111).', h: 'Каждый новый бит удваивает количество вариантов.',
    spare: { t: 'Сколько значений можно записать двумя битами?', o: ['2', '3', '4', '8'], a: 2, e: '00, 01, 10, 11 — четыре.', h: 'Выпиши все варианты.' } },
  { t: 'Сколько байт в 1 Кбайте (как считают в школьной информатике)?', o: ['100', '1000', '1024', '8'], a: 2,
    e: 'В школьной информатике 1 Кбайт = 2¹⁰ = 1024 байта. Компьютеру удобнее степени двойки.', h: 'Два в десятой степени.',
    spare: { t: 'Что из этого — устройство вывода?', o: ['клавиатура', 'мышь', 'монитор', 'микрофон'], a: 2, e: 'Монитор показывает нам информацию, а остальные вводят её в компьютер.', h: 'Через что компьютер что-то сообщает тебе?' } }
];
const RANKS = ['Стажёр', 'Джун', 'Мидл', 'Сеньор', 'Тимлид', 'Легенда'];

const CODE = [
  { id: 'P-CODE-01', title: 'Поздороваться', diff: 1,
    card: 'Палыч забыл команду, которая выводит текст на экран. Вставь её, чтобы программа написала: Привет, болото!',
    code: '____("Привет, болото!")', chips: ['print', 'input', 'echo', 'say'],
    tests: [{ in: [], out: 'Привет, болото!' }],
    ref: 'print("Привет, болото!")', why: 'print — по-английски «печатать». Всё, что в скобках и кавычках, появится на экране.',
    hints: ['Команда по-английски означает «печатать».', 'Она начинается на pr…', 'Это print.'],
    diag(code) {
      if (/\binput\s*\(/.test(code)) return 'input ждёт, что ты что-то введёшь. А нам нужно наоборот — вывести.';
      if (/\bPrint\s*\(/.test(code)) return 'Python различает большие и маленькие буквы. Print и print для него два разных слова.';
      if (/\b(echo|say)\s*\(/.test(code)) return 'Так говорят другие языки. А Палыч понимает только Python.';
      return null;
    } },
  { id: 'P-CODE-02', title: 'Сложить', diff: 2,
    card: 'Палыч получает два числа. Допиши строку, чтобы он напечатал их сумму.',
    code: 'a = int(input())\nb = int(input())\nprint(____)', chips: ['a + b', '"a + b"', 'a - b', 'a * b'],
    tests: [{ in: ['2', '3'], out: '5' }, { in: ['10', '-4'], out: '6' }, { in: ['0', '0'], out: '0', hidden: true }, { in: ['999', '1'], out: '1000', hidden: true }],
    ref: 'a = int(input())\nb = int(input())\nprint(a + b)', why: 'a и b — переменные, коробки с числами. int превращает введённый текст в число, поэтому a + b складывает, а не склеивает.',
    hints: ['В скобках должно быть то, что нужно напечатать: сумма двух коробок.', 'Коробки зовут a и b, а складывают знаком +.', 'a + b'],
    diag(code, res, t, i) {
      if (res.out === 'a + b') return 'В кавычках это просто текст. Палыч честно напечатал буквы «a + b». Убери кавычки, и он посчитает.';
      if (i === 1 && res.out === '5') return 'Для 2 и 3 верно, а для 10 и −4 уже нет. Программа должна работать для любых чисел. Используй a и b.';
      if (i === 0 && (res.out === '-1' || res.out === '6')) return `Получилось ${res.out}, а нужно 5. Нужен другой знак.`;
      if (res.err && res.err.type === 'SyntaxError' && /\ba\s+b\b/.test(code)) return 'Между a и b чего-то не хватает. Python не догадался, что с ними делать.';
      return null;
    } },
  { id: 'P-CODE-03', title: 'Двоичная память', diff: 3, bonus: true,
    card: 'Палыч хранит числа в двоичном виде. Помоги ему перевести их в обычные.',
    code: 's = input()          # например, "1010"\nprint(int(s, ____))', chips: ['2', '10', '8', '16'],
    tests: [{ in: ['101'], out: '5' }, { in: ['1010'], out: '10' }, { in: ['11111111'], out: '255', hidden: true }],
    ref: 's = input()\nprint(int(s, 2))', why: 'Второе число в int — основание системы счисления. Двоичная — значит 2.',
    hints: ['Второе число в int — основание системы счисления.', 'Сколько цифр в двоичной системе?', '2'],
    diag(code, res, t) {
      if (res.out === t.in[0]) return 'STRNUM';
      if (/int\s*\(\s*s\s*,\s*10\s*\)/.test(code)) return 'Так Python решит, что число десятичное, и оставит 1010 как есть. А у Палыча двоичные.';
      return null;
    } }
];
const TYPE_LINES = ['print("SOS")', 'virus = True', 'if virus: print("ALARM")', 'send("NASHEL VIRUS")', 'shape = "hourglass"', 'print("vsem: ne zavisat!")'];
const BATTLE = [
  { say: 'В байте восемнадцать бит! Или восемьдесят? Или…', t: 'Сколько бит в байте на самом деле?', alt: 'Байт — это сколько бит?', o: ['8', '16', '18', '80'], a: '8', e: 'Байт — это 8 бит. Опечатка просто переставила цифры.' },
  { say: 'Я испортила твой код! Ха-ха!', t: 'В какой строке опечатка?', alt: 'Найди строку, где Опечатка переставила буквы.', o: ['pritn("hi")', 'print("hi")', 'x = 5'], a: 'pritn("hi")', mono: true, e: 'В pritn переставлены буквы t и n. Python такого слова не знает и выдаст NameError.' },
  { say: 'Один плюс один — одиннадцать!', t: 'Сколько будет 1 + 1 в двоичной системе?', alt: 'Сложи 1 и 1 в двоичной системе.', o: ['2', '11', '10', '0'], a: '10', e: 'Цифры 2 в двоичной нет, поэтому 1 + 1 = 10: ноль пишем, единицу переносим в следующий разряд.' }
];

/* ================== Главное меню и экраны меню ================== */
let menuLoop = 0;
// оживление фона меню: светящиеся биты, «дождь» из нулей и единиц, кракозябрики в болоте, свечение Зависона
function menuFx(c, ox, oy, k, t) {
  const px = (x, y, col, a, s = 1) => { c.globalAlpha = a; c.fillStyle = col; c.fillRect(Math.round(ox + x * k), Math.round(oy + y * k), Math.ceil(k * s), Math.ceil(k * s)); };
  c.save(); c.imageSmoothingEnabled = false;
  // свечение над Зависоном
  const gx = ox + 196 * k, gy = oy + 33 * k, gr = (20 + 3 * Math.sin(t / 700)) * k, g = c.createRadialGradient(gx, gy, 0, gx, gy, gr);
  g.addColorStop(0, `rgba(190,90,255,${(0.22 + 0.1 * Math.sin(t / 500)).toFixed(3)})`); g.addColorStop(1, 'rgba(190,90,255,0)');
  c.globalAlpha = 1; c.fillStyle = g; c.fillRect(gx - gr, gy - gr, gr * 2, gr * 2);
  // глаза Зависона иногда мигают ярче
  if (Math.floor(t / 2200) % 3 === 0 && (t % 2200) < 260) { px(190, 33, '#ffffff', 0.9); px(198, 33, '#ffffff', 0.9); }
  // падающие биты в небе
  for (let i = 0; i < 11; i++) {
    const x = 6 + i * 21 + (i % 3) * 3, sp = 26 + (i * 7) % 17, y = ((t / sp + i * 41) % 95) - 12;
    for (let j = 0; j < 5; j++) { const yy = y - j * 2; if (yy < 0 || yy > 70) continue; px(x, yy, j ? '#2f9c5c' : '#b8ffd2', (j ? 0.55 - j * 0.1 : 0.95) * (yy > 55 ? (70 - yy) / 15 : 1)); }
  }
  // кракозябрики выглядывают из микросхем в болоте
  const kr = hubIm('m_krak_0');
  if (kr) for (const [bx, top, ph] of [[83, 120, 0], [217, 102, 2.3]]) {
    const rise = Math.max(0, Math.sin(t / 1300 + ph)) ** 0.6, s = 0.55 * k, w = kr.naturalWidth * s, h = kr.naturalHeight * s;
    if (rise < 0.05) continue;
    c.save(); c.beginPath(); c.rect(0, 0, c.canvas.width, Math.round(oy + top * k)); c.clip(); c.globalAlpha = 1;
    c.drawImage(hubIm('m_krak_' + (Math.floor(t / 420) % 2)) || kr, Math.round(ox + bx * k - w / 2), Math.round(oy + top * k + h * (1 - rise) - h + 2 * k), Math.round(w), Math.round(h)); c.restore();
  }
  // светлячки-байты над болотом
  for (let i = 0; i < 16; i++) {
    const bx = 30 + ((i * 53) % 205), by = 96 + ((i * 29) % 40), x = bx + Math.sin(t / (900 + i * 37) + i) * 5, y = by + Math.sin(t / (1300 + i * 51) + i * 2) * 3;
    const a = 0.35 + 0.65 * Math.max(0, Math.sin(t / (500 + i * 23) + i * 1.7)); const col = i % 4 === 0 ? '#ffbe5c' : '#7dffb0';
    px(x - 1, y, col, a * 0.25, 3); px(x, y, col, a);
  }
  c.restore();
}
function drawMenuArt() {
  const el = $('#menuArt'); if (!el) return;
  const [c, w, h] = prepCanvas(el); const k = w / 240, t = performance.now();

  const sc = artIm('menuNew', 0) || artIm('menuHi', 0) || artIm('menuScene', 0);
  if (sc) {
    const iw = sc.naturalWidth, ih = sc.naturalHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
    const kc = Math.max(w / iw, h / ih), ox = (w - iw * kc) / 2, oy = (h - ih * kc) * 0.72;
    c.save(); c.imageSmoothingEnabled = kc * dpr < 1; c.imageSmoothingQuality = 'high';
    c.drawImage(sc, Math.round(ox), Math.round(oy), Math.round(iw * kc), Math.round(ih * kc));
    c.restore(); if (!artIm('menuNew', 0)) menuLoop = requestAnimationFrame(drawMenuArt); return;
  }
  c.save(); c.scale(k, k); c.clearRect(0, 0, 240, 80);
  c.fillStyle = '#071a2b'; c.fillRect(0, 52, 240, 28);
  c.fillStyle = '#0f3150'; for (let i = 0; i < 8; i++) c.fillRect(((t / 60) + i * 37) % 250 - 10, 60 + (i % 3) * 6, 8, 1);
  c.fillStyle = '#0f281b'; c.fillRect(0, 44, 26, 36); c.fillRect(214, 44, 26, 36);
  const digs = ['0', '1', '2', '1', '0'];
  digs.forEach((d, i) => {
    const x = 50 + i * 34;
    c.fillStyle = '#3f4c22'; c.beginPath(); c.ellipse(x, 58, 13, 7, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#62762f'; c.beginPath(); c.ellipse(x, 55, 12, 6, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = d === '2' ? '#ff6b6b' : '#f6ecc0'; c.font = '700 10px "JetBrains Mono", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(d, x, 55);
  });
  const hop = Math.abs(Math.sin(t / 420)) * 8;
  drawCursor(c, 34, 18 - hop, 30, t, false);
  drawIron(c, 4, 24 + Math.sin(t / 300) * 2, 26, t);
  drawSprite(c, 'zav', 196, 2 + Math.sin(t / 600) * 3, 40, 50, 0.28 + 0.08 * Math.sin(t / 400));
  c.restore();
  menuLoop = requestAnimationFrame(drawMenuArt);
}
function mainMenu() {
  inGame = false; hud(); hideCanvas(); setHint(''); closeModal(); dlg.hidden = true; panelKeys = null;
  cancelAnimationFrame(menuLoop);
  const saved = migrate(Store.get(KEY));
  const canContinue = !!(saved && ((saved.scene && saved.scene !== 'P00') || (saved.flags && saved.flags.started)));
  openPanel(`<div class="menu">
    <canvas id="menuArt" aria-hidden="true"></canvas>
    <div class="logo"><img id="logoImg" src="${ART_SRC.logo[0]}" alt="DEBUG QUEST"></div>
    <div class="sub">${saved && saved.flags && saved.flags.c3done ? 'Игра пройдена · город открыт' : saved && saved.flags && saved.flags.c2done ? 'Глава 3 · Ядро' : saved && saved.flags && saved.flags.c1done ? 'Глава 2 · Запуск' : saved && saved.flags && saved.flags.c1intro ? 'Глава 1 · Загрузка' : 'Игра про то, как устроен компьютер'}</div>
    <div class="menu-list">
      ${canContinue ? `<button class="btn primary" id="mContinue" data-ic="▶" type="button">Продолжить · ${esc(saved.name)}, ур. ${levelOf(saved.xp)}</button>` : ''}
      <button class="btn ${canContinue ? '' : 'primary'}" id="mNew" data-ic="+" type="button">Новая игра</button>
      <div id="newConfirm" hidden class="info tip">
        <p>Новая игра сотрёт текущий прогресс и ачивки.</p>
        <div class="row"><button class="btn small primary" id="mNewYes" type="button">Начать заново</button><button class="btn small" id="mNewNo" type="button">Отмена</button></div>
      </div>
      <div class="menu-grid">
        <button class="btn" id="mAch" data-ic="★" type="button">Достижения</button>
        <button class="btn" id="mRec" data-ic="⏱" type="button">Рекорды</button>
        <button class="btn" id="mOpt" data-ic="⚙" type="button">Настройки</button>
        <button class="btn" id="mAbout" data-ic="?" type="button">Об игре</button>
      </div>
    </div>
    <div class="foot">Прогресс сохраняется в этом браузере</div>
  </div>`);
  drawMenuArt();
  if (canContinue) $('#mContinue').onclick = () => { S = saved; startGame(); };
  $('#mNew').onclick = () => { if (canContinue) { $('#newConfirm').hidden = false; } else newGame(); };
  $('#mNewYes').onclick = newGame; $('#mNewNo').onclick = () => { $('#newConfirm').hidden = true; };
  $('#mAch').onclick = () => achScreen(saved || S);
  $('#mRec').onclick = () => recScreen();
  $('#mOpt').onclick = () => optScreen(mainMenu);
  $('#mAbout').onclick = aboutScreen;
  if (!isTouch) setTimeout(() => { const b = $('.menu-list .btn.primary'); if (b) b.focus(); }, 50);
}
function newGame() { S = fresh(); S.flags.started = true; save(); startGame(); }
function startGame() { cancelAnimationFrame(menuLoop); closePanel(); inGame = true; S.hearts = Math.max(1, S.hearts); hud(); const sc = S.scene || 'P00'; posHold = !!(S.pos && S.pos.scene === sc); goto(sc); if (posHold) { let n = 0; const tryR = () => { if (S.scene !== sc || ++n > 40) { posHold = false; return; } if (MODE === 'world' && !dlgBusy && !W.locked && n > 3) { restorePos(); posHold = false; return; } setTimeout(tryR, 300); }; setTimeout(tryR, 300); } }
function backBtn() { return `<div><button class="btn small" id="back" type="button">← Назад</button></div>`; }
function leaveScreen() { cancelAnimationFrame(menuLoop); }
function achScreen(st) {
  leaveScreen();
  const got = (st && st.ach) || [], files = (st && st.files) || [];
  openPanel(`<div class="wrap">${backBtn()}
    <h2>Достижения</h2><p class="muted">Получено ${got.length} из ${Object.keys(ACH).length}. Секретные открываются, когда их найдёшь.</p>
    <div class="achs">${Object.entries(ACH).map(([id, a]) => { const on = got.includes(id), sec = SECRET.includes(id) && !on; return `<div class="ach${on ? ' on' : ''}">${on ? ICON.trophy : ICON.lock}<b>${sec ? '???' : esc(a[0])}</b><span>${sec ? 'Секретная ачивка' : esc(a[1])}</span></div>`; }).join('')}</div>
    <h2>Архив находок</h2>
    <div class="achs">${Object.entries(FILES).map(([id, f]) => { const on = files.includes(id); return `<div class="ach${on ? ' on' : ''}">${on ? ICON.file : ICON.lock}<b>${on ? esc(f[0]) : 'Файл не найден'}</b><span>${on ? esc(f[1]) : 'Ищи его в прологе'}</span></div>`; }).join('')}</div>
  </div>`);
  $('#back').onclick = mainMenu;
}
function deviceKind() { return isTouch ? 'Телефон' : 'ПК'; }
function recScreen(highlight) {
  leaveScreen();
  const recs = Store.get(REC_KEY) || [];
  let tab = deviceKind();
  const draw = () => {
    const list = recs.filter(r => r.dev === tab).sort((a, b) => b.wpm - a.wpm).slice(0, 10);
    openPanel(`<div class="wrap">${backBtn()}
      <h2>Рекорды печати</h2>
      <p class="muted">Слов в минуту (WPM, слово — 5 символов) при точности от 85%. Таблица хранится в этом браузере; на Яндекс Играх результат уходит и в общий лидерборд.</p>
      <div class="seg"><button class="btn small ${tab === 'ПК' ? 'sel' : ''}" data-t="ПК" type="button">С компьютера</button><button class="btn small ${tab === 'Телефон' ? 'sel' : ''}" data-t="Телефон" type="button">С телефона</button></div>
      ${list.length ? `<div style="overflow-x:auto"><table class="rec"><thead><tr><th>#</th><th>Имя</th><th>WPM</th><th>Точность</th><th>Дата</th></tr></thead><tbody>
        ${list.map((r, i) => `<tr class="${highlight && r.ts === highlight ? 'me' : ''}"><td>${i + 1}</td><td>${esc(r.name)}</td><td>${r.wpm}</td><td>${r.acc}%</td><td>${new Date(r.ts).toLocaleDateString('ru-RU')}</td></tr>`).join('')}
      </tbody></table></div>` : `<div class="info"><p>Здесь пока пусто. Рекорд появится после телеграфа в прологе.</p></div>`}
    </div>`);
    $('#back').onclick = () => inGame ? resumeFromMenu() : mainMenu();
    document.querySelectorAll('.seg .btn').forEach(b => b.onclick = () => { tab = b.dataset.t; draw(); });
  };
  draw();
}
function optScreen(back) {
  leaveScreen();
  openPanel(`<div class="wrap">${backBtn()}
    <h2>Настройки</h2>
    <div class="info"><h3>Скорость текста в диалогах</h3>
      <div class="seg" id="spd">${[['normal', 'Обычная'], ['fast', 'Быстрая'], ['instant', 'Сразу целиком']].map(([v, n]) => `<button class="btn small ${OPTS.speed === v ? 'sel' : ''}" data-v="${v}" type="button">${n}</button>`).join('')}</div>
    </div>
    <div class="info"><h3>Звук</h3><div class="row"><button class="btn small ${OPTS.mute ? '' : 'primary'}" id="snd" type="button">${OPTS.mute ? 'Выключен — включить' : 'Включён — выключить'}</button></div></div>
    <div class="info"><h3>Музыка</h3><div class="row"><button class="btn small ${OPTS.noMusic ? '' : 'primary'}" id="musOpt" type="button">${OPTS.noMusic ? 'Музыка выключена' : 'Музыка включена'}</button></div><div class="row" style="align-items:center;gap:12px"><span>Громкость музыки</span><input id="musVol" type="range" min="0" max="100" step="5" value="${Math.round((OPTS.musVol ?? 0.7) * 100)}" style="flex:1;min-width:140px;accent-color:#5af28f"><b id="musVolT">${Math.round((OPTS.musVol ?? 0.7) * 100)}%</b></div></div>
    ${isTouch && fsCan() ? `<div class="info"><h3>Экран</h3><div class="row"><button class="btn small ${OPTS.noFs ? '' : 'primary'}" id="fsOpt" type="button">${OPTS.noFs ? 'Весь экран при запуске: выкл' : 'Весь экран при запуске: вкл'}</button></div></div>` : ''}
    <div class="info"><h3>Управление</h3>
      <p>Нажимай на землю, чтобы идти, и на персонажей, чтобы поговорить. На компьютере: стрелки или WASD — ходить, E или пробел — говорить, пробел и Enter — листать диалоги, 1–4 — выбирать ответы.</p>
    </div>
    <div class="info ${OPTS.creator ? 'good' : ''}"><h3>Режим создателя</h3>
      <p class="muted">Для проверки игры: ходить можно везде — по воде, через декор и любые кочки, сердца не тратятся, подсказки бесплатные. В меню паузы появится переход к любой сцене.</p>
      <div class="row"><button class="btn small ${OPTS.creator ? 'primary' : ''}" id="creator" type="button">${OPTS.creator ? 'Включён — выключить' : 'Включить'}</button></div>
    </div>
    <div class="info"><h3>Прогресс</h3>
      <p class="muted">Сброс удалит сохранение, ачивки и рекорды в этом браузере.</p>
      <div class="row"><button class="btn small" id="reset" type="button">Сбросить прогресс</button></div>
      <div id="resetC" hidden class="row"><span>Точно удалить всё?</span><button class="btn small primary" id="resetY" type="button">Да, удалить</button><button class="btn small" id="resetN" type="button">Нет</button></div>
    </div>
  </div>`);
  $('#back').onclick = back;
  document.querySelectorAll('#spd .btn').forEach(b => b.onclick = () => { OPTS.speed = b.dataset.v; Store.set(OPT_KEY, OPTS); optScreen(back); });
  if ($('#fsOpt')) $('#fsOpt').onclick = () => { OPTS.noFs = !OPTS.noFs; Store.set(OPT_KEY, OPTS); if (!OPTS.noFs) fsToggle(true); optScreen(back); };
  if ($('#musVol')) $('#musVol').oninput = e => { OPTS.musVol = +e.target.value / 100; $('#musVolT').textContent = e.target.value + '%'; if (musG) musG.gain.value = 0.13 * OPTS.musVol; Store.set(OPT_KEY, OPTS); };
  if ($('#musOpt')) $('#musOpt').onclick = () => { OPTS.noMusic = !OPTS.noMusic; Store.set(OPT_KEY, OPTS); optScreen(back); };
  $('#snd').onclick = () => { OPTS.mute = !OPTS.mute; Store.set(OPT_KEY, OPTS); if (!OPTS.mute) sfx('ok'); optScreen(back); };
  $('#creator').onclick = () => { OPTS.creator = !OPTS.creator; Store.set(OPT_KEY, OPTS); toast('Режим создателя', OPTS.creator ? 'Включён: ходи где хочешь' : 'Выключен'); optScreen(back); hud(); };
  $('#reset').onclick = () => { $('#resetC').hidden = false; };
  $('#resetN').onclick = () => { $('#resetC').hidden = true; };
  $('#resetY').onclick = () => { Store.del(KEY); Store.del(REC_KEY); S = fresh(); toast('Прогресс удалён', 'Начинаем с чистого диска'); setTimeout(() => location.reload(), 700); };
}
function aboutScreen() {
  leaveScreen();
  openPanel(`<div class="wrap">${backBtn()}
    <h2>Об игре</h2>
    <p>Debug Quest — сюжетный квест про информатику. Ты застрял внутри старого школьного компьютера, и чтобы выбраться, придётся разобраться, как он устроен.</p>
    <div class="info"><p>Это пролог, около 20 минут. Внутри: викторина про двоичную систему, первые строчки на Python, тренажёр печати и бой с Опечаткой.</p></div>
    <div class="info"><p>Ошибаться можно: после каждой ошибки Утюжок объясняет, что пошло не так. Подсказки стоят байты — местную валюту.</p></div>
    <p class="muted">Звука в игре нет. Прогресс хранится в этом браузере.</p>
  </div>`);
  $('#back').onclick = mainMenu;
}
const DEV_SCENES = [['P00', 'Кабинет'], ['P01', 'Настройка'], ['P02', 'Берег'], ['P03', 'Викторина'], ['P04', 'Python'], ['P05', 'Телеграф'], ['P06', 'Бой'], ['P07', 'Финал'], ['C1-00', 'Гл.1: вступление'], ['C1-MAP', 'Оперативка (хаб)'], ['C1-L1', 'Чердак BIOS'], ['C1-L2', 'Улица Кодировок'], ['C1-L3', 'Логические ворота'], ['C1-L4', 'Сад блок-схем'], ['C1-BOSS', 'Босс Кракозябр'], ['C2-L1', 'Гл.2 Склад переменных'], ['C2-L2', 'Гл.2 Перекрёсток'], ['C2-L3', 'Гл.2 Карусель'], ['C2-BOSS', 'Гл.2 Босс Цикл'], ['C3-POST', 'Гл.3: почта списков'], ['C3-L1', 'Гл.3 Функции'], ['C3-L2', 'Гл.3 Библиотека'], ['C3-ARCH', 'Гл.3: архив ошибок'], ['C3-BOSS', 'Гл.3 Зависон'], ['END', 'Игра пройдена (город)']];
function devJump(id) {
  const i = DEV_SCENES.findIndex(x => x[0] === id);
  Object.assign(S.flags, { started: true, swampDone: i >= 3, quizDone: i >= 4, codeDone: i >= 5, typeDone: i >= 6, prologueDone: i >= 8, c1intro: i >= 9, hubIntro: i >= 9, hubSolder: i >= 9 });
  const ch = id.startsWith('C2') ? 2 : id.startsWith('C3') || id === 'END' ? 3 : 1;
  if (ch >= 2) Object.assign(S.flags, { c1l1done: 1, c1l2done: 1, c1l3done: 1, c1l4done: 1, c1bossdone: 1, c1done: 1, c2intro: 1, combatTip: 1 });
  if (ch >= 3) Object.assign(S.flags, { c2l1done: 1, c2l2done: 1, c2l3done: 1, c2bossdone: 1, c2done: 1, c3intro: 1 });
  if (id === 'C2-BOSS') Object.assign(S.flags, { c2l1done: 1, c2l2done: 1, c2l3done: 1 });
  if (id === 'C3-BOSS') Object.assign(S.flags, { c3l1done: 1, c3l2done: 1 });
  if (id === 'END') { Object.assign(S.flags, { c3l1done: 1, c3l2done: 1, c3bossdone: 1, c3done: 1 }); id = 'C1-MAP'; }
  S.scene = id; S.hearts = S.max; save(); Store.set('debugquest.jump', 1); location.reload();
}
function pauseMenu() {
  openModal(`<div class="modalbox">
    <h2>Пауза</h2>
    <p class="muted">Прогресс сохраняется в начале каждой сцены.</p>
    <div class="menu-list" style="width:100%">
      <button class="btn primary" id="pResume" type="button">Продолжить</button>
      ${inGame ? '<button class="btn" id="pJour" type="button">Журнал заданий</button><button class="btn" id="pRes" type="button">Мои результаты</button>' : ''}
      <button class="btn" id="pRec" type="button">Рекорды печати</button>
      ${(S.items || {}).pie && inGame ? `<button class="btn" id="pPie" type="button">Съесть пирожок · +1 ♥ (есть ${S.items.pie})</button>` : ''}
      ${S.flags.c1intro && inGame ? `<button class="btn" id="pSk" type="button">Навыки${S.skillPts ? ' · есть очко!' : ''}</button>` : ''}
      <button class="btn" id="pOpt" type="button">Настройки</button>
      <button class="btn" id="pMenu" type="button">Выйти в главное меню</button>
    </div>
    <div class="ctlhelp">${isTouch ? '<div><b>Нажми на землю</b> — идти</div><div><b>Нажми на персонажа или дом</b> — поговорить</div><div><b>⚡</b> — выстрел, когда рядом враги</div>'
      : '<div><b>Стрелки / WASD</b> — ходить</div><div><b>E / пробел</b> — поговорить</div><div><b>F</b> — выстрел битом</div><div><b>Мышь</b> — идти по клику</div><div><b>Esc</b> — выйти из задания</div><div><b>1–4</b> — выбрать ответ</div>'}</div>
    ${CREATOR() && inGame ? '<button class="btn primary" id="pFree" type="button">Создатель: любая локация или мини-игра (сюжет не меняется)</button>' : ''}
    ${CREATOR() ? `<div class="kicker">Режим создателя · перейти к сцене</div>
    <div id="pJump">${[['Пролог', /^P/], ['Глава 1 «Загрузка»', /^C1/], ['Глава 2 «Запуск»', /^C2/], ['Глава 3 «Ядро»', /^(C3|END)/]].map(([h, re]) => `<div class="kicker" style="margin:8px 0 4px">${h}</div><div class="menu-grid">${DEV_SCENES.filter(([id]) => re.test(id)).map(([id, n]) => `<button class="btn small" data-j="${id}" type="button">${n.replace(/^Гл\.\d:? ?/, '')}</button>`).join('')}</div>`).join('')}</div>` : ''}
    </div>`);
  document.querySelectorAll('#pJump .btn').forEach(b => b.onclick = () => devJump(b.dataset.j));
  if ($('#pFree')) $('#pFree').onclick = () => { closeModal(); creatorFree(); };
  if ($('#pPie')) $('#pPie').onclick = () => { if (S.hearts >= S.max) { toast('Сердца и так полные', 'Пирожок подождёт'); return; } S.items.pie--; S.hearts++; hud(); save(); closeModal(); toast('+1 сердце', 'Бабушкин пирожок — лучший пирожок'); };
  if ($('#pSk')) $('#pSk').onclick = () => { closeModal(); skillTree(() => closePanel()); };
  $('#pResume').onclick = closeModal;
  $('#pOpt').onclick = () => { closeModal(); savedPanel(); optScreen(resumeFromMenu); };
  $('#pRec').onclick = () => { closeModal(); savedPanel(); recScreen(); };
  if ($('#pJour')) $('#pJour').onclick = () => { closeModal(); savedPanel(); journalScreen(); };
  if ($('#pRes')) $('#pRes').onclick = () => { closeModal(); savedPanel(); resultsScreen(); };
  $('#pMenu').onclick = () => { save(); location.reload(); };
  if (!isTouch) setTimeout(() => $('#pResume').focus(), 30);
}
// Пауза поверх мини-игры: прячем её панель и потом возвращаем как была.
let stash = null, stashKeys = null;
function savedPanel() { const p = $('#panel'); stash = p.hidden ? null : Array.from(p.childNodes); stashKeys = panelKeys; panelKeys = null; p.innerHTML = ''; p.hidden = false; }
function resumeFromMenu() { const p = $('#panel'); p.innerHTML = ''; if (stash) { stash.forEach(n => p.appendChild(n)); p.hidden = false; } else p.hidden = true; panelKeys = stashKeys; stash = null; stashKeys = null; }

