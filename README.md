# CappyVerSus

🌐 **Opis, zrzuty ekranu i wskazówki dla nauczycieli:** [CappyVerSus na CappySoft.pl](https://cappysoft.pl/2026/12/28/cappyversus-inf02-inf03-inf04/)

**Gra quizowa przed egzaminem zawodowym, z kapibarami.** Wybierasz zawód i grasz: w pojedynku, w drużynach, w turnieju albo całą klasą z telefonów (CappyRoom). Bez kont, także offline.

| Zawód | Kwalifikacje | Adres |
| --- | --- | --- |
| Technik programista | INF.03 + INF.04 | https://app.cappysoft.pl/CappyVerSus/?zawod=programista |
| Technik informatyk | INF.02 + INF.03 | https://app.cappysoft.pl/CappyVerSus/?zawod=informatyk |
| Własny zestaw | pytania wpisane w grze | https://app.cappysoft.pl/CappyVerSus/?zawod=own |

Można też podać samą pulę, na przykład `?pula=inf02,inf03`. Na dysku wystarczy jeden plik: `dist/CappyVerSus.html`.

Gra i wszystkie pytania są po polsku i po angielsku. Gra nie jest związana z CKE ani OKE, a pytania są własne.

## Co gdzie leży

| Miejsce | Zawartość |
| --- | --- |
| `js/pakiety.js` | rejestr pakietów pytań i zawodów |
| `content/inf02/*.txt` | pytania INF.02 |
| `content/1-…6-*.txt`, `content/bank/` | pytania INF.03, INF.04 i wspólne |
| `js/gen.js`, `js/gen-inf02.js` | pytania losowane, na przykład podsieci |
| `js/figures.js`, `js/figures-inf02.js` | rysunki SVG |
| `js/pakiety/*.js` | pliki zbudowane, nie zmieniać ręcznie |
| `js/strona.js` | strona główna i wybór puli |

## Nowy pakiet i nowy zawód

1. Dopisz pakiet do `KV.PACKS` w `js/pakiety.js`: skrót, wersja, nazwa, działy i ich udział w egzaminie.
2. Pytania wpisz do `content/<skrót>/1-nazwa.txt`. Nazwa pliku zaczyna się cyfrą.
3. Dodaj `js/pakiety/<skrót>.js` do `index.html` i `gracz/index.html`.
4. Zawód to jedna pozycja w `KV.PROFS` w tym samym pliku.
5. Po zmianie pytań podnieś `version` pakietu.

```powershell
node tools/build.js
```
```powershell
node tools/bundle.js
```

## Testy

| Polecenie | Co sprawdza |
| --- | --- |
| `node tools/test.js` | silnik, 47 trybów, zapis, przejęcie danych z dawnych gier |
| `node tools/test.js pula=inf02,own` | te same tryby na wybranej puli |
| `node tools/test-inf02.js` | generatory po 10 000 losowań i kompletność pakietów |
| `node tools/test-kreator.js` | zapis i odczyt pytań z kreatora, wklejanie |
| `node tools/check-code.js` | uruchamia kod z pytań |
| `node tools/browser-test.js strona` | przeglądarka; inne części: ekrany, rodzaje, kreator, klasa, pojedynek, wersje, pliki |
| `node tools/test-adresy.js <dawna gra> <przekierowanie>` | stare adresy i kody pokojów |

Pytania, na które warto rzucić okiem przed lekcją: `content/inf02/NIEPEWNE.md`.

## Czas

Przed meczem ustawia się **czas na pytanie** (dobierany to co najmniej 20 s) i **czas na czytanie** (domyślnie 10 s, od 0 do 30 s): najpierw widać samo pytanie, potem odpowiedzi i dopiero wtedy rusza zegar. Czytanie nie obniża premii za szybkość. Nie ma go w buzzerze, sprincie, mini egzaminie i grze bez limitu.

W czasie gry **Pokaż odpowiedzi** kończy czytanie, a **Zakończ pytanie** nie czeka na resztę. Gdy odpowiedzą wszystkie podłączone osoby, pytanie kończy się samo. Wybranym osobom można dać 1,5 albo 2 razy więcej czasu (w pokoju: „Więcej czasu dla wybranych osób”, na jednym urządzeniu: lista „fory”). W meczu rankingowym fory nie działają.

## Kreator pytań

Zakładka „Pytania”. Każdy rodzaj pytania ma formularz z podglądem, który można od razu rozwiązać. Działy dostają własne nazwy, a wiele pytań naraz da się wkleić z dokumentu lub arkusza. Kreator zapisuje ten sam tekst, który opisuje tabela „Zapis pytań”, więc pliki z dawnych gier działają. Kod: `js/kreator.js` (formularze) i `js/qwrite.js` (zapis i wklejanie).

## Dawne gry

Zapis z CappyVerSus i CappyVerSus Technik Programista przechodzi sam przy pierwszym otwarciu. Stare dane zostają w przeglądarce bez zmian, dopóki nie wybierzesz „Usuń wszystko”. Kody pokojów założonych w dawnej grze nadal działają.

## Zapis pytań

| Początek wiersza | Znaczenie |
| --- | --- |
| `= sieci` | dział dla kolejnych pytań |
| `= dzial1 \| Potop ¦ Deluge` | własny dział z nazwą (`dzial1`–`dzial8`) |
| `? [2] Treść` | pytanie, w nawiasie trudność 1–3 |
| `+` / `-` | dobra / zła odpowiedź; kilka `+` daje wielokrotny wybór |
| `?P` / `?F` | zdanie prawdziwe / fałszywe |
| `?L … ___ …` | luka; w wierszu `+` znak `\|` oddziela równoważne odpowiedzi |
| `?D` i `: lewy => prawy` | pary |
| `?K` i `1. krok` | kolejność |
| `?W`, `~ … ~`, `+ 3` | wskazanie wiersza tekstu lub kodu |
| `> tekst` | wyjaśnienie całego pytania |
| `odpowiedź § tekst` | wyjaśnienie jednej odpowiedzi |
| `polski ¦ english` | dwie wersje językowe |
| `~en … ~` | angielska wersja bloku `~ … ~`, tyle samo wierszy |
| `\§`, `\¦` | zwykły znak, a nie podział |
| `@ https://adres\|tytuł\|title` | źródło dla kolejnych pytań |
| `^ nazwa` | rysunek z `js/figures.js` albo `js/figures-inf02.js` |

## Ograniczenia

Bez serwera i kont. Pokój potrzebuje internetu i otwartej karty gospodarza, a dane przechodzą zaszyfrowane przez publiczne serwery, które widzą adresy IP. Buzzer wyrównuje najwyżej 0,3 s opóźnienia, więc różnic poniżej ok. 0,1 s nie rozstrzyga uczciwie.

Licencja MIT. © 2026 [CappySoft.pl](https://cappysoft.pl)

## Program na Windows, macOS i Linux

Gotowe wersje, które działają bez internetu i przeglądarki, są w [wydaniach](https://github.com/thecappiestsoft/CappyVerSus/releases/latest). Nie mają płatnego podpisu, więc przy pierwszym uruchomieniu system pokaże ostrzeżenie.

Buduje je GitHub Actions z folderu [`desktop/`](desktop). Aby wydać nową wersję, podnieś numer `version` w `desktop/package.json` na gałęzi `main`: paczki, tag i wydanie powstaną same.
