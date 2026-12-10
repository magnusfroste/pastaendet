/* Påståendet – vem säger det, och vad visar siffrorna?
   Kemi åk 7–9: källkritik och ställningstaganden om miljö och hälsa. */
(function () {
  "use strict";

  var D = window.PASTAENDE;

  var S = {
    lage: "start",       // start | spela | forklaring | nivaklar | slut
    niva: 1,             // 1..3
    i: 0,                // index inom nivån
    fel: 0,              // fel i aktuell uppgift
    stjarnor: 0,
    rundor: 0,
    klara: 0,            // totalt klara uppgifter av 15
    ljud: true
  };

  var UPPTAG = {
    1: D.uppgifter(1),
    2: D.uppgifter(2),
    3: D.uppgifter(3)
  };

  var els = {};
  ["startskarm", "spela", "nastarad", "hud", "hudniva", "hudstjarnor", "hudupg",
   "kort", "etikett", "pastaende", "kallrad", "fragrad", "svarrad", "fblad",
   "nivaklar", "nivaklar-titel", "nivaklar-stjarnor", "slutskarm", "slut-stjarnor",
   "ljudknapp", "hjalpknapp", "nastaknapp"].forEach(function (id) {
    els[id] = document.getElementById(id);
  });

  /* ---------- rösten (alltid mp3 via ljud/rosten.js) ---------- */
  function sag(text) {
    if (!S.ljud) return;
    if (!window.__rost(text)) {
      console.warn("saknar mp3:", text);
    }
  }

  /* ---------- kotten ---------- */
  var KOTT = {
    glad: "M50 8 C20 8 8 30 8 58 C8 86 24 96 50 96 C76 96 92 86 92 58 C92 30 80 8 50 8 Z",
    tva: function (mun) {
      return mun === "glad" ? "M38 66 C44 74 56 74 62 66"
        : mun === "tänker" ? "M40 70 L60 70"
        : mun === "förvånad" ? "M50 70 m-5 0 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0"
        : "M40 62 Q50 74 60 62";
    }
  };

  function kottSVG(humör) {
    humör = humör || "glad";
    return '<svg viewBox="0 0 100 104" class="kotten" aria-hidden="true">' +
      '<path d="' + KOTT.glad + '" fill="#a97142" stroke="#6b4423" stroke-width="3"/>' +
      '<path d="M28 34 L50 12 L72 34 Z" fill="#5b8c4a" stroke="#3e6134" stroke-width="2"/>' +
      '<circle cx="38" cy="46" r="7" fill="#fff" stroke="#6b4423" stroke-width="2"/>' +
      '<circle cx="62" cy="46" r="7" fill="#fff" stroke="#6b4423" stroke-width="2"/>' +
      '<circle cx="' + (humör === "tänker" ? 40 : 38) + '" cy="47" r="3" fill="#2b2b2b"/>' +
      '<circle cx="' + (humör === "tänker" ? 64 : 62) + '" cy="47" r="3" fill="#2b2b2b"/>' +
      '<path d="' + KOTT.tva(humör) + '" fill="none" stroke="#6b4423" stroke-width="3" stroke-linecap="round"/>' +
      '</svg>';
  }

  /* ---------- händelser ---------- */
  function event(namn, varde) {
    if (window.skolappar && window.skolappar.event) {
      try { window.skolappar.event(namn, varde); } catch (e) { /* kodsnutten saknas lokalt */ }
    }
  }

  /* ---------- hud ---------- */
  function ritaHud() {
    els.hudniva.textContent = "Nivå " + S.niva;
    els.hudupg.textContent = (S.i + 1) + "/5";
    els.hudstjarnor.textContent = S.stjarnor + " ★";
  }

  /* ---------- skärmar ---------- */
  function visaStart() {
    S.lage = "start";
    els.startskarm.hidden = false;
    els.spela.hidden = true;
    els.nivaklar.hidden = true;
    els.slutskarm.hidden = true;
  }

  function starta() {
    S.lage = "spela";
    S.niva = 1; S.i = 0; S.fel = 0; S.stjarnor = 0; S.klara = 0;
    els.startskarm.hidden = true;
    els.slutskarm.hidden = true;
    els.nivaklar.hidden = true;
    els.spela.hidden = false;
    event("round_start");
    event("level", 1);
    visaNiva(1);
  }

  function visaNiva(n) {
    S.niva = n; S.i = 0; S.fel = 0; S.lage = "spela";
    ritaHud();
    ritaUppgift();
    sag(D.NIVA_ROST[n]);
  }

  function visaUppgift() {
    var u = UPPTAG[S.niva][S.i];
    els.fblad.textContent = "";
    els.fblad.hidden = true;
    els.nastarad.hidden = true;
    els.svarrad.querySelectorAll(".val-kort").forEach(function (b) {
      b.disabled = false;
      b.classList.remove("ratt-val", "fel-val", "pulsar");
    });
    byggSvar();
    els.etikett.textContent = u.etikett;
    els.pastaende.textContent = u.pastaende;
    if (S.niva === 1) {
      els.kallrad.hidden = false;
      els.kallrad.textContent = "Källa: " + u.kalla;
    } else {
      els.kallrad.hidden = false;
      els.kallrad.textContent = u.undersokning.text +
        (u.undersokning.kalla ? " (" + u.undersokning.kalla + ")" : "");
    }
    els.fragrad.textContent = D.FRAGOR[S.niva];
    /* Läs upp frågan när en ny nivå börjar – efter nivåraden, inte ovanpå den. */
    if (S.i === 0) {
      var n0 = S.niva;
      setTimeout(function () {
        if (S.lage === "spela" && S.niva === n0 && S.i === 0) sag(D.FRAGOR[n0]);
      }, 2600);
    }
    ritaHud();
  }

  var ritaUppgift = visaUppgift; /* samma ritning vid omtag */

  function byggSvar() {
    var u = UPPTAG[S.niva][S.i];
    els.svarrad.innerHTML = "";
    u.val.forEach(function (v, nr) {
      var b = document.createElement("button");
      b.className = "val-kort";
      b.setAttribute("aria-label", "Svarsalternativ " + (nr + 1) + ": " + v.text);
      b.dataset.roll = v.roll;
      b.textContent = v.text;
      b.addEventListener("click", function () { svara(nr); });
      els.svarrad.appendChild(b);
    });
  }

  function svara(nr) {
    if (S.lage !== "spela") return;
    var u = UPPTAG[S.niva][S.i];
    var knappar = els.svarrad.querySelectorAll(".val-kort");
    if (nr === u.ratt) {
      S.lage = "forklaring";
      knappar[nr].classList.add("ratt-val");
      knappar.forEach(function (b) { b.disabled = true; });
      if (S.fel === 0) {
        S.stjarnor += 1;
        S.senastStar = true;
      } else {
        S.senastStar = false;
      }
      ritaHud();
      els.fblad.textContent = u.forklaring;
      els.fblad.hidden = false;
      els.nastarad.hidden = false;
      visaNasta();
      sag(u.forklaring);
    } else {
      S.fel += 1;
      knappar[nr].classList.add("fel-val");
      knappar[nr].disabled = true;
      if (S.fel === 1) {
        els.fblad.textContent = D.FEL_TEXT;
        els.fblad.hidden = false;
        event("hint");
        sag(D.FEL_TEXT);
      } else {
        var ratt = UPPTAG[S.niva][S.i].ratt;
        knappar[ratt].classList.add("pulsar");
        els.fblad.textContent = "Prova det kort som pulserar.";
        els.fblad.hidden = false;
        event("hint");
        sag("Prova det kort som pulserar.");
      }
    }
  }

  function visaNasta() {
    els.nastarad.hidden = false;
    els.nastaknapp.textContent = (S.niva === 3 && S.i === 4) ? "Se resultatet" : "Nästa";
    els.nastaknapp.scrollIntoView({ block: "nearest" });
  }

  function nasta() {
    if (S.lage !== "forklaring") return;
    if (S.senastStar) { /* stjärnan räknas redan */ }
    S.klara += 1;
    if (S.i < 4) {
      S.i += 1; S.fel = 0;
      S.lage = "spela";
      els.svarrad.querySelectorAll(".val-kort").forEach(function (b) { b.disabled = false; b.classList.remove("ratt-val", "fel-val", "pulsar"); });
      visaUppgift();
    } else {
      nivaKlar();
    }
  }

  function nivaKlar() {
    if (S.niva === 3) { visaSlut(); return; }
    var nastaNiva = S.niva + 1;
    S.lage = "nivaklar";
    els.nivaklar.hidden = false;
    document.getElementById("nivaklar-titel").textContent = "Nivå " + S.niva + " klar!";
    document.getElementById("nivaklar-stjarnor").textContent = S.stjarnor + " ★";
    event("level", nastaNiva);
    sag(D.NIVA_KLAR_ROST[S.niva]);
    els.nivaklar.querySelector(".fortsatt").onclick = function () {
      els.nivaklar.hidden = true;
      visaNiva(nastaNiva);
    };
    els.nivaklar.querySelector(".fortsatt").focus();
  }

  function visaSlut() {
    S.lage = "slut";
    event("round_done", Math.round(S.klara / 15 * 100));
    els.slutskarm.hidden = false;
    document.getElementById("slut-stjarnor").textContent = S.stjarnor + " ★ av 15";
    document.getElementById("slut-kott").innerHTML = kottSVG("glad");
    sag(D.SLUT_ROST);
  }

  /* ---------- ljud ---------- */
  function kopplaLjud() {
    els.ljudknapp.addEventListener("click", function () {
      S.ljud = !S.ljud;
      els.ljudknapp.textContent = S.ljud ? "🔊" : "🔇";
      els.ljudknapp.setAttribute("aria-label", S.ljud ? "Stäng av ljud" : "Slå på ljud");
      window.__rostStopp();
      event(S.ljud ? "sound_on" : "sound_off");
      if (S.ljud) sag(D.FRAGOR[S.niva]);
    });
  }

  function kopplaHjalp() {
    els.hjalpknapp.addEventListener("click", function () {
      event("hint");
      els.fragrad.classList.remove("blinkar");
      void els.fragrad.offsetWidth;
      els.fragrad.classList.add("blinkar");
      sag(D.FRAGOR[S.niva]);
    });
  }

  /* ---------- start ---------- */
  function startaOm() {
    els.slutskarm.hidden = true;
    starta();
  }

  function ladda() {
    document.getElementById("start-kott").innerHTML = kottSVG("glad");
    document.getElementById("nivaklar-kott").innerHTML = kottSVG("glad");
    els.startskarm.querySelector(".play").addEventListener("click", starta);
    els.nastaknapp.addEventListener("click", nasta);
    els.slutskarm.querySelector(".replay").addEventListener("click", startaOm);
    kopplaLjud();
    kopplaHjalp();
    byggSvar();
    visaNiva(1);
    visaStart();

    window.__pastaendet = {
      S: S,
      svara: svara,
      nasta: nasta,
      starta: starta,
      uppgifter: UPPTAG,
      byggSvar: byggSvar,
      visaUppgift: visaUppgift
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", ladda);
  } else {
    ladda();
  }
})();
