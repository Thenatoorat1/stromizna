# Osobna baza Hiscore dla Stromizny (Firebase)

1. Wejdź na https://console.firebase.google.com i kliknij „Dodaj projekt”. Nazwa np. `stromizna`. Google Analytics możesz wyłączyć.
2. W menu po lewej: Build, Firestore Database, „Utwórz bazę danych”. Wybierz **tryb produkcyjny** i region (np. `eur3` albo `europe-central2`).
3. Zakładka **Reguły**: wklej całą zawartość pliku `docs/firestore.rules` i kliknij Opublikuj.
4. Ustawienia projektu (ikona zębatki), karta Ogólne, sekcja „Twoje aplikacje”: kliknij ikonę aplikacji webowej `</>`, nadaj nazwę (np. `stromizna-web`), pomiń hosting. Skopiuj z pokazanej konfiguracji dwie wartości: `projectId` i `apiKey`.
5. Przekaż te dwie wartości w czacie. Wstawiam je w `HS_CFG` na początku bloku Hiscore w `ui.js`. Klucz webowy jest publiczny z założenia, bezpieczeństwo zapewniają reguły.
