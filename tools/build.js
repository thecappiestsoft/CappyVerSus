#!/usr/bin/env node
/* Pytania → pakiety. Źródła: content/bank/bank.js (kopia z CappyQuizExam), content/*.txt i content/<pakiet>/*.txt, content/trudnosc.txt, content/courses.json.
   Wynik: js/pakiety/<pakiet>.js oraz tytuły stron z js/gra.js. Użycie: node tools/build.js */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), ROOT = path.join(__dirname, '..'), C = path.join(ROOT, 'content'), txt = f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
require(path.join(C, 'bank/bank.js')); for (const f of ['pakiety', 'gra', 'gen', 'gen-inf02', 'qtext', 'figures', 'figures-inf02']) require(path.join(ROOT, 'js', f + '.js'));
const KQ = globalThis.KQ, KV = globalThis.KV, G = KV.G, courses = JSON.parse(txt(path.join(C, 'courses.json'))); let bad = 0; const fail = m => { bad++; console.log('BŁĄD ' + m); };
/* trudność: ręczna ocena, a dla nowych pytań z banku ocena z budowy pytania */
const D = {}; for (const l of txt(path.join(C, 'trudnosc.txt')).split(/\r?\n/)) { if (!l || l[0] === '#') continue; const [s, r] = l.split(': '); for (const x of r.split(' ')) { const [k, v] = x.split('='); D[s === 'gen' ? 'g:' + k : s + '-' + k] = +v; } }
const guess = q => { const n = [].concat(q.q)[0].length; return Math.min(3, 1 + (q.c ? 1 : 0) + (n > 130 ? 1 : 0)); }, fresh = []; for (const q of KQ.BANK) if (!D[q.id]) { D[q.id] = guess(q); fresh.push(q.id); } for (const g of KQ.GEN) if (!D['g:' + g.id]) { D['g:' + g.id] = g.d || 2; if (!g.d) fresh.push('g:' + g.id); }
if (fresh.length) console.log('Trudność oszacowana (dopisz do content/trudnosc.txt):', fresh.join(' '));
const out = {}, ids = new Set(), pack = id => out[id] = out[id] || { questions: [], links: [], li: new Map(), diff: {}, gl: {} };
const link = (P, v) => { const k = JSON.stringify(v); if (!P.li.has(k)) P.li.set(k, P.links.push(v) - 1); return P.li.get(k); };
const lesson = (k, w) => { if (/^https:/.test(k)) { const v = k.split('|'); if (v.length !== 3) fail(`${w} odnośnik potrzebuje adresu i dwóch tytułów`); return v; } const [c, l] = k.split('/'), t = courses[c] && courses[c][l]; if (!t) { fail(`${w} nie ma lekcji ${k}`); return ['', '', '']; } const n = 'CappyPasta ' + c.replace('-', ' '); return [`https://app.cappysoft.pl/CappyPasta-${c}/`, `${n}: ${t[0]}`, `${n}: ${t[1]}`]; };
const once = (id, w) => { if (ids.has(id)) fail(`${w} powtórzone pytanie ${id}`); ids.add(id); };
for (const q of KQ.BANK) { const P = pack(KV.OWNER[q.s]); once(q.id, 'bank.js'); P.questions.push({ ...q, bank: 1, d: D[q.id], l: link(P, KQ.LINKS[q.l]) }); }
for (const g of KQ.GEN) { const P = pack(KV.OWNER[g.s]); once('g:' + g.id, 'gen'); P.diff['g:' + g.id] = D['g:' + g.id]; const i = (KQ.GLINK || {})[g.l]; if (i !== undefined) P.gl[g.id] = link(P, KQ.LINKS[i]); }
const read = (dir, only) => { for (const f of fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => /^\d.*\.txt$/.test(f)).sort() : []) {
  const r = KV.qtext.parse(fs.readFileSync(path.join(dir, f), 'utf8'), { known: KQ.SECTIONS }); for (const e of r.errors) fail(`${f}:${e.line} ${e.msg.split('|')[0]}`);
  for (const q of r.list) { /* w pakietach z własnego folderu id liczy się tylko z polskiej wersji: tłumaczenie nie kasuje historii błędów */ if (only && (q.p || q.o)) { const t = x => [].concat(x)[0]; q.id = KV.qtext.id({ ...q, p: q.p && q.p.map(p => p.map(t)), o: q.o && q.o.map(t) }); } const w = `${f}:${q.line}`, id = KV.OWNER[q.s], P = pack(id); if (only && id !== only) fail(`${w} dział ${q.s} nie należy do pakietu ${only}`); once(q.id, w); if (!q.d) fail(w + ' brak trudności [1-3]'); if (!Array.isArray(q.q) && !/Co wypisze/.test(q.q)) fail(w + ' brak wersji angielskiej'); if (!q.why && !(q.w && q.w[0])) fail(w + ' brak wyjaśnienia'); if (q.f && !(KV.FIG[q.f] && /^<svg /.test(KV.FIG[q.f].svg))) fail(`${w} nie ma rysunku SVG „${q.f}”`); if (q.link) q.l = link(P, lesson(q.link, w)); delete q.link; delete q.line; delete q.checks; P.questions.push(q); }
} };
read(C); for (const id of Object.keys(KV.PACKS)) read(path.join(C, id), id);
if (bad) process.exit(1);
fs.mkdirSync(path.join(ROOT, 'js/pakiety'), { recursive: true }); const all = [];
for (const [id, P] of Object.entries(out)) {
  const body = `KV.addPack('${id}', { version: '${KV.PACKS[id].version}', links: ${JSON.stringify(P.links)},\ndiff: ${JSON.stringify(P.diff)}, glink: ${JSON.stringify(P.gl)}, questions: [\n${P.questions.map(q => JSON.stringify(q)).join(',\n')}\n] });\n`; all.push(body);
  fs.writeFileSync(path.join(ROOT, 'js/pakiety', id + '.js'), `/* Pakiet ${id}: wygenerowany przez tools/build.js z content/ – nie edytuj ręcznie. */\n${body}`); const n = {}; P.questions.forEach(q => n[q.t || 'single'] = (n[q.t || 'single'] || 0) + 1); console.log(`${id}: ${P.questions.length} pytań + ${Object.keys(P.diff).length} generatorów, ${Math.round(Buffer.byteLength(body) / 1024)} KB`, JSON.stringify(n));
}
console.log('Suma:', crypto.createHash('sha256').update(all.join('')).digest('hex').slice(0, 8));
/* nazwa i opis z js/gra.js trafiają do obu stron */
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
for (const [f, t, d] of [['index.html', `${G.name} – ${G.title}`, `${G.about} © 2026 CappySoft.pl`], ['gracz/index.html', `${G.name} – dołącz do gry`, `Dołącz telefonem do gry na żywo w ${G.name}. © 2026 CappySoft.pl`]]) { const p = path.join(ROOT, f), a = fs.readFileSync(p, 'utf8'), b = a.replace(/<title>[^<]*<\/title>/, () => `<title>${esc(t)}</title>`).replace(/(<meta name="description" content=")[^"]*/, (_, x) => x + esc(d)); if (a !== b) fs.writeFileSync(p, b); }
