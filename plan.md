# Suunnitelma: Työllisen sanamuistin harjoituskoe

Mobiiliystävällinen yhden sivun web-sovellus (HTML + CSS + JS), joka harjoittaa työmuistia: kokelas näkee vuorotellen sanoja ja matemaattisia ongelmia, ja lopuksi muistelee sanat järjestyksessä.

## 1. Yleiskuvaus

### Kokeen kulku
1. **Aloitusnäyttö** – Lyhyt esittely, ohjeet ja "Aloita koe" -painike. Kokelas valitsee tason (kierrosten määrä 3–10).
2. **Kierros** (toistuu valitun määrän kerran):
   1. Näytetään 4–6-kirjaiminen suomenkielinen sana **2.5 sekuntia**.
   2. Näytetään keskivaikea matemaattinen lauseke (yhteen-/vähennyslaskuja isommilla luvuilla, kerto- ja jakolaskuja sekä yksinkertaisia yhtälöitä). Kokelas vastaa **Oikein / Väärin**.
3. **Muistelu** – Kierrosten jälkeen kokelas kirjoittaa muistamansa sanat järjestyksessä.
4. **Tulosnäyttö** – Pisteet, oikein muistetut sanat, väärin muistetut sanat ja matikan oikeellisuus.

### Pisteytys
- **Sana oikein oikealla paikalla**: +2 pistettä
- **Sana oikein väärällä paikalla**: +1 piste
- **Matikkaongelma oikein**: +1 piste
- Lopullinen prosenttitulos suhteessa maksimipisteisiin.

## 2. Käyttäjäkokemus & UI

### Periaatteet
- **Mobile-first**: täysleveä layout, isot kosketettavat painikkeet (vähintään 48×48 px).
- **Häiriötön**: vain yksi elementti kerrallaan ruudulla, ei vilkkuvia animaatioita kokeen aikana.
- **Selkeä typografia**: sana ruudun keskellä isolla fontilla (n. 4–5rem).
- **Tumma teema oletuksena** silmäystävällisyyden vuoksi.

### Näkymät (yhden sivun navigointi `display: none` / `hidden`-attribuutilla)
1. `#welcome` – Otsikko, ohjeet, taso valittavissa (slider tai painikkeet 3–10), "Aloita" -painike.
2. `#word` – Sana keskellä, hienovarainen edistymispalkki yläreunassa.
3. `#math` – Lauseke (esim. `27 + 38 = 65`, `8 × 7 = 54`, `72 ÷ 9 = 8` tai `x + 14 = 23, x = 9`), kaksi suurta painiketta: "Oikein" ja "Väärin".
4. `#recall` – Kenttä sanan kirjoittamiseen + "Lisää" -painike, lista jo kirjoitetuista sanoista (mahdollisuus poistaa), "Valmis"-painike.
5. `#results` – Yhteenveto, sanalista vertailuna (oikea järjestys vs. kokelaan vastaukset), pisteet, "Uusi koe" -painike.

## 3. Tekninen rakenne

### Tiedostot
```
index.html       # Yksi sivu, sisältää kaikki näkymät
styles.css       # Tyylit, CSS-muuttujat teemalle
app.js           # Sovelluslogiikka (tilakone)
words.js         # Sanalista (4–6-kirjaimisia suomalaisia sanoja, n. 100–200 kpl)
manifest.webmanifest  # PWA-manifesti (valinnainen)
service-worker.js     # Offline-tuki (valinnainen)
```

### Tilakone (`AppState`)
```
WELCOME → SHOW_WORD → SHOW_MATH → (toista kierroksen verran) → RECALL → RESULTS → WELCOME
```

### Tietorakenteet
```js
session = {
  rounds: 5,                  // valittu kierrosmäärä
  currentRound: 0,
  words: ["kissa", "talo", ...],   // arvotut sanat järjestyksessä
  mathProblems: [
    // Esim. peruslasku: 27 + 38 = ?
    { type: "arith", a: 27, op: "+", b: 38, shown: 65, correct: true, userAnswer: true },
    // Esim. yhtälö: x + 14 = 23 -> x = ?
    { type: "equation", expression: "x + 14 = 23", variable: "x", shown: 9, correct: true, userAnswer: false }
  ],
  recalledWords: []
}
```

### Avainfunktiot
- `pickRandomWords(n)` – arpoo `n` sanaa `WORDS`-listasta ilman toistoja.
- `generateMathProblem()` – arpoo lausekkeen yhdestä neljästä tyypistä (ks. alla). Tulos näytetään ja n. 50% ajasta tarkoituksella väärä (poikkeama ±1–10).
- `showWord(word)` – näyttää sanan, käynnistää 2500ms ajastimen.
- `showMath(problem)` – näyttää ongelman, odottaa käyttäjän vastausta.
- `nextStep()` – siirtää tilakonetta eteenpäin.
- `evaluateRecall(recalled, original)` – laskee pisteet (oikea paikka / oikea sana / puuttuvat).
- `renderResults()` – piirtää lopputuloksen.

### Matikkaongelmien tyypit
Arvotaan tasaisesti seuraavista (paino voi olla painotettu helpompiin):
1. **Yhteenlasku** – luvut välillä 11–99, esim. `47 + 36 = 83`.
2. **Vähennyslasku** – luvut välillä 11–99 (lopputulos ≥ 0), esim. `82 − 47 = 35`.
3. **Kertolasku** – pieni × keskikokoinen (esim. 2–12 × 2–12), esim. `8 × 7 = 56`.
4. **Jakolasku** – generoidaan kertolaskusta käänteisesti, jotta tulos on aina kokonaisluku. Esim. `72 ÷ 9 = 8`.
5. **Yhtälö** – yhden muuttujan helppo yhtälö, esim. `x + 14 = 23`, `3x = 21`, `x − 5 = 12`. Näytetään väitetty `x`:n arvo, ja kokelas päättää onko se oikein.

## 4. Aikataulutus & ajastimet
- **Sanan näyttöaika**: tasan 2500 ms (`setTimeout`).
- Edistymispalkki täyttyy CSS-animaationa samassa ajassa visuaaliseksi vihjeeksi.
- Matikkavaiheella ei aikarajaa – kokelas saa miettiä rauhassa. Kokeen kokonaisaikaa ei mitata eikä näytetä.

## 5. Saavutettavuus
- Riittävät kontrastit (WCAG AA).
- Painikkeissa selkeät tekstit ja `aria-label`-attribuutit.
- Tukee näppäimistöä (Enter = "Oikein", välilyönti = "Väärin"; tai vasen/oikea nuoli).
- Käytetään `prefers-reduced-motion`-mediaa: ei animaatioita jos käyttäjä on poistanut ne käytöstä.
- Fonttikoko skaalautuu `rem`-yksiköillä.

## 6. Mobiilioptimointi
- `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`
- Estetään tuplatouch-zoomi sanakortin painikkeissa (`touch-action: manipulation`).
- Suuret tap-targetit, ei pieniä linkkejä.
- `100dvh` korkeudelle, jotta mobiiliselainten URL-palkki ei riko layoutia.

## 7. Datan tallennus (valinnainen)
- `localStorage`: tallennetaan viimeisimmät 10 koetulosta ("oma ennätys").
- Aloitusnäytöllä lyhyt yhteenveto: keskimääräiset pisteet, paras tulos.

## 8. PWA-ominaisuudet (valinnainen, vaihe 2)
- `manifest.webmanifest`: nimi, ikoni, väri, `display: standalone`.
- `service-worker.js`: välimuistittaa sovellusresurssit offline-käyttöä varten.
- Asennettavuus puhelimen aloitusnäytölle.

## 9. Toteutuksen vaiheistus

### Vaihe 1 – MVP (perustoiminnallisuus)
- [ ] `index.html` runko ja kaikki näkymät
- [ ] `styles.css` mobile-first tyylit
- [ ] `words.js` sanalista (vähintään 100 sanaa)
- [ ] Tilakone ja näkymien vaihto
- [ ] Sanan näyttö 2.5s ajastimella
- [ ] Matikkalausekkeen luonti & vastauksen tarkistus
- [ ] Muistelunäkymä ja syöte
- [ ] Pisteytys ja tulosnäkymä

### Vaihe 2 – Viimeistely
- [ ] Edistymispalkki ja animaatiot
- [ ] Tason valinta (3–10 kierrosta)
- [ ] Saavutettavuus (näppäimistö, aria)
- [ ] Tulosten tallennus localStorageen
- [ ] Tumma/vaalea teema

### Vaihe 3 – Lisäominaisuudet
- [ ] PWA (manifesti + service worker)
- [ ] Tilastot ja edistymisen seuranta
- [ ] Ääniefektit (valinnaisesti)
- [ ] Eri vaikeustasot (sanan pituus, näyttöaika)

## 10. Avoimet kysymykset
1. **Sanalista**: käytetäänkö valmista suomenkielistä sanalistaa vai luodaanko oma? (Suositus: oma curated lista, jotta laadukkaita yleiskielisiä sanoja.)
2. **Matikan tyyppien painotus**: arvotaanko jokainen tyyppi (+, −, ×, ÷, yhtälö) yhtä todennäköisesti, vai painotetaanko helpompia (esim. ÷ ja yhtälö harvemmin)?
3. **Muistelun järjestys**: pakotetaanko järjestys (sanat kirjoitetaan yksi kerrallaan), vai voiko muokata vapaasti?
4. **Pisteytyslogiikka**: hyväksytäänkö pienet kirjoitusvirheet (Levenshtein-etäisyys 1)?
5. **Kieli**: tuetaanko useita kieliä, vai pelkkä suomi?
