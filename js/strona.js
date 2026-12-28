/* Wybór zawodu i pakietów: strona zbiorcza, pula pytań, parametry adresu (?zawod=, ?pula=). */
(() => {
  const KV = globalThis.KV, U = KV.ui, K = KV.kapi, T = KV.store, Q = KV.qs, A = KV.app, V = A.views, PK = KV.PACKS, PR = KV.PROFS, { L, h, btn } = U;
  const SHOWN = Object.values(PK).filter(p => !p.hidden).map(p => p.id), FACE = { programista: { c: 1, h: 'phones' }, informatyk: { c: 2, h: 'antenna' }, own: { c: 4, h: 'mandarin' } };
  A.pool = () => T.d.pool || { prof: '', packs: KV.G.packs.slice(), w: {} };
  A.cfg = (c = {}) => { const p = A.pool(); return { ...c, packs: p.packs.slice(), w: { ...p.w } }; };
  A.exam = id => L(PK[id].exam || PK[id].title);
  A.packsText = l => l.map(A.exam).join(' + ');
  /* nazwa zawodu pod logo; przy własnej mieszance logo zostaje bez podpisu */
  A.setSub = () => { const p = T.d.pool; KV.G.sub = p && PR[p.prof] ? PR[p.prof].title : p && p.packs.join() === 'own' ? PK.own.title : ''; };
  A.setPool = p => { T.d.pool = T.pool(p); A.setSub(); T.save(); };
  A.pickProf = id => { if (id === 'own') return A.setPool({ packs: ['own'] }); const was = T.d.pool; if (was && was.prof === id && PR[id].packs.every(x => was.packs.includes(x))) return; A.setPool({ prof: id, packs: PR[id].packs }); };
  A.pct = p => { const s = p.packs.reduce((a, x) => a + (p.w[x] || 5), 0); return p.packs.map(x => [x, Math.round(100 * (p.w[x] || 5) / s)]); };
  const n = (packs, o) => Q.count({ packs, ...o });

  /* ---- mieszanka: pakiety i proporcje ---- */
  A.mixer = done => {
    const box = h('div', { class: 'mixer' }), paint = focus => {
      const p = A.pool(), put = x => { const same = Object.values(PR).find(r => r.packs.length === x.packs.filter(y => y !== 'own').length && r.packs.every(y => x.packs.includes(y))); A.setPool({ ...x, prof: same ? (p.prof && PR[p.prof].packs.join() === same.packs.join() ? p.prof : same.id) : '' }); if (done) done(); };
      const picks = h('div', { class: 'packs', role: 'group', 'aria-label': L('Pakiety pytań|Question packs') }, SHOWN.map(id => { const on = p.packs.includes(id), c = n([id]); return h('button', { type: 'button', class: 'pack', 'data-id': id, 'aria-pressed': String(on), style: `--k:${PK[id].col}`, onclick: () => { const l = on ? p.packs.filter(x => x !== id) : SHOWN.filter(x => x === id || p.packs.includes(x)); if (!l.length) return U.toast('Zostaw co najmniej jeden pakiet.|Keep at least one pack.'); put({ packs: l, w: p.w }); paint(id); } }, h('i', { 'aria-hidden': 'true' }, on ? '✓' : ''), h('span', {}, h('b', {}, L(PK[id].exam)), h('span', {}, L(id === 'own' ? 'Pytania z edytora i z pliku|Questions from the editor and from files' : PK[id].title)), h('small', {}, U.nq(c), PK[id].plOnly ? L(' · tylko po polsku| · in Polish only') : ''))); }));
      const name = () => A.pct(A.pool()).map(([id, v]) => `${A.exam(id)} ${v}%`).join(' · '), out = h('output', { class: 'mixout' }, name()), bar = h('span', { class: 'mixbar', 'aria-hidden': 'true' }), upd = () => { out.textContent = name(); U.fill(bar, A.pct(A.pool()).map(([id, v]) => h('i', { style: `flex:${v} 1 0;background:${PK[id].col}` }))); }; upd();
      const range = (label, v, set, id) => h('label', { class: 'mixr' + (id ? '' : ' one') }, h('span', {}, label), h('input', { type: 'range', min: 1, max: 9, step: 1, value: v, 'aria-valuetext': id ? null : name(), oninput: e => { set(+e.target.value); upd(); e.target.setAttribute('aria-valuetext', name()); } }));
      const w = x => (A.pool().w[x] || 5), [a, b] = p.packs, sliders = p.packs.length < 2 ? null : h('div', { class: 'mixs' }, h('p', { class: 'ol' }, L('Proporcje w meczu|Share of each pack')), bar, p.packs.length === 2 ? range(L('Więcej |More ') + A.exam(b) + ' ↔ ' + A.exam(a), w(a), v => put({ packs: p.packs, w: { [a]: v, [b]: 10 - v } })) : p.packs.map(x => range(A.exam(x), w(x), v => put({ packs: p.packs, w: { ...A.pool().w, [x]: v } }), x)), out);
      U.fill(box, picks, sliders); if (focus) { const e = box.querySelector(`[data-id="${focus}"]`); if (e) e.focus(); }
    }; paint(); return box;
  };
  A.changePool = async () => { const sum = h('p', { class: 'big' }), upd = () => U.fill(sum, U.nq(n(A.pool().packs))); upd(); await U.dialog('Pula pytań|Question pool', [A.mixer(upd), sum], [['Gotowe|Done', 1, 'go']], 'wide'); A.render(); };
  /* krótka linijka z pulą: strona gry i ustawienia meczu */
  A.poolLine = () => { const p = A.pool(), prof = PR[p.prof]; return h('div', { class: 'poolline' }, h('span', { class: 'pdots', 'aria-hidden': 'true' }, p.packs.map(x => h('i', { style: `background:${PK[x].col}` }))), h('p', {}, prof ? h('b', {}, L(prof.title), ' · ') : null, p.packs.length > 1 ? A.pct(p).map(([id, v]) => `${A.exam(id)} ${v}%`).join(' + ') : A.packsText(p.packs), ' · ', U.nq(n(p.packs)), U.lang === 'en' && p.packs.some(x => PK[x].plOnly) ? h('small', {}, ' INF.02 questions are in Polish.') : null), btn('Zmień pulę|Change the pool', A.changePool, { class: 'sm' })); };

  /* ---- strona zbiorcza ---- */
  const go = (prof, path, act) => e => { if (e && (e.ctrlKey || e.metaKey || e.shiftKey)) return; if (e) e.preventDefault(); A.pickProf(prof); if (act) return act(); A.go(path); };
  const card = (id, packs, title, about) => {
    const only = x => e => { e.preventDefault(); A.setPool({ packs: [x] }); A.go('gra'); }, url = p => `?zawod=${id}#/${p}`, own = id === 'own', c = n(packs), pill = (t, p, act) => h('li', {}, h('a', { href: url(p), onclick: go(id, p, act) }, L(t)));
    return h('li', { class: 'kafel', style: `--k:${(PR[id] || PK[id]).col}` }, h('a', { class: 'apka', href: url('gra'), onclick: go(id, 'gra') }, h('span', { class: 'kik', 'aria-hidden': 'true' }, U.svg(K.head(FACE[id], 'ok'))), h('span', { class: 'ktxt' }, h('strong', {}, L(title)), h('span', {}, L(about)), h('small', {}, own ? '' : A.packsText(packs) + ' · ', U.nq(c)))),
      own && !c ? [h('p', { class: 'got' }, L('Zacznij od dodania pytań|Start by adding questions')), h('ul', { class: 'gotowce' }, pill('Otwórz edytor|Open the editor', 'pytania'), pill('Wczytaj z pliku|Load from a file', 'pytania'))] : [h('p', { class: 'got' }, L('Zacznij od razu|Jump straight in')), h('ul', { class: 'gotowce' }, pill('Szybki pojedynek|Quick duel', 'mecz', A.quick), pill('Gra w klasie|Play in class', 'pokoj'), pill('Wyzwanie dnia|Daily challenge', 'mecz', A.daily), own ? pill('Edytor pytań|Question editor', 'pytania') : pill('Mini egzamin|Mini exam', 'tryb/train/exam'), pill('Trening|Practice', 'tryb/train/calm'), own ? null : packs.map(x => h('li', {}, h('a', { href: `?pula=${x}#/gra`, onclick: only(x) }, L('Tylko |Only '), A.exam(x)))))]);
  };
  V[''] = () => {
    const p = T.d.pool, sum = h('b', {}), upd = () => { sum.textContent = U.nq(n(A.pool().packs)); }; upd(); const sv = KV.session.saved();
    return [
      h('section', { class: 'zhero' }, h('div', {}, h('h1', {}, U.logo()), h('p', { class: 'zlead' }, L('Gra quizowa przed egzaminem zawodowym|A quiz game for vocational exams')), h('p', { class: 'lead' }, L('Wybierz zawód i graj: w pojedynku, w drużynach albo całą klasą z telefonów. Za darmo, bez konta, także offline.|Choose your course and play: a duel, in teams, or the whole class on phones. Free, no account, works offline.')), h('div', { class: 'row' }, sv ? btn('Wróć do gry|Back to the match', () => { if (!KV.session.M) KV.session.resume(sv); A.go('mecz'); }, { class: 'go xl', icon: 'play' }) : p ? btn('Graj dalej|Keep playing', () => A.go('gra'), { class: 'go xl', icon: 'play' }) : btn('Wybierz zawód|Choose your course', () => { const e = document.getElementById('zawody'); e.scrollIntoView({ behavior: U.calm() ? 'auto' : 'smooth' }); e.focus({ preventScroll: true }); }, { class: 'go xl' }), h('a', { class: 'btn xl', href: A.phonePage() }, L('Mam kod, dołączam|I have a code')))), h('span', { class: 'zkapi', 'aria-hidden': 'true' }, U.svg(K.bath({ c: 0, h: 'mandarin' })))),
      A.moved && A.moved.length ? h('p', { class: 'panel', role: 'status' }, h('b', {}, L('Postępy przeniesione.|Your progress has been moved.')), ' ', L('Punkty, osiągnięcia, sezony i własne pytania z poprzedniej wersji są już tutaj.|Points, achievements, seasons and your own questions from the previous version are here.')) : null,
      h('section', { 'aria-labelledby': 'zawody' }, h('h2', { id: 'zawody', class: 'zh', tabindex: -1 }, L('Wybierz zawód|Choose your course')), h('ul', { class: 'siatka', role: 'list' }, Object.values(PR).map(r => card(r.id, r.packs, r.title, r.about)))),
      h('section', { 'aria-labelledby': 'z-in' }, h('h2', { id: 'z-in', class: 'zh' }, L('Albo ułóż grę po swojemu|Or build your own game')), h('div', { class: 'siatka' }, h('div', { class: 'panel zmix' }, h('h3', {}, L('Własna mieszanka|Custom mix')), h('p', {}, L('Zaznacz kwalifikacje i ustaw, której ma być więcej.|Tick the exams and set which one should appear more often.')), A.mixer(upd), h('p', { class: 'row' }, btn('Graj tą pulą|Play this pool', () => { if (!T.d.pool) A.setPool(A.pool()); A.go('gra'); }, { class: 'go', icon: 'play' }), sum)), h('ul', { class: 'zown', role: 'list' }, card('own', ['own'], PK.own.title, 'Pusta gra na dowolny przedmiot: wpisujesz swoje pytania, a wszystkie tryby i pokoje działają tak samo.|An empty game for any subject: type in your questions and every mode and room works the same.'))))];
  };

  /* ---- parametry adresu ---- */
  A.fromUrl = () => {
    const u = new URL(location.href), z = (u.searchParams.get('zawod') || '').toLowerCase(), l = (u.searchParams.get('pula') || '').toLowerCase().split(/[,+ ]/).map(x => x.replace('.', '')).filter(x => SHOWN.includes(x)); if (!u.searchParams.has('zawod') && !u.searchParams.has('pula')) return false;
    const prof = Object.prototype.hasOwnProperty.call(PR, z) ? z : ''; if (l.length) A.setPool({ prof, packs: l }); else if (prof) A.pickProf(prof); else if (z === 'own' || z === 'wlasne') A.pickProf('own'); u.searchParams.delete('zawod'); u.searchParams.delete('pula'); if ((l.length || prof || z === 'own' || z === 'wlasne') && !u.hash) u.hash = '#/gra'; try { history.replaceState(null, '', u.href); } catch (e) { /* plik z dysku */ } return true;
  };
})();
