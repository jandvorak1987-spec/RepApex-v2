# RepApex v3.13.6

Opravená a vylepšená verze aplikace **RepApex** (rozbalené Android APK postavené na open-source
aplikaci openGym, licence AGPL-3.0). Původní repozitář `RepApex` zůstává beze změny; tento
repozitář na něj navazuje celou historií (včetně 1.4.45 a 1.4.48) a přidává verzi 2.0.0.

## Revize verze 1.4.43 – co bylo špatně

| # | Problém | Dopad |
|---|---------|-------|
| 1 | **„Najdi split“ a spouštění PDF tréninků ukládaly sestavy ve špatném formátu** (`entries: [{ name, sets: [...] }]` místo nativního `ex: [{ id, sets, reps, weight }]`). | Záložka **Plán → Sestavy** i rozpracovaný trénink padaly na **„Něco se nepovedlo“**. Poškozená data zůstala uložená, takže chyba se vracela po každém spuštění. Reprodukováno. |
| 2 | Skript přebíjel tlačítka „Zahájit trénink“ / „Uložit do sestav“ v okně PDF plánů a místo nativního postupu parsoval text obrazovky. | Obcházel kontroly plánu a zapisoval data z bodu 1. |
| 3 | Skutečná příčina hlášky **„Nejprve načtěte plán“**: vlastní (importované) PDF plány se při načtení neukládaly do interní mapy `presentations` v `opengym-programs.js`. | Vlastní PDF plány nešly spustit. |
| 4 | **Coach HUD a časovač pauzy v kartě cviku se nikdy nezobrazily** – hledaly nadpisy `h1–h4`, které nativní obrazovka tréninku nemá. | Funkce z verzí 1.4.26–1.4.37 nefungovaly. |
| 5 | Výkon: čtyři smyčky `setInterval` (každých 250–400 ms) procházely celé DOM, jedna volala `getComputedStyle` na každý `div`, plus MutationObserver nad celým `body` bez omezení. | Zbytečná zátěž baterie a sekání UI. |
| 6 | ~115 řádků mrtvého kódu (funkce s `return` na prvním řádku, která přesto běžela každých 350 ms) a dva duplicitní globální click handlery. | Údržba, výkon. |
| 7 | Plovoucí tlačítka „Najdi split“ a „Moje tréninky“ překrývala obsah: onboarding, dialogy, „Přidat cvik“ a „Ukončit trénink dříve“ v tréninku. | Špatná ovladatelnost. |
| 8 | Datum tréninku se počítalo v UTC (`toISOString`) – po půlnoci se trénink zapsal ke špatnému dni. | Chybná historie. |
| 9 | Názvy cviků a texty se vkládaly přes `innerHTML` bez escapování. | Rozbité zobrazení u názvů s `<`, `&`, uvozovkami. |
| 10 | Kvíz „Najdi split“ ignoroval odpověď na prioritu nohou; tlačítka výměny stroje v HUD nic nedělala; po uložení se celá aplikace natvrdo přenačítala. | Nefunkční části UI. |
| 11 | Český překlad: středa se v kalendáři zobrazovala jako **„My“** (překlad anglického „We“). | Viditelná chyba v UI. |

## Co je ve verzi 2.0.0

**Opravy**
- `repapex-preboot.js` – při startu, **ještě před vykreslením aplikace**, převede poškozená data
  z verzí 1.4.38–1.4.43 do platného formátu (záloha původních dat v `localStorage`
  pod klíčem `repapex_preboot_backup_v1`). Aplikace po aktualizaci rovnou naběhne a ukáže hlášku
  „Opraveno N poškozených záznamů“.
- `opengym-programs.js` – vlastní PDF plány se ukládají do `presentations` → konec chyby
  „Nejprve načtěte plán“. Zahájení tréninku z PDF jde znovu nativní cestou aplikace.
- `assets/cs-personal.js` – středa „St“ místo „My“.

**Sloučeno s 1.4.45 / 1.4.48**
- Převzatý princip 1.4.48 co nejmenších zásahů do Reactu: rychlý start programů je samostatné
  okno; do karty cviku se vkládá jen jeden vlastní uzel (Coach HUD).
- Převzatý jednotný vzhled 1.4.48 (černá / #141416 / červený akcent, třídy `rx-*`) pro
  okno „Moje tréninky“ a okno PDF plánů; `coach-hud.js` se už nenačítá (jako v 1.4.48).
- Nepřevzato: mazání sestav z PDF/Najdi split při startu (1.4.45) – v2 je místo smazání **převede**
  do platného formátu; vlastní časovač pauzy (aplikace má nativní); PDF průvodce, který místo
  plánu spouštěl prázdný trénink – v2 opravila nativní spuštění PDF plánu, takže průvodce
  není potřeba; doporučení počítané z hodnot na obrazovce – v2 počítá z historie tréninků.

**`src/repapex-hud.js` přepsaný jako ES modul nad daty aplikace (store), ne nad DOM**
- **Coach HUD v kartě cviku** (pod „Plán / Minule“, nad řádkem s žárovkou; vzhled převzatý
  z nativní karty, klepnutím „Proč tahle váha?“ se rozbalí zdůvodnění): návrh top setu podle minulého výkonu
  (splněná horní hranice opakování → +2,5 kg, pod rozsahem → −5 %), back-off váha, e1RM,
  technický tip podle pohybového vzorce a tlačítko **„Použít“**, které zapíše
  váhy přímo do tréninku. Back-off % sdílí s oknem PDF plánů (80/85/87/90 % / vlastní).
- **Najdi split** – 5 kroků, vyhodnocení týdenního objemu na partie (upozorní na málo / moc sérií),
  výběr cviku pro každý pohybový vzorec. Cviky se párují s katalogem aplikace (obrázky, svaly,
  historie) a český název se uloží jako další jméno cviku (najdeš ho i česky ve vyhledávání).
  Volitelně rovnou nastaví **týdenní rozvrh**. Bez přenačtení aplikace.
- **Rychlý start programu** (tlačítko „⚡ Programy A/B/C/D“ na obrazovce Spustit trénink):
  Blood & Guts, Upper/Lower, 4× Push/Pull – tlačítka A/B/C/D, zvýrazněný další den na řadě. Spouští nativní trénink.
- Plovoucí tlačítka jen tam, kde nepřekáží, schovaná v tréninku, onboardingu a dialozích;
  pod obsahem je místo, aby nezakrývala poslední kartu.
- Jediný MutationObserver throttlovaný přes `requestAnimationFrame` + `store.subscribe`,
  žádné intervaly. Dialog má `role="dialog"`, zavírá se Escape, tlačítka mají focus styl.
- Konzole: `RepApex.repair()` spustí opravu dat ručně, `RepApex.version`.

Odstraněno: per-karta časovač pauzy (aplikace má vlastní nativní časovač podle nastavení
„Pauza“), souhrnný pruh tréninku a nefunkční čipy výměny stroje.

## Verze 3.13.5 – méně zátěže, fotky strojů v záloze a opravy HELMS

- **Méně zátěže při tréninku:** obrazovka tréninku se už v klidu zbytečně nepřekresluje (dřív asi 30× za sekundu).
- **Zapomenutý trénink:** když po „Uložit s koncem…“ zvolíš „Pokračovat v tréninku“ a zapíšeš další sérii, starý konec už neplatí.
- **Záloha:** obsahuje i fotky nastavení strojů (ruční JSON a ZIP i automatická) a po obnově se vrátí. Starší zálohy fotky nemají, udělej si po aktualizaci novou.
- **HELMS 40+:** deload má opravdu o třetinu méně sérií (56 místo 82).
- **Tréninkové dny:** nabídka se řídí dny uvedenými v plánu (HELMS: Po, Út, Čt, Pá, So). Už nastavené dny se nemění.
- **Záložka Plán:** ukazuje tréninkové dny plánu místo „Den odpočinku“.
- **Kouč:** srozumitelnější text, když jsi posledních 7 dní netrénoval.

## Verze 3.13.4 – plán HELMS 40+ přestavěný podle Helmse, 12 týdnů

- 

## Verze 3.13.3 – plán HELMS 40+ v katalogu

- Nový vestavěný plán **HELMS 40+** v katalogu hned za PROTITAHem: 5 týdnů (RIR vlna 3→2→2→1 + deload), 4 dny Přední A / Zadní A / Přední B / Zadní B, 74 pracovních sérií týdně, zahřívací pyramida u prvního cviku na sval, náhrady cviků. Nic jiného se nemění.

## Verze 3.13.2 – zapomenutý trénink, přístupnost a české texty

- **Zapomenutý trénink:** když je rozdělaný trénink déle než 3 hodiny bez nové série, aplikace se zeptá, jestli ho uložit s koncem v čase poslední série. Do statistik času a kalorií se tak nezapíšou desítky hodin. „Pokračovat v tréninku“ dotaz odloží.
- **Přístupnost:** pole váhy a opakování i tlačítka −/+ mají popisky pro čtečku obrazovky („Váha v kg, série 2“, „Zvýšit opakování, rozcvička 1“). Tlačítko „Smazat“ při potažení série má čitelnější kontrast.
- **Obrazovka tréninku:** název dne se v hlavičce vejde na dva řádky místo useknutí, nástroje Stroj, Provedení, Foto a Kloub jsou i na úzkém telefonu v jedné řadě.
- **České texty:** „Prsní svaly“ a názvy cviků v „Nový rekord:“ s velkým jen prvním písmenem, filtr období „Rok“ místo „1R“, přeložený cvik „Viking tlaky nad hlavu“.
- **Jednotný vzhled:** barva značky, malé písmo a zaoblení rohů jsou napojené na společné proměnné (v režimu Posilovna se zvětší i drobné texty).
- **Oprava:** service worker má zase název mezipaměti podle verze, takže se po aktualizaci nenačítají staré soubory.

## Verze 3.12.1 – svaly ověřené online u cviků z plánů

- Prošel jsem všech 552 názvů cviků z plánů, které nemají shodu v knihovně, a nejasné dohledal online
  (elitefts, muscleandstrength). Opraveno: „Glute kickback“ (byl triceps → hýždě/zadní řetězec),
  „Leg Extension (Unilateral)“ (ramena → stehna), „Tricepsový stroj nad hlavou“ (ramena → triceps),
  „Reverse pec deck“ (hrudník → zadní delty), „Straight arm pushdowns“ (triceps → záda),
  „Stiff legged deads“ (stehna → zadní řetězec), „Chest pull“ (hrudník → horní záda), „Kliky na bradlech
  na stroji“ (hrudník → triceps), „6 ways“ a „hang and swing“ (ramena), „Wide grip dips“ (hrudník),
  „High incline Smith press“ (ramena). Už uložené cviky se opraví samy při spuštění.

## Verze 3.12.0 – jedna regenerace pro kouče i statistiky, správné svaly ve všech plánech

- **Statistiky → Cviky → Svaly → Únava ukazují stejnou regeneraci jako kouč.** Dřív tahle karta
  brala vlastní model únavy ze základu aplikace, takže u stejného svalu bylo jiné % (např. triceps
  41 % u kouče, 93 % ve statistikách; trapézy podobně). Teď je jediný výpočet – kouč: malé svaly
  ~48 h, velké ~72 h, víc sérií dobu prodlouží, nepřímá zátěž ubere nejvýš 30 bodů. Trapézy patří
  k zádům (stejně u kouče i ve statistikách). Model základu zůstává jen jako záloha bez kouče.
- **Cviky z plánů se propisují do správných svalů.** Audit všech 14 vestavěných plánů (647 různých
  cviků) našel chyby v odhadu svalu z názvu:
  - extenze tricepsu nad hlavou / s lanem se počítaly jako **ramena** (slovo „overhead“),
  - předklonové upažování, předpažování s osou, abdukce kyčlí, Scottova lavice a české názvy
    („Stahování horní kladky…“, „Tlaky s jednoručkami vsedě“, „Zadní delty na kladce“…) neměly
    **žádný sval** – regenerace ani statistiky je nepočítaly,
  - rozpažování v předklonu (zadní delty) jako hrudník, stahování úzkým úchopem jako triceps.
  Jednoznačná pravidla teď mají přednost (i před chybným štítkem v plánu, např. „Biceps“ u extenzí
  v Creeping Death). **Už uložené cviky z plánů se při spuštění opraví samy**, takže se přepočítá i historie.
- Testy: pravidla svalů, výpočet kouče, kontrola, že každý cvik ve všech plánech má svalovou skupinu
  (34 testů); průchod v prohlížeči nově porovnává regeneraci ve statistikách a u kouče (11 kroků).

## Verze 3.11.0 – průchod tréninkem v prohlížeči a opravy, které našel

- **Automatický průchod celým tréninkem** (`tests/e2e/workout.e2e.mjs`, Playwright bez okna):
  čistá instalace → volný trénink → najít cvik česky → vyměnit cvik (s „původně: …“) → zapsat dvě
  série přes číselnou klávesnici → dokončit → souhrn → historie. Hlídá i chyby v konzoli.
  Jednou `npm run e2e:install` (Playwright + Chromium bez okna, ~300 MB do node_modules), pak `npm run e2e`;
  snímky každého kroku jsou v `tests/e2e/out/`.
- **Čistá instalace je česky.** Základ při prvním spuštění zůstal anglicky i na českém telefonu; bez
  zvoleného jazyka je teď čeština (na anglickém telefonu angličtina). Ruční volba má přednost.
- **Názvy cviků bez Každého Slova Velkým všude.** Základ vynucoval velká písmena u přeložených názvů
  kromě němčiny; čeština je teď ve stejné výjimce (`tools/cs-exercise-names.mjs` ji po aktualizaci
  základu doplní znovu). Opravuje i souhrn („Nový rekord: …“) a nadpis menu cviku.
- **Souhrn tréninku si neodporuje:** první záznam nového cviku se v rekapitulaci počítá jako rekord
  („první záznam“), stejně jako v horní části souhrnu (dříve 1 nahoře, 0 dole).
- Zobrazení původního cviku po výměně nezávisí na CSS třídě názvu.

## Verze 3.10.0 – propojovací modul, české názvy 30 %, sjednocená velikost písmen

- **Propojovací modul `src/repapex-bridge.js`.** Jediné místo, kde RepApex sahá na zkompilovaný základ
  (úložiště `useStore-*.js`). Všech 21 doplňků ho importuje odtud, takže po aktualizaci základu se mění
  jeden řádek. Při startu ověří tvar úložiště a při nesouladu varuje v konzoli.
- **Jeden sdílený sledovač změn stránky** (`onDomChange`) místo vlastních v pěti modulech (záloha,
  dialogy, navigace, dny plánu, rozcvička/drop sety); volání se slučují do jednoho snímku.
- **České názvy cviků: 1 696 z 5 632 (30 %)**, dříve 1 153. Nové náčiní (vlastní váha, guma, kruhy,
  závěsný systém, láhev, medicinbal), polohy (na zemi, s rotací, s podloženými patami, pod úhlem 45°)
  a cviky (obrácené zkracovačky, úklony, superman, přítahy ve visu, boční prkno, křížový výpad…).
- **Velké jen první písmeno** i v detailu tréninku v historii a v nadpisu cviku na obrazovce tréninku.
- Nový test hlídá, že úložiště základu importuje jen propojovací modul (27 testů).

## Verze 3.9.0 – testy, menší APK a české názvy cviků

- **Menší APK o 22 MB:** vyřazeno 18 jazyků základu, které aplikace nenabízí (zůstává čeština a angličtina). Skript `tools/slim-locales.mjs`.
- **České názvy cviků:** 1 153 cviků katalogu má český název ze slovníku pojmů, ostatní anglický s velkým jen prvním písmenem. Skript `tools/cs-exercise-names.mjs` (spustit znovu po aktualizaci základu).
- **Testy:** `node --test "tests/*.test.mjs"` – 26 testů: rozcvička, drop sety, kalibrace, plán, kouč, výživa a kontrola celku (odkazy na soubory, syntaxe, verze).
- **Vydání jedním příkazem:** `node tools/release.mjs X.Y.Z "popis"` zvedne verzi na všech místech, zkopíruje `src/` a spustí testy.
- Výpočty rozcvičky, drop setů a kalibrace jsou v samostatném jádře `src/repapex-ramp-core.js`.

## Verze 3.8.0 – drop sety jako skupina a kalibrace váhy z 1RM

- **Drop sety se zapisují.** Když má cvik v plánu drop set, poslední pracovní série dostane podřádky D1, D2… Váha každého je o zadané procento nižší (výchozí −20 %, zaokrouhleno po 2,5 kg) a přepočítá se, když změníš hlavní sérii; ručně přepsaná váha zůstane. Mezi drop sety je jen 5 s na přehození váhy („Uber váhu · drop 2“), plná pauza až po posledním. Opakování drop setů se nepřičítají k hlavní sérii, takže neovlivní progresi.
- **Kalibrace nového cviku.** U cviku bez historie radí první série „začni lehčí váhou“. Po ní se z odhadu 1RM (Epley) spočítá váha pro další sérii na cílová opakování a rezervu RIR, např. „z 20 kg × 15 (1RM ≈ 30 kg) → 22 kg na 8–11“. Prázdnou sérii předvyplní lišta palce; když už je tam jiná váha (třeba back-off z plánu), objeví se tlačítko „Použít 22 kg“.
- Supersérie už aplikace umí sama: spárované cviky A/B se cvičí hned po sobě a pauza je až na konci kola.

## Verze 3.7.0 – rozcvička z pracovní váhy, kotouče a rekord hned u série

- **Rozcvička z pracovní váhy.** Rozcvičkové série bez váhy dostanou návrh podle pracovní váhy cviku (rampa: 1 série 60 %, 2 série 50/75 %, 3 série 40/60/80 %, 4 série 40/55/70/85 %). Pod sérií je např. „Návrh 60 kg · 60 % z pracovních 100 kg · 20 na stranu“ a tlačítko Hotovo v liště palce návrh rovnou zapíše. Zaokrouhlení podle vybavení: velká činka po 2,5 kg (min. osa 20 kg), jednoručky po 2 kg, kladka a stroje po 2,5 kg. Pracovní váha je z vyplněné pracovní série, jinak z minulého tréninku cviku; když ji ještě neznáme, nic se nenavrhuje.
- **Kotouče u rozcvičky.** U velké činky je u rozcvičky rozpis kotoučů na stranu (osa 20 kg); pracovní série je mají v řádku aplikace jako dosud.
- **Rekord hned u série.** Když hotová pracovní série překoná historii cviku (vyšší váha, jinak vyšší odhad 1RM – stejné pravidlo jako souhrn po tréninku), nahoře vyjede „🏆 Nový rekord · cvik váha × opakování“ s krátkou vibrací. Po znovunačtení se neopakuje.
- **Supersérie** mají stejné kompaktní rozložení jako běžný cvik (doporučení, řada nástrojů, hned série).

## Verze 3.6.0 – rychlejší zápis, krátké názvy, další trénink plánu, úplná záloha

- **Trénink: série nahoře.** Pod názvem cviku je hned doporučení s tlačítkem Použít, pod ním jedna řada malých tlačítek (🔧 Stroj, ℹ️ Provedení, 📷 Foto, 🦴 Kloub) a hned potom série. První série je na telefonu zhruba o 460 px výš než dřív. Rozbalený nástroj se otevře na celou šířku pod řadou.
- **Dotaz „Bolí ještě svaly z minula?“** se ukáže jen jednou na začátku tréninku jako samostatné okno, ne uprostřed karty cviku.
- **Krátké názvy tréninků** v historii, na Domově, ve Spustit a v detailu: „Den 2 · Záda a zadní delty“, nad tím drobně „Blood and Guts · T1“. Plný název zůstává uložený a je v nápovědě.
- **Spustit: karta „Další v plánu“** nahoře (např. „Den 3 · Prsa, biceps, břicho · 6 cviků · naplánováno na pátek“) s tlačítkem Začít trénink. Podtitul obrazovky říká podle plánu, jestli dnes trénuješ, máš volno nebo už máš odcvičeno.
- **Spodní lišta:** na Historii svítí Tréninky (dřív Statistiky).
- **Úplná záloha:** nastavení RepApexu mimo hlavní stav (profil výživy, paměť bolesti kloubů, původní cviky před výměnou, režimy…) se zrcadlí do stavu aplikace, takže je obsahuje ruční export i automatická záloha. Po importu zálohy se obnoví a aplikace se jednou sama znovu načte. V Nastavení → Data a zálohy je vidět, co záloha obsahuje.
- **Opravy:** „Zahodit trénink“ bez zapsaných sérií dokončí i druhé potvrzení a neptá se dvakrát; váhy v liště palce s desetinnou čárkou (2,5 kg); tlačítko kloubu, upozornění na regeneraci a foto stroje se už nepřetahují o místo v kartě (dřív se karta neustále překreslovala a tlačítko kloubu nereagovalo).

## Verze 3.5.10 – aktuální plán označený v katalogu

- V katalogu plánů (Plány → Katalog a import) je plán, který právě jedeš, vždy první, orámovaný a podsvícený akcentní barvou, se štítkem „▶ Právě jedeš · Týden N“. Při změně plánu se označení přesune.

## Verze 3.5.9 – kalorie podle dne a souhrn s nazvedanými kily

- **Výživa:** tréninkový a volný den mají vlastní cíl (dřív stejný). Týdenní součet zůstává stejný jako při rovném cíli, tréninkový den má asi o 15 % víc a rozdíl nesou sacharidy; bílkoviny a tuky jsou stejné. Počet tréninků týdně se bere ze dnů plánu (jinak z posledních 4 týdnů, jinak 3). Karta ukazuje cíl pro dnešek a druhý typ dne, přehled oba dny. Cíle se propíšou i do Kouč → Výživa (ručně zadané hodnoty se nepřepisují).
- **Souhrn po tréninku:** velké „Nazvedáno X kg“ a rozdíl proti minulému stejnému tréninku v kg i % (stejný den plánu napříč týdny, dřív se hledal jen přesně stejný název). Rozpis po cvicích: kila, změna proti minule, nejlepší série teď a minule, štítek PR. Blok „Nové osobní rekordy“ (nejtěžší váha nebo nejlepší odhad 1RM proti celé historii).
- Oprava: „Pokračovat v tréninku“ v listu „Skončit dřív?“ zavírá svůj list, ne horní.

## Verze 3.5.8 – opravy z revize (UX audit, průchod tréninkem, code review)

- **Domov:** po uloženém tréninku karta „Dnes máš odcvičeno“ s odkazem na trénink a dalším dnem plánu (už ne „Zatím žádný plán“). Pod „Co dnes?“, týdenním pásem a Koučem jsou ostatní karty schované pod „Další přehledy“. Minulé dny v týdnu jsou tlumené.
- **Trénink:** spodní lišta říká, o jakou sérii jde („Rozcvička 1/1“, „Pracovní 1/2“, „Rest-pause 1“), předvyplní opakování z plánu a váhu z poslední série / minulého tréninku. „Hotovo“ prázdná pole doplní. „Přeskočit pauzu“ lištu rovnou zavře. Provedení, nastavení stroje a foto se otevírají jen u aktuálního cviku. Hlavička ukazuje den plánu, pruh objemu má popisek „Objem“.
- **Dokončení:** trénink jen s rozcvičkou nabídne „Pokračovat / Přesto uložit / Zahodit“ (dřív se uložil a započítal). List „Skončit dřív?“ má tlačítko „Pokračovat v tréninku“. Bez vah se po tréninku neukazuje doporučení „0 kg“.
- **Vlastní dialogy** místo systémových `confirm()`/`prompt()` (přepsání hodnot, neuložené změny plánu, vrácení verze, záloha, back-off %, vybavení fitka) s kontrolou čísla.
- **Statistiky:** srozumitelné dlaždice („Celkem tréninků“, název měsíce, „neváženo“), prázdný graf hmotnosti má tlačítko „Zapsat hmotnost“, graf pokroku bez zavádějící plochy, grafy a buňky aktivity mají přístupné názvy, nadpisy bez verzálek.
- **Kalendář:** tečky u dnů s uloženým tréninkem a pole „Napsat datum“ (např. „2. 12.“).
- **Texty:** jednotné tykání v celé aplikaci, „opak.“ místo „reps“, kouč bez „podle plánu“.
- **Vzhled a přístupnost:** text min. 13 px i v týdnu a spodní liště, tlačítko Plány 44 px, průběhové pruhy animují `transform` místo `width`, nápověda u neaktivního „Uložit“.
- **Code review:** detekce vloženého cviku jen po otevření výběru (bez falešných „původně:“), obnova knihovny názvů, připomínky se po souběžné změně znovu naplánují.

## Verze 3.5.7 – klepací týdenní kalendář na úvodní stránce

- Dny v pásu „Tento týden“ jdou zmáčknout.
- Den s hotovým tréninkem otevře jeho detail (cviky, váhy, poznámka).
- Ostatní dny ukážou pod pásem krátký popis: tréninkový den podle plánu, volno nebo bez tréninku.

## Verze 3.5.4 – původní cvik pod názvem a ve „Vyměnit cvik“

- Pod názvem vyměněného cviku je malým písmem „(původně: X · vrátit)“.
- Když znovu otevřeš ⋯ → Vyměnit cvik, nahoře je blok „Původní cvik: X“ s tlačítkem **Vrátit původní** – i po několika výměnách ukazuje úplně první cvik.

## Verze 3.5.3 – návrat k původnímu cviku po výměně

- Po „Vyměnit cvik“ je na kartě náhrady „Původně: X“ s tlačítkem **Vrátit zpět**.
- Bez zapsaných sérií se vrátí původní cvik na stejné místo i s původními vahami; když měl původní cvik zapsané série (zůstal v tréninku), náhrada bez sérií se odebere a přejde se na něj. Má-li náhrada už hotové série, zůstanou a tlačítko jen přejde na původní cvik.
- Opakovaná výměna (A → B → C) si pamatuje původní A. Záznam platí jen pro rozdělaný trénink, do historie se nic nepřidává.

## Verze 3.5.2 – přehlednější série při tréninku

- **Provedení a další rozbalovací bloky** reagují spolehlivě i na dotyk v telefonu (klepnutí si dřív mohla přivlastnit karta se swipe). Po rozbalení se stránka posune, aby text nebyl schovaný pod lištou „Hotovo“.
- **Rozcvička** je na první pohled jiná: oranžový podklad a proužek, „Z“ místo čísla, tlumené hodnoty, bez řádku Minule/Cíl/RIR. Nad skupinami jsou štítky „Rozcvička“ a „Pracovní série“.
- **Užší řádky:** rozcvičková série 40 px (dřív ~92), pracovní ~72 px (dřív ~92–105) – na obrazovku se vejde víc sérií.

## Verze 3.5.1 – bez zjednodušených Programů A/B/C/D

- Odstraněn rychlý start „Programy A/B/C/D“ (zkrácené verze Blood & Guts, Upper/Lower a Push/Pull bez rest-pause a technik z v1.4.41). Plné programy jsou v Plány → Katalog a import.
- Sestavy, které z nich už vznikly, a uložené tréninky zůstávají beze změny; smazat je jde ručně v Sestavách.

## Verze 3.5.0 – rekapitulace, tréninkové dny, připomínka a pauza (inspirace Iron Doctrine)

- **Rekapitulace po tréninku:** objem, změna proti minulému stejnému tréninku, počet pracovních sérií, procvičené partie a „Příště: … · pátek 18. 12.“.
- **Tréninkové dny plánu:** v detailu plánu výběr dnů Po–Ne (s návrhem podle počtu tréninků týdně). „Co dnes?“ mimo tyto dny ukáže den odpočinku s dalším tréninkem, týdenní pás má tečky na tréninkových dnech. Pořadí tréninků dál určuje plán.
- **Připomínka jen v tréninkové dny:** zapnutá připomínka tréninkového dne nově funguje i pro plán z katalogu, jen ve zvolené dny a ne, když už je trénink uložený.
- **Konec pauzy při zhasnutém displeji:** v Nastavení → Upozornění časovače je vidět, jestli nativní odpočet na zamčené obrazovce funguje, a tlačítko pro povolení oznámení.

## Verze 3.4.0 – klidnější kouč (pravidla ve stylu Spotteru)

Zásada: přesnost před pokrytím, falešné doporučení je horší než ticho.

- **Klidný režim je výchozí** (v Kouči jde vypnout). Stagnace až po 28 dnech bez nového maxima a aspoň 4 trénincích cviku;
  časné varování z trendu a „signály únavy bez poklesu výkonu“ se nehlásí.
- **Pokles výkonu až po 2 slabších trénincích** cviku (oba ≥ 3 % pod maximem), nikdy v týdnu s novým rekordem.
  Návrh: jeden lehčí trénink na ~90 % poslední váhy s konkrétní hodnotou v kg; když předepsané série plníš,
  i otázka na spánek, stres a jídlo.
- **Stagnace, ale chybí série:** když v posledních trénincích cviku odcvičíš méně než 75 % předepsaných pracovních sérií,
  kouč nic nepřidává a nejdřív chce dodělat předpis.
- **Nápověda „regenerace X % — zvaž lehčí trénink“** během tréninku až pod 35 % (dřív pod 60 %).
- U každého cviku dál jen jeden návrh.

## Verze 3.3.0 – přehlednější tréninkové plány

- **Katalog plánů** (Plány → Katalog a import): nahoře hledání, pod ním rovnou seznam programů jako řádky
  s fotkou. Klepnutí na řádek otevře plán, menu ⋯ zůstává. Vlastní plány, import a slovníček jsou až na konci.
  Filtry podle zdroje, řazení, přepínač zobrazení a back-off lišta se v seznamu už neukazují.
- **Detail plánu:** fotka s názvem, hlavní tlačítko „Přidat do mých plánů“, pak výběr týdne a tréninkové dny
  s očíslovanými cviky. Styl, statistiky a kontrola pokrytí svalů jsou na konci. Back-off váha je drobná lišta dole.
- **Náhled tréninku před spuštěním:** názvy cviků bez kapitálek, menší popisy, tlačítka Zahájit / Uložit vedle sebe.

## Verze 3.2.1 – všechny programy z Coach 1.4.89

- Ověřeno všech 14 programů z katalogu Coach 1.4.89 (Blood and Guts, Doggcrapp, Torso/Appendage/Arms,
  Heavy Duty, PROTITAH, Upper/Lower Density, FE Upper/Lower, Creeping Death II, Baby Groot,
  Intermediate Warlock, Gamma Bomb, FST-7, Nubret, Korte 3×3): načtení, instalace a příprava každého tréninku.
- **Oprava Korte 3×3:** plán nešel otevřít („České pokyny plánu nejsou úplné“), protože překladové tabulce
  chybělo 8 poznámek k těžkým dnům. Stejná chyba je i v Coach 1.4.89.

## Verze 3.2.0 – přehlednější obrazovka tréninku

- **Série:** každá série je jeden řádek (váha, opakování, hotovo) s drobným popiskem pod ním
  „Minule · Cíl · RIR“. Dřív měla každá série dva řádky s limetkovými závorkami a nesouhlasnou hlavičkou.
- **Kouč nad sériemi** jako jedna skupina řádků (doporučení s tlačítkem Použít, nastavení stroje, provedení)
  se šedými šipkami. Připravenost se při tréninku neopakuje.
- **Upozornění kouče jen k aktuálnímu cviku** (dřív první upozornění z celé sestavy, i u jiného cviku).
- **Dotaz „Bolí ještě svaly z minula?“** je karta v kartě cviku, ne plovoucí panel přes sérii.
- **Spodní lišta tréninku** má popisky „Váha“ a „Opakování“; text aktuální série už nepřekrývá tlačítka.

## Verze 3.1.0 – navigace a jednotný vzhled

- **Tréninky ve spodní liště** (Domů · Plán · Spustit · Tréninky · Statistiky). Kalendář, historie, sestavy
  a progrese se otevírají jako běžná obrazovka nad lištou, jiná záložka je zavře. Tlačítko „Cviky“ nahradily,
  protože jen otevíralo Statistiky → Cviky (ta sekce ve Statistikách zůstává).
- **Plány v hlavičce** Domů, Plán a Spustit místo plovoucí bubliny přes obsah.
- **Jeden vizuální styl** (`src/repapex-polish.css`): stejné karty, nadpisy obrazovek jedním písmem a větou,
  nadpisy sekcí bez kapitálek, akcent jen pro hlavní akci, bez barevných okrajů u textů.
- **Kouč na Domů** jen jako shrnutí (připravenost, hlavní upozornění, počet dalších); podrobnosti v Kouči.
- **Kouč, Výživa, Tréninky:** sjednocené hlavičky a tlačítko Zavřít, upozornění s tenkým stavovým proužkem,
  bez zdvojeného názvu cviku.
- **Historie tréninků:** české datum, názvy cviků s velkými písmeny, stejné série sloučené („72,5 kg × 9 (3×)“),
  tři krátká tlačítka v řádku.
- **Statistiky:** vstupy do podrobných přehledů jako běžné řádky.
- Opravené skloňování „1 trénink / 3 tréninky / 5 tréninků“ ve všech textech kouče.

## Verze 3.0.0 – základ RepApex Coach 1.4.89 + funkce z v2

Webová vrstva je teď převzatá z **RepApex Coach 1.4.89** (Kouč, Výživa, Moje tréninky, katalog plánů,
editor plánů, silueta svalů, rest-pause minisérie, záloha). Funkce z v2 běží nad ní jako doplňkové moduly
(`src/repapex-v2.js/.css`, hodnocení plánu, výživa, skupiny sestav, list Plány).

**Opravy chyb Coach 1.4.89**
- Kouč dostává knihovnu cviků: místo ID ukazuje názvy (s velkými písmeny) a objem na svaly už není 0.
- Středa se zobrazuje jako „St“ (ne „My“), „5 tréninků“ místo „5 tréninky“.
- Připravenost už neříká „Plný výkon“, když kouč současně doporučuje deload („Normál · zvaž deload“);
  shrnutí týdne nepíše „Tento týden deload“, dokud ho nenaplánuješ.
- Na Domů je jen jeden týdenní pás (karta „Co dnes?“ nahrazuje nativní kartu).
- Deload týden z programu se pozná podle názvu i poznámky týdne a nepočítá se do progrese.
- Fotky nastavení strojů jsou v IndexedDB místo hlavního stavu (dřív až 2× 3 MB při každém uložení).
  Staré fotky (i z obnovené zálohy) se přesunou samy. Fotky zůstávají v telefonu a nejsou v JSON záloze.

**Spojení**
- Hodnocení plánu přenechává deload Kouči: samo deload nenavrhuje, při doporučeném nebo běžícím deloadu
  nepřidává objem. Bolest, výměny cviků, frekvence a check-iny zůstávají.
- Výživa: spočítaný cíl se propíše do obrazovky Výživa z Coach (tréninkový i volný den), ručně zadané cíle
  se nepřepisují. Z listu Výživa vede odkaz na denní záznam jídla a doplňků.
- List Plány je jediný plovoucí vstup: katalog a import, Programy A/B/C/D, Najdi split, Moje tréninky, Výživa,
  Kontrola týdne.

**Přechod z aplikace RepApex Coach:** je to jiná aplikace v telefonu (jiné ID balíčku), data se nepřenesou
sama. V Coach udělej zálohu (Moje tréninky → Záloha dat) a v RepApex 3 ji obnov.

## Verze 2.7.0 – výživa

- **Karta „Výživa“ na Domů** a list Výživa (Přehled · Nastavení · Doplňky), dostupný i z listu Plány.
- **Výpočet:** bazální metabolismus podle Mifflin-St Jeor (s % tuku Katch-McArdle) × konzervativní koeficient pohybu. Cíl hubnutí 0,25–1 % váhy týdně, nabírání 0,1–0,5 %, nebo udržení.
- **Makra:** bílkoviny 1,8 g/kg (při hubnutí 2,2 g/kg, u BMI nad 30 z váhy odpovídající BMI 27), tuky aspoň 0,8 g/kg a 20 % energie, zbytek sacharidy.
- **Pojistky:** cíl nikdy pod bazálním metabolismem, varování pod 1 500 / 1 200 kcal a u tempa nad 0,75 % týdně.
- **Trend váhy:** z vážení, které aplikace už má (vyhlazený průměr, tempo za 14 dní). Nic se nepočítá dvakrát.
- **Týdenní kontrola:** jedna otázka, jestli jsi držel(a) cíl. Když trend 2 týdny po sobě nesedí, upraví kalorie o 150 kcal (udržení 100), pak znovu 2 týdny čeká. Prvních 14 dní hubnutí se neupravuje (voda, glykogen). Korekce celkem nanejvýš ±600 kcal.
- **Doplňky:** vzdělávací přehled podle síly důkazů (kreatin, kofein, protein, vitamin D, beta-alanin, citrulin, dusičnany; a co nefunguje), bez značek a zdravotních tvrzení. Pod 18 let bez dávek.
- Cíl se ukládá i jako nativní cíl tempa váhy, takže graf váhy i hodnocení plánu (držení síly při hubnutí) ho znají.
- Bez deníku jídla, bez databáze potravin, bez sítě. Data výživy jsou v samostatném klíči `repapex_nutrition_v1`.

## Verze 2.6.0 – hodnocení plánu podle výsledků

- **Karta „Hodnocení plánu“ na Domů.** Po 3 týdnech dat (aspoň 2 tréninky týdně) vyhodnotí posledních 6 týdnů a navrhne nanejvýš 3 změny, každou s důvodem v číslech.
- **Signály:** trend odhadu 1RM u každého cviku (Epley, jen série do 12 opakování, Theil–Senův sklon), opakování při stejné váze, odcvičené vs. plánované série na sval, docházka, bolest svalů z check-inu a bolest kloubu.
- **Návrhy:**
  - výměna cviku, který opakovaně bolí (náhrada s jiným nástrojem);
  - odlehčovací týden (poloviční série, mimo progresi, po 7 dnech se sestavy samy vrátí);
  - méně dní v týdnu při nízké docházce;
  - ±1–2 série na partii, nebo výměna stagnujícího cviku či rozsahu opakování.
- **Pojistky:** 1 změna na sval, celkový objem nanejvýš ±15 %, změněný sval 4 týdny beze změn, odmítnutý návrh se 4 týdny neukáže, každá změna jde 4 týdny vrátit. Importované plány se během bloku nemění. Při hubnutí (cíl úbytku váhy) se držení síly nepočítá jako stagnace.
- **Check-in:** na začátku tréninku dva ťuky „Bolí ještě svaly z minula?“ (jen partie trénované v posledních dnech) a u cviku tlačítko „Bolí kloub u tohohle cviku?“.
- **Výkon:** žádný nový MutationObserver, výpočet se načte až na Domů a přepočítá se jen při změně tréninků. Data hodnocení jsou v samostatném klíči `repapex_review_v1`, ne v hlavním stavu.
- Bublina „Plány“ se už neukazuje na úvodní obrazovce a v onboardingu.

## Verze 2.5.0 – progrese z plánů a nový generátor splitu

- **Tréninky z plánů se počítají do progrese.** Dřív měly všechny týdny plánu příznak odlehčovací sestavy, takže výkon z plánu nenavazoval ve vlastních sestavách se stejnými cviky. Teď ho má jen deload / regenerační týden. Váhy uvnitř plánu dál určuje plán. Už založené sestavy a odcvičené tréninky se převedou automaticky.
- **Najdi split počítá objem, frekvenci a regeneraci.**
  - Týdenní cíl sérií pro každý sval podle úrovně (9 / 12 / 14), velikosti svalu, priorit a důrazu na nohy.
  - Série se počítají frakčně: hlavní sval celá série, pomocný půl.
  - Každá partie aspoň 2× týdně, velké partie s aspoň 2 dny mezi tréninky.
  - Strop 6–8 sérií na sval a trénink a nová otázka na délku tréninku (45 / 60 / 75+ min) s výpočtem z pauz.
  - Pořadí: komplexní cviky prioritní partie, ostatní komplexní, izolace, lýtka.
  - Začátečník 8–12 opak. RIR 2–3, mírně pokročilý dvojitá progrese RIR 1–2, pokročilý skutečný top set + back-off (nativní odlehčené série) a rest-pause u izolace prioritní partie.
  - Výsledek ukazuje objem proti cíli a zdůvodnění, včetně toho, co se do zvoleného času nevejde.

## Verze 2.4.0 – další běh plánu navazuje na předchozí

- Nový běh plánu (např. 2. kolo Blood and Guts) dřív začínal na 0 kg. Teď, dokud v novém běhu
  není historie, se váhy berou ze **stejného tréninku předchozího běhu** (jinak z posledního výskytu
  cviku v plánu, nakonec z jakéhokoli tréninku). Série, která minule dosáhla horní hranice opakování,
  dostane **+2,5 kg** (+5 lb); ostatní zůstávají. Rest-pause se počítá jen hlavní částí.
- Funguje to i pro první běh plánu u cviků, které už máš odcvičené jinde.

## Verze 2.3.0 – jedna cesta k plánům, jednotný vzhled

- **Bublina „Plány“** (`src/repapex-plans-hub.js`) nahrazuje čtyři roztroušené vstupy (karta
  „Tréninkové plány z PDF“, plovoucí „Najdi split“, „Moje tréninky“, „Programy A/B/C/D“).
  Panel: *Pokračuj v plánu* (postup, další trénink, Začít trénink → náhled → Zahájit), *Další plány*,
  *Najít nový plán* (katalog a import PDF/JSON, programy, Najdi split), *Přehled* (kalendář a historie,
  kontrola týdne). Během tréninku je bublina skrytá.
- **Okna doplňků** (plány, Moje tréninky, programy, Najdi split) mají stejný vysouvací panel
  jako zbytek: úchyt, zaoblení 28 px, pilulková tlačítka, karty #2c2c2e, segmentový přepínač.
- Skupiny sestav i na stránce Spustit.

## Verze 2.2.0 – rest-pause z plánu a skupiny sestav

- **Rest-pause z plánu** se převádí na nativní sérii typu rest-pause (hlavní část + bloky s vlastní
  pauzou). Počet bloků, opakování a pauza se čtou z textu cviku („15 s pauza + 3×3 opakování“,
  „2–3 minisére po 3 opak.“), „rest-pause na 2. sérii“ určuje sérii. „Bez rest-pause“ (deload) se ignoruje.
- **Průvodce rest-pause** (`src/repapex-restpause.js`): po odškrtnutí série spustí nativní časovač
  na pauzu bloku (např. 15 s), pak ukáže „Blok 1 ze 3 · 3 opak.“, po „Blok hotový“ další odpočet
  a po posledním bloku běžnou pauzu cviku. Jde kdykoli ukončit.
- **Skupiny v seznamu sestav** (`src/repapex-routine-groups.js`): nadpisy podle původu – plán
  z PDF/JSON, program, Najdi split, chytrý split (Trénink A–C), Upper / Lower, vlastní – s počtem sestav.
- Oprava: sestavy se stejným názvem (např. dvakrát „Upper A“) se v seznamu přiřazovaly k první z nich.

## Verze 2.1.0 – import tréninkových plánů a nový vzhled

**Import plánů (PDF / JSON) – ověřeno na plánech Blood and Guts 4w a Upper/Lower Density 8w**
- Oprava chyby z verze 1.4.15 (`opengym-programs-core.js`, `activeRows`): nedefinovaná proměnná
  shazovala přípravu tréninku z plánu, takže se do tréninku nepřenesly zahřívací série, rest-pause
  minisérie ani váhy z minulého tréninku. Teď se přenáší vše.
- Pauza z plánu (`restSeconds` u cviku) se nastaví jako pauza cviku.
- Týdny zadané odkazem na jiný týden (`sessionTemplateIds`) se rozepíšou na vlastní tréninky:
  4týdenní plán má 16 tréninků (ne 8), každý týden má svou hlavičku a pokyny a odcvičený den
  v týdnu 1 se nepočítá jako hotový v týdnu 2. Platí i pro už naimportované plány (při otevření).
- `repapex-exercise-match.js`: párování posilovnových názvů na katalog (slovník + synonyma +
  podobnost) – všech 38 cviků obou plánů má obrázek, svaly a sdílenou historii místo vlastních cviků.
  Plány, které už mají vytvořené sestavy, si ponechají své cviky; nové spárování se použije
  pro nové tréninky / nový běh plánu.
- Oprava detekce starých dat: id `pdf-ex-…` už není považováno za poškozený záznam
  (dřív by oprava při startu přejmenovala cviky rozpracovaného tréninku z plánu).
- Coach HUD bere rozsah opakování z plánu (např. 8–10: při 10 přidat váhu, pod 8 ubrat) a
  u cviků s jedinou pracovní sérií neukazuje back-off.

**Vzhled „Glass“** (konec `src/repapex-hud.css`, rozhodnutí popsaná v komentáři)
- Sklo jen na ovládací vrstvě: plovoucí spodní lišta (pilulka), hlavička tréninku, plovoucí
  tlačítka, vysouvací panely, toasty. Karty plné, zaoblení 20 px.
- Jeden akcent – zelená aplikace s černým textem. Jemná zelená/modrá záře v pozadí.
- Respektuje „omezit průhlednost“ a vypnutí skla v nastavení.

## Ověření

Web část aplikace (`assets/public`) byla spuštěná v prohlížeči (mobilní viewport, čeština)
a prošly tyto scénáře:
- poškozená data ze 1.4.x (sestavy + rozpracovaný trénink) → aplikace naběhne bez pádu, data opravena;
- Najdi split → uložení → Plán / Sestavy / Rozvrh se vykreslí, cviky jsou z katalogu;
- Rychlý start programu → nativní trénink s obrázky cviků;
- HUD s historií: 60 kg × 10 → návrh 62,5 kg × 8, back-off 55 kg; „Použít“ zapíše hodnoty;
- okno Tréninkové plány z PDF → otevření plánu a tréninku nativní cestou;
- bez chyb v konzoli.

Nativní část (Android, Health Connect, notifikace) se netestovala – APK je potřeba sestavit
a vyzkoušet na telefonu.

## Sestavení APK

Potřeba: Java 17+, [apktool](https://apktool.org) a Android SDK build-tools (`zipalign`, `apksigner`).

```powershell
.\build-apk.ps1 -Apktool C:\nastroje\apktool.jar -Keystore C:\cesta\k\mojeklice.jks -KeyAlias repapex
```

Výsledek: `dist\RepApex-v2.0.0.apk`.

> **Pozor na podpis.** Aby šla v2 nainstalovat jako aktualizace přes 1.4.x a **zachovala data**,
> musí být podepsaná **stejným klíčem** jako předchozí APK. Pokud ho nemáš, Android vyžaduje
> starou verzi odinstalovat – tím se smažou data na telefonu. V tom případě
> si v Nastavení aplikace exportuj zálohu a po instalaci ji importuj.

## Struktura

- `assets/public/` – webová část aplikace (Capacitor `webDir`)
  - `src/repapex-hud.js`, `src/repapex-hud.css` – doplňky RepApex v2
  - `repapex-preboot.js` – oprava dat před startem
  - `opengym-*.js`, `hybrid-*.js`, `repapex-*.js` – další doplňky
  - `assets/` – sestavený balík aplikace (minifikovaný, needitovat ručně)
- `src/` – kopie `assets/public/src` (pro pohodlí; do APK se balí ta v `assets/public/src`)
- `smali*`, `res/`, `lib/`, `AndroidManifest.xml`, `apktool.yml` – nativní část z apktool

## Licence

Aplikace vychází z openGym (AGPL-3.0). Animace a obrázky cviků v `assets/public/exercise-media`
jsou licencované zvlášť (Gym visual) – viz `assets/public/exercise-media/NOTICE.md`;
repozitář proto drž soukromý.
