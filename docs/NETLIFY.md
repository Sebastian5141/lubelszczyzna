# Publikacja na Netlify – krok po kroku

Ta instrukcja prowadzi od repozytorium na GitHubie do działającej strony z mapą i trasami.
Potrzebujesz: konta na GitHubie z dostępem do repozytorium `Sebastian5141/lubelszczyzna` oraz konta
Google (do klucza map).

## Część A: klucz Google Maps (jeśli jeszcze go nie masz)

1. Wejdź na https://console.cloud.google.com/ i zaloguj się kontem Google.
2. U góry kliknij listę projektów → **Nowy projekt** → nazwa np. `odkryj-lubelskie` → **Utwórz**.
3. Google Maps wymaga konta rozliczeniowego (podpiętej karty). Przy szkolnym ruchu mieścisz się w
   darmowych limitach, ale **ustaw budżet z alertem**: menu ☰ → **Płatności** → **Budżety i alerty**
   → **Utwórz budżet** → kwota np. 5 zł → alerty mailowe przy 50%, 90% i 100%.
4. Menu ☰ → **Interfejsy API i usługi** → **Biblioteka**. Wyszukaj i kliknij **Włącz** przy:
   - **Maps JavaScript API**,
   - **Routes API**.
5. Menu ☰ → **Interfejsy API i usługi** → **Dane logowania** → **Utwórz dane logowania** →
   **Klucz interfejsu API**. Skopiuj klucz (zaczyna się od `AIza…`).
6. Kliknij nazwę klucza i ustaw ograniczenia:
   - **Ograniczenia aplikacji** → **Witryny (strony odsyłające HTTP)** → dodaj:
     - `http://localhost:5173/*` (praca na komputerze),
     - `https://NAZWA.netlify.app/*` – **dopiszesz po części B**, gdy będziesz znać nazwę strony,
   - **Ograniczenia interfejsów API** → **Ogranicz klucz** → zaznacz **Maps JavaScript API** i
     **Routes API** → **Zapisz**.
7. (Zalecane) Ogranicz liczbę zapytań: **Interfejsy API i usługi** → **Routes API** → **Limity** →
   np. 500 zapytań dziennie. Wtedy nawet przy nadużyciu koszt nie urośnie.
8. **Map ID** (potrzebny do kolorowych pinezek): menu ☰ → **Google Maps Platform** → **Zarządzanie
   mapami** → **Utwórz identyfikator mapy** → nazwa `odkryj-lubelskie`, typ **JavaScript**, opcja
   **Wektorowa** → **Zapisz**. Skopiuj **Map ID**.

Na komputerze wpisz oba w pliku `.env.local` (skopiuj `.env.example`):

```
VITE_GOOGLE_MAPS_API_KEY=twój_klucz
VITE_GOOGLE_MAP_ID=twój_map_id
```

## Część B: Netlify

1. Wejdź na https://app.netlify.com/ i wybierz **Sign up / Log in with GitHub**.
2. Kliknij **Add new project** (albo **Add new site**) → **Import an existing project** →
   **GitHub**. Zezwól Netlify na dostęp do GitHuba, jeśli zapyta (możesz wybrać tylko repozytorium
   `lubelszczyzna`).
3. Wybierz repozytorium **lubelszczyzna**.
4. Ustawienia budowania Netlify odczyta z pliku `netlify.toml` – **nic nie zmieniaj**:
   - Build command: `npm run build`
   - Publish directory: `dist`
5. Kliknij **Add environment variables** (na tej samej stronie, przed publikacją) i dodaj dwie
   zmienne:
   - `VITE_GOOGLE_MAPS_API_KEY` = Twój klucz,
   - `VITE_GOOGLE_MAP_ID` = Twój Map ID.
6. Kliknij **Deploy**. Pierwsza publikacja trwa 1–2 minuty.
7. Nazwa strony: **Project configuration** (lub **Site configuration**) → **General** → **Change
   project name** → np. `odkryj-lubelskie`. Strona będzie pod adresem
   `https://odkryj-lubelskie.netlify.app` (jeśli nazwa jest zajęta, wybierz inną).
8. **Wróć do Google Cloud** (część A, punkt 6) i dopisz do ograniczeń klucza adres
   `https://NAZWA.netlify.app/*` z Twoją nazwą. Zmiana działa po kilku minutach.

Jeśli zmienne dodasz albo zmienisz później: **Project configuration** → **Environment variables**,
a potem **Deploys** → **Trigger deploy** → **Deploy project** (zmienne są wbudowywane podczas
budowania, więc bez nowej publikacji nic się nie zmieni).

Od teraz każdy `git push` na GitHuba automatycznie publikuje nową wersję.

## Część C: sprawdzenie po publikacji

Otwórz `https://NAZWA.netlify.app` i sprawdź:

- [ ] zakładka **Mapa** (na komputerze **Mapa i trasa**) pokazuje mapę z zielonymi kropkami, przy
      oddaleniu łączą się w kółka z liczbą,
- [ ] kliknięcie kropki pokazuje panel z nazwą miejsca i przyciskami **Szczegóły** i **Trasa**,
- [ ] adres `https://NAZWA.netlify.app/miejsce/zamosc-rynek-wielki` otwiera kartę (także po
      odświeżeniu strony – to sprawdza przekierowanie w `netlify.toml`),
- [ ] na karcie miejsca **Wyznacz trasę** → wybierz **Lublin** i **Samochód** → **Wyznacz trasę** →
      terakotowa linia na mapie, czas, odległość, kroki,
- [ ] **Komunikacja** z Lublina do Zamościa → numery linii i przesiadki,
- [ ] **Rower** do miejsca na wsi (np. Rezerwat Szum) → trasa albo czytelny komunikat,
- [ ] **Moja lokalizacja** na telefonie → przeglądarka pyta o zgodę,
- [ ] **Rozpocznij nawigację** otwiera Google Maps z tą samą trasą.

## Gdy mapa nie działa

Otwórz konsolę przeglądarki (F12 → Console) i poszukaj komunikatu Google:

| Komunikat                        | Co znaczy i co zrobić                                                             |
| -------------------------------- | --------------------------------------------------------------------------------- |
| `RefererNotAllowedMapError`      | adres strony nie jest dopisany do ograniczeń klucza (część A, punkt 6)            |
| `ApiNotActivatedMapError`        | nie włączono Maps JavaScript API (część A, punkt 4)                               |
| `InvalidKeyMapError`             | zły klucz w zmiennej `VITE_GOOGLE_MAPS_API_KEY` na Netlify                        |
| `BillingNotEnabledMapError`      | projekt nie ma konta rozliczeniowego (część A, punkt 3)                           |
| trasa: „błąd usługi Google”      | nie włączono **Routes API** albo klucz nie ma do niego dostępu                    |
| „Mapa jest chwilowo niedostępna” | Netlify nie ma zmiennej `VITE_GOOGLE_MAPS_API_KEY` albo nie było nowej publikacji |

## Część D: styl mapy dopasowany do aplikacji (opcjonalnie)

Wygląd mapy ustawia się w Google Cloud (Cloud-based map styling) i przypisuje do Map ID – w kodzie nic
nie trzeba zmieniać. Aplikacja sama przełącza mapę na wersję jasną lub ciemną razem z motywem.

1. Menu ☰ → **Google Maps Platform** → **Style map** → **Utwórz styl** → szablon **Standardowy**.
2. Ustaw kolory w stylu „papierowej mapy turystycznej” (jak w aplikacji):

   | Element                         | Kolor (jasny) | Kolor (ciemny) |
   | ------------------------------- | ------------- | -------------- |
   | Teren (Landscape)               | `#f1ece2`     | `#1f1d1a`      |
   | Lasy i parki (Natural → Parks)  | `#d6e3c9`     | `#24301f`      |
   | Woda (Water)                    | `#b9d3df`     | `#1d2a30`      |
   | Drogi (Road) – wypełnienie      | `#ffffff`     | `#34312c`      |
   | Etykiety (Labels) – tekst       | `#5e554a`     | `#b3ab9f`      |
   | Punkty POI (Points of interest) | ukryj         | ukryj          |

   Ukrycie punktów POI Google sprawia, że na mapie widać przede wszystkim nasze pinezki.

3. **Zapisz** i **Opublikuj** styl jasny. Tak samo utwórz styl ciemny.
4. **Zarządzanie mapami** → Twój Map ID → **Powiązane style**: wybierz styl jasny jako **Light** i
   ciemny jako **Dark** → **Zapisz**. Zmiana jest widoczna po kilku minutach i odświeżeniu strony.
