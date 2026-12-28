/* Druga strona js/qtext.js: pytanie → tekst, podział tekstu na pytania i wklejanie wielu pytań naraz. Bez strony, więc działa też w testach. */
(() => {
  const KV = globalThis.KV, T = KV.qtext, two = x => Array.isArray(x) ? x : [x == null ? '' : x, ''];
  const one = s => String(s == null ? '' : s).replace(/\s+/g, ' ').trim(), esc = s => one(s).replace(/§/g, '\\§').replace(/¦/g, '\\¦');
  const both = x => { const [a, b] = two(x).map(esc); return b && b !== a ? `${a} ¦ ${b}` : a; };
  const KIND = { single: '?', multi: '?', gap: '?L', pairs: '?D', order: '?K', line: '?W' };
  /* pytanie w tej samej postaci, jaką oddaje parse() */
  T.write = q => {
    const o = [`${q.t === 'tf' ? (q.k ? '?P' : '?F') : KIND[q.t]} ${q.d ? `[${q.d}] ` : ''}${both(q.q)}`], n = q.ok || 1;
    if (q.c) o.push('~' + (/^\w+$/.test(q.g || '') ? q.g : ''), ...String(q.c).replace(/\r/g, '').split('\n').map(l => l === '~' ? '~ ' : l), '~'); if (q.c && q.ce) o.push('~en', ...String(q.ce).replace(/\r/g, '').split('\n').map(l => l === '~' ? '~ ' : l), '~'); if (q.f) o.push('^ ' + q.f);
    if (q.a) q.a.forEach((x, i) => { const w = both((q.w || [])[i]); o.push(`${i < n ? '+' : '-'} ${both(x)}${w ? ' § ' + w : ''}`); });
    if (q.t === 'gap') o.push(`${q.cs ? '+=' : '+'} ${q.k.map(x => one(x).replace(/§/g, '\\§').replace(/\|/g, '\\|')).join(' | ')}`); if (q.t === 'line') o.push('+ ' + q.k);
    if (q.p) q.p.forEach(p => o.push(': ' + p.map(x => both(x).replace(/=>/g, '\\=>')).join(' => '))); if (q.o) q.o.forEach((x, i) => o.push(`${i + 1}. ${both(x)}`));
    if (both(q.why)) o.push('> ' + both(q.why)); (q.checks || []).forEach(c => o.push('% ' + c)); return o.join('\n');
  };
  /* tekst → { items: [{sec, link, raw}], names }; raw to nietknięte wiersze jednego pytania razem z komentarzami */
  T.items = text => {
    const items = [], names = {}; let sec = '', link = '', cur = null, pre = [], code = false; const open = l => { cur = { sec, link, raw: [...pre, l] }; pre = []; items.push(cur); };
    for (const l of String(text).replace(/\r/g, '').split('\n')) {
      if (code) { cur.raw.push(l); if (l === '~') code = false; continue; }
      if (l.startsWith('= ')) { [sec, names[sec]] = T.sec(l, names); cur = null; } else if (l.startsWith('@ ')) { link = l.slice(2).trim(); cur = null; }
      else if (/^\?[A-Z]?\s*(?:\[[123]\]\s*|\s)./.test(l)) open(l); else if (cur) { cur.raw.push(l); if (/^~\w*$/.test(l)) code = true; } else if (!l.trim() || l.startsWith('# ')) { if (l.trim()) pre.push(l); } else open(l);
    }
    for (const k in names) if (!names[k]) delete names[k]; if (pre.length) (cur || items[items.length - 1] || { raw: [] }).raw.push(...pre);
    items.forEach(x => { while (x.raw.length && !x.raw[x.raw.length - 1].trim()) x.raw.pop(); x.raw = x.raw.join('\n'); }); return { items, names };
  };
  T.join = ({ items, names }) => {
    const o = Object.entries(names || {}).filter(([, v]) => both(v)).map(([k, v]) => `= ${k} | ${both(v).replace(/\|/g, '/')}`); let sec = '', link = ''; if (o.length) sec = null;
    for (const x of items) { if (x.sec !== sec) { o.push((o.length ? '\n' : '') + '= ' + x.sec); sec = x.sec; } if (x.link !== link) { o.push('@ ' + x.link); link = x.link; } o.push((o.length ? '\n' : '') + x.raw); } return o.length ? o.join('\n') + '\n' : '';
  };
  /* pojedyncze pytanie z tekstu; oddaje pytanie albo opis błędu */
  T.one = (x, known) => { const r = T.parse(`= ${x.sec}\n${x.raw}`, { known }); return { q: r.errors.length || r.list.length !== 1 ? null : r.list[0], err: r.errors.length ? r.errors[0].msg : r.list.length > 1 ? 'dwa pytania w jednym|two questions in one' : r.list.length ? '' : 'brak pytania|no question' }; };

  /* Wklejanie: tabela (pytanie, dobra, złe…; tabulator albo średnik) lub lista (pytanie, pod nim odpowiedzi, dobre z gwiazdką, pusty wiersz między pytaniami) */
  const YES = /^(prawda|tak|true|yes|p|t)$/i, NO = /^(fałsz|falsz|nie|false|no|f|n)$/i, cell = s => s.trim().replace(/^"([^]*)"$/, '$1').replace(/""/g, '"').trim(), nolet = s => s.replace(/^(?:[a-hA-H][).]|[-•])\s+/, '').trim();
  T.paste = (text, { s, d } = {}) => {
    const L = String(text).replace(/\r/g, '').split('\n'), full = L.filter(l => l.trim()), sep = full.some(l => l.includes('\t')) ? '\t' : full.length && full.every(l => l.split(';').length > 1) ? ';' : '', list = [], errors = [];
    const put = (line, q) => { q = { s, d, ...q }; const bad = T.check(q); if (!one(q.q)) return errors.push({ line, msg: 'brak treści pytania|no question text' }); if (bad) return errors.push({ line, msg: bad }); list.push(q); };
    const make = (line, text, good, wrong) => { if (good.length === 1 && !wrong.length) { if (YES.test(good[0]) || NO.test(good[0])) return put(line, { t: 'tf', q: text, k: YES.test(good[0]) ? 1 : 0 }); if (/___/.test(text)) return put(line, { t: 'gap', q: text, k: good[0].split('|').map(one).filter(Boolean) }); } if (!good.length) return errors.push({ line, msg: 'nie wiadomo, która odpowiedź jest dobra (gwiazdka na początku)|the correct answer is not marked (put an asterisk first)' }); put(line, { t: good.length > 1 ? 'multi' : 'single', q: text, a: [...good, ...wrong], ok: good.length, w: [...good, ...wrong].map(() => '') }); };
    if (sep) L.forEach((l, i) => { if (!l.trim()) return; const c = l.split(sep).map(cell), a = c.slice(1).filter(Boolean), star = a.some(x => /^\*/.test(x)), bare = x => x.replace(/^\*\s*/, ''); if (!i && /^(pytanie|question|treść)$/i.test(c[0])) return; star ? make(i + 1, c[0], a.filter(x => /^\*/.test(x)).map(bare), a.filter(x => !/^\*/.test(x))) : make(i + 1, c[0], a.slice(0, 1), a.slice(1)); });
    else { let b = [], at = 0; const end = () => { if (!b.length) return; const [q, ...a] = b, good = [], wrong = []; a.forEach(x => { const m = x.match(/^[*+]\s*(.+)$/) || nolet(x).match(/^\*\s*(.+)$/); (m ? good : wrong).push(nolet(m ? m[1] : x)); }); const txt = q.replace(/^\d+[.)]\s+/, ''); !good.length && wrong.length === 1 && (YES.test(wrong[0]) || NO.test(wrong[0])) ? make(at, txt, wrong, []) : make(at, txt, good, wrong); b = []; }; L.forEach((l, i) => { if (!l.trim()) return end(); if (!b.length) at = i + 1; b.push(l.trim()); }); end(); }
    return { list, errors };
  };
})();
