# Jatko plääni – Kognitiivisen harjoituksen laajennus

Tämä dokumentti kuvaa, miten nykyinen **työllisen sanamuistin** -sovellus laajennetaan moniosaiseksi harjoituskokeeksi. Nykyinen toteutus (`index.html`, `app.js`, `words.js`) säilyy ensimmäisenä osiona; uudet osiot lisätään rinnalle moduuleina.

**Viite nykytilaan:** ks. `plan.md` (alkuperäinen suunnitelma) ja `progress.md` (toteutuksen tila).

---

## 1. Tavoite

Kokelas voi valita:

1. **Koko koe** – kaikki valitut osiot peräkkäin yhdessä istunnossa, yhteinen loppuyhteenveto.
2. **Yksittäinen osio** – vain yksi tehtävätyyppi (esim. vain reaktiotesti tai vain muistipeli).

Tarkoitus on harjoittaa useita kognitiivisia taitoja samassa mobiiliystävällisessä sovelluksessa, ei vain työmuistia.

---

## 2. Osiorakenne (moduulit)

| ID | Otsikko | Tila | Kuvaus lyhyesti |
|----|---------|------|-----------------|
| `memory` | Työllinen sanamuisti | ✅ Valmis | Sana 2,5 s → matikka → muistelu (nykyinen sovellus) |
| `reaction` | Reaktiotesti | ⬜ Suunniteltu | Reagointi visuaaliseen/äänimerkkiin mahdollisimman nopeasti |
| `focus` | Keskittymiskyky | ⬜ Suunniteltu | Odota tapahtumaa, paina nappia oikeaan aikaan (ei liian aikaisin) |
| `map` | Muistipeli (kartta) | ⬜ Suunniteltu | Paikat näkyvät → piilotus → "Missä on X?" |
| `blocks` | Avaruudellinen hahmottaminen | ⬜ Suunniteltu | Palikka kulmassa → valitse oikea näkymä toisesta kulmasta/suunnasta |

---

## 3. Aloitusnäyttö ja valinta (uusi UX)

### 3.1 Päänäkymä `#hub`

Korvaa tai laajentaa nykyistä `#view-welcome`:

- **Otsikko:** esim. "Kognitiivinen harjoituskoe"
- **Valintatila:**
  - **Koko koe** – valitse osiot (checkboxit tai toggle), järjestys kiinteä tai järjestettävä.
  - **Yksi osio** – napin/ kortin valinta suoraan haluttuun moduuliin.
- **Asetukset per osio** (näytetään vain valitulle / laajennettavissa):
  - Sanamuisti: kierrokset 3–10 (nykyinen slider).
  - Reaktio: kierrosten määrä, viivealue.
  - Keskittymiskyky: kierrosten määrä, odotusajan vaihtelu.
  - Kartta: ruudukon koko, kierrosten määrä.
  - Palikat: kierrosten määrä, vaikeustaso (kulmien määrä).
- **Aloita** – käynnistää valitun polun.

### 3.2 Koko koe – kulku

```
HUB → (valitut moduulit järjestyksessä) → OSIO_1 → … → OSIO_N → YHTEENVETO → HUB
```

**Ehdotettu oletusjärjestys** (voidaan muuttaa):

1. Reaktiotesti (lämmittely, nopea)
2. Keskittymiskyky
3. Työllinen sanamuisti (nykyinen)
4. Muistipeli (kartta)
5. Palikkatehtävä (raskain visuaalisesti → loppuun)

Jokaisen osion jälkeen lyhyt **osioraportti** (pisteet, oikeat/väärät). Lopussa **kokonaisyhteenveto** kaikista osioista.

### 3.3 Yksittäinen osio

```
HUB → valittu moduuli → moduulin intro (ohjeet) → tehtävät → moduulin tulokset → HUB
```

Ei pakollista yhteenvetoa muiden osioiden kanssa.

---

## 4. Uusien osioiden spesifikaatio

### 4.1 Reaktiotesti (`reaction`)

**Tarkoitus:** mitata ja harjoitella reaktionopeutta sekä tarkkuutta.

**Kulku yhdellä kierroksella:**

1. **Valmistelu** – ruudulla teksti "Odota…" tai neutraali kohde. Satunnainen odotusaika (esim. 1,5–4 s).
2. **Ärsyke** – näytetään selkeä merkki (esim. vihreä ympyrä, "PAINA!" -teksti tai ääni valinnaisesti).
3. **Vastaus** – kokelas painaa yhtä isoa painiketta mahdollisimman nopeasti.
4. **Palaute** – reaktioaika ms, oikein jos painettu ärsykkeen jälkeen eikä ennen sitä.

**Virheet:**

- **Liian aikainen** (ennenaikainen painallus odotusvaiheessa) → kierros hylätty / 0 pistettä, varoitus.
- **Liian myöhään** (esim. yli 2 s ärsykkeen jälkeen) → kierros päättyy, huono tulos.

**Parametrit:**

- Kierrokset: esim. 5–15.
- Odotus: satunnainen välillä `minDelay`–`maxDelay`.
- Ärsykkeen tyyppi: väri / muoto / teksti (vaihtelu estää automatisoinnin).

**Pisteytys (ehdotus):**

- Oikea-aikainen painallus: pisteet reaktioajan mukaan (nopeampi = enemmän), tai binääri oikein/väärin + keskiarvo ms tuloksissa.
- Ennenaikainen: 0 pistettä kierrokselle.

**Tekninen huomio:** `performance.now()` aikaleimoille; estä tuplaklikkaukset; kosketusnäyttö `touchstart` + `click`.

---

### 4.2 Keskittymiskyky (`focus`)

**Tarkoitus:** harjoitella odottamista ja reagointia **oikeaan hetkeen** (ei liian aikaisin, ei liian myöhään).

**Ero reaktiotestiin:** ärsyke ei tule satunnaisesti "heti kun näkee", vaan kokelas odottaa **ennalta määriteltyä tai opastettua signaalia** tietyn ajanjakson jälkeen.

**Kulku yhdellä kierroksella:**

1. **Ohje** – esim. "Paina nappia kun näet sinisen ympyrän" (tai "kun kuulet piippauksen").
2. **Odotusvaihe** – neutraali ruutu, kesto satunnainen (esim. 3–8 s).
3. **Tapahtuma** – kohde ilmestyy (väri, ääni, animaatio).
4. **Vastausikkuna** – kokelas painaa nappia. Oikea vastaus = painallus tapahtuman jälkeen, mutta ennen aikarajaa (esim. 1,5 s).

**Virheet:**

- Painallus ennen tapahtumaa → "Liian aikainen".
- Painallus tapahtuman jälkeen mutta yli aikarajan → "Liian myöhään".
- Ei painallusta → "Ei vastattu".

**Parametrit:**

- Kierrokset: 5–12.
- Odotusaika: satunnainen väli.
- Tapahtuman tyyppi: visuaalinen (äänen voi lisätä myöhemmin).

**Pisteytys (ehdotus):**

- Oikea-aikainen painallus: +1 (tai aikaikkunan sisällä: täydet pisteet keskellä ikkunaa, vähemmän reunalla).
- Liian aikainen / myöhään / ei vastausta: 0.

**UX:** selkeä ero reaktiotestiin – esim. keskittymiskyvyssä aina sama ohjeteksti kierroksen alussa, reaktiotestissä vain "Odota" ilman tarkkaa signaalia etukäteen.

---

### 4.3 Muistipeli – kartta (`map`)

**Tarkoitus:** visuaalinen paikkamuisti (spatial memory), ei sanalistaa.

**Kulku yhdellä sessiolla:**

1. **Esittely** – ruudukko tai kartta (esim. 3×3, 4×4 tai 4×3). Jokaisessa solussa **uniikki paikka** (ikoni, väri+symboli tai lyhyt nimi: "puu", "talo", "järvi"…).
2. **Opetteluvaihe** – kaikki paikat näkyvät X sekuntia (esim. 5–10 s, riippuu ruudukon koosta).
3. **Piilotus** – kaikki solut tyhjiä tai peitetty (yhtenäinen "?" tai harmaa laatta).
4. **Kysymyskierrokset** (N kpl):
   - Näytetään: "Missä on **järvi**?" (tai korostettu ikoni nimellä).
   - Kokelas napauttaa yhden ruudun.
   - Palaute: oikein/väärin, seuraava kysymys.
5. **Tulos** – oikeat osumat / N, lista väärin menneistä.

**Parametrit:**

- Ruudukko: 3×3 (helppo), 4×4 (keski), 4×5 (vaikea).
- Paikkojen setti: generoidaan ruudukon kokoiseksi (ei toistoja).
- Kysymyksiä: yhtä monta kuin paikkoja tai alijoukko (esim. 5 satunnaista 9:stä).

**Pisteytys:**

- Oikea ruutu: +1 per kysymys.
- Väärä ruutu: 0, näytä oikea paikka lyhyesti palautteessa (oppiminen).

**Tekninen huomio:**

- Paikat tallennetaan indekseinä `0 … rows*cols-1`.
- SVG- tai CSS-grid -kartta; kosketus `button` per solu saavutettavuuden vuoksi.
- Vältä pelkkää tekstiä pienissä soluissa – käytä väriä + yksinkertaista kuvaketta.

---

### 4.4 Palikkatehtävä – kulma / suunta (`blocks`)

**Tarkoitus:** avaruudellinen hahmottaminen: tunnistaa, miltä sama palikka näyttää eri kulmasta tai kääntyneenä.

**Kulku yhdellä kierroksella:**

1. **Esimerkki** – yksi **lähdepalikka** (2D tai 2.5D projektio), kiinteä kulma (esim. 45°).
2. **Kysymys** – "Miltä tämä palikka näyttää, jos sitä kierretään 90° oikealle?" (tai "katsottuna ylhäältä", "peilattuna").
3. **Vastausvaihtoehdot** – 3–4 vaihtoehtoa (yksi oikea, loput distraktorit).
4. Kokelas valitsee yhden → palaute → seuraava kierros.

**Palikan esitys:**

- **MVP:** yksinkertainen 3D-näkö (kolme näkyvää tahkoa) SVG:llä tai CSS 3D `transform`.
- Vaihtoehdot generoidaan: oikea rotaatio/peilaus + väärät (eri kulma, peilikuva, väärä tahko korostettu).

**Parametrit:**

- Kierrokset: 5–10.
- Vaikeus: 90° / 180° rotaatio; myöhemmin yhdistelmät.
- Distraktorien määrä: 3 tai 4 vastausvaihtoehtoa.

**Pisteytys:**

- Oikea valinta: +1.
- Väärä: 0.

**Tekninen huomio:**

- Palikkamallit JSON-taulukossa (esim. tahkojen värit ja näkyvät sivut kulman mukaan).
- `renderBlock(angle)` + `getRotatedBlock(angle, delta)`.
- Distraktorit: satunnainen väärä kulma tai peilaus samasta mallista.

---

## 5. Tekninen arkkitehtuuri (refaktorointi)

Nykyinen `app.js` kasvaa liian suureksi. Jatkoversiossa suositeltu jako:

```
d:\Projects\Koe\
├── index.html
├── styles.css              # Yhteiset + moduulikohtaiset luokat
├── js/
│   ├── main.js             # Käynnistys, hub, reititys
│   ├── session.js          # Istunto: valitut moduulit, tulokset
│   ├── modules/
│   │   ├── memory.js       # Nykyinen sanamuisti (siirretty app.js:stä)
│   │   ├── reaction.js
│   │   ├── focus.js
│   │   ├── map.js
│   │   └── blocks.js
│   └── shared/
│       ├── utils.js        # shuffle, randInt, normalize…
│       ├── scoring.js      # Yhteinen pistelaskenta
│       └── views.js        # Näkymien näyttäminen/piilottaminen
├── data/
│   ├── words.js
│   ├── map-places.js       # Paikkojen nimet/ikonit
│   └── block-shapes.js     # Palikkamallit
├── plan.md
├── progress.md
└── jatko-plaani.md         # Tämä tiedosto
```

### 5.1 Moduulisopimus

Jokainen moduuli exporttaa saman rajapinnan:

```js
// Ehdotus – ei toteutettu vielä
const Module = {
  id: "reaction",
  title: "Reaktiotesti",
  description: "…",
  settingsSchema: [ { key: "rounds", type: "range", min: 5, max: 15 } ],
  run(session, settings) { /* palauttaa Promise<ModuleResult> */ },
};

// ModuleResult
{
  moduleId: "reaction",
  points: 8,
  maxPoints: 10,
  percent: 80,
  details: { /* moduulikohtainen data */ }
}
```

`main.js` kutsuu valitut moduulit järjestyksessä ja kerää tulokset `session.moduleResults[]`-taulukkoon.

### 5.2 Tilakone (laajennettu)

```
HUB
  ├─ (koko koe) → MODULE_INTRO[0] → MODULE_RUN[0] → MODULE_RESULT[0] → … → SUMMARY → HUB
  └─ (yksi osio) → MODULE_INTRO → MODULE_RUN → MODULE_RESULT → HUB
```

Nykyinen `WELCOME → SHOW_WORD → …` siirtyy `memory`-moduulin sisäiseksi tilakoneeksi.

### 5.3 HTML-rakenne

- `#view-hub` – uusi päänäkymä.
- `#view-summary` – koko koe: kaikkien osioiden yhteenveto.
- Moduulikohtaiset näkymät omissa `section`-lohkoissa tai dynaamisesti injektoidaan (ensin staattiset sectionit, kuten nykyään).

### 5.4 Yhteinen tyyli

- Säilytä nykyiset CSS-muuttujat ja mobile-first-periaatteet.
- Uudet komponentit: `.grid-map`, `.block-option`, `.reaction-btn`, `.focus-timer` (visuaalinen odotus, ei pakollinen countdown).

---

## 6. Toteutusvaiheet

### Vaihe A – Perusrakenne (ensin)
- [x] `jatko-plaani.md` hyväksytty (tämä dokumentti)
- [x] Hub-näkymä: valinta "Koko koe" / yksittäinen osio
- [x] Refaktoroi sanamuisti omaan `modules/memory.js`
- [x] `main.js` + `session.js` + moduulireititys
- [x] Yksittäisen osion polku toimii sanamuistille
- [x] Koko koe: moduuliketju + yhteenveto

### Vaihe B – Reaktiotesti
- [x] UI: odota → ärsyke → painike
- [x] Aikaleimat, ennenaikaisen painalluksen esto
- [x] Tulosnäkymä (keskiarvo ms, virheet)

### Vaihe C – Keskittymiskyky
- [x] UI: ohje → odotus → tapahtuma → vastausikkuna
- [x] Erottelu reaktiomoduulista (eri copy ja logiikka)

### Vaihe D – Muistipeli (kartta)
- [x] Ruudukko, paikkojen data, opettelu-/piilotusvaiheet
- [x] Satunnaiset kysymykset, pisteytys

### Vaihe E – Palikkatehtävä
- [x] Palikkamallit + renderöinti
- [x] Vastausvaihtoehdot, rotaatio/peilaus

### Vaihe F – Koko koe & viimeistely
- [x] Kaikki moduulit ketjussa + kokonaisyhteenveto
- [x] localStorage: paras tulos moduuleittain + koko koe
- [x] Mobiiliystävällinen UI (mobile-first CSS)

---

## 7. Yhteinen pisteytys ja raportointi

### Osioittain
Jokainen moduuli laskee omat `points` / `maxPoints` ja `percent`.

### Koko koe
- **Kokonaisprosentti:** summa(pisteet) / summa(max) kaikista valituista osioista.
- **Yhteenvetonäkymä:** taulukko tai kortit:

| Osio | Tulos | Huomio |
|------|-------|--------|
| Reaktiotesti | 7/10 (70 %) | Keskireaktio 420 ms |
| Keskittymiskyky | 9/10 | 1 liian aikainen |
| Sanamuisti | 12/15 (80 %) | … |
| … | … | … |

### Aikamittaus
- Sanamuistissa ei kokonaisaikaa (nykyinen päätös säilyy).
- Reaktio- ja keskittymisosioissa **reaktioaika** on osa tulosta, ei "koe kesti X min".

---

## 8. Avoimet kysymykset (päätettävä ennen toteutusta)

1. **Koko koe – pakolliset osiot:** voiko jättää osion pois valinnasta, vai onko "koko koe" aina kaikki viisi?
2. **Järjestys:** kiinteä (suositus yllä) vai käyttäjän järjestettävä?
3. **Reaktio vs. keskittymiskyky:** riittääkö visuaalinen ärsyke, vai tarvitaanko ääni heti?
4. **Kartta:** realistinen karttakuva vai abstrakti ruudukko riittää MVP:hen?
5. **Palikat:** 2D-vääristetyt palikat riittävätkö, vai halutaanko oikea 3D (WebGL / three.js)?
6. **Ikäryhmä / vaikeus:** yksi globaali vaikeus vai per-moduuli slider?
7. **Tulosten tallennus:** sama `localStorage`-avain vai erillinen historia per `moduleId`?

---

## 9. Riippuvuus nykyisestä koodista

| Nykyinen | Jatkoversiossa |
|----------|----------------|
| `app.js` (monoliitti) | Jaetaan `main.js` + `modules/memory.js` |
| `#view-welcome` | `#view-hub` + moduulivalinta; sanamuistin intro moduulin sisällä |
| `words.js` | `data/words.js` (sama sisältö) |
| Matikka 50/50 | Säilyy sanamuisti-osiossa |
| `progress.md` | Päivitetään vaiheittain tai uusi `progress-jatko.md` |

---

## 10. Lyhyt yhteenveto

Sovellus muuttuu **modulaariseksi harjoitusalustaksi**: nykyinen sanamuisti on osio 1/5, ja neljä uutta osiota täydentävät sitä. Keskeinen UX-muutos on **hub**, josta kokelas valitsee joko koko kokeen tai yhden osion. Teknisesti tarvitaan refaktorointi moduuleihin ja yhteinen istunto/tulosputki ennen kuin uusia tehtäviä kannattaa lisätä yksi kerrallaan vaiheissa B–E.
