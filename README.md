# Odkryj Lubelskie

Aplikacja w przeglądarce, która pokazuje najciekawsze miejsca województwa lubelskiego (zabytki, zamki,
cmentarze, miejsca sakralne, muzea, przyrodę, miejsca pamięci i miejsca ukryte), ciekawostki ze
źródłami, mapę Google i trasę dojazdu. Projekt na konkurs Chopin IT.

## Jak uruchomić na swoim komputerze

1. Zainstaluj [Node.js](https://nodejs.org/) (wersja 22.22 lub nowsza, najlepiej 24).
2. W folderze projektu wpisz w terminalu:

   ```bash
   npm install
   npm run dev
   ```

3. Otwórz w przeglądarce adres http://localhost:5173

Inne przydatne polecenia:

| Polecenie        | Co robi                                     |
| ---------------- | ------------------------------------------- |
| `npm run build`  | buduje wersję do publikacji (folder `dist`) |
| `npm test`       | uruchamia testy automatyczne                |
| `npm run lint`   | sprawdza kod pod kątem typowych błędów      |
| `npm run format` | porządkuje formatowanie kodu                |

## Klucz Google Maps

Aplikacja działa także bez klucza (lista miejsc i ciekawostki), ale mapa i trasy wymagają klucza.

1. Wejdź na https://console.cloud.google.com/ i utwórz projekt.
2. Włącz **Maps JavaScript API** i **Routes API**.
3. W zakładce „Klucze i dane logowania” utwórz klucz API. Ogranicz go:
   - do witryn: `http://localhost:5173/*` i `https://TWOJA-NAZWA.netlify.app/*`,
   - do interfejsów: Maps JavaScript API i Routes API.
4. W „Zarządzanie mapami” (Map Management) utwórz **Map ID** typu JavaScript (potrzebny do pinezek).
5. Skopiuj plik `.env.example` jako `.env.local` i wpisz w nim swoje wartości:

   ```
   VITE_GOOGLE_MAPS_API_KEY=twój_klucz
   VITE_GOOGLE_MAP_ID=twój_map_id
   ```

Uwaga: klucz do map Google działa w przeglądarce, więc każdy odwiedzający może go zobaczyć w kodzie
strony – tak działa każda mapa Google na stronach www. Dlatego **koniecznie** ogranicz klucz do
adresów swojej strony (punkt 3), wtedy nikt inny nie użyje go na swojej stronie.

**Nigdy nie wysyłaj pliku `.env.local` na GitHuba** (jest w `.gitignore`). Na Netlify te same
wartości wpisuje się w ustawieniach strony jako zmienne środowiskowe.

## Jak dodać miejsce

Miejsca są w pliku `src/data/places.json`. Każde miejsce ma m.in. nazwę,
kategorię, współrzędne, krótki opis i 3–5 ciekawostek. **Każda ciekawostka musi mieć link do
źródła.** Po dodaniu miejsca uruchom `npm run validate-data`, żeby sprawdzić, czy wszystko się
zgadza. Zdjęcie dodasz, wpisując nazwę pliku z Wikimedia Commons w `scripts/photo-sources.json`
i uruchamiając `npm run fetch-photos`.

## Publikacja

Strona jest publikowana na Netlify automatycznie po każdym wysłaniu zmian na GitHuba (ustawienia w
pliku `netlify.toml`). Instrukcja krok po kroku: [docs/NETLIFY.md](docs/NETLIFY.md).

## Technologie

Vite, React, TypeScript, React Router, Google Maps (`@vis.gl/react-google-maps`, klasa `Route`),
zod, Vitest. Kroje pisma: Inter i Fraunces (SIL Open Font License, `public/fonts`). Wygląd według pliku
`design/Lubelskie — przewodnik.html`.
