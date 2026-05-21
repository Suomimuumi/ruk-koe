# Työnkulun seuranta

## Tila: Jatkoversio toteutettu (2026-05-21)

Modulaarinen **Kognitiivinen harjoituskoe** – kaikki `jatko-plaani.md`:n vaiheet A–F.

### Tiedostorakenne

```
index.html
styles.css
data/words.js, map-places.js, block-shapes.js
js/main.js, session.js
js/shared/utils.js, scoring.js, views.js, storage.js
js/modules/registry.js, memory.js, reaction.js, focus.js, map.js, blocks.js
```

Vanha `app.js` ja juuren `words.js` eivät ole enää käytössä (säilytetty varmuuskopiona).

### Ominaisuudet

- **Hub:** koko koe (valittavat osiot) tai yksi osio (korttivalinta)
- **5 moduulia:** reaktio → keskittyminen → sanamuisti → kartta → palikat
- **Osioraportit** + **kokonaisyhteenveto** (koko koe)
- **localStorage:** `koe-best-{moduleId}` ja `koe-best-full`

### Käyttö

Avaa `index.html` selaimessa tai:

```powershell
cd d:\Projects\Koe
python -m http.server 8000
```
