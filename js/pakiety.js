/* Rejestr pakietów pytań i zawodów. Silnik gry nie zna żadnego zawodu: dostaje listę pakietów, a pytania dokładają pliki js/pakiety/*.js (KV.addPack).
   Nowy pakiet: wpis tutaj + content/<id>/*.txt. Nowy zawód: jedna pozycja w KV.PROFS. Teksty mają postać 'polski|english'.
   topics: [skrót, nazwa, waga]. Waga = udział działu w egzaminie. shared: działy z pakietu „wsp” z własną wagą. Skróty działów są różne w całej grze. */
(() => {
  const KV = globalThis.KV = globalThis.KV || {}, KQ = globalThis.KQ = globalThis.KQ || {};
  KV.PACKS = {
    /* wspólna część kwalifikacji programistycznych; nie wybiera się jej osobno */
    wsp: { id: 'wsp', version: '1.0.0', hidden: 1, title: 'Wspólne działy|Shared topics', topics: [['bhp', 'BHP i ergonomia|Health and safety'], ['inf', 'Podstawy informatyki|IT basics'], ['jez', 'Język zawodowy i zespół|Workplace language and teamwork']] },
    inf02: { id: 'inf02', version: '1.0.0', exam: 'INF.02', col: '#22b3a8', plOnly: 1, title: 'Systemy komputerowe, urządzenia peryferyjne i sieci lokalne|Computer systems, peripherals and local networks', full: 'Administracja i eksploatacja systemów komputerowych, urządzeń peryferyjnych i lokalnych sieci komputerowych',
      topics: [['sieci', 'Sieci komputerowe|Computer networks', 37], ['systemy', 'Systemy operacyjne|Operating systems', 24], ['sprzet', 'Podzespoły komputera|Computer components', 13], ['druk', 'Drukarki i peryferia|Printers and peripherals', 7], ['praca', 'BHP, prawo i organizacja pracy|Safety, law and work organisation', 6], ['ochrona', 'Bezpieczeństwo i licencje|Security and licences', 5], ['cyfry', 'Systemy liczbowe i logika|Number systems and logic', 5], ['serwis', 'Serwis i dokumentacja|Repairs and documentation', 2]] },
    inf03: { id: 'inf03', version: '1.0.0', exam: 'INF.03', col: '#ff8a2b', title: 'Strony, aplikacje internetowe i bazy danych|Websites, web applications and databases', full: 'Tworzenie i administrowanie stronami i aplikacjami internetowymi oraz bazami danych',
      topics: [['html', 'HTML|HTML', 2], ['css', 'CSS|CSS', 3], ['www', 'Grafika, CMS i publikacja|Graphics, CMS and publishing', 2], ['dbp', 'Projekt bazy danych|Database design', 3], ['sql', 'Zapytania SQL|SQL queries', 6], ['dba', 'Administracja bazą|Database administration', 2], ['js', 'JavaScript|JavaScript', 7], ['php', 'PHP|PHP', 7], ['srod', 'Środowisko i testy|Tools and testing', 1]], shared: { bhp: 2, inf: 2, jez: 3 } },
    inf04: { id: 'inf04', version: '1.0.0', exam: 'INF.04', col: '#a983ee', title: 'Projektowanie, programowanie i testowanie aplikacji|Designing, programming and testing applications', full: 'Projektowanie, programowanie i testowanie aplikacji',
      topics: [['algo', 'Algorytmy|Algorithms', 2], ['proj', 'Projektowanie i licencje|Design and licences', 2], ['lang', 'C#, C++, Python, Java: język|C#, C++, Python, Java: language', 3], ['obj', 'Programowanie obiektowe|Object-oriented programming', 4], ['desk', 'Aplikacje desktopowe|Desktop applications', 6], ['mob', 'Aplikacje mobilne|Mobile applications', 7], ['web', 'Zaawansowane aplikacje webowe|Advanced web applications', 8], ['test', 'Testowanie i dokumentacja|Testing and documentation', 3]], shared: { bhp: 1, inf: 1, jez: 3 } },
    /* pytania z edytora i z plików; mogą należeć do dowolnego działu */
    own: { id: 'own', version: '1.0.0', exam: 'Własne|My own', col: '#f2719a', title: 'Własny zestaw|My own set', topics: [['dzial1', 'Dział pierwszy|Topic one'], ['dzial2', 'Dział drugi|Topic two'], ['dzial3', 'Dział trzeci|Topic three'], ['dzial4', 'Dział czwarty|Topic four'], ['dzial5', 'Dział piąty|Topic five'], ['dzial6', 'Dział szósty|Topic six'], ['dzial7', 'Dział siódmy|Topic seven'], ['dzial8', 'Dział ósmy|Topic eight']] },
  };
  KV.PROFS = {
    programista: { id: 'programista', col: '#ff8a2b', title: 'Technik programista|Programming technician', packs: ['inf03', 'inf04'], about: 'Strony, bazy danych, PHP i JavaScript, programowanie obiektowe, aplikacje mobilne i desktopowe.|Websites, databases, PHP and JavaScript, object-oriented programming, mobile and desktop apps.' },
    informatyk: { id: 'informatyk', col: '#22b3a8', title: 'Technik informatyk|IT technician', packs: ['inf02', 'inf03'], about: 'Sieci, systemy operacyjne, podzespoły i peryferia, a do tego strony i bazy danych.|Networks, operating systems, hardware and peripherals, plus websites and databases.' },
  };
  /* dział → nazwa oraz dział → pakiet, do którego należy */
  KQ.SECTIONS = {}; KV.OWNER = {}; for (const p of Object.values(KV.PACKS)) { p.license = p.license || 'MIT'; p.author = p.author || 'CappySoft'; p.mix = { ...(p.shared || {}) }; for (const [id, name, w] of p.topics) { KQ.SECTIONS[id] = name; KV.OWNER[id] = p.id; p.mix[id] = w || 1; } }
  KV.addPack = (id, d) => { const p = KV.PACKS[id]; p.questions = d.questions || []; p.links = d.links || []; p.diff = d.diff || {}; p.glink = d.glink || {}; };
})();
