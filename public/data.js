/* Data för Påståendet – ren data, ingen DOM.
   15 fasta uppgifter, 5 per nivå. Övningspåståendena är påhittade
   (produkter, siffror och personer finns bara i spelet) och det står
   på startskärmen för den vuxne.

   Lgr22 KE.7-9.2.3: "Informationssökning, kritisk granskning och
   användning av information som rör kemi. Argumentation och
   ställningstaganden i aktuella frågor som rör miljö och hälsa." */
(function (rot) {
  "use strict";

  var LGR22 = "Informationssökning, kritisk granskning och användning av information som rör kemi. Argumentation och ställningstaganden i aktuella frågor som rör miljö och hälsa.";

  /* Frågan per nivå – sägs och skrivs. */
  var FRAGOR = {
    1: "Vem säger det här – och vad vill den personen?",
    2: "Vad visar siffrorna i undersökningen?",
    3: "Vad kan man säga med stöd av undersökningen?"
  };

  /* Nivåintro som sägs när nivån startar. */
  var NIVA_ROST = {
    1: "Nivå ett. Läs påståendet och källan. Vem säger det här, och vad vill den personen?",
    2: "Nivå två. Nu står det siffror på kortet. Vad visar siffrorna i undersökningen?",
    3: "Nivå tre. Vad kan man säga med stöd av undersökningen?"
  };

  /* Källkortets etikett per kalltyp. */
  var ETIKETT = {
    reklam: "REKLAM",
    rykte: "RYKTE",
    forskning: "FORSKNING",
    elev: "ELEVPROV",
    torghandel: "TORGSTÅND",
    rapport: "RAPPORT",
    undersokning: "UNDERSÖKNING"
  };

  /* Nivå 1: påstående + källa. Barnet svarar vem som står bakom och vad
     hen vill. roll: ratt = källans intresse, overreach = påhittad styrka,
     omvand = fel sorts källa. */
  var NIVAA1 = [
    {
      pastaende: "Nya Klardryck gör dig piggare direkt – köp tre, betala för två!",
      kalla: "Reklam från Dryckbolaget, företaget som säljer drycken.",
      etikett: "reklam",
      val: [
        { text: "Säljaren tjänar pengar på att du tror påståendet.", roll: "ratt" },
        { text: "Säljaren har mätt drycken i 2 000 försök.", roll: "overreach" },
        { text: "Säljaren är en neutral myndighet utan intresse.", roll: "omvand" }
      ],
      ratt: 0,
      forklaring: "Det är reklam från den som säljer. Säljaren tjänar pengar på att du tror påståendet, så det är inte ett oberoende belägg."
    },
    {
      pastaende: "Immuntee stärker försvaret – det vet alla i byn!",
      kalla: "Ett inlägg i en chattgrupp, utan uppgift om var det kommer från.",
      etikett: "rykte",
      val: [
        { text: "Ingen vet var uppgiften kommer från – det är ett rykte.", roll: "ratt" },
        { text: "Teet testades i en undersökning med 1 200 personer.", roll: "overreach" },
        { text: "Hela gruppen mätte sitt immunförsvar tillsammans.", roll: "omvand" }
      ],
      ratt: 0,
      forklaring: "Ett rykte har ingen källa. Ingen vet vem som sagt det eller om någon mätt alls – därför räknas det inte som belägg."
    },
    {
      pastaende: "Rapporten visar: bilens utsläpp sjönk med den nya tillsatsen.",
      kalla: "En vetenskaplig tidskrift, forskare från två universitet.",
      etikett: "rapport",
      val: [
        { text: "En oberoende grupp har mätt och redovisat siffrorna.", roll: "ratt" },
        { text: "Någon i en chattgrupp gissade utsläppen.", roll: "overreach" },
        { text: "Ett bilföretag gör reklam för tillsatsen.", roll: "omvand" }
      ],
      ratt: 0,
      forklaring: "En rapport i en vetenskaplig tidskrift är det starkaste belägget här: oberoende forskare som mätt och visar sina siffror."
    },
    {
      pastaende: "Vattnet från de nya ledningarna smakar sämre.",
      kalla: "Några elever på rasten tyckte det och frågade klassen.",
      etikett: "elev",
      val: [
        { text: "Det är en åsikt från ett oplanerat prov – ingen mätte något.", roll: "ratt" },
        { text: "Eleverna mätte smaken med instrument i labbet.", roll: "overreach" },
        { text: "En tidskrift granskade alla skolor i landet.", roll: "omvand" }
      ],
      ratt: 0,
      forklaring: "Klassens känsla är en åsikt, inte en mätning. En granskning behöver planerade mätningar med instrument, som i labbet."
    },
    {
      pastaende: "Min honung förebygger allergier – en burk i veckan räcker!",
      kalla: "Säljaren på torget, som driver honungsståndet.",
      etikett: "torghandel",
      val: [
        { text: "Säljaren tjänar på att du köper mer honung.", roll: "ratt" },
        { text: "Honungen mättes i en stor studie med blodprov.", roll: "overreach" },
        { text: "En livsmedelsmyndighet testade honungen.", roll: "omvand" }
      ],
      ratt: 0,
      forklaring: "Säljaren på torget tjänar på varje burk. Ett påstående från den som säljer är inte ett oberoende belägg."
    }
  ];

  /* Nivå 2: påstående + undersökningskort med siffror. Barnet läser vad
     siffrorna faktiskt visar. xa/na och xb/nb räknas om i verify. */
  var NIVAA2 = [
    {
      pastaende: "Immuntee gör förkylningen kortare.",
      undersokning: {
        text: "Undersökningen: 40 personer. 20 fick Immuntee, 20 fick sockerpiller. 15 av 20 (75 procent) i te-gruppen kände sig bättre. 12 av 20 (60 procent) i sockerpiller-gruppen.",
        na: 20, xa: 15, nb: 20, xb: 12, procentA: 75, procentB: 60, hedge: false
      },
      val: [
        { text: "Fler kände sig bättre med teet, men skillnaden är liten.", roll: "ratt" },
        { text: "Teet botar förkylningar hos alla som dricker det.", roll: "overreach" },
        { text: "Teet gjorde gruppen sämre än sockerpillret.", roll: "omvand" }
      ],
      ratt: 0,
      forklaring: "Fler i te-gruppen kände sig bättre – men bara tre av tjugo fler, och undersökningen var liten. Det är inte bevis för att teet botar något."
    },
    {
      pastaende: "Klardryck ger dig mycket mer energi.",
      undersokning: {
        text: "Undersökningen: 30 personer. 15 fick Klardryck, 15 fick en sockerlösning. 16 av 30 (53 procent) i dryckgruppen kände sig piggare. 14 av 30 (47 procent) i sockergruppen.",
        na: 30, xa: 16, nb: 30, xb: 14, procentA: 53, procentB: 47, hedge: true
      },
      val: [
        { text: "Nästan samma andel kände sig piggare – skillnaden är knappt märkbar.", roll: "ratt" },
        { text: "Drycken gav alla mycket mer energi.", roll: "overreach" },
        { text: "Drycken gjorde gruppen sämre än sockerlösningen.", roll: "omvand" }
      ],
      ratt: 0,
      forklaring: "Skillnaden mellan 53 och 47 procent kan vara ren slump när det bara är 30 personer. Det är inget stöd för reklamen."
    },
    {
      pastaende: "Filtret med den nya massan renar vatten bättre.",
      undersokning: {
        text: "Undersökningen: 10 liter smutsigt vatten, fem liter per filter. Nya filtret gjorde 9 av 10 liter klara. Gamla filtret gjorde 8 av 10 liter klara.",
        na: 10, xa: 9, nb: 10, xb: 8, procentA: 90, procentB: 80, hedge: true
      },
      val: [
        { text: "Nya filtret var något bättre – bara en liter till av tio.", roll: "ratt" },
        { text: "Nya filtret renar allt helt perfekt.", roll: "overreach" },
        { text: "Gamla filtret klarade sig bättre än det nya.", roll: "omvand" }
      ],
      ratt: 0,
      forklaring: "Nya filtret tog en liter mer av tio. Det är en liten skillnad, och provet var bara tio liter – en sådan skillnad kan bero på slumpen."
    },
    {
      pastaende: "Luftrenaren i klassrummet gör att eleverna får mindre huvudvärk.",
      undersokning: {
        text: "Undersökningen: 60 elever. 30 var i klassrum med luftrenare, 30 utan. 21 av 30 (70 procent) i luftrenar-rummen sa att huvudvärken minskade. 19 av 30 (63 procent) utan luftrenare.",
        na: 30, xa: 21, nb: 30, xb: 19, procentA: 70, procentB: 63, hedge: true
      },
      val: [
        { text: "Nästan samma andel – luftrenaren märks knappt i siffrorna.", roll: "ratt" },
        { text: "Luftrenaren botar huvudvärk för alla elever.", roll: "overreach" },
        { text: "Fler elever mådde sämre med luftrenaren.", roll: "omvand" }
      ],
      ratt: 0,
      forklaring: "Skillnaden mellan 70 och 63 procent av 30 elever är två elever. Så små skillnader kan bero på slumpen – därför räcker det inte som belägg."
    },
    {
      pastaende: "Socker är inte farligt – det bevisar vår undersökning!",
      undersokning: {
        text: "Undersökningen: 50 personer, gjord av Sockerbolaget. 25 åt sockerrik kost, 25 åt som vanligt. 24 av 25 (96 procent) i sockergruppen mådde bra. 6 av 25 (24 procent) i den andra gruppen sa detsamma.",
        na: 25, xa: 24, nb: 25, xb: 6, procentA: 96, procentB: 24, kalla: "Gjord av företaget som säljer sockret", hedge: false
      },
      val: [
        { text: "Skillnaden är stor – men företaget granskade sig självt.", roll: "ratt" },
        { text: "Socker är därför helt ofarligt i alla mängder.", roll: "overreach" },
        { text: "Sockeret gjorde gruppen sämre än vanlig kost.", roll: "omvand" }
      ],
      ratt: 0,
      forklaring: "Stor skillnad – men i en undersökning som företaget själv gjort och som ska sälja sockret. När granskaren har intresse i saken behövs en oberoende undersökning, även med stora siffror."
    }
  ];

  /* Nivå 3: samma siffror, frågan är vad man FÅR säga. Rätt kort är den
     försiktiga slutsats siffrorna bär; de andra overskrifter dem. */
  var NIVAA3 = [
    {
      pastaende: "Honung mot allergier – det säger säljaren.",
      undersokning: {
        text: "Undersökningen: 200 personer med kliande näsa. 100 fick honung, 100 sockerlösning. 54 av 100 (54 procent) i honungsgruppen fick mindre kliande. 51 av 100 (51 procent) i sockergruppen.",
        na: 100, xa: 54, nb: 100, xb: 51, procentA: 54, procentB: 51, hedge: true
      },
      val: [
        { text: "Honungen verkade inte göra större skillnad än sockerlösningen.", roll: "ratt" },
        { text: "Honungen förebygger allergier hos alla.", roll: "overreach" },
        { text: "Sockerlösningen verkade bättre än honungen.", roll: "omvand" }
      ],
      ratt: 0,
      forklaring: "Med stöd av siffrorna kan man bara säga att honungen inte märktes bättre än sockerlösningen. Att honung förebygger allergier ger undersökningen inget stöd för."
    },
    {
      pastaende: "Klardryck gör dig piggare – köp i dag!",
      undersokning: {
        text: "Undersökningen: 60 personer, beställd av Dryckbolaget. 30 fick drycken, 30 en sockerlösning. 15 av 30 (50 procent) i dryckgruppen kände sig piggare. 5 av 30 (17 procent) i sockergruppen.",
        na: 30, xa: 15, nb: 30, xb: 5, procentA: 50, procentB: 17, kalla: "Beställd av företaget som säljer drycken", hedge: false
      },
      val: [
        { text: "Fler kände sig piggare, men undersökningen var liten och beställd av säljaren.", roll: "ratt" },
        { text: "Drycken gör alla elever piggare och starkare.", roll: "overreach" },
        { text: "Sockerlösningen verkade bättre än drycken.", roll: "omvand" }
      ],
      ratt: 0,
      forklaring: "Fler kände sig piggare med drycken. Ändå räcker det bara till en försiktig slutsats: undersökningen var liten och beställd av den som säljer."
    },
    {
      pastaende: "Skolköket bytte ko-mjölk mot havredryck – bra för klimatet?",
      undersokning: {
        text: "Mätningen: hela skolköket i en kommun i ett år. Klimatpåverkan per tallrik sjönk med 4 procent. Matens pris steg med 3 kronor per tallrik.",
        na: null, xa: null, nb: null, xb: null, procentA: -4, procentB: 3, grupper: false, hedge: true
      },
      val: [
        { text: "Bytet sänkte utsläppen lite, men gjorde maten dyrare.", roll: "ratt" },
        { text: "Bytet räddade klimatet och kostade ingenting.", roll: "overreach" },
        { text: "Utsläppen ökade med bytet.", roll: "omvand" }
      ],
      ratt: 0,
      forklaring: "Mätningen visar fyra procent lägre utsläpp och tre kronor dyrare tallrik. Både 'räddar klimatet' och 'utsläppen ökade' strider mot siffrorna."
    },
    {
      pastaende: "Sömnpilleret Lugnt – sov bättre i 9 av 10 fall!",
      undersokning: {
        text: "Två undersökningar: Företagets egen: 9 av 10 sov bättre. En oberoende undersökning: 5 av 10 sov bättre.",
        na: 10, xa: 9, nb: 10, xb: 5, procentA: 90, procentB: 50, kalla: "En egen och en oberoende undersökning", hedge: false
      },
      val: [
        { text: "Den oberoende undersökningen ger svagare stöd än reklamen.", roll: "ratt" },
        { text: "Pilleret botar sömnlöshet hos alla.", roll: "overreach" },
        { text: "Pilleret gjorde sömnen sämre.", roll: "omvand" }
      ],
      ratt: 0,
      forklaring: "Den oberoende undersökningen fick ett svagare resultat än den säljaren beställt. Då är det reklamsiffrorna man ska vara extra försiktig med."
    },
    {
      pastaende: "Är fisken i Sjön farlig? Kartläggningen svarar.",
      undersokning: {
        text: "Kartläggningen: abborre från sjön innehöll i genomsnitt 0,3 mg/kg av miljögiftet. Gränsvärdet för mat i övningen är 0,2 mg/kg.",
        na: null, xa: null, nb: null, xb: null, procentA: 0.3, procentB: 0.2, grupper: false, jämfor: "gränsvärde", hedge: true
      },
      val: [
        { text: "Värdet ligger över gränsvärdet – man bör undersöka vidare.", roll: "ratt" },
        { text: "Fisk från sjön är helt ofarlig att äta.", roll: "overreach" },
        { text: "Värdet ligger klart under gränsvärdet.", roll: "omvand" }
      ],
      ratt: 0,
      forklaring: "Mätningen visar 0,3 mg/kg och gränsvärdet i övningen är 0,2 mg/kg. Med stöd av siffrorna kan man säga att det bör undersökas vidare – inte att fisken är ofarlig."
    }
  ];

  /* Feedback vid fel och nivåslut – hela strängar, varje rad en mp3. */
  var FEL_TEXT = "Läs påståendet och källan en gång till.";
  var NIVA_KLAR_ROST = {
    1: "Nivå ett klar! Nu kommer siffrorna.",
    2: "Nivå två klar! Nu granskar du vad man får säga."
  };
  var SLUT_ROST = "Alla påståenden är granskade! Visa stjärnorna hemma!";

  function uppgifter(niva) {
    var kalla = niva === 1 ? NIVAA1 : niva === 2 ? NIVAA2 : NIVAA3;
    return kalla.map(function (u, i) {
      return {
        niva: niva, index: i,
        pastaende: u.pastaende,
        kalla: u.kalla || null,
        etikett: ETIKETT[u.etikett] || (u.undersokning && u.undersokning.kalla ? "UNDERSÖKNING" : ""),
        undersokning: u.undersokning || null,
        val: u.val,
        ratt: u.ratt,
        forklaring: u.forklaring
      };
    });
  }

  rot.PASTAENDE = {
    LGR22: LGR22,
    FRAGOR: FRAGOR,
    NIVA_ROST: NIVA_ROST,
    NIVA_KLAR_ROST: NIVA_KLAR_ROST,
    FEL_TEXT: FEL_TEXT,
    SLUT_ROST: SLUT_ROST,
    ETIKETT: ETIKETT,
    uppgifter: uppgifter,
    NIVAA1: NIVAA1,
    NIVAA2: NIVAA2,
    NIVAA3: NIVAA3
  };
})(window);
