/* Gor_rost.cjs: bygger röstinventariet för Påståendet.
   Skriver public/ljud/lines.js och skriver ut JSON-listan som
   ska skickas till Shipholms speak. */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const pub = path.join(__dirname, "public");
const miljo = { window: {} };
vm.createContext(miljo);
vm.runInContext(fs.readFileSync(path.join(pub, "data.js"), "utf8"), miljo, { filename: "data.js" });
const D = miljo.window.PASTAENDE;

const rader = [];
function rad(id, text) { rader.push({ id, text }); }

rad("niva1", D.NIVA_ROST[1]);
rad("niva2", D.NIVA_ROST[2]);
rad("niva3", D.NIVA_ROST[3]);
rad("fraga1", D.FRAGOR[1]);
rad("fraga2", D.FRAGOR[2]);
rad("fraga3", D.FRAGOR[3]);
rad("fel1", D.FEL_TEXT);
rad("puls", "Prova det kort som pulserar.");
rad("klar1", D.NIVA_KLAR_ROST[1]);
rad("klar2", D.NIVA_KLAR_ROST[2]);
rad("slut", D.SLUT_ROST);
[1, 2, 3].forEach((niva) => {
  D.uppgifter(niva).forEach((u, i) => {
    rad("p" + niva + "_" + (i + 1), u.pastaende);
    rad("f" + niva + "_" + (i + 1), u.forklaring);
  });
});

/* unika texter */
const set = new Set();
rader.forEach((r) => set.add(r.text));
if (set.size !== rader.length) {
  console.error("DUBLIKERAD TEXT i röstlistan");
  process.exit(1);
}

const ROST = {};
rader.forEach((r) => { ROST[r.text] = r.id; });
const lines = "// Genererad av gor_rost.cjs – text -> mp3-fil i den här mappen.\n" +
  "window.__ROST = " + JSON.stringify(ROST, Object.keys(ROST), 2) + ";\n";
fs.writeFileSync(path.join(pub, "ljud", "lines.js"), lines, "utf8");
fs.copyFileSync("/opt/data/projects/skolappar-tools/next/tools/rosten.js",
  path.join(pub, "ljud", "rosten.js"));
fs.writeFileSync("/tmp/pastaendet_rost.json", JSON.stringify(rader, null, 1), "utf8");
console.log("lines.js: " + rader.length + " rader -> " + path.join(pub, "ljud", "lines.js"));
