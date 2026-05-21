// Suomenkieliset sanat, 4-6 kirjainta.
// Sanat ovat perusmuodossa (nominatiivi / infinitiivi) ja sisältävät
// substantiiveja, adjektiiveja sekä muutamia tuttuja verbejä.

const WORDS = [
  // --- 4 kirjainta ---
  "talo", "kala", "koti", "kuva", "raha", "sana", "vesi", "susi",
  "käsi", "kana", "aamu", "ilta", "joki", "kesä", "kynä", "lasi",
  "maku", "mato", "meri", "nimi", "olut", "paha", "pala", "peli",
  "pino", "puku", "raja", "saha", "sata", "savi", "sika", "sota",
  "suku", "syli", "tila", "tuli", "uuni", "viha", "yksi", "äiti",
  "ääni", "juna", "ihme", "jano", "katu", "keho", "kilo", "kova",
  "laki", "luku", "mehu", "mies", "napa", "onni", "piha", "usko",
  "asia", "jalo", "pula", "näky", "otsa", "pesä", "haju", "moni",
  "lika", "siru", "maja", "uoma", "tomu", "levy",

  // --- 5 kirjainta ---
  "kahvi", "kaiku", "kausi", "kello", "kirja", "kissa", "koira",
  "lapsi", "lehmä", "leipä", "malli", "metsä", "mieli", "mökki",
  "nukke", "omena", "paita", "pelto", "perhe", "pilvi", "poika",
  "puuro", "pyörä", "ranta", "rauha", "ruoka", "saari", "silmä",
  "sisko", "sukka", "suomi", "syksy", "talvi", "terve", "toivo",
  "tunne", "tuoli", "tunti", "tyttö", "vapaa", "voima", "vuori",
  "vuosi", "valas", "nuori", "oikea", "kolme", "neljä", "kaksi",
  "karhu", "lampi", "lehti", "peura", "ruusu", "ankka", "eilen",
  "fakta", "herra", "jänis", "järvi", "kakku", "karva", "kenkä",
  "korva", "kynsi", "lasit", "liesi", "lukko", "luoti", "nappi",
  "niska", "ohjus", "pallo", "patja", "pinta", "pöytä", "rinta",
  "routa", "seinä", "sormi", "suora", "sydän", "tähti", "taulu",
  "tikku", "vauva", "vihko", "viini", "tyyni", "käsky",

  // --- 6 kirjainta ---
  "kanssa", "katsoa", "kierre", "kiltti", "lapset", "lentää",
  "linnut", "matala", "nainen", "näytös", "näyttö", "ohjata",
  "paperi", "pelata", "peruna", "puhdas", "ruoska", "tarina",
  "tehdas", "toinen", "tuhota", "ulkona", "varten", "vihreä",
  "ystävä", "vaikea", "kuvata", "halata", "neuvoa", "valita",
  "miehet", "naiset", "sokeri", "enkeli", "käärme", "pankki",
  "portti", "sirkka", "teltta", "kioski", "kerros", "hammas",
  "taivas", "talous", "paljon", "tuoksu", "unelma", "kaivos",
  "kaulus", "kihlat", "kirkko", "kunnia", "lapsus", "luopua",
  "paikka", "raitti", "seteli", "siemen", "tapaus", "tarkka",
  "teksti", "typerä", "valkea", "älykäs"
];

// Helppokäyttöinen vakio – muutoin sama
if (typeof module !== "undefined" && module.exports) {
  module.exports = WORDS;
}
