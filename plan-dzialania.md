# Odkryj Lubelskie: plan działania

Aplikacja w przeglądarce dla każdego: dużo ciekawych miejsc z województwa lubelskiego (zabytki, cmentarze, przyroda, muzea, miejsca sakralne, ukryte i niedawno odkryte miejsca), ciekawostki o każdym z nich, podgląd zdjęć i trasa rysowana na mapie Google, z wyborem środka transportu. Hosting: Netlify. Design robimy na samym końcu.

## 1. Technologie (i dlaczego)

| Co               | Wybór                                                                         | Dlaczego                                                                                                                                                                                                                           |
| ---------------- | ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework        | **React + Vite + TypeScript**                                                 | Lubisz React. Vite to najprostszy i najszybszy sposób na aplikację, która działa w całości w przeglądarce. Next.js nie jest tu potrzebny, bo nie mamy serwera ani logowania. TypeScript pilnuje błędów, zanim trafią do aplikacji. |
| Mapa i trasa     | **Google Maps JavaScript API** przez bibliotekę **@vis.gl/react-google-maps** | To oficjalnie polecana przez Google biblioteka do Reacta. Trasa liczona jest nową klasą `Route` (Routes library), która zastępuje starszy `DirectionsService`. Obsługuje samochód, komunikację publiczną, pieszo i rower.          |
| Zdjęcia          | **Wikimedia Commons** (zdjęcia z Wikipedii)                                   | Darmowe, na wolnych licencjach, dużo zdjęć polskich zabytków. Zdjęcia z Google Places są płatne i mają gorsze warunki użycia.                                                                                                      |
| Dane o miejscach | Plik **places.json** w repozytorium                                           | Łatwo dopisać miejsce, łatwo sprawdzić, nie potrzeba bazy danych.                                                                                                                                                                  |
| Adresy podstron  | **React Router**                                                              | Każde miejsce ma własny link (np. `/miejsce/zamosc-rynek`), który można wysłać znajomym.                                                                                                                                           |
| Testy            | **Vitest**                                                                    | Sprawdza dane i obliczenia automatycznie.                                                                                                                                                                                          |
| Hosting          | **Netlify** podłączone do **GitHuba**                                         | Każda zmiana wrzucona na GitHuba sama publikuje nową wersję. Dzięki GitHubowi mogę też śledzić pracę Claude Code.                                                                                                                  |

## 2. Etapy pracy

Każdy etap kończy się działającą aplikacją, zapisem w GitHubie i krótkim podsumowaniem w pliku `PROGRESS.md`. Po każdym etapie sprawdzam zmiany i daję Ci znać, czy wszystko jest w porządku.

1. **Szkielet projektu.** Vite + React + TypeScript, struktura folderów, plik `netlify.toml`, plik `.env.example` na klucz Google, README po polsku.
2. **Dane.** Format danych, skrypt sprawdzający poprawność, a potem 60–80 miejsc z ciekawostkami i źródłami. Każda ciekawostka ma link do źródła. Wszystko, czego nie da się potwierdzić, jest oznaczone.
3. **Lista i karta miejsca.** Wyszukiwarka, filtry kategorii i powiatów, osobna strona dla każdego miejsca. Na razie bez mapy.
4. **Mapa Google.** Wszystkie miejsca na mapie, grupowanie pinezek przy oddaleniu, kliknięcie otwiera kartę.
5. **Trasa.** Punkt startu (Twoja lokalizacja, kliknięcie na mapie albo jedno z miast), wybór transportu (samochód, komunikacja, pieszo, rower), trasa narysowana na mapie, czas, odległość i kroki. Przycisk „Otwórz w Google Maps” jako zapas.
6. **Zdjęcia.** Lekki podgląd zdjęcia na karcie i galeria po wyborze trasy, z podpisem autora i licencji.
7. **Jakość.** Testy, wersja na telefon, dostępność, obsługa błędów (brak internetu, brak trasy, brak zgody na lokalizację), ochrona przed kosztami.
8. **Publikacja na Netlify.** Klucz Google w ustawieniach Netlify, a nie w kodzie. Klucz zablokowany tylko dla Twojej domeny.
9. **Design (na końcu).** Kolory, czcionki, logo, animacje, tryb ciemny, strona startowa.

## 3. Co musisz zrobić Ty

Tego nie może zrobić za Ciebie ani Claude Code, ani ja, bo wymaga Twoich kont i danych karty.

1. **Konto GitHub** (github.com). Darmowe.
2. **Konto Netlify** (netlify.com), najlepiej zaloguj się przez GitHuba. Darmowe.
3. **Google Cloud i klucz do map** (console.cloud.google.com):
   - Utwórz projekt, np. „odkryj-lubelskie”.
   - Podepnij konto rozliczeniowe. Google wymaga karty, nawet przy darmowym limicie. Jeśli nie masz własnej karty, poproś rodzica lub nauczycielkę.
   - Google daje co miesiąc darmowe użycie, do 10 000 wywołań na produkt w podstawowej kategorii. Na szkolny projekt to zwykle wystarcza z dużym zapasem, ale ustaw **alert budżetu** (np. 5 zł) w zakładce Billing → Budgets & alerts.
   - Włącz API: **Maps JavaScript API** i **Routes API**.
   - Utwórz **klucz API** (APIs & Services → Credentials). Ogranicz go: „Websites” z adresami `http://localhost:5173/*` i później `https://TWOJA-NAZWA.netlify.app/*`, a w „API restrictions” zaznacz tylko te dwa API.
   - Utwórz **Map ID** (Google Maps Platform → Map Management, typ JavaScript, wektorowy). Jest potrzebny do nowoczesnych pinezek.
   - Ustaw dzienne limity (Quotas) na rozsądne wartości, np. 500 tras dziennie. To dodatkowe zabezpieczenie przed kosztami.
4. **Claude Code.** Najprościej przez claude.ai/code w przeglądarce, z podłączonym GitHubem. Wklejasz prompt z pliku `prompt-claude-code.md`.
5. Klucz API i Map ID wpisujesz sam: lokalnie w pliku `.env.local`, a na Netlify w Site settings → Environment variables. **Nie wklejaj klucza do czatu ani do kodu.**

## 4. Jak będę monitorować pracę

Claude Code po każdym etapie robi commit na GitHubie i dopisuje podsumowanie do `PROGRESS.md`. Jak dasz mi znać, że repozytorium istnieje (podaj jego nazwę), podłączę je tutaj i będę po każdym etapie sprawdzać:

- czy aplikacja się buduje i testy przechodzą,
- czy ciekawostki mają źródła i nie ma zmyślonych faktów,
- czy klucz API nie trafił do kodu,
- czy etap zrobiono zgodnie z planem.

Uwagi będę zapisywać tutaj, a Ty wkleisz je Claude Code (albo, jeśli wolisz, mogę je od razu zapisać jako zadanie w repozytorium).

## 5. Ryzyka

- **Rower w Polsce:** Google nie wszędzie liczy trasy rowerowe. Jeśli trasy nie będzie, aplikacja pokaże komunikat i zaproponuje trasę pieszą.
- **Komunikacja publiczna:** na wsiach Google często nie ma rozkładów PKS. Wtedy też będzie komunikat.
- **„Ukryte, niedawno odkryte miejsca”:** to kategoria, w której najłatwiej o zmyślenia. Każde takie miejsce musi mieć źródło (artykuł, strona gminy, muzeum).
- **Koszty:** przy dużym ruchu darmowy limit może się skończyć. Alert budżetu i dzienne limity z punktu 3 to zabezpieczenie.
