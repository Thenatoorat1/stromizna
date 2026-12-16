# Multiplayer w Stromiźnie – notatka do przeniesienia (stan: wersja 0.34.3)

Bez własnego serwera gry. Połączenie to **WebRTC P2P** (DataChannel) z biblioteką **Trystero 0.22.0**. Serwery publiczne służą tylko do wymiany sygnalizacji (SDP/ICE). Wszystko jest w jednym pliku: **`mp.js`** (obiekt globalny `MP`, ładowany po `game.js`, `fauna.js`, `ui.js` w `index.html`).

## 1. Biblioteka i sposób ładowania
- `import('https://esm.run/trystero@0.22.0' + sub)` – dynamiczny import ES module z CDN (esm.run), **bez bundlera, bez npm**. `mp.js:37`.
- Wersja **przypięta do 0.22.0**: nowsze (0.27+) zmieniły API (`joinRoom`, `makeAction`, konfiguracja relayów) i nie działają z tym kodem.
- Sub-ścieżki to strategie: `''` (nostr, domyślna), `/torrent`, `/mqtt`.
- Każdy import ma limit 20 s (`Promise.race`), błąd jednej strategii nie przerywa pozostałych.

## 2. Sygnalizacja – 3 strategie naraz (`realTransport`, mp.js:31–46)
Tablica `SRC=[['torrent','/torrent'],['mqtt','/mqtt'],['nostr','']]`. Dla każdej wołane jest `joinRoom(config, 'stromizna-'+KOD)`, a wszystkie trzy działają **równolegle**. Wystarczy, że jeden kanał się połączy. Duplikaty wiadomości odrzucane są po numerze sekwencyjnym `q` (okno 300), każdy klient ma własne `ID` (8 znaków losowych) zamiast `selfId` z Trystero.
- Wysyłka: do każdego peera idzie przez pierwszy działający link (`for i in p.r`), a pozycje (`t==='p'`) tylko jednym kanałem (`break`); reszta wiadomości przez wszystkie kanały naraz (redundancja).
- Po `onPeerJoin` wysyłany jest pakiet `{k:'h'}` (handshake), potem gra wysyła `{t:'hi', n, hr, hf}` z profilem.
- Nie ustawiamy własnych `relayUrls` – używane są **domyślne relaye Trystero 0.22.0** (z `node_modules/trystero/src`):
  - torrent: `wss://tracker.webtorrent.dev`, `wss://tracker.openwebtorrent.com`, `wss://tracker.btorrent.xyz`, `wss://tracker.files.fm:7073/announce`
  - mqtt: `wss://test.mosquitto.org:8081/mqtt`, `wss://broker.emqx.io:8084/mqtt`, `wss://broker.hivemq.com:8884/mqtt`
  - nostr: 18 relayów, m.in. `wss://relay.damus.io`, `wss://nos.lol`, `wss://relay.verified-nostr.com`, `wss://yabu.me/v2` (Trystero losuje podzbiór, domyślnie 5)
- `appId` = `'thenatoorat1/stromizna'` (stała `APP`, mp.js:7), nazwa pokoju = `'stromizna-' + 5-znakowy kod`.

## 3. STUN / TURN
- Domyślne STUN w Trystero: `stun.l.google.com`, `stun1.l.google.com`, `stun2.l.google.com` (:19302) i `stun.cloudflare.com:3478`.
- Dodatkowo własna konfiguracja `turnConfig` (mp.js:21 i :33), przekazywana do `joinRoom`:
  - `turn:openrelay.metered.ca:80`, `turn:openrelay.metered.ca:443`, `turn:openrelay.metered.ca:443?transport=tcp`, `turns:openrelay.metered.ca:443?transport=tcp`
  - `username: 'openrelayproject'`, `credential: 'openrelayproject'` (publiczne darmowe dane Open Relay, nie sekret)
  - plus `stun:stun.cloudflare.com:3478` i `stun:stun1.l.google.com:19302`.
- TURN jest ważny: bez niego graczom za symetrycznym NAT / siecią komórkową często nie uda się połączyć. TURN po TCP/443 (`turns:`) przechodzi przez większość firewalli. Darmowy Open Relay bywa przeciążony, do poważniejszej gry warto mieć własny TURN (np. Cloudflare Calls TURN, metered.ca z kontem).

## 4. Kod pokoju i hasło
- Kod: 5 znaków z alfabetu `ABCDEFGHJKMNPQRSTUVWXYZ23456789` (bez I, L, O, 0, 1), `newCode()` mp.js:81, `CODE_CH` mp.js:7.
- Hasło (opcjonalne, ustawia host): przekazywane jako `password` do `joinRoom` (Trystero szyfruje nim SDP, bez hasła peer się nie połączy). Nigdy nie trafia do bazy – do Firestore idzie tylko flaga `locked`.
- Host to pierwszy w pokoju (`order[0]`), on wybiera trasę, limit graczy 2–6, tryb żyć i startuje odliczanie.

## 5. Logika łączenia, retry i timeouty (`enter`, mp.js:69–80)
1. Przycisk blokowany na czas łączenia; `connect()` → `realTransport` (jeśli żadna z 3 strategii się nie załaduje: komunikat „Nie udało się połączyć z serwerami sygnałowymi P2P…”).
2. Host: od razu `lobby`, publikuje pokój w Firestore.
3. Gość: wysyła `hi`, a co 1 s odświeża komunikat „Szukam pokoju KOD… N s (serwery: ile strategii działa)”. **Limit 45 s**, potem `resetRoom()`, komunikat o błędzie kodu/hasła i widoczny przycisk **„Spróbuj ponownie”** (`mpRetry`).
4. Gość ponawia `hi` co 2 s do hosta (aż dostanie `lobby`), dzięki czemu nie przegapi hosta, który dołączył do relaya później.
5. Host zamyka pokój → gość dostaje `onLeave` i wraca do menu.
6. Po starcie: gracze wysyłają `rdy`, host po wszystkich `rdy` (lub po 15 s) wysyła `cd` i startuje odliczanie 3-2-1 (`beginCD`, `cdT=3.2`).

## 6. Lista otwartych pokoi – Firebase Firestore (opcjonalna, NIE sygnalizacja)
- Projekt Firebase **`stromizna-58d82`**, kolekcja **`stromizna_rooms`**, REST API (`fetch`, bez SDK): `https://firestore.googleapis.com/v1/projects/stromizna-58d82/databases/(default)/documents` (mp.js:224–251; konfiguracja `window.HS_CFG` pochodzi z `ui.js:39`).
- Klucz Web API Firebase jest w `ui.js:39` (`HS_CFG.key`). To klucz publiczny z założenia (ochronę zapewniają reguły), więc **nie wklejam go tutaj** – weź z `ui.js` albo z konsoli Firebase.
- Dokument = kod pokoju (`PATCH .../stromizna_rooms/KOD`), pola: `code, hostName, map, players, max, locked, started, ts` (sekundy).
- Host: `pushRoom()` przy zmianach i heartbeat ~15 s; `DELETE` przy starcie wyścigu i wyjściu (`dropRoom`).
- Lista: `:runQuery` z filtrem `ts >= teraz-45 s`, `orderBy ts desc`, `limit 30`; pomijane `started`.
- Reguły: `docs/firestore.rules` (blok `match /stromizna_rooms/{id}`: `get` wolne, `list` do 50, create/update walidowane przez `okRoom` z `ts` ±120 s, delete wolne). Bez opublikowania reguł lista pokazuje „niedostępna”, ale ręczne wpisanie kodu działa.

## 7. Ruch w grze (do pełnego obrazu)
- Każdy klient symuluje tylko swój rower; inni to „duchy” (`mkGhost`) z interpolacją 110 ms.
- Snapshoty ~15 Hz (`HZ=15`) w kompaktowej tablicy (`KEYS` + `snapshot()`); kopniaki `kick` – atakujący sprawdza trafienie i wysyła je ofierze.
- Zwierzęta deterministyczne (`FAUNA.det`), żeby u wszystkich pojawiały się tak samo.

## 8. Co sprawdzić w drugiej grze, jeśli online działa gorzej
1. Czy używasz **jednej** strategii (zwykle domyślnej nostr) – tu są trzy naraz, to największa różnica w niezawodności.
2. Czy jest **TURN** (wariant z `turns:…:443?transport=tcp`) – bez niego sieci komórkowe i symetryczny NAT często się nie łączą.
3. Czy wersja Trystero jest przypięta (i zgodna z kodem) – `esm.run/trystero@0.22.0`.
4. Czy masz timeout i przycisk ponów, oraz ponawianie `hi` co 2 s u gościa.
5. Czy klienci mają unikalne `ID` i dedupe wiadomości po numerze (inaczej przy wielu strategiach każda wiadomość dojdzie wielokrotnie).
6. Czy `appId` i nazwa pokoju są identyczne po obu stronach.
7. Blokery reklam, VPN i firmowe firewalle często blokują `wss://` do trackerów i relayów nostr.
8. Mikro-uwaga: tryb testowy `?mpt=1` (BroadcastChannel, `testTransport`, mp.js:22) pozwala testować logikę bez internetu na kartach tej samej przeglądarki.
