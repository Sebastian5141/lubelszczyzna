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

- Brak zdalnego repozytorium na GitHubie: commit zrobiony lokalnie, push czeka na adres repozytorium.

**Dalej:** etap 2, dane (schemat zod, skrypt `validate-data`, pierwsze 30 miejsc).
