# Historia wersji

Numer wersji jest w jednym miejscu: stała `VERSION` w `index.html`. Przy każdej aktualizacji podbijamy go i dopisujemy wpis tutaj. Widać go w grze w prawym dolnym rogu.

## 0.49.2
- Mruganie obrazu przy wywrotkach, skokach i trikach: automatyczna skala rozdzielczości reagowała na chwilowe spadki klatek właśnie wtedy i przestawiała bufor obrazu, co wyglądało jak mrugnięcie lub skok ostrości (najmocniej na iPhonie). Teraz nie zmienia skali w locie ani podczas wywrotki, czeka na dwie wolne sekundy z rzędu, a po trzech obniżeniach już nie wraca w górę.

## 0.49.1
- Koła: szerokość opony i obręczy skalowała się wzdłuż kierunku jazdy, więc przy szerszych oponach (Grip DH, Trailmaster, Złote Enduro) opona robiła się owalna i nie pasowała do obręczy. Teraz zmienia się tylko szerokość, koła zostają okrągłe i współosiowe.

## 0.49.0
- Trzy nowe ramy 3D wzorowane na rowerach ze zdjęć (wymyślone nazwy, bez logo): Kornik Trail 29 (szara z czerwonym tylnym trójkątem), Orlik Freeride (musztardowa, pionowy amortyzator ze zbiornikiem) i Halny Bike Park (czarna z żółtymi łącznikami i sprężyną). Wybór w zakładce Rama.
- Dwa nowe widelce 3D: Skałka 140 (jedna korona, srebrne golenie) i Titan 200 DH (dwie korony, złote rury nośne). Wybór w zakładce Części, Widelec.
- Rama dopasowuje się jednocześnie do główki i do tylnej osi (obrót i osobne skale wzdłuż i w górę), więc tylny trójkąt trafia w koło. Widelec ma osobną wysokość klamry i miejsce przecięcia.

## 0.48.2
- Koła: obręcz dosunięta do opony (koniec szczeliny), grubsze, wyraźne szprychy, rotor hamulca z otworami zamiast jasnego dysku, krótsza piasta, klocki bieżnika nie wchodzą już w bok opony.
- Widelce 3D były dwa razy za szerokie i rozstawione szerzej niż koło. Teraz golenie stoją po obu stronach koła, na osi.

## 0.48.1
- Koła wyglądają jak rowerowe: cienkie opony (zamiast grubych, motocyklowych), większa obręcz, drobniejszy bieżnik i cienkie szprychy narysowane od zera (wcześniej było zdjęcie koła od motocykla z tarczą).
- Rowerzysta siedzi bardziej wyprostowany: wyżej plecy i głowa, lekko ugięte ręce na kierownicy (wzór: płaska ilustracja z boku). Przy przyspieszaniu i hamowaniu nadal się chowa.

## 0.48.0
- Widelce jako modele 3D (Magnific): Spire 200 (złote golenie), Trailer 150 (czarny) i Rakieta XC (srebrny). Górna część zostaje w ramie, dolne golenie pracują razem z kołem.
- Siodła jako modele 3D: Race 120 (czarne z czerwonym pasem), Comfort Trail (brązowe skórzane) i Enduro Pro (grafitowe z pomarańczowym pasem). Seryjne i Gravity zostają z kodu.

## 0.47.1
- Siodło Race 120 (Wicher) jest teraz modelem 3D (Magnific): czarne z czerwonym pasem, dopasowane do sztycy. Pozostałe siodła nadal z kodu.
- Ochraniacze: paski na kolanach, łokciach, goleniach i barkach (od poziomu 2).

## 0.47.0
- Podgląd w kreatorze wyśrodkowany w wolnym obszarze nad menu: gra mierzy prawdziwą wysokość (lub szerokość, na poziomie i na komputerze) panelu i ustawia kamerę tak, żeby wybrany element mieścił się cały w tym, co zostaje widoczne. Kask jest większy i wyżej, a każda zakładka ma własne oddalenie.
- Nowe ramy 3D (Magnific): DH Spire (grafit z turkusem), Endurak Z (surowe aluminium z pomarańczowym tyłem) i Trail XC Lekka (biała z niebieskim). Wybór w zakładce Rama; rama dopasowuje się do suportu, główki i tylnej osi, a tylny trójkąt jest częścią modelu. Domyślna czerwona rama zostaje.
- Gogle mają połysk, szkło nie jest już płaskim ciemnym blokiem.
- Zimowe listowie: nie ma już regularnej siatki białych kropek (to ona dawała pasy i moiré na telefonie) ani prawie białych plam.
- Kamera orbituje bliżej osi trasy, więc nie wchodzi w krzaki przy drodze.

## 0.46.1
- Paski na koronach drzew: karty listowia przestały odbierać cienie (własny cień nakładał się na nie w prążki). Dalej rzucają cień na ziemię i rower. Nie umiałem odtworzyć prążków w przeglądarce na komputerze, więc daj znać, czy zniknęły na telefonie.

## 0.46.0
- Buty jako prawdziwe modele 3D (Magnific): płaskie trail, zatrzaskowe XC, wysokie enduro i szosowe. Wybierasz je w kreatorze, w zakładce Ochrona, sekcja Buty; kamera pokazuje wtedy stopy. Model wczytuje się dopiero po wyborze, a po założeniu wycina się but narysowany na rowerzyście i nowy dopasowuje się do stopy i obraca się razem z nią.

## 0.45.2
- Płyta ochraniacza klatki jest wygięta wokół tułowia i przylega do piersi (z przodu i z tyłu) zamiast płaskiej tablicy.
- Części roweru różnią się też kształtem: szerokość opon i obręczy (od wąskich XC do szerokich zjazdowych), grubość siodła, rozmiar zacisków hamulców i grubość pedałów (cienkie płaskie kontra grubsze zatrzaskowe).

## 0.45.1
- Płyta ochraniacza na klatce wyżej, na wysokości piersi zamiast brzucha. Ochraniacze łokci, kolan i piszczeli sprawdzone pod kątem nakładania się z tymi z modelu rowerzysty: nie przenikają się.

## 0.45.0
- Kreator ma dwie nowe zakładki. **Części** (widelec, amortyzator, hamulce, koła i opony, siodełko i chwyty, pedały): każda część ma kilka wariantów wymyślonych producentów (Halny, Kornik, Wicher, Orlik, Stromizna) z opisem sportu (zjazd, enduro, trail, XC / szosa) i stylu jazdy, a filtr „Sport” zawęża listę. Wybór zmienia wygląd roweru (kolor goleni, sprężyny, obręczy, zacisków, siodła, chwytów, rozmiar tarcz hamulcowych i pedałów) i ustawia suwaki w kroku „Rower”, więc wpływa też na jazdę. **Ochrona**: klatka i plecy, ramiona, łokcie, kolana i piszczele w trzech rodzajach (lekkie, enduro, zjazd) z gotowymi zestawami i kolorem.
- Każdy wybór ma swoje ujęcie kamery. Kamera krąży teraz łukiem wokół wybranej części, więc nie wchodzi już w rowerzystę.
- Twarz pod kaskiem: włosy kończą się nad oczami, widać czoło i skórę zamiast brązowej czapki.
- Buty to wciąż model z tekstury rowerzysty. Osobne modele butów i kół wymagają generowania w Magnific.

## 0.44.1
- Gogle w full-face: zamiast płaskiego ciemnego pudełka wystającego z boku kasku to teraz wąska, zakrzywiona ramka ze szkłem w otworze na oczy, z paskiem wokół kopuły. Kolor szkła nadal wybierasz w kreatorze.

## 0.44.0
- Kreator z podglądem zbliżenia: kamera sama podjeżdża do wybranego elementu i wolno wokół niego krąży. Kask (model, kolor, wzór, gogle) pokazuje głowę, koszulka tułów, spodnie nogi, akcenty ręce, zakładka Rama cały rower. W kroku „Rower” suwaki mają własne ujęcia: opony (koło), hamulce (klamki i tarcza), widelec, amortyzator, rama i przełożenie (napęd).
- Wybór szkła gogli nie chowa się już pod przyciskami na telefonie (wyższy obszar przewijania).
- Kolejne etapy (części roweru i ochraniacze jako osobne wybierane elementy, producenci i style jazdy) dojdą osobno.

## 0.43.0
- Kaski to teraz prawdziwe modele 3D (assets/helmets/*.glb, wygenerowane w Magnific z Twoich zdjęć jako wzoru): full-face zjazdowy, enduro z odpinaną szczęką, MTB z daszkiem, szosowy i miejski. Wczytują się raz, są dopasowywane do głowy, a kolor kasku i wzór (pazury, pasy, szachownica, fale) liczy shader na ich teksturze, więc kreator działa jak wcześniej. Gogle (kolor szkła) ma full-face; paski pod brodą mają kaski otwarte. Zanim model się wczyta, widać wcześniejszy kask z kodu, który zostaje też jako zapas.

## 0.42.0
- Atmosfera: smugi światła przez korony drzew (półprzezroczyste, pulsujące karty ułożone wzdłuż kierunku słońca) i niska mgła przy ziemi (miękkie, spłaszczone sprite'y wzdłuż trasy). Elementy są recyklowane w miarę jazdy, więc koszt jest stały. Wyłączone w trybie niskim i przy śniegu, na telefonie jest ich mniej (5 smug i 7 kęp mgły zamiast 9 i 13).
- Karta wyniku: po zjeździe przycisk „Udostępnij wynik” robi obrazek 1080×1350 z kadrem z końca zjazdu, nazwą trasy, czasem, punktami, życiami i najlepszym trikiem. Na telefonie otwiera systemowe udostępnianie, a gdzie go nie ma, pobiera plik PNG i kopiuje opis ze linkiem do schowka.
- Wydajność: pozycja rowerzysty i IK nóg i rąk (kilkadziesiąt wektorów na klatkę na każdego kolarza) liczą się teraz na wstępnie przydzielonej puli wektorów zamiast nowych obiektów, więc odśmiecanie pamięci mniej przycina na telefonach.

## 0.41.0
- Nowy model rowerzysty (Magnific, Tripo P2, szczegółowa tekstura, szkielet): realistyczne proporcje, rękawice, ochraniacze łokci i kolan, koszulka z szwami i paskami, buty. Zastępuje poprzedni, kanciasty model.
- Sterowanie kośćmi dostosowane do nowego szkieletu (kręgosłup, ramiona, pięć palców na każdej dłoni z kciukiem). Kaski i stroje z kreatora działają bez zmian: kask jest przypięty do kości głowy (wycinana jest wypalona głowa), a strój to nadal przekolorowanie tekstury (żółć = koszulka, granat = spodnie, turkus = akcenty).
- Stały zestaw ustawień kasku (`GEAR_HX/HY/HS`) dopasowany do mniejszej głowy nowego modelu.

## 0.40.0
- Rower: odbicia otoczenia (mapa nieba liczona raz) na lakierze, aluminium i karbonie, więc rama, widelec i felgi błyszczą jak prawdziwy metal i lakier zamiast płaskiego plastiku. Nowe detale: wyprofilowane siodło z szynami, mostek, manetki z pierścieniami blokującymi, dźwignie hamulców, osłona zębatki.
- Otoczenie: pyłki i drobinki unoszące się w świetle wokół kamery (wyłączone w trybie niskim i przy śniegu, na telefonie mniej cząstek), miękkie chmury na niebie w losowych górach.

## 0.39.2
- Daszki kasków wyglądają jak daszek czapki z daszkiem: wysunięte do przodu z czoła, zaokrąglone z przodu i wygięte w dół na boki (poprzednia wersja owijała skorupę).

## 0.39.1
- Daszki kasków są zagięte wzdłuż kształtu skorupy: otaczają czoło łukiem i opadają po bokach, zamiast być płaską płytką.

## 0.39.0
- Kaski przerobione od nowa na wzór prawdziwych typów: Full-face zjazdowy (daszek, szczęka z kratką, gogle na oczach), Enduro z odpinaną szczęką (duży daszek, zawiasy po bokach, wentylacja), MTB z daszkiem (długie szczeliny wentylacyjne, odsłonięte uszy, osłonięty tył głowy), Szosowy (niski, opływowy, zbiegające się otwory) i Miejski (gładka skorupa, krótki daszek, tylna lampka). Skorupy mają grubość z wyściółką, otwory wentylacyjne ułożone na powierzchni, paski pod brodą i daszki z ciemnym spodem. Kolory, wzory i kreator bez zmian; kolor „szyby” to teraz gogle (full-face) albo spód daszka. Stare zapisy z indeksem kasku zostają ważne (zmienia się tylko wygląd).
## 0.38.2
- Pod numerem wersji w prawym dolnym rogu jest pomarańczowy pasek, który płynnie zanika ku lewej stronie.

## 0.38.1
- Telefon (pion): kreator Kask / Strój / Rama jest teraz zwarty, rowerzysta w tle zostaje widoczny, a opcje przewijają się w osobnym polu. Gdy przeglądarka (np. Safari) trzyma starą stronę `index.html` razem z nowym kodem, gra raz sama przeładowuje się z nowym adresem, zamiast pokazać puste nagłówki.

## 0.38.0
- Kreator postaci: krok 2 to teraz „Kask, strój i kolory” z zakładkami Kask / Strój / Rama. Zmiany widać od razu na rowerzyście w tle, wybór zapisuje się w `SV.gear` (same indeksy).
- Kaski: pięć nowych modeli 3D przypinanych do kości głowy (Full-face Klasyk, Full-face z daszkiem, Enduro otwarty z daszkiem i goglami, Półskorupa, Retro jet z goglami), każdy w 12 kolorach, z 5 wzorami (pazury, pasy, szachownica, fale, gładki) i 6 kolorami szyby lub gogli. Wszystkie projekty własne, bez logo marek. Wypalona w modelu głowa z kaskiem jest wycinana (zostaje szyja), a pod kaskiem jest prosta głowa, widoczna w kaskach otwartych.
- Stroje: koszulkę, spodnie i akcenty przekolorowuje shader na oryginalnej teksturze (zachowuje cieniowanie i fałdy), do wyboru 12 kolorów lub oryginał, plus 9 gotowych zestawów. Stary wybór odcienia stroju zastąpiony; `SV.hr` jest wyliczany z koloru koszulki, więc lobby i minimapa multiplayer działają jak dotąd.
- Multiplayer: profil gracza niesie wybór kasku i stroju (pole `g`, ignorowane przez starsze wersje), duchy mają ten sam kask i strój; przy konflikcie kolorów koszulki duch dostaje inny odcień.
- Nowy plik `gear.js` z katalogami `HELMETS`, `GEAR_PAL`, `HEL_PATTERNS`, `HEL_VISORS`, `OUTFITS`. Nowy kask lub zestaw to jeden wpis w katalogu (nowy kształt: gałąź w `buildHelmet`).
## 0.37.2
- Wydajność: instancje terenu (drzewa, skały, trawa, kamyki) mają teraz obliczoną bryłę ograniczającą, więc karta graficzna pomija całe fragmenty trasy poza kadrem kamery i poza mapą cieni (wcześniej rysowało się i rzucało cień wszystko w zasięgu ok. 250 m).
- Drobne kamyki mają 20 zamiast 80 trójkątów (ok. 100 tys. trójkątów mniej na klatkę). Łącznie ok. 22% mniej trójkątów w scenie leśnej, a w pomiarze zasięg cieni z ok. 613 tys. do ok. 476 tys. trójkątów.
- Adaptacyjna rozdzielczość: jeśli w czasie jazdy gra spada poniżej ok. 45 klatek/s, skala renderu zmniejsza się stopniowo (minimum 60%), a gdy jest zapas, wraca powoli do pełnej. Działa we wszystkich trybach jakości.

## 0.37.1
- Zima: poprawka przepalenia sceny na telefonie. Śnieg był zbyt jasny przy mocnym oświetleniu (wszystko wychodziło białe, artefakty na ziemi). Ściemniona biel śniegu, drzew i skał oraz słabsze światło zimowe, więc widać fakturę i cienie.
- Mniejsza mgła zimą (dalej i rzadsza), mniej płatków śniegu (zwłaszcza na telefonie, gdzie jeszcze o 40% mniej) i mniejsze, bardziej przezroczyste, żeby jazda była płynna.

## 0.37.0
- Zima: każda z 6 tras ma trzy zimowe warianty wg opadu: lekki (ok. 14 cm śniegu), średni (38 cm) i zawieje (75 cm). W menu tras nad listą jest przełącznik Lato / Lekki opad / Średni opad / Zawieje (zapamiętywany); to ta sama mapa, tylko z zimą. Każdy wariant to osobny wpis `MAPS` (id trasy + `-zima1..3`), więc ma własny Hiscore i działa w multiplayerze (wybór w liście tras hosta).
- Śnieg w terenie: pokrywa poza szlakiem ma pełną głębokość, a na szlaku jest ubity (ok. 30%), wzdłuż trasy zaspy. Podłoże, drzewa (śnieg na świerkach, bukach), skały, góry, niebo, mgła (gęstsza przy zawiejach), padający śnieg (ilość i wiatr zależą od opadu), biały pył spod kół i jaśniejsze ślady opon. Niedźwiedzie śpią zimą (zamiast nich sarny na znakach), trawy i kamyki ukryte pod śniegiem.
- Fizyka: opór śniegu rośnie z głębokością, mniej przyczepności i dłuższe hamowanie, nos słabiej skręca w głębokim śniegu, rowerek ślizga się bokiem (kąt tyłu widać też w multiplayerze), ślizg na hamulcu wchodzi od niższej prędkości. W głębokim śniegu poza szlakiem rower grzęźnie (prędkość spada prawie do zera, komunikat, przycisk T wraca na trasę). Rower zapada się w śnieg, lądowanie po skoku jest miększe.
- Reguły Firestore (`docs/firestore.rules`) mają 18 nowych kolekcji `stromizna_<trasa>_zima1..3`: trzeba je ponownie opublikować w konsoli Firebase, żeby działał globalny Hiscore zimowych tras.

## 0.36.0
- Silnik: Three.js r128 -> r187 (WebGL2). Biblioteka jest teraz w repozytorium (`lib/three-fx.js`, zwykły skrypt z globalnym `THREE`, razem z GLTFLoaderem i postprocessingiem), więc gra nie zależy już od CDN. Paczkę buduje `tools/build-three.sh` (esbuild). Wygląd sceny zachowany jak w r128: wyłączone zarządzanie kolorami, wyjście liniowe, światła przemnożone przez π (zastępuje dawny tryb legacy); poprawiony własny shader podłoża (`vMapUv`, `tbn`) i tekstury próbkowane ręcznie bez dekodowania sRGB.
- Grafika w Ustawieniach ma teraz 3 poziomy: niska (szybsza, mapa cieni 1024, pikselowanie 1), wysoka (jak dotąd) i ultra. Ultra dodaje bloom (poświata jasnych miejsc), SSAO w wersji GTAO (przyciemnienie w załamaniach i przy podstawach, bez kart roślin i nieba), miększe cienie (szerszy promień próbkowania PCF) oraz MSAA 4x w buforze postprocessingu; w menu głównym bloom jest wyłączony. Domyślnie nadal „wysoka”, żeby telefony działały płynnie, a ciężkie efekty są opcjonalne.

## 0.35.0
- Podłoże: sypka nawierzchnia zamiast płaskiej tekstury. Nowa proceduralna tekstura sypkości (kamyki, igły, liście, grudki) z własną mapą normalnych, nakładana w shaderze na trasę i poboczy (siła zależy od nawierzchni: żwir mocniej, ziemia słabiej, blednie z odległością), dwie skale mapy normalnych, ciemniejsze szczeliny. Siatka terenu ma drobne nierówności i niskie wały po bokach koleiny (tylko wizualnie), na trasie leży więcej trójwymiarowych kamyków i patyków. Wszystko w jednej teksturze 512 px i instancjach, bez nowych plików.
- Zwierzęta animowane: sarna biegnie galopem na dwóch fazach (wyciągnięta i zebrana) z łukiem skoku i pochyleniem; niedźwiedź idzie na dwóch fazach kroku z kołysaniem, a z prawdopodobieństwem 70% (losowanie z ziarna znaku, więc takie samo w multiplayerze) zatrzymuje się na trasie, staje przodem do gracza i patrzy 2-4 s, po czym idzie dalej szybciej. Cały czas jest przeszkodą (zderzenie = wywrotka). Nowe obrazy (Magnific, po pobraniu skasowane z Magnific i kosza): `assets/fauna/deer_run2.png`, `bear2.png`, `bear_look.png`.
- Ślizg na hamulcu: przytrzymany hamulec przy prędkości powyżej ok. 20 km/h blokuje tylne koło (przestaje się kręcić), tył rowerka wychodzi na bok w stronę skrętu, mniejsza przyczepność, ale kierownica skręca nosem skuteczniej, więc ślizgiem da się sterować, a puszczenie hamulca wraca do normalnej jazdy. Pył, kamyki i grubszy ślad opony z tylnego koła, głośniejszy szur żwiru. Ślizg widać też u innych graczy w multiplayerze (dwa nowe pola w paczce pozycji, na końcu, więc zgodne wstecz).
- Amortyzatory: większy skok widelca (30 cm) i tylnego zawieszenia, miększe sprężyny z widocznym odbiciem, silniejsze dobicie przy lądowaniu po skoku (zależne od siły uderzenia) i na nierównościach.

## 0.34.3
- Ekran Credits: zostały tylko „Pomysł i projekt: Puppet Master” i „Kod: Klaudiusz” (oraz numer wersji).

## 0.34.2
- Mącicielka 2 przebakowana pod jezdność (stara Mącicielka bez zmian). Surowe punkty GPX dawały skoki kierunku do 41° na metr i skoki nachylenia, przez co autopilot zjeżdżał w las, a „bankowanie” zakrętów na krawędziach trasy zamieniało się w ścianę 1,5 m (stąd „wybijanie w kosmos”). Teraz lekkie wygładzenie: punkty σ 2 m, kierunek σ 4 m, limit kąta względem osi miękko ±66° (było twarde 83°), wysokości mediana 21 plus σ 5 m, bez wygładzania spadku. Długość w grze 1420 m, spadek 125 m. `tools/bake_map.py` ma parametry `--sxy --sth --phi --sz --scx`.

## 0.34.1
- Multiplayer: w trybie obserwatora (po utracie żyć lub po mecie) jest przycisk „☰ Wyjdź” (oraz Esc) z potwierdzeniem drugim kliknięciem; wychodzi do menu głównego i opuszcza pokój.

## 0.34.0
- Losowa góra Kanion: zamiast zwierząt spadają skały. Przy trasie stoją znaki „UWAGA! Spadające skały”, przed zdarzeniem mruga trójkąt ostrzegawczy z komunikatem i słychać dźwięk osuwiska (`assets/audio/rockfall.mp3`, Magnific). Po chwili z zboczy spada i toczy się 3-5 głazów na trasę; trafienie = wywrotka i utrata życia, uderzenia wzbijają pył. Ptaków w kanionie nie ma. Skały są deterministyczne w multiplayerze (ten sam los z ziarna znaku), a w lesie nic się nie zmienia.
- Multiplayer: opis pod tabelą wyników zależy od trybu („plus 10 s za życie” tylko w trybie z życiami; bez żyć „czas zjazdu, bez kar”). W trybie bez żyć kary czasowej nie było w obliczeniach, ale opis ją sugerował.

## 0.33.0
- Nowa trasa Rabka Trails: „Mącicielka 2” (menu Rabka-Zdrój, Krzywoń). Zbake'owana z GPX z mapy.com w trybie `--exact` (nowa opcja `tools/bake_map.py`): bez wygładzania punktów, bez filtra medianowego i wygładzania wysokości, bez ograniczenia podjazdów. Wysokości z pola `ele` GPX, kąty zakrętów z oryginalnego śladu; resampling tylko do kroku 1 m (interpolacja liniowa między punktami GPX), a oś gry wymaga twardego limitu kąta ±83° względem osi zjazdu. Dotychczasowa Mącicielka bez zmian.
- Reguły `docs/firestore.rules`: dopisana kolekcja wyników `stromizna_macicielka_2` (do ponownego opublikowania w konsoli, żeby działał globalny Hiscore tej trasy).

## 0.32.0
- Multiplayer: host ustawia limit graczy od 2 do 6 (domyślnie 4). Duchy o zbliżonym kolorze stroju dostają automatycznie przesunięty odcień, a kropki na minimapie mają ten sam kolor co rower. Duchy dalej niż 220 m są ukrywane (wydajność).
- Pokój z hasłem: opcjonalne hasło przy „Utwórz pokój” (szyfruje sygnalizację Trystero, bez hasła nie da się wejść), przy „Dołącz” wpisuje się hasło pokoju z kłódką.
- Lista otwartych pokoi na ekranie Multiplayer (host, trasa, liczba graczy/limit, kłódka), odświeżana co 5 s, klik wchodzi do pokoju; ręczne wpisanie kodu nadal działa. Lista korzysta z Firestore (kolekcja `stromizna_rooms`, heartbeat hosta co 15 s, pokoje starsze niż 45 s ukryte, usuwane po starcie wyścigu lub wyjściu hosta). Hasła nie trafiają do bazy, tylko flaga „locked”.
- `docs/firestore.rules`: nowe reguły kolekcji `stromizna_rooms` (do wklejenia w całości w konsoli Firebase).

## 0.31.0
- Multiplayer: gracz, który dojechał na metę, też dostaje kamerę obserwatora (◀ ▶ lub A/D zmieniają obserwowanego), aż wszyscy skończą, wtedy tabela wyników.
- Klawisz R (restart) jest wyłączony w multiplayerze.
- Minimapa pokazuje pozycje innych graczy (kropki w kolorze stroju z inicjałem).
- Nazwy graczy nad rowerami: mniejsza czcionka i półprzezroczyste.
- Zwierzęta: więcej znaków, zwierzę pojawia się 22-50 m za znakiem (wcześniej 40-90), prawie zawsze wbiega na trasę, sprite większy o 25%, częstsze spawnowanie także w solo. Losy nadal takie same u wszystkich graczy.
- Łączenie: sygnalizacja równolegle przez trzy sieci (torrent, MQTT, Nostr) z odrzucaniem duplikatów, dodatkowe serwery STUN/TURN, cykliczne ponawianie zgłoszenia gościa, licznik oczekiwania do 45 s, komunikat błędu i przycisk „Spróbuj ponownie”, w lobby widać liczbę działających serwerów sygnałowych.

## 0.30.0
- Multiplayer: opcje pokoju ustawiane przez hosta w lobby i widoczne dla wszystkich: „Z życiami” (3 życia, po utracie wszystkich odpadasz) albo „Bez żyć” (wywrotka tylko kosztuje czas i cofa na trasę, bez eliminacji, bez kary 10 s).
- Gracz, który stracił życia, przełącza się na kamerę obserwatora na żyjącego przeciwnika; strzałki lewo/prawo (A/D) albo przyciski ◀ ▶ z nazwą zmieniają obserwowanego. Gdy nikt już nie jedzie, wszyscy widzą tabelę wyników (odpadnięci na końcu, w kolejności odpadnięcia).
- Kopniak dodatkowo spowalnia trafionego (lekki, krótki spadek prędkości, bez zatrzymania).

## 0.29.1
- Multiplayer: biblioteka sieciowa Trystero przypięta do wersji 0.22.0 (nowsze wersje zmieniły API i nie zadziałałyby).

## 0.29.0
- Multiplayer online dla do 3 graczy, bez konta i bez serwera (połączenia P2P przez Trystero). W menu głównym nowy przycisk „Multiplayer”: „Utwórz pokój” daje 5-znakowy kod, reszta wpisuje kod i „Dołącz”.
- Lobby z listą graczy (nazwa i kolory z kreatora), host wybiera trasę (losowa góra, Kanion albo prawdziwa mapa) i startuje wyścig. Po wczytaniu trasy u wszystkich odliczanie 3-2-1 i wspólny start z pól obok siebie.
- Pozostali gracze to „duchy” w ich kolorach z imieniem nad rowerem, płynnie interpolowane (15 aktualizacji na sekundę). Lista pozycji na ekranie, na końcu tabela wyników (czas plus 10 s za utracone życie), „Wróć do pokoju” na rewanż.
- Kopniaki: Z = w lewo, X = w prawo (na telefonie przyciski „◀ Kop” i „Kop ▶” po lewej). Trafiony rowerzysta jest zepchnięty w bok, a w zakręcie lub w powietrzu wywraca się (traci życie). Odnowienie 1,2 s, po trafieniu krótka nietykalność.
- Zderzenia rowerów: gracze odpychają się od siebie, a z tyłu nie da się przejechać przez poprzednika.
- Zwierzęta przy znakach są takie same dla wszystkich graczy (ten sam los z ziarna trasy). Wyścigi online nie zapisują się do Hiscore.
- W trybie online pauza nie zatrzymuje wyścigu (ten sam rower dalej jedzie), jest tylko „Wznów” i „Menu główne”.
- Techniczne: nowy plik `mp.js`, rysowanie roweru wydzielone do `poseBike`, animacja kopniaka w `pose`.

## 0.28.0
- Nowy przycisk „Nauka trików” w menu głównym: lista wszystkich trików (skok, wheelie, salto, spin, whip, bez rąk, Superman, can-can, tabletop, lądowanie i bonusy) z punktami, opisem sterowania (klawiatura albo przyciski na telefonie), momentem wykonania i ostrzeżeniami. Rowerzysta pokazuje wybrany trik w pętli na tle sceny.
- „Spróbuj”: trening na stałej górze z hopką, bez utraty żyć i bez zapisu wyniku; „Zakończ trening” wraca do listy.

## 0.27.5
- Kłody i powalone pnie na trasach Rabka Trails są twardą przeszkodą (kolizja po kształcie kłody, uderzenie z większą prędkością = wywrotka „Kłoda!”, przez niskie można przeskoczyć). Kłoda nigdy nie zagradza całej trasy.
- Mrugający trójkąt ostrzegawczy o zwierzętach jest większy i na środku ekranu.
- Przyciski po zjeździe wyglądają jak w pauzie: jedna kolumna, duże, jeden pod drugim.

## 0.27.4
- Ekran po zjeździe: dodany przycisk „Menu główne” (wraca na ekran tytułowy).

## 0.27.3
- Po zjeździe (meta albo utrata żyć) pod Podsumowaniem są przyciski „Do wyboru trasy” (wraca do wyboru góry) i „Ustawienia roweru” (zatwierdzenie zaczyna zjazd od nowa, „Wróć” wraca do tego ekranu).

## 0.27.2
- Poprawka kolejki wysyłki Hiscore: trik dopisany tuż po wyniku nie ginie.

## 0.27.1
- Podłączona osobna baza Firebase Stromizny: lista globalna wyników tras i trików działa (zapis po mecie, odczyt z cache 60 s, kolejka offline).

## 0.27.0
- Lista trików z zjazdu (nazwa i punkty za każdy, razem z wheelie) oraz podsumowanie po przejeździe: czas, życia, punkty, triki.
- Hiscore: zakładki Triki globalne (top 20 pojedynczych trików, z graczem, trasą i wersją) i Triki lokalne.
- Osobna baza tylko dla Stromizny: konfiguracja `HS_CFG` (project id i klucz webowy) w jednym miejscu na początku bloku Hiscore w `ui.js`. Puste = tylko listy lokalne. Gotowe reguły w `docs/firestore.rules`, usunięte odwołania do projektu Lochów.

## 0.26.0
- Hiscore: ekran z zakładkami Globalne i Lokalne oraz osobną listą (top 50) dla każdej trasy. Wynik = czas zjazdu + 10 s za każde stracone życie, wygrywa najniższy. Zapis po dojechaniu do mety, z kolejką offline (do 20 wyników) i pamięcią listy przez 60 s.
- Lista globalna działa przez REST API Firestore (projekt z Lochów, osobne kolekcje `stromizna_<trasa>`). Do czasu wklejenia reguł z `firestore.rules.stromizna` gra korzysta z listy lokalnej, a wyniki czekają w kolejce. Losowe góry tylko lokalnie.

## 0.25.3
- Kreator, krok 3 na dużym ekranie: karty części są pod paskami „Wynik” u góry, a scena z rowerzystą przesunięta w dół, żeby nic go nie zasłaniało.
- Pauza (☰) ma nowe przyciski: „Do wyboru trasy” (wraca do wyboru góry, potem tras) i „Ustawienia roweru” (krok z częściami; „Zatwierdź i zacznij zjazd od nowa” restartuje zjazd na tej samej trasie z nowymi parametrami, „Wróć do pauzy” anuluje).

## 0.25.2
- Znaki przy trasie uproszczone: żółty trójkąt z czarną obwódką i wykrzyknikiem oraz tabliczka „UWAGA! Zwierzyna” na słupku (stare sylwetki usunięte).
- Na górze ekranu pośrodku mruga taki sam trójkąt chwilę przed zwierzęciem, które przebiegnie przez trasę (na telefonie pod prędkością). Przy ptakach nic.

## 0.25.1
- Kreator, krok 3 (Ustaw rower): na dużym ekranie blok „Wynik” leży na górze na całą szerokość (6 kolumn), a karty części na dole w jednym rzędzie, więc rowerzysta zostaje widoczny pośrodku. Na telefonie „Wynik” jest przyklejony na górze i odświeża się na żywo, a części są w zakładkach: Koła i hamulce, Zawieszenie, Rama i napęd.

## 0.25.0
- Znaki ostrzegawcze A-18b (trójkąt żółto-czerwony z sylwetką sarny, zająca lub niedźwiedzia) na drewnianych słupkach przy trasie, rysowane w canvas. Zwierzę pojawia się dopiero za znakiem, więc jest ostrzeżenie z wyprzedzeniem; ptaki bez znaku.
- Wszystkie trasy (Stary Singiel, Paścia, Rabka Trails, mapy losowe Las/Kanion) mają drewnianą bramę startu i mety z tablicą: nazwa trasy oraz nazwa góry. Stare pomarańczowe banery usunięte.

## 0.24.0
- Zwierzęta leśne (`fauna.js`, grafiki w `assets/fauna/`, dźwięki Magnific w `assets/audio/`): sarny, zające, ptaki i rzadko niedźwiedź. Stoją przy trasie albo przebiegają przez nią, ostrzegają dźwiękiem i komunikatem.
- Zasada zagrożenia: sarna lub niedźwiedź na trasie = wywrotka (tracisz życie), zając = mocne wyhamowanie bez utraty życia, ptaki są nieszkodliwe. Nie pojawiają się w tutorialu ani w menu.

## 0.23.0
- Roślinność z prawdziwych zdjęć (Magnific, `assets/veg/`): kępy trawy, łąkowe kwiaty, krzaki, paprocie, sucha trawa z szałwią, kaktusy opuncja i saguaro, zamiast płaskich ostrych kęp.
- Mapy losowe: Las ma teraz te same świerki i buki co prawdziwe trasy, Kanion ma kaktusy i suche kępy.

## 0.22.1
- Kreator postaci i roweru w trzech krokach: 1 Zawodnik (nazwa), 2 Kolory (strój i rama), 3 Rower (części), ze wskaźnikiem kroku i przyciskami Wstecz / Dalej.
- Części roweru jako karty z większymi opisami: co robi dana część i co zmienia się po lewej (np. miękkie) i prawej (np. twarde) stronie suwaka, aktywna strona podświetlona. Wyniki roweru z opisami, co oznacza każdy.
- Na telefonie w pionie kroki 1 i 2 stoją na dole ekranu, żeby było widać rowerzystę.

## 0.22.0
- Menu tras przebudowane: najpierw wybór góry (Losowe góry, Las Chełmiec-Rdziostów, Rabka-Zdrój Krzywoń), potem lista tras z długością, spadkiem i poziomem trudności (łatwa, średnia, trudna, oceniona ze spadku i liczby zakrętów).
- HUD: większe życia i punkty (osobno mniejsze wersje na telefonie).
- Tutorial sterowania na żywo w grze przed pierwszą jazdą (jazda, hamowanie, skok, koło, triki), tekst osobno na komputer i telefon, przycisk „Pomiń tutorial”, zapamiętywany w zapisie. W Ustawieniach można włączyć go ponownie.
- Tło menu: rowerzysta lepiej widoczny przy szerszym panelu.

## 0.21.3
- Minimapa na komputerze powiększona do 2x (na niższych oknach mniej, żeby nie zasłaniała czasu i dystansu).

## 0.21.2
- Rabka Trails: usunięta pomarańczowa bramka START i META, zostały tylko drewniane bramki z tablicą trasy.

## 0.21.1
- Tekstury elementów map (Magnific, `assets/tex/`): deski na drewnianych hopkach i wiacie, drewno obrobione na słupach i bramkach (Rabka), kora na kłodach i powalonych pniach (kora z lasu), kamień na głazach i kamykach.

## 0.21.0
- Nowa góra: Krzywoń w Rabce-Zdroju, Rabka Trails: trasy Mącicielka, Zazdrośnica i Włóczykij (podjazdowa, odwrócona na zjazd). Własna sekcja w menu.
- Trasy z GPX (Zazdrośnica bez wysokości w GPX, wysokości z DEM: `tools/gpx_fill_ele.py`), ziemia/glina, wąskie ścieżki.
- Wzorowane na zdjęciach: drewniane bramki start/meta z tablicami, tablice sekcji, bramki z żółtymi znakami ostrzegawczymi, powalone pnie przy trasie, ziemne hopki, więcej brzóz/buków w jesiennych kolorach.

## 0.20.11
- Wolnobieg gra cały czas, gdy nie pedałujesz, i tylko zwalnia z prędkością; cichnie dopiero tuż przy zatrzymaniu (wcześniej wyłączał się poniżej 3 m/s).

## 0.20.10
- Naprawa suwaków głośności: muzyka idzie teraz przez WebAudio (osobny regulator), więc suwak muzyki działa też na telefonach; suwak efektów już działał na głównym torze dźwięku.

## 0.20.9
- Dźwięk kamyczków cichszy (około 3x) i słychać go tylko co jakiś czas (odstęp 1,5-4 s).

## 0.20.8
- Naprawa: głośniczek i opcja Dźwięk wył. teraz zatrzymują muzykę (na telefonach głośność elementu audio jest ignorowana, więc muzykę pauzujemy).

## 0.20.7
- Menu: powrót do jaśniejszego oświetlenia z 0.20.5 (bez reflektora z 0.20.6).

## 0.20.6
- Menu: słoneczny snop światła na rowerzyście (reflektor w scenie tytułowej), jak jasne plamy słońca w lesie.

## 0.20.5
- Tło menu odbite lustrzanie w poziomie (rów ze strumykiem po prawej).
- Jaśniejsza scena menu, ciepłe słońce świeci na rowerzystę.

## 0.20.4
- Ekran tytułowy: nazwa gry z podtytułem tuż nad przyciskami (pion), rowerzysta wyżej.
- Tło menu to teraz trasa w Lesie Chełmieckim (Paścia Góra Access) z gęstym lasem, rowem ze strumykiem i stosami kłód na poboczu.

## 0.20.3
- Ekran tytułowy na telefonie w pionie: blok z logo przesunięty niżej, przyciski na dole, a rowerzysta z rowerem w całości pod nazwą gry, z lewej strony, nad przyciskami. Poziom i komputer bez zmian

## 0.20.2
- Ekran tytułowy i kreator: na telefonie w pionie kamera jest dalej i niżej, więc cały rowerzysta z rowerem mieści się w kadrze pod przyciskami; w poziomie na niskim ekranie menu jest bardziej zwarte i mieści wszystkie 4 przyciski

## 0.20.1
- Nowe dźwięki jazdy z nagrań od Puppet Master (freesound_community): dwie pętle toczenia kół (szutr i droga) płynnie przechodzące w zależności od podłoża trasy, z wysokością tonu zależną od prędkości, oraz wolnobieg roweru, który słychać, gdy nie pedałujesz (W). Pętle zrobione z równych fragmentów nagrań z płynnym łączeniem. Dźwięki z Magnific zostają jako warstwa (chrzęst szutru, kamyczki, las, strumyk). Dopisane w Credits

## 0.20.0
- Ekran tytułowy: Start, Hiscore, Ustawienia, Credits; ikona głośniczka w prawym górnym rogu (szybkie wyciszenie, pamiętane)
- Start prowadzi do kreatora postaci: nazwa gracza, kolor stroju rowerzysty i kolor ramy (zmiana na żywo na modelu), parametry części roweru (opony, hamulce, widelec, amortyzator, rama, przełożenie) z paskami statystyk. Parametry wpływają na jazdę: przyspieszenie, prędkość maks., przyczepność, hamowanie, tolerancję lądowań i toczenie. Na razie jedna rama i jeden rowerzysta, więcej części i strojów dojdzie później
- Dalej wybierasz trasę, a przed ekranem trasy jest teraz kreator; z trasy jest przycisk Wstecz
- Hiscore: najlepsze 10 wyników z nazwą gracza, trasą i czasem (zapis w przeglądarce)
- Ustawienia: głośność muzyki i efektów, wyciszenie, jakość grafiki (niska = szybsza na słabszych telefonach), lista sterowania
- Credits
- W grze menu pod ikoną trzech kresek (także klawisz Esc lub M): Wznów, Ustawienia, Od nowa, Menu główne. Gra się zatrzymuje na pauzie
- Zapis ustawień i postaci w localStorage (klucz stromizna.v1). Nowy plik ui.js

## 0.19.4
- Minimapa ok. 2x większa: na komputerze 380 px wysokości, na telefonie w pionie prawie 2x większa po lewej stronie; w poziomie ograniczona wysokością ekranu

## 0.19.3
- Mobilnie: Trik Q nad Trik E (w jednej kolumnie na lewo od Skok), Hamuj nad Skokiem

## 0.19.2
- Minimapa większa (wyższa o ok. 30%); na telefonie przeniesiona na lewą stronę pod wynik, żeby nie zasłaniała przycisków

## 0.19.1
- Mobilnie: większy przycisk Skok (104 px), przyciski trików (Q, E) na lewo od niego, Hamuj nad Skokiem; minimapa mniejsza i wyżej, żeby nie zasłaniała Hamuj

## 0.19.0
- Przycisk "Wróć na trasę" (klawisz T): pojawia się, gdy rider jest poza trasą ponad 2,5 s albo utknął na ponad 3 s. Stawia go na środku trasy w tym samym miejscu, kosztuje 3 s do czasu
- Klawisz muzyki to teraz N (M zostaje menu), R nadal restartuje zjazd

## 0.18.2
- Naprawiony ślad opony, który rysował się obok roweru na trasach z mapy (zakosy): położenie tylnego koła liczone teraz ze światowej pozycji i kierunku roweru, a nie z osi trasy, więc ślad (i kamyczki) startuje dokładnie spod tylnego koła

## 0.18.1
- Mobilnie: prędkość (z paskiem wheelie) przeniesiona na górę ekranu, żeby nie była pod przyciskami; mniejsza minimapa i komunikaty niżej
- Po udanym triku (salto, spin, trik Q/E, whip) rider dostaje chwilowe przyspieszenie (Turbo): kopniak prędkości plus ok. 1,3-2,5 s mocniejszego przyspieszania i wyższy limit prędkości, im lepszy trik, tym mocniej

## 0.18.0
- Prawdziwe nagrania z Magnific zamiast syntezatora: muzyka drum and bass do jazdy (ok. 2,7 min) i spokojniejszy utwór w menu, pętle szutru, lasu i strumyka oraz trzy wersje kamyczków
- Muzyka przełącza się sama (menu / jazda), głośniejsza przy większej prędkości, N ją wyłącza. Syntezator zostaje jako zapas, gdyby pliki się nie wczytały

## 0.17.0
- Strumyk w rowie na Paścia Góra Access (płynąca woda, szum słychać blisko rowu)
- Dźwięki generowane w przeglądarce: chrzęst szutru zależny od prędkości, hamowania i poślizgu, stuknięcia kamyczków spod koła, szum lasu, śpiew ptaków, szum strumyka
- Muzyka drum and bass (172 BPM, bas reese, perkusja, melodia), która robi się gęstsza wraz z prędkością. Klawisz N wyłącza i włącza muzykę

## 0.16.0
- Paścia Góra Access: rów wzdłuż prawej strony drogi, prawie na całej długości (od ok. 70 m do końca), ciemniejszy, bez podszytu w środku
- Za metą rogatka w biało-czerwone pasy, zamykająca drogę

## 0.15.0
- Ślad opony zostaje na trasie przez cały zjazd (grubszy przy hamowaniu i poślizgu, przerywany w locie)
- Spod tylnego koła czasem sypią się kamyczki do tyłu, odbijają się od ziemi, częściej przy hamowaniu i poślizgu

## 0.14.1
- Drewniane hopy przerobione na prawdziwe kickery: podniesiona drewniana rampa na słupach z ostrą krawędzią (lip), przerwa i ziemne lądowanie za nią, zamiast ziemnego garbu z deską
- Teren pod rampą zostaje niski (widać słupy), a rider jedzie po desce, nie "przez ducha"

## 0.14.0
- Menu: osobna sekcja "Las Chełmiec-Rdziostów" z wyborem trasy, losowe góry osobno
- Drewniane hopy na trasach z Lasu Chełmieckiego (co ok. 100-200 m, z deską i belkami po bokach), skaczesz tak samo jak z ziemnych
- Drewniana wiata przy starcie (wzorowana na wiacie Rdziostów) i stosy kłód przy trasie

## 0.13.1
- Szutr na Paścia Góra Access dopasowany do zdjęć: szary tłuczeń z drobnym ziarnem i ciemniejszym, ubitym pasem pośrodku

## 0.13.0
- Las na prawdziwych mapach wygląda jak Las Chełmiecki: gęste świerki i buki (ciągły podszyt z paproci i łopianu), pochmurne, rozproszone światło i mgła
- Tekstury lasu (igły świerka, liście buka, roślina podszytu, kora) wygenerowane w Magnific i wycięte do kart z przezroczystością
- Paścia Góra Access ma szutrową drogę (jasny żwir) zamiast ziemi; Stary Singiel zostaje ścieżką w ziemi
- Losowe góry bez zmian

## 0.12.0
- Druga trasa z Lasu Chełmieckiego: Paścia Góra Access (ok. 3,1 km, spadek ok. 190 m). To był dojazd pod górę, więc w grze jedzie się nim w dół (od szczytu do dołu)
- Lepsze prostowanie śladów: zakręty i nawrotki są miękko ograniczane do ok. 50 stopni względem uśrednionego kierunku trasy, a teren wokół jest próbkowany wzdłuż obróconej osi, więc ślady z ostrymi nawrotami też się mieszczą
- Wysokość trasy jest wygładzona (usunięte skoki GPS), a podjazdy ograniczone do 10%, żeby zjazd dało się jechać
- Stary Singiel przeliczony nową metodą (łagodniejsze kąty)

## 0.11.1
- Minimapa w prawym dolnym rogu: cała trasa z startem i metą oraz pozycja i kierunek jazdy kolarza (działa też na losowych górach)

## 0.11.0
- Prawdziwe lokacje: w menu pojawił się wybór mapy. Pierwsza trasa: Las Chełmiecki koło Nowego Sącza, Stary Singiel (ok. 1,1 km, spadek ok. 170 m)
- Trasa jedzie dokładnie po śladzie GPX (z Trailforks), a teren wokół jest zbudowany z prawdziwych danych wysokościowych (kafelki Terrarium: AWS Open Data, m.in. SRTM/NASADEM i inne źródła)
- Ścieżka jest wąska jak prawdziwy singiel; drzewa, kamienie i trawa są rozmieszczone wzdłuż niej z uwzględnieniem szerokości w zakrętach
- Narzędzie `tools/bake_map.py` zamienia kolejny plik GPX w mapę gry (kolejne trasy z tej góry dodajemy tym samym poleceniem)

## 0.10.0
- Teren w wyższej rozdzielczości: siatka dwa razy gęstsza wzdłuż trasy i gęstsza przy ścieżce
- Nowa tekstura gruntu ze zdjęciowym detalem (Magnific) i mapa normalnych: widać żwir, igły i nierówności; tekstura jest mieszana w dwóch skalach, żeby nie było widać powtórzeń
- Więcej trawy i zróżnicowanie kolorów łąki, ostrzejsze cienie (mapa cieni 2048) i wyższa ostrość na ekranach HiDPI

## 0.9.5
- Chwyt kierownicy przerobiony: nadgarstek wyżej i za gripem, kostki palców nad nim, a każdy palec zgina się w trzech stawach i obejmuje grip

## 0.9.4
- Chwyt kierownicy jak w rzeczywistości: nadgarstek za gripem, dłoń na nim, a palce zaciśnięte wokół kierownicy

## 0.9.3
- W menu rower stoi w miejscu: koła już się nie kręcą
- Dłonie leżą dokładnie na gripach kierownicy (wcześniej były za nimi)

## 0.9.2
- Koła roweru są przezroczyste między szprychami (widać przez nie ramę i teren)

## 0.9.1
- Naprawione palce kolarza, które kręciły się w kółko (zginanie palców nakładało się co klatkę)

## 0.9.0
- Nowa rama roweru: model 3D downhillowej ramy z amortyzatorem (Magnific), dopasowana do widelca, suportu i kierownicy
- Nowe koła: tekstura z szprychami, tarczą hamulcową i oponą z klockami, cieńsze opony; koła nadal kręcą się i pracują z zawieszeniem
- Widelec i wahacz nadal są z poprzedniej wersji (animowana amortyzacja)

## 0.8.1
- Dłonie kolarza dobrze obejmują kierownicę: palce są zgięte wokół gripów, nadgarstek ustawiony pod kierownicę

## 0.8.0
- Nowy, ładniejszy kolarz: model 3D ze szkieletem (wygenerowany w Magnific) z teksturą: kask full face, żółta koszulka, ochraniacze, rękawice
- Model jest sterowany tą samą animacją co wcześniej: pedałowanie, wheelie, tricki, wywrotka i turlanie się; do czasu wczytania modelu (ok. 2 MB) widać stary kolarz

## 0.7.0
- E + A/D: obrót roweru w lewo/prawo w powietrzu (pełny obrót = Spin 360, potem 720 itd.), trzeba dokończyć obrót przed lądowaniem
- E bez kierunku: whip jak dotąd
- Q + W: superman, Q + S: can-can, Q + A/D: tabletop w lewo/prawo, Q bez kierunku: bez rąk
- Każdy trik ma własną animację kolarza i roweru, punkty i nazwę wyświetlaną w locie

## 0.6.0
- Drzewa, kaktusy i kamienie poza trasą są twarde: zderzenie przy większej prędkości kończy się wywrotką, przy mniejszej odbijasz się i tracisz prędkość
- Dodane głazy przy trasie, na które też można wpaść
- Kolarz i rower podczas wywrotki nie przenikają już przez przeszkody

## 0.5.0
- Rower downhillowy full suspension: widelec, wahacz, amortyzator, koła mullet, hamulce tarczowe, łańcuch
- Animowana amortyzacja przodu i tyłu (lądowania, hamowanie, wheelie, drgania)

## 0.4.0
- Kolarz spada z roweru i turla się po upadku
- Nowy kask full-face

## 0.3.0
- Wheelie pod S z paskiem równowagi i punktami
- Hamulec pod Ctrl

## 0.2.0
- Skok ładowany przytrzymaniem spacji
- Nowa fizyka roweru (poślizg, przechył, ugięcie) i pedałowanie

## 0.1.0
- Pierwszy prototyp: losowe trasy, las i kanion, skoki, triki, życia
