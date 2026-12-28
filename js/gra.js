/* Nazwa, adres i identyfikator gry. Pakiety pytań i zawody są w js/pakiety.js. Po zmianie: node tools/build.js && node tools/bundle.js. Teksty mają postać 'polski|english'. */
(() => {
  const KV = globalThis.KV = globalThis.KV || {};
  KV.G = {
    id: 'kapiversus',                       // identyfikator pokoju i danych w przeglądarce; już się nie zmienia
    name: 'CappyVerSus', logo: ['Cappy', 'Ver', 'Sus'], file: 'CappyVerSus',
    sub: '',                                // podpis pod logo: ustawia go wybrany zawód
    title: 'gra quizowa dla technika informatyka i programisty',
    about: 'Bezpłatna gra quizowa INF.02, INF.03 i INF.04 dla technika informatyka i technika programisty: pojedynki, król wzgórza, drużyny, turnieje i gra na żywo z telefonów. Także z własnymi pytaniami. Bez kont, działa offline.',
    lead: 'Kapibary w goglach, buzzer pod łapą i pytania z wybranych egzaminów. Kto przejmie gorące źródło?|Capybaras in goggles, a buzzer under the paw and questions from the exams you choose. Who takes the hot spring?',
    url: 'https://app.cappysoft.pl/CappyVerSus/',
    join: 'https://app.cappysoft.pl/CappyRoom/dolacz/',   // wspólna strona dołączania, jej adres widać na rzutniku
    legal: 'Niezwiązana z CKE ani OKE.|Not affiliated with the Polish exam boards (CKE, OKE).',
    packs: ['inf02', 'inf03', 'inf04'],     // pula, gdy nikt nic nie wybrał
    proto: 2,                               // wersja rozmowy pokoju; starsza strona telefonu dostaje prośbę o odświeżenie
    /* dawne gry, z których przejmujemy postęp: klucz zapisu w przeglądarce, zawód i identyfikator ich pokojów */
    old: [{ key: 'kapiversus-technik.v1', prof: 'programista', room: 'kapiversus-technik' }, { key: 'kapiversus.v1', prof: 'own', room: 'kapiversus' }],
    names: /^(Kapi|Cappy)VerSus( Technik Programista)?$/, // nazwy w kopiach i plikach sezonów, które umiemy wczytać
    words: {},
  };
})();
