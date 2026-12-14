# Stromizna

Gra 3D o zjazdach rowerem górskim po losowo generowanych trasach (Three.js, działa w przeglądarce).

Zagraj: https://thenatoorat1.github.io/stromizna/

Aktualna wersja: patrz `CHANGELOG.md` (numer jest też w prawym dolnym rogu gry).

Sterowanie: A/D skręt, W pedałowanie, S wheelie (w locie przechył w tył), Ctrl hamulec, spacja przytrzymaj i puść = skok (im dłużej, tym wyżej), Q/E triki, C kamera, R od nowa, M menu.

## Prawdziwe mapy
Mapy z prawdziwych lokacji leżą w `assets/maps/*.json`, a nazwy trzeba dopisać do tablicy `MAPS` w `game.js`. Nowy plik GPX zamienia się w mapę poleceniem:

`python3 tools/bake_map.py slad.gpx assets/maps/nazwa.json "Las Chełmiecki: Nazwa trasy" [--reverse]` (`--reverse` odwraca kierunek, np. dla dojazdu pod górę)

Wysokości terenu pochodzą z kafelków Terrarium (AWS Open Data). Skrypt wymaga Pythona z `numpy` i `pillow` oraz dostępu do `elevation-tiles-prod.s3.amazonaws.com`.
