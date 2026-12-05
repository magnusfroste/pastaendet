# Påståendet – vem säger det, och vad visar siffrorna?

Kemi åk 7–9. Kritiskt granskande av hälsopåståenden: barnet möter ett påstående på ett kort,
ser vem som säger det (reklam, rykte, rapport, klasskamrat) och avgör vad belägget håller för.

## Tre nivåer, fem kort var
1. **Vem säger det?** Kortet visar påstående + källa. Frågan: vem säger det, och vad vill den?
2. **Vad visar siffrorna?** Kortet visar en undersökning med tal. Frågan: vad visar siffrorna?
3. **Vad får man säga?** Frågan: vilken slutsats har stöd av undersökningen?

Rätt svar första gången = 1 stjärna (max 15). Fel svar kostar ingen stjärna: första felet ger en
uppmaning att läsa en gång till, andra felet pulserar det rätta kortet. Aldrig game over.

## Kärnmekanik
Tre stora kort, ett tryck. Kortet läses upp (mp3, röst omni) och frågan sägs vid nivåstart.
Tryckytor ≥ 56 px, ingen scroll på iPad.

## Vad barnet lär
- Skillnaden mellan belägg och åsikt: reklam, rykte, enstaka mätning, oberoende rapport.
- Att små skillnader i små grupper kan bero på slumpen.
- Att en granskare med ekonomiskt intresse behöver en oberoende undersökning.
- Att slutsatsen måste stämma med siffrorna, inte tvärtom.

## Lgr22 (Kemi åk 7–9)
- KE.7-9.2.3 — "Informationssökning, kritisk granskning och användning av information som rör kemi. Argumentation och ställningstaganden i aktuella frågor som rör miljö och hälsa."
- KE.7-9.1.4 — "Några kemiska processer i mark, luft och vatten samt deras koppling till frågor om miljö och hälsa, till exempel växthuseffekten, vattenrening och spridning av miljögifter."

## Testplan
- Spelbar med enbart fingrar, hela rundan 15 kort med `Input.dispatchTouchEvent`.
- `scrollHeight-innerHeight = 0` och `scrollWidth-innerWidth = 0` vid 1024×768, 768×1024,
  390×844, 1440×900.
- Felvägen: fel 1 = uppmaning utan stjärnförlust, fel 2 = rätt kort pulserar.
- Alla tryckytor ≥ 44 px, Kottens hörn tomt (80×80 px).
- Ingen talsyntes i koden, mp3 för varje sagd mening, `node verify.cjs` = 0 fel.
