# Postęp prac

## Etap 1: Szkielet ✅

**Zrobione**

- Projekt Vite + React 19 + TypeScript (tryb `strict`), npm.
- ESLint (flat config, reguły TypeScript i React Hooks) i Prettier.
- React Router: strona główna `/`, karta miejsca `/miejsce/:id`, strona 404 dla nieznanych adresów.
- Foldery: `src/components`, `src/pages`, `src/data`, `src/lib`, `src/map`.
- `netlify.toml`: build `npm run build`, publikacja `dist`, przekierowanie SPA `/* → /index.html 200`.
- `.env.example` (puste `VITE_GOOGLE_MAPS_API_KEY`, `VITE_GOOGLE_MAP_ID`), pliki `.env*` w `.gitignore`.
- Funkcja `normalizeText` (wyszukiwanie bez polskich znaków, np. „zamosc” → „Zamość”) z testami.
- Vitest + React Testing Library: testy routingu i funkcji tekstowej (5 testów).

**Decyzje techniczne**

- TypeScript 6.0 zamiast 7.0 z szablonu Vite: narzędzia ESLint dla TypeScriptu nie obsługują jeszcze
  wersji 7. Dla aplikacji nie ma to żadnego znaczenia.
- Szablon Vite przyszedł z `oxlint`; zgodnie z planem zastąpiony ESLintem.
- React Router w wersji 8 (najnowsza), w trybie „biblioteki” (`BrowserRouter` + `Routes`).

**Nie działa / do zrobienia**

- Nic. Kod jest na GitHubie: https://github.com/Sebastian5141/lubelszczyzna

**Dalej:** etap 2, dane (schemat zod, skrypt `validate-data`, pierwsze 30 miejsc).

## Etap 2: Dane ✅

**Zrobione**

- Schemat danych w `src/data/schema.ts` (zod): id w formie sluga, 8 kategorii, współrzędne w granicach
  województwa (lat 50.25–52.30, lng 21.6–24.15), 3–5 ciekawostek, każda z linkiem `https://` do
  źródła, opcjonalne zdjęcie i galeria z autorem i licencją.
- `npm run validate-data` (`scripts/validate-data.ts`): schemat, unikalne id, granice regionu, źródła,
  podsumowanie liczby miejsc w kategoriach.
- Testy schematu i pliku `places.json` (m.in. ≥ 60 miejsc, ≥ 6 cmentarzy, ≥ 6 miejsc „ukrytych”).
- **76 miejsc, 310 ciekawostek**: zabytki 11, zamki i pałace 11, cmentarze 7, sakralne 16, muzea 8,
  przyroda 10, miejsca pamięci 6, ukryte i odkryte 7. Pokryty cały region: Lublin, Zamość i Roztocze,
  Chełm, Polesie (Włodawa, Sobibór, Okuninka), Podlasie Południowe (Biała Podlaska, Kodeń, Janów
  Podlaski, Leśna Podlaska, Radzyń, Międzyrzec), Nadbuże (Hrubieszów, Horodło, Kryłów, Czermno),
  Małopolski Przełom Wisły (Kazimierz, Janowiec, Puławy, Bochotnica, Chodlik), Kraśnik, Janów
  Lubelski, Biłgoraj (Szum, Czartowe Pole), Tomaszów Lubelski i Bełżec.

**Jak zbierane były dane**

- Każdy opis i każda ciekawostka zostały napisane na podstawie tekstu źródła, który został faktycznie
  pobrany i przeczytany (głównie polska Wikipedia, pobierana przez API). Link w ciekawostce prowadzi
  dokładnie do tego artykułu.
- Kategoria „ukryte”: Lublin (mury nieznanej wieży odkryte w 2023 r., national-geographic.pl,
  21.07.2023), Czermno (wykopaliska 2024, tvn24.pl, 6.10.2024), Kryłów (bastion odrestaurowany i
  fundamenty pałacu odkryte w 2016 r.), Chodlik (cmentarzysko odkryte w 2011–2012), Krupe, Bochotnica
  i ruiny papierni w Czartowym Polu (miejsca mało znane).
- Współrzędne pochodzą z Wikidanych (lub Wikipedii). Każda pinezka została porównana ze środkiem swojej
  miejscowości. **Dwa błędy w Wikidanych poprawiono na podstawie OpenStreetMap**: Zamek Lubelski
  (Wikidane przesuwały go o 5,6 km) i zespół zamkowy Radziwiłłów w Białej Podlaskiej (o ok. 4 km).
- `coordsApprox: true` (16 miejsc) mają parki, rezerwaty, grodziska i twierdze – pinezka wskazuje
  środek obszaru albo miejscowość, a nie konkretne wejście czy parking.

**Czego nie udało się potwierdzić / co zostało pominięte**

- Współrzędne wskazują obiekt, a nie parking czy wejście (tego nie da się sprawdzić bez wizyty).
- Pominięte z braku wystarczających źródeł: rezerwat Bagno Bubnów (dziś część Poleskiego PN), rezerwat
  Kozie Góry, pałac w Kłemensowie, Linia Mołotowa (brak potwierdzonego miejsca w województwie).
- Odrzucone: nowo odkryte grodzisko w Kaplonosach koło Włodawy (RMF24, 27.02.2026) – według źródła
  dojście przez bagna jest skrajnie trudne, więc nie prowadzimy tam turystów.
- Godziny otwarcia i ceny biletów nie są podane, bo często się zmieniają; pole `tips` jest użyte tylko
  tam, gdzie informacja pochodzi ze źródła (np. pałac w Kocku jest domem pomocy społecznej).
- Pole `verified` jest `true` we wszystkich miejscach, bo każda ciekawostka ma przeczytane źródło.
  Większość źródeł to Wikipedia – nauczycielka może poprosić o drugie źródło dla wybranych faktów.

## Etap 3: Lista i karta miejsca ✅

**Zrobione**

- Strona główna: wyszukiwarka (nazwa, miejscowość, powiat, opis; działa bez polskich znaków, np.
  „zamosc”, „leczna”), filtry kategorii (przyciski, można wybrać kilka), filtr powiatu, licznik wyników
  z poprawną odmianą („1 miejsce”, „22 miejsca”, „76 miejsc”), przycisk „Wyczyść filtry”.
- Filtry są zapisywane w adresie (`/?q=zamek&kat=cmentarze&powiat=…`), więc „wstecz” i wysłany link
  zachowują wyszukiwanie.
- Karta miejsca `/miejsce/:id`: nazwa, kategoria, miejscowość i powiat, opis, ponumerowane
  ciekawostki z linkiem do źródła, „Warto wiedzieć”, informacja o przybliżonej pinezce, miejsce na
  mapę i zdjęcie. Nieznane id → strona 404.
- Zdjęcie ma stałą proporcję 4:3 i estetyczny zastępnik w kolorze kategorii, gdy zdjęcia brak.
- Układ działa od 360 px (karta na telefonie: miniatura 88 px + tekst; na komputerze dwie kolumny).
- Testy: filtrowanie (bez polskich znaków, wiele słów, kategorie, powiat), odmiana liczebnika,
  wyszukiwanie na żywo na stronie głównej, filtr z adresu, karta miejsca i 404.

## Etap 4: Mapa Google ✅ (wymaga sprawdzenia z prawdziwym kluczem)

**Zrobione**

- `@vis.gl/react-google-maps`: `APIProvider` ładowany **raz** dla całej aplikacji (`src/map/MapsProvider.tsx`),
  język polski, region PL. Klucz i Map ID tylko ze zmiennych `VITE_GOOGLE_MAPS_API_KEY` i
  `VITE_GOOGLE_MAP_ID`.
- Bez klucza aplikacja działa: zamiast mapy jest komunikat „Mapa jest chwilowo niedostępna”, a lista,
  karty i ciekawostki działają normalnie (jest na to test). Testy nigdy nie łączą się z Google.
- Mapa województwa z `AdvancedMarker` dla każdego miejsca w kolorze kategorii, grupowanie pinezek
  (`@googlemaps/markerclusterer`), kliknięcie pinezki otwiera podgląd (nazwa, kategoria, miejscowość,
  opis, link „Zobacz kartę miejsca”).
- Filtry z listy działają na mapie; mapa sama dopasowuje widok do znalezionych miejsc.
- Strona główna: na komputerze lista obok mapy (mapa „przyklejona” przy przewijaniu), na telefonie
  przełącznik „Lista / Mapa”.
- Karta miejsca: mapa wyśrodkowana na miejscu (przy przybliżonych współrzędnych mniejsze przybliżenie).
- Gdy nie ma własnego Map ID, używany jest `DEMO_MAP_ID` od Google (działa, ale bez własnego stylu).

**Nie sprawdzone**

- Nie mam klucza Google, więc mapy nie dało się obejrzeć w przeglądarce. Kod jest zgodny z
  dokumentacją i przechodzi kompilację TypeScript, ale trzeba go sprawdzić po wpisaniu klucza do
  `.env.local`.
- Paczka JS ma ok. 500 kB (ostrzeżenie Vite). Do poprawy w etapie 7 (dzielenie kodu).

## Etap 5: Trasa ✅ (wymaga sprawdzenia z prawdziwym kluczem)

**Zrobione**

- Panel „Wyznacz trasę” na karcie miejsca:
  - **start**: „Moja lokalizacja” (Geolocation API z obsługą odmowy, braku wsparcia, braku https i
    przekroczenia czasu), kliknięcie w mapę („Punkt wskazany na mapie”, pinezka „Start”) albo miasto
    z listy (Lublin, Zamość, Chełm, Biała Podlaska, Puławy, Kraśnik, Biłgoraj, Warszawa, Rzeszów),
  - **transport** jako 4 przyciski z ikonami: samochód (`DRIVING`), komunikacja (`TRANSIT`), pieszo
    (`WALKING`), rower (`BICYCLING`),
  - **wynik**: czas, odległość, liczba przesiadek, lista kroków; w komunikacji publicznej kolorowy znaczek
    linii (np. „Autobus 18”), kierunek, przystanki, godziny odjazdu i przyjazdu, liczba przystanków,
  - **alternatywy**: gdy Google zwraca kilka tras, można wybrać inną (radio), szara linia na mapie.
- Trasa liczona nową klasą `Route` (`google.maps.importLibrary("routes")`, `Route.computeRoutes`), bez
  przestarzałego `DirectionsService`. Na mapie: `createPolylines()` (wybrana trasa niebieska,
  alternatywy szare), `createWaypointAdvancedMarkers()` (pinezki startu i celu), dopasowanie widoku do
  `viewport` trasy.
- Koszty: trasa liczy się dopiero po kliknięciu „Wyznacz trasę”; ten sam start, cel i transport = wynik
  z pamięci, bez nowego zapytania (także przy przełączaniu tam i z powrotem); field mask tylko z
  potrzebnymi polami (`path`, `viewport`, `distanceMeters`, `durationMillis`, `localizedValues`,
  `routeLabels`, `legs`), bez `*`.
- Błędy po polsku z podpowiedzią: brak trasy (osobno dla komunikacji – PKS na wsi, roweru, pieszo,
  samochodu), brak internetu, błąd usługi Google, brak klucza.
- „Otwórz w Google Maps” (`https://www.google.com/maps/dir/?api=1&origin=…&destination=…&travelmode=…`)
  zawsze dostępny jako zapas – działa także bez klucza.
- Testy: link do Google Maps, formatowanie czasu i odległości, mapowanie trybów, klucz pamięci,
  rozpoznawanie błędów, zapytanie z udawanym Google (field mask, pamięć, brak trasy, ponowienie po
  błędzie), panel (wybór miasta i transportu, brak startu, brak klucza, odmowa lokalizacji).

**Nie sprawdzone**

- Bez klucza Google nie dało się wyznaczyć prawdziwej trasy. Po wpisaniu klucza trzeba sprawdzić
  m.in. trasę komunikacją z Lublina do Zamościa i rowerem do miejsca na wsi.
- Klucz musi mieć włączone **Maps JavaScript API** i **Routes API** (opisane w README).

## Etap 6: Zdjęcia ✅

**Zrobione**

- `npm run fetch-photos` (`scripts/fetch-photos.ts`): dla każdego miejsca pobiera z API Wikimedia Commons
  (`imageinfo` + `extmetadata`) miniaturę 960 px, wymiary, autora, licencję, link do licencji i strony
  pliku. Zdjęcie główne: obraz z Wikidanych / artykułu (lista w `scripts/photo-sources.json`), galeria:
  do 6 zdjęć z artykułu w Wikipedii.
- Pomijane są pliki bez wolnej licencji, loga, herby, mapy, ikony, medale. Autor jest czyszczony z
  technicznych napisów Commons („No machine-readable author…”, „Original uploader was…”).
- **Miejsca pamięci** (Majdanek, Bełżec, Sobibór, Rotunda, Wola Gułowska, Horodło): tylko współczesne
  zdjęcia (wykonane w 1990 r. lub później) – bez zdjęć sprawców i wojennych zdjęć ofiar. Dodatkowe
  ręczne wykluczenia są w `scripts/photo-sources.json` (`exclude`).
- Wynik: **76/76 miejsc ma zdjęcie główne**, 63 miejsca mają galerię z co najmniej 3 zdjęciami.
  Licencje: CC BY / CC BY-SA (różne wersje), CC0, domena publiczna, GPL.
- Lista: miniatura 330 px (lazy loading, stała proporcja 4:3, brak skakania układu). Karta miejsca:
  zdjęcie z `srcset` (330/500/960 px) i podpisem „Fot. autor, licencja, Wikimedia Commons” z linkami.
- Po wyznaczeniu trasy pod panelem pojawia się galeria 3–6 zdjęć z autorem i licencją przy każdym.
  Bez klucza Google (trasy nie da się wyznaczyć) galeria jest widoczna od razu.

**Do sprawdzenia**

- Kilka miejsc ma tylko 2 zdjęcia albo samo zdjęcie główne (np. Jezioro Białe, Rezerwat Szum,
  Zespół Synagogalny we Włodawie) – w Wikipedii nie ma więcej wolnych zdjęć.
- Zdjęcia panoramiczne (Rynek Wielki, Rotunda) są przycinane do proporcji 4:3.

## Etap 7: Jakość ✅

**Lighthouse (telefon, zbudowana wersja bez klucza Google)**

| Strona                               | Wydajność | Dostępność | Dobre praktyki | SEO |
| ------------------------------------ | --------- | ---------- | -------------- | --- |
| Strona główna                        | 100       | 100        | 79             | 100 |
| Karta miejsca (Rynek Wielki, Zamość) | 93        | 100        | 79             | 100 |
| Karta miejsca (Rezerwat Szum)        | 91        | 100        | 79             | 100 |
| Strona 404                           | 100       | 100        | 100            | 100 |

„Dobre praktyki” 79 wynika wyłącznie z ciasteczek, które ustawia serwer zdjęć Wikimedia
(upload.wikimedia.org) – nie mamy na to wpływu (strona 404 bez zdjęć ma 100).

**Zrobione**

- Mniejsza paczka: główny JS 105 kB gzip (wcześniej 177 kB). Bez zod w przeglądarce (dane sprawdza
  `npm run validate-data`, które teraz uruchamia się automatycznie przed każdym `npm run build`),
  dane podzielone na krótkie (lista, mapa) i szczegóły (ciekawostki, galerie – ładowane z kartą
  miejsca), kod map Google ładowany dopiero, gdy mapa ma się pokazać, i nigdy bez klucza.
- Zdjęcie na karcie miejsca ładuje się od razu (`fetchpriority="high"`, `srcset`), preconnect do
  upload.wikimedia.org.
- Dostępność: link „Przejdź do treści”, poprawna kolejność nagłówków, widoczna obwódka fokusu,
  przyciski z `aria-pressed`, opisy alternatywne zdjęć („Zdjęcie: …”, w galerii „… – zdjęcie 2 z 6”),
  miniatury na liście są dekoracyjne (`alt=""`, bo obok jest nazwa), komunikaty w `role="alert"` /
  `aria-live`.
- Strona 404 (także dla nieznanego miejsca), tytuł karty przeglądarki i opis dla każdego miejsca.
- Meta tagi Open Graph i Twitter (podgląd linku z obrazkiem `og-image.png` 1200×630; na Netlify adres
  obrazka jest uzupełniany automatycznie), ikona `apple-touch-icon.png`, `theme-color`, `robots.txt`.
- `netlify.toml`: długie cache dla plików z `/assets`, nagłówki `X-Content-Type-Options` i
  `Referrer-Policy`.
- Sprawdzone zrzutami ekranu: 360 px i 1280 px, brak poziomego przewijania.
- Przegląd kodu pod kątem wycieku klucza: brak klucza w repozytorium, historii git i zbudowanych
  plikach; `.env.local` jest ignorowany. Aplikacja bez klucza działa (lista, karty, ciekawostki,
  zdjęcia, link do Google Maps) – mapa pokazuje komunikat.

## Etap 8: Publikacja na Netlify ⏳ (czeka na kliknięcia właściciela)

**Zrobione**

- Instrukcja krok po kroku: [docs/NETLIFY.md](docs/NETLIFY.md) – klucz Google (włączenie Maps
  JavaScript API i Routes API, ograniczenia do adresów, limit zapytań, budżet z alertem, Map ID),
  import repozytorium na Netlify, zmienne `VITE_GOOGLE_MAPS_API_KEY` i `VITE_GOOGLE_MAP_ID`, nazwa
  strony, dopisanie `https://NAZWA.netlify.app/*` do ograniczeń klucza, lista kontrolna po publikacji i
  tabela typowych błędów Google.
- Netlify buduje na Node 24 (`NODE_VERSION` w `netlify.toml`, `.nvmrc`); React Router 8 wymaga Node
  ≥ 22.22.
- Sprawdzone: świeży klon repozytorium → `npm ci` → `npm run build` przechodzi (walidacja danych,
  TypeScript, Vite), adres obrazka Open Graph uzupełnia się z adresu strony.

**Nie zrobione (wymaga właściciela)**

- Założenie strony na Netlify i wpisanie kluczy – nie zakładam kont i nie wpisuję kluczy.
- Sprawdzenie mapy i tras pod adresem Netlify – do zrobienia według listy w docs/NETLIFY.md, część C.

## Etap 9: Design ✅

**Dwie propozycje kierunku** (właściciel poprosił o pracę bez pytania, więc wybrałem A; B można
wdrożyć zamiast niej):

- **A „Szlak” – wdrożony.** Świat papierowej mapy turystycznej. Ciepłe, papierowe tło (`#f7f4ee`),
  jeden akcent – zieleń lasów Roztocza (`#2f6b3a`), nagłówki szeryfowym krojem Newsreader, tekst
  krojem Instrument Sans. Znak rozpoznawczy: kategorie oznaczone jak szlaki PTTK
  (biały – kolor – biały). Paleta: papier `#f7f4ee`, karta `#fdfbf7`, tekst `#1f1b16` / `#5e554a`,
  akcent `#2f6b3a`; kolory kategorii: cegła `#b4532a`, śliwka `#8a4f7d`, łupek `#5b6470`, ochra
  `#b8860b`, Wisła `#2f6f9f`, mech `#3f7f3a`, ciemna czerwień `#9b2c2c`, turkus `#1f7a73`.
- **B „Kronika” – niewdrożona.** Archiwalny, książkowy charakter: szeryfowy krój także w tekście,
  sepia `#efe4d2`, atrament `#2b2118`, akcent czerwień laku `#8e2b22`, ciekawostki jak przypisy w
  książce, numerowane źródła. Bardziej „szkolny” i historyczny, mniej turystyczny.

**Zrobione (kierunek A)**

- Ekran startowy: duże zdjęcie rynku w Kazimierzu Dolnym (Wikimedia Commons, podpis z autorem i
  licencją), nagłówek „Lubelskie od Roztocza po Polesie”, krótki opis i dwa przyciski: „Przeglądaj
  miejsca” i „Pokaż na mapie”.
- Kroje z polskimi znakami: Instrument Sans (interfejs) i Newsreader (nagłówki), licencja SIL OFL,
  hostowane w aplikacji (`public/fonts`, bez zewnętrznych serwerów), przycięte do potrzebnych znaków
  i grubości – razem 63 kB.
- Znaczki szlaków przy kategoriach, filtrach (z liczbą miejsc) i na kartach; ponumerowane
  ciekawostki; spokojne przyciski i pola, jeden kolor akcentu.
- Tryb ciemny: automatycznie według ustawień systemu albo przełącznikiem w nagłówku (wybór jest
  zapamiętany, bez mignięcia jasnego ekranu). Mapa Google przełącza się na wersję ciemną razem z
  motywem.
- Styl mapy przez Map ID: instrukcja z gotowymi kolorami jasnymi i ciemnymi w
  [docs/NETLIFY.md](docs/NETLIFY.md), część D (ustawia się w Google Cloud, kod jest gotowy).
- Delikatne animacje: krótkie uniesienie treści przy wejściu na stronę, płynne zmiany kolorów przy
  najechaniu, lekkie wciśnięcie przycisków. Przy włączonym „ogranicz ruch” (`prefers-reduced-motion`)
  animacje są wyłączone.
- Nowy obrazek podglądu linku (`og-image.jpg`, ze zdjęciem i podpisem autora) i ikona.
- Galerie: pominięte pliki PNG (to prawie zawsze mapy i schematy, nie zdjęcia).

**Lighthouse po zmianie wyglądu (telefon)**

| Strona                  | Wydajność | Dostępność | Dobre praktyki | SEO |
| ----------------------- | --------- | ---------- | -------------- | --- |
| Strona główna           | 95        | 100        | 79             | 100 |
| Rynek Wielki w Zamościu | 94        | 100        | 79             | 100 |
| Rezerwat Szum           | 92        | 100        | 79             | 100 |
| Zamek Lubelski          | 94        | 100        | 79             | 100 |
| Grodzisko Czerwień      | 93        | 100        | 79             | 100 |
| Strona 404              | 99        | 100        | 100            | 100 |

Aby to osiągnąć: zdjęcia na telefonie maksymalnie 500 px, zdjęcie główne pobierane od razu (mały
skrypt w `index.html` z listą zdjęć, generowany przy budowaniu), przycięte kroje pisma, animacja
wejścia, która nie ukrywa treści.

## Etap 10: design z pliku `design/Lubelskie — przewodnik.html` ✅

Wygląd całej aplikacji przeniesiony z dostarczonego projektu (6 ekranów: 4 na telefon, 2 na
komputer). Zastępuje kierunek „Szlak” z etapu 9.

- **Kolory i kroje z projektu:** kremowe tło `#F5F0E6`, ciemna zieleń `#1F4A3F` (wybór, karty),
  terakota `#B5432A` (główne przyciski), nagłówki Fraunces, tekst Inter. Kroje przycięte do polskich
  znaków: razem 57 kB. Tryb ciemny zachowany, z kolorami dobranymi do nowej palety.
- **Nawigacja:** na telefonie dolny pasek „Odkrywaj / Mapa / Trasa”, na komputerze górne menu
  „Odkrywaj / Mapa i trasa”.
- **Strona główna:** nagłówek „Odkryj Lubelszczyznę”, wyszukiwarka, kategorie jako pigułki, powiat,
  „Polecamy” (telefon), „Ciekawostka dnia” (codziennie inna, zawsze z linkiem do źródła i miejsca),
  lista z ikonami kategorii (telefon) albo karty ze zdjęciami (komputer), pas „Wybierz miejsce,
  zobacz trasę”.
- **Karta miejsca:** duże zdjęcie z podpisem autora, zaokrąglony arkusz z treścią, ponumerowane
  ciekawostki w kolorze terakoty, galeria, przycisk „Wyznacz trasę” przyklejony na dole (telefon)
  albo w zielonej karcie obok (komputer).
- **Nowy ekran „Mapa i trasa”** (`/mapa`, `/mapa/:id`, `/trasa`, `/trasa/:id`): na komputerze
  lista · mapa · szczegóły, na telefonie mapa na cały ekran z wyszukiwarką i wysuwanym panelem.
  Pinezki jako kropki (wybrane miejsce większe, w terakocie), grupy jako zielone kółka z liczbą,
  trasa terakotowa z białym obrysem. Wynik trasy w zielonej karcie: czas, odległość, start i cel,
  przycisk „Rozpocznij nawigację” (otwiera Google Maps). Mapa nie jest już na stronie głównej ani na
  karcie miejsca – jest w jednym miejscu.

**Różnice względem projektu (świadome):**

- Zamiast 4 kategorii z projektu (Miasta, Przyroda, Historia) jest naszych 8, bo tak są opisane dane.
- Kafelki z liczbami (np. „1580 – rok założenia”) pominięte: nie mamy takich danych ze źródeł.
- Na liście miejsc nie ma czasu dojazdu („ok. 1 h 25 min”) – trzeba by pytać Google o 76 tras przy
  każdym wejściu (koszt). Czas pokazuje się po kliknięciu „Wyznacz trasę”.
- „Wybór redakcji” → „Polecamy”; „ciekawostki po drodze” → opis tego, co aplikacja naprawdę robi.
- Rysowana mapa z projektu zastąpiona prawdziwą mapą Google w tych samych kolorach pinezek.

**Lighthouse (telefon):** strona główna 96 / 100 / 79 / 100, karta miejsca 91 / 100 / 79 / 100,
mapa 98 / 100 / 100 / 100 (wydajność / dostępność / dobre praktyki / SEO).

## Co dalej (dla właściciela)

1. Założyć klucz Google i stronę na Netlify według [docs/NETLIFY.md](docs/NETLIFY.md).
2. Sprawdzić mapę i trasy pod adresem Netlify (lista kontrolna w części C).
3. Opcjonalnie ustawić styl mapy (część D).
4. Przed oddaniem pracy: przejrzeć ciekawostki z nauczycielką – każda ma link do źródła.
