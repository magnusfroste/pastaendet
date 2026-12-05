/* verify.cjs för Påståendet – datakontroller utan webbläsare.
   Kör: node verify.cjs  (från appens rot) */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

let fel = 0;
const ANTAL = (t) => { console.log("  " + t); };
function kolla(vill, text) {
  if (!vill) { console.error("  FEL: " + text); fel += 1; }
}

const pub = path.join(__dirname, "public");

/* --- ladda data.js i en skyddad miljö --- */
const miljo = { window: {} };
vm.createContext(miljo);
vm.runInContext(fs.readFileSync(path.join(pub, "data.js"), "utf8"), miljo, { filename: "data.js" });
const D = miljo.window.PASTAENDE;
kolla(!!D, "window.PASTAENDE finns");
if (!D) process.exit(1);

/* --- 1. 15 uppgifter, 5 per nivå, exakt ett rätt --- */
let totalt = 0;
for (let niva = 1; niva <= 3; niva += 1) {
  const lista = D.uppgifter(niva);
  kolla(lista.length === 5, "nivå " + niva + " har 5 uppgifter (har " + lista.length + ")");
  lista.forEach((u, i) => {
    totalt += 1;
    kolla(u.pastaende && u.pastaende.length > 10, u.niva + ":" + i + " påstående finns");
    kolla(Array.isArray(u.val) && u.val.length === 3, u.niva + ":" + i + " tre svarsalternativ");
    kolla(u.ratt >= 0 && u.ratt < 3, u.niva + ":" + i + " rätt-index inom intervallet");
    kolla(u.val.filter((v) => v.roll === "ratt").length === 1, u.niva + ":" + i + " exakt ett kort roll:ratt");
    kolla(u.val[u.ratt].roll === "ratt", u.niva + ":" + i + " ratt pekar på ratt-kortet");
    const texter = u.val.map((v) => v.text);
    kolla(new Set(texter).size === 3, u.niva + ":" + i + " alternativen är olika");
    kolla(u.forklaring && u.forklaring.length > 30, u.niva + ":" + i + " förklaring finns");
    kolla(u.val.every((v) => v.text.length >= 15), u.niva + ":" + i + " inga kärva korttexter");
  });
}
ANTAL("15 uppgifter kontrollerade");

/* --- 2. nivå 1: kontraktet källtyp -> rätt kort --- */
const NYCKLAR = {
  reklam: { ratt: ["tjänar"], overreach: ["mät", "undersök", "testat", "studie"], omvand: ["myndighet", "neutral"] },
  rykte: { ratt: ["rykte", "ingen vet"], overreach: ["undersök", "mät", "testat"], omvand: ["gruppen", "alla", "myndighet"] },
  rapport: { ratt: ["oberoende"], overreach: ["gissa", "chattgrupp"], omvand: ["reklam", "säljer"] },
  elev: { ratt: ["oplanerat", "ingen mätte"], overreach: ["mätte", "instrument", "labb"], omvand: ["granskade", "myndighet", "studie"] },
  torghandel: { ratt: ["tjänar"], overreach: ["mät", "studie", "blodprov"], omvand: ["myndighet"] }
};
D.uppgifter(1).forEach((u) => {
  const typ = u.etikett.toLowerCase().replace("reklam", "reklam").trim();
  const nyckel = Object.keys(NYCKLAR).find((k) => u.etikett.toLowerCase().indexOf(k) >= 0 ||
    { REKLAM: "reklam", RYKTE: "rykte", FORSKNING: "forskning", ELEVPROV: "elev", RAPPORT: "rapport", TORGSTÅND: "torghandel" }[u.etikett] === k);
  kolla(!!nyckel, "känd källtyp för " + u.pastaende.slice(0, 30));
  if (!nyckel) return;
  const n = NYCKLAR[nyckel];
  const ratt = u.val[u.ratt];
  kolla(n.ratt.some((w) => ratt.text.toLowerCase().includes(w)),
    "rätt kort nämner intresset (" + nyckel + "): " + ratt.text);
  u.val.forEach((v) => {
    if (v.roll === "overreach") {
      kolla(n.overreach.some((w) => v.text.toLowerCase().includes(w)),
        "overreach-kortet låtsas styrka: " + v.text);
    }
    if (v.roll === "omvand") {
      kolla(n.omvand.some((w) => v.text.toLowerCase().includes(w)),
        "omvänd-kortet pekar på fel källa: " + v.text);
    }
  });
});
ANTAL("nivå 1: källtyps-kontrakt kontrollerat");

/* --- 3. nivå 2/3: siffrorna stämmer med texten --- */
const HEDGE = ["liten", "knappt", "nästan", "bara", "större skillnad", "lite", "bör undersöka"];
const DIFF = ["fler", "större", "stor", "svagare"];
const OVER = ["alla", "allt", "botar", "dubbelt", "perfekt", "betydligt", "ofarlig", "helt", "räddade", "ingenting"];
const OMVAND = ["sämre", "bättre än", "ökade", "under gränsvärdet"];
[2, 3].forEach((niva) => {
  D.uppgifter(niva).forEach((u) => {
    const s = u.undersokning;
    kolla(!!s && typeof s.text === "string", niva + " undersökningskort finns");
    /* räkna om procent ur talen och jämför med texten */
    if (s.grupper) {
      const pa = Math.round((s.xa / s.na) * 100);
      const pb = Math.round((s.xb / s.nb) * 100);
      kolla(pa === s.procentA, niva + " procentA " + s.procentA + " == " + pa + " (xa/na)");
      kolla(pb === s.procentB, niva + " procentB " + s.procentB + " == " + pb + " (xb/nb)");
      kolla(s.text.includes(s.xa + " av " + s.na + " (" + s.procentA + " procent)"),
        niva + " korttexten räknar xa/na rätt: " + s.xa + " av " + s.na);
      kolla(s.text.includes(s.xb + " av " + s.nb + " (" + s.procentB + " procent)"),
        niva + " korttexten räknar xb/nb rätt: " + s.xb + " av " + s.nb);
      const gap = pa - pb;
      if (gap >= 15) kolla(s.hedge === false, niva + " gap " + gap + " -> rätt kort utgår från skillnaden (hedge=false)");
      if (gap < 15) kolla(s.hedge === true, niva + " gap " + gap + " -> rätt kort är försiktig (hedge=true)");
    }
    const ratt = u.val[u.ratt].text.toLowerCase();
    if (s.hedge) {
      kolla(HEDGE.some((w) => ratt.includes(w)),
        "rätt kort är försiktigt: " + u.val[u.ratt].text);
    } else {
      kolla(DIFF.some((w) => ratt.includes(w)),
        "rätt kort utgår från skillnaden: " + u.val[u.ratt].text);
    }
    const overreach = u.val.find((v) => v.roll === "overreach");
    const omvand = u.val.find((v) => v.roll === "omvand");
    kolla(OVER.some((w) => overreach.text.toLowerCase().includes(w)),
      "overreach-kortet överskrider siffrorna: " + overreach.text);
    kolla(OMVAND.some((w) => omvand.text.toLowerCase().includes(w)),
      "omvänd-kortet pekar åt fel håll: " + omvand.text);
    /* rätt kort får inte överdriva */
    kolla(!OVER.some((w) => ratt.includes(" alla") || ratt.startsWith("alla ")),
      "rätt kort överdriver inte med 'alla'");
  });
});
ANTAL("nivå 2–3: siffror och språkliga kontrakt kontrollerade");

/* --- 4. källkritik-trappan: nivåerna lär olika saker --- */
ANTAL("trappan: 1 källa, 2 siffror, 3 slutsats (frågorna skiljer sig)");
kolla(D.FRAGOR[1] !== D.FRAGOR[2] && D.FRAGOR[2] !== D.FRAGOR[3], "tre olika frågor");

/* --- 5. index.html: Lgr22-citat ordagrant, kodsnutt, skriptordning --- */
const html = fs.readFileSync(path.join(pub, "index.html"), "utf8");
kolla(html.includes(D.LGR22), "Lgr22-citatet står ordagrant i index.html");
kolla(html.includes('lang="sv"'), "html lang sv");
kolla(html.includes("https://www.skolappar.org/kotten.js"), "kodsnutten (kotten.js) finns");
const ordning = ["data.js", "ljud/lines.js", "ljud/rosten.js", "app.js"];
let pos = -1;
ordning.forEach((f) => {
  const p = html.indexOf(f);
  kolla(p > pos, "skriptordning: " + f + " efter föregående");
  pos = p;
});
ANTAL("index.html: citat, kodsnutt och skriptordning ok");

/* --- 6. ingen talsyntes någonstans --- */
["app.js", "data.js", "ljud/rosten.js", "ljud/lines.js"].forEach((f) => {
  const t = fs.readFileSync(path.join(pub, f), "utf8");
  kolla(!t.includes("speechSynthesis"), f + " innehåller ingen speechSynthesis");
});
ANTAL("ingen talsyntes i koden");

/* --- 7. rösten: varje sägd mening har en mp3 --- */
const lines = fs.readFileSync(path.join(pub, "ljud", "lines.js"), "utf8");
match_ROST(lines);
function match_ROST(kalla) {
  const miljo2 = { window: {} };
  vm.createContext(miljo2);
  vm.runInContext(kalla, miljo2, { filename: "lines.js" });
  const ROST = miljo2.window.__ROST || {};
  const sagda = [];
  sagda.push(D.NIVA_ROST[1], D.NIVA_ROST[2], D.NIVA_ROST[3]);
  sagda.push(D.FRAGOR[1], D.FRAGOR[2], D.FRAGOR[3]);
  sagda.push(D.FEL_TEXT, "Prova det kort som pulserar.");
  sagda.push(D.NIVA_KLAR_ROST[1], D.NIVA_KLAR_ROST[2], D.SLUT_ROST);
  [1, 2, 3].forEach((niva) => {
    D.uppgifter(niva).forEach((u) => {
      sagda.push(u.pastaende, u.forklaring);
    });
  });
  const unika = [...new Set(sagda.filter(Boolean))];
  let miss = 0;
  unika.forEach((t) => {
    if (!ROST[t]) { console.error("  FEL: mp3 saknas för: " + t); miss += 1; fel += 1; }
    else {
      const fil = path.join(pub, "ljud", ROST[t] + ".mp3");
      if (!fs.existsSync(fil)) { console.error("  FEL: filen saknas: " + ROST[t] + ".mp3"); fel += 1; miss += 1; }
    }
  });
  ANTAL("rösttäckning: " + (unika.length - miss) + "/" + unika.length + " sagda meningar har mp3");
}

/* --- 8. manifest, ikoner, sitemap, kortbild finns --- */
["site.webmanifest", "favicon.svg", "favicon-48.png", "icon-192.png", "icon-512.png",
 "apple-touch-icon.png", "kort.png", "og.png", "sitemap.xml"].forEach((f) => {
  kolla(fs.existsSync(path.join(pub, f)), f + " finns");
});
const manifest = JSON.parse(fs.readFileSync(path.join(pub, "site.webmanifest"), "utf8"));
kolla(manifest.name && manifest.name.length > 3, "manifest.name finns");
kolla(fs.existsSync(path.join(pub, "kort.png")) && fs.statSync(path.join(pub, "kort.png")).size > 20000, "kort.png har innehåll");
ANTAL("manifest, ikoner, kortbild, sitemap ok");

/* --- klart --- */
if (fel === 0) {
  console.log("\nverify.cjs: 0 fel");
} else {
  console.error("\nverify.cjs: " + fel + " fel");
  process.exit(1);
}
