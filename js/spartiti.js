// Gli spartiti: temi scritti per il gioco, note e accordi. js/orchestra.js li suona.
//   c  gli accordi, uno per battuta ("F+G": meta' e meta'); m  la melodia: nota:durata in ottavi, r = pausa
//   giro  le parti nell'ordine: [sezione, 'strumento ruolo *volume +ottava', ...]
//   ruoli: m melodia, sec seconda voce, pad accordi tenuti, due voci tenute, bassa/meta/passo/galoppo/valzer il basso,
//   arp arpeggio, lento arpeggio largo, pic chitarra pizzicata, um accordi in levare, ost archi battenti, =53.3 colpi (0-9)
const TEMA = {
  A: {
    c: 'Am F C G Am Dm Esus+E Am',
    m: 'A4:3 E5:1 D5:2 C5:2 | A4:2 C5:2 F5:4 | E5:3 D5:1 C5:2 G4:2 | B4:2 D5:2 G5:4 | A5:3 G5:1 E5:2 C5:2 | D5:2 F5:2 A5:2 G5:1 F5:1 | E5:4 D5:2 B4:2 | A4:6 r:2',
  },
  B: {
    c: 'F G C Am F G Esus E',
    m: 'C5:3 A4:1 C5:2 F5:2 | D5:3 B4:1 D5:2 G5:2 | G5:3 E5:1 C5:4 | E5:3 C5:1 A4:4 | A5:3 G5:1 F5:2 C5:2 | B4:2 D5:2 G5:2 F5:2 | E5:4 A4:2 B4:2 | G#4:2 B4:2 E5:4',
  },
};
// lo stesso tema, quando il tempo riparte: in maggiore
const AMORE = {
  A: {
    c: 'C Am C/E G C Em F+G C',
    m: 'C5:3 G5:1 F5:2 E5:2 | C5:2 E5:2 A5:4 | G5:3 F5:1 E5:2 C5:2 | D5:6 r:2 | C5:3 G5:1 F5:2 E5:2 | B4:2 E5:2 G5:4 | A5:2 G5:1 F5:1 G5:2 D5:2 | C5:6 r:2',
  },
  B: {
    c: 'F C/E Dm G F E Am+F G',
    m: 'A5:3 G5:1 F5:2 C5:2 | G5:3 F5:1 E5:4 | F5:3 E5:1 D5:2 A4:2 | B4:2 D5:2 G5:4 | A5:3 B5:1 C6:2 A5:2 | B5:3 A5:1 G#5:4 | A5:2 E5:2 F5:2 A5:2 | G5:6 r:2',
  },
};
const COMPAGNI = {
  A: {
    c: 'G D/F# Em C G D C G',
    m: 'B4:3 A4:1 G4:2 D5:2 | D5:3 B4:1 A4:4 | G4:2 B4:2 E5:3 D5:1 | C5:2 B4:1 A4:1 G4:4 | B4:3 A4:1 G4:2 D5:2 | F#5:3 E5:1 D5:4 | E5:2 D5:1 C5:1 G4:2 C5:2 | B4:6 r:2',
  },
  B: {
    c: 'Em Bm C G Am Em C D',
    m: 'G5:3 F#5:1 E5:4 | F#5:3 E5:1 D5:4 | E5:2 C5:2 G5:2 E5:2 | D5:6 r:2 | C5:2 E5:2 A5:3 G5:1 | G5:3 F#5:1 E5:4 | E5:2 D5:1 C5:1 E5:2 G5:2 | F#5:2 D5:2 A4:4',
  },
};
const VALZER = {
  A: {
    c: 'G D Em C G Am D7 G',
    m: 'D5:3 B4:1 G4:2 | A4:3 B4:1 D5:2 | G5:3 F#5:1 E5:2 | E5:2 D5:1 C5:1 G4:2 | B4:2 D5:2 G5:2 | E5:3 D5:1 C5:2 | A4:2 C5:2 F#4:2 | G4:5 r:1',
  },
  B: {
    c: 'C G Am Em C G D7 D7',
    m: 'E5:2 G5:2 C6:2 | B5:3 A5:1 G5:2 | A5:2 E5:2 C5:2 | B4:4 r:2 | C5:2 E5:2 G5:2 | D5:3 E5:1 D5:2 | C5:2 A4:2 F#5:2 | A5:4 r:2',
  },
};
const OFFICINA = {
  A: {
    c: 'C Bb F C C Bb F+G C',
    m: 'C5:1 r:1 E5:1 G5:1 r:1 E5:1 C5:2 | D5:1 r:1 F5:1 D5:1 Bb4:2 r:2 | A4:1 C5:1 F5:1 r:1 E5:1 D5:1 C5:2 | G4:2 C5:1 E5:1 G5:2 r:2 | C5:1 r:1 E5:1 G5:1 r:1 A5:1 G5:2 | F5:1 r:1 D5:1 F5:1 Bb5:2 A5:2 | A5:1 F5:1 C5:1 F5:1 G5:1 D5:1 B4:1 D5:1 | C5:4 r:4',
  },
  B: {
    c: 'Am F C G Am F Dm G',
    m: 'E5:2 A5:2 G5:1 E5:1 C5:2 | F5:2 A5:2 G5:1 F5:1 C5:2 | E5:2 G5:2 C6:1 B5:1 G5:2 | D5:2 G5:2 r:4 | E5:2 A5:2 B5:1 A5:1 E5:2 | F5:1 E5:1 F5:1 A5:1 C6:4 | D5:1 F5:1 A5:1 F5:1 E5:1 F5:1 D5:2 | B4:2 D5:2 G5:2 r:2',
  },
};

// l'Università: un tema leggero, da corridoio con le finestre aperte
const ATENEO = {
  A: {
    c: 'C Am F G C Em F+G C',
    m: 'E5:2 G5:1 E5:1 C5:2 D5:1 E5:1 | C5:2 A4:2 E5:4 | F5:2 A5:1 F5:1 C5:2 F5:2 | D5:6 r:2 | E5:2 G5:1 E5:1 C5:2 G5:2 | B5:3 G5:1 E5:4 | A5:2 F5:2 G5:2 D5:2 | C5:6 r:2',
  },
  B: {
    c: 'Am Em F C Dm Am G G',
    m: 'A5:3 E5:1 C5:2 E5:2 | G5:3 E5:1 B4:4 | A4:2 C5:2 F5:3 E5:1 | E5:4 C5:4 | D5:2 F5:2 A5:3 F5:1 | E5:3 C5:1 A4:4 | B4:2 D5:2 G5:2 F5:2 | D5:6 r:2',
  },
};

export const SPARTITI = {
  titolo: {
    bpm: 66,
    sez: TEMA,
    giro: [
      ['A', 'flauto m', 'arpa arp', 'viole pad *.6'],
      ['A', 'violini m', 'arpa arp', 'viole pad *.8', 'corno due *.7', 'celli bassa'],
      ['B', 'oboe m', 'arpa arp', 'viole pad', 'celli bassa', 'glock lento *.35 +24'],
      ['A', 'violini m', 'corno sec', 'coro pad *.8', 'arpa arp', 'celli meta', 'bassi bassa', 'timpani =4.......'],
      ['B', 'flauto m *.7', 'arpa lento', 'coro pad *.6'],
    ],
  },
  varese: {
    bpm: 92,
    sez: {
      A: {
        c: 'Dm C Dm G Dm F C Dm',
        m: 'D5:2 E5:1 F5:1 A5:2 F5:2 | E5:3 D5:1 C5:4 | D5:2 E5:1 F5:1 G5:2 A5:2 | B5:3 A5:1 G5:4 | A5:2 G5:1 F5:1 D5:2 F5:2 | A4:2 C5:2 F5:2 A5:2 | G5:2 E5:1 F5:1 G5:2 E5:2 | D5:6 r:2',
      },
      B: {
        c: 'F C Gm Dm Bb C Dm A',
        m: 'C5:3 D5:1 F5:4 | G5:3 F5:1 E5:4 | D5:2 G5:2 Bb5:2 A5:2 | A5:3 G5:1 F5:4 | D5:2 F5:2 Bb5:3 A5:1 | G5:3 E5:1 C5:4 | F5:2 E5:1 D5:1 A4:4 | C#5:2 E5:2 A4:2 r:2',
      },
    },
    giro: [
      ['A', 'oboe m', 'arpa arp', 'pizzb meta'],
      ['A', 'flauto m', 'clarinetto sec *.7', 'arpa arp', 'pizz um *.7', 'pizzb meta', 'viole pad *.5', 'tamburello =3.5.3.5. *.5'],
      ['B', 'violini m *.9', 'viole pad *.7', 'arpa arp', 'pizzb passo', 'corno due *.5', 'tamburello =3.5.3.5. *.5'],
      ['A', 'oboe m', 'violini m *.6', 'arpa arp', 'pizz um *.7', 'pizzb passo', 'viole pad *.6', 'tamburello =3.5.3.53 *.5'],
      ['B', 'chitarra m', 'arpa lento', 'viole pad *.6', 'pizzb meta'],
    ],
  },
  accademia: {
    bpm: 84,
    sez: {
      A: {
        c: 'F G/F Em Am F G C C',
        m: 'C5:1 F5:1 A5:2 B5:1 A5:1 F5:2 | B4:1 D5:1 G5:2 A5:1 G5:1 D5:2 | G5:1 E5:1 B4:2 E5:1 G5:1 B5:2 | A5:4 E5:2 C5:2 | A4:1 C5:1 F5:2 E5:1 F5:1 A5:2 | B5:2 A5:1 G5:1 D5:4 | E5:1 G5:1 C6:2 B5:1 G5:1 E5:2 | C5:6 r:2',
      },
      B: {
        c: 'Dm Am Bb F Dm E Am G',
        m: 'F5:3 E5:1 D5:4 | E5:3 C5:1 A4:4 | D5:3 F5:1 Bb5:4 | A5:3 G5:1 F5:4 | F5:2 A5:2 D6:4 | B5:2 G#5:2 E5:4 | C5:2 E5:2 A5:4 | G5:2 D5:2 B4:4',
      },
    },
    giro: [
      ['A', 'celesta m', 'arpa lento', 'viole pad *.6'],
      ['A', 'clarinetto m', 'celesta arp *.45', 'viole pad *.7', 'pizzb meta'],
      ['B', 'flauto m', 'oboe sec *.6', 'arpa arp', 'viole pad *.7', 'celli bassa *.8'],
      ['A', 'violini m *.8', 'celesta arp *.5', 'viole pad *.7', 'pizzb meta', 'corno due *.4'],
    ],
  },
  vedano: {
    bpm: 74,
    sez: {
      A: {
        c: 'Em C G D Em Am Bsus+B Em',
        m: 'B4:4 E5:2 F#5:2 | G5:5 F#5:1 E5:2 | D5:4 B4:2 D5:2 | A4:6 r:2 | B4:4 E5:2 G5:2 | A5:3 G5:1 E5:2 C5:2 | B4:2 E5:2 D#5:2 F#5:2 | E5:6 r:2',
      },
      B: {
        c: 'C D Bm Em C D Em Bsus+B',
        m: 'G5:3 E5:1 G5:4 | A5:3 F#5:1 D5:4 | B5:3 A5:1 F#5:4 | G5:3 F#5:1 E5:4 | E5:2 G5:2 C6:3 B5:1 | A5:4 F#5:2 A5:2 | G5:3 F#5:1 E5:2 B4:2 | E5:4 D#5:4',
      },
    },
    giro: [
      ['A', 'dolce m', 'arpa lento', 'viole pad *.6'],
      ['A', 'flauto m', 'chitarra pic *.8', 'viole pad *.7', 'celli bassa *.8'],
      ['B', 'violini m *.9', 'arpa arp', 'viole pad *.8', 'celli bassa', 'corno due *.5'],
      ['A', 'oboe m', 'clarinetto sec *.6', 'chitarra pic *.8', 'viole pad *.7', 'pizzb meta'],
    ],
  },
  castiglione: {
    bpm: 96,
    n: 6,
    sez: {
      A: {
        c: 'Dm C Dm Am Dm C G Dm',
        m: 'D5:2 E5:1 F5:2 D5:1 | E5:2 D5:1 C5:3 | D5:1 E5:1 F5:1 A5:2 F5:1 | E5:3 A4:3 | D5:2 E5:1 F5:2 D5:1 | G5:2 F5:1 E5:2 C5:1 | B4:2 D5:1 G5:2 E5:1 | D5:5 r:1',
      },
      B: {
        c: 'F C Dm Am F C Bb Dm',
        m: 'A5:2 F5:1 A5:2 G5:1 | G5:2 E5:1 G5:2 F5:1 | F5:2 D5:1 F5:2 E5:1 | E5:3 C5:3 | A5:2 F5:1 C5:2 F5:1 | G5:2 E5:1 C5:2 E5:1 | D5:2 E5:1 F5:1 E5:1 D5:1 | D5:5 r:1',
      },
    },
    puls: 3,
    giro: [
      ['A', 'dolce m', 'chitarra pic', 'tamburello =5..3.3 *.5'],
      ['A', 'dolce m', 'oboe sec *.6', 'chitarra pic', 'pizzb meta', 'taiko =6..3.. *.4', 'tamburello =5..3.3 *.6'],
      ['B', 'violini m', 'chitarra pic', 'pizzb meta', 'viole pad *.5', 'taiko =6..3.. *.4', 'tamburello =5.35.3 *.6'],
      ['A', 'chitarra m', 'arpa arp *.7', 'viole pad *.5', 'pizzb bassa'],
      ['B', 'dolce m', 'violini sec *.7', 'chitarra pic', 'pizzb meta', 'viole pad *.5', 'taiko =6..3.3 *.4', 'tamburello =5.35.3 *.6'],
    ],
  },
  jerago: {
    bpm: 80,
    sez: {
      A: {
        c: 'Gm Eb Bb F Gm Cm Dsus+D Gm',
        m: 'G4:3 A4:1 Bb4:2 D5:2 | Bb4:6 G4:2 | F4:3 Bb4:1 D5:4 | C5:3 A4:1 F4:4 | G4:3 A4:1 Bb4:2 D5:2 | Eb5:3 D5:1 C5:2 G4:2 | A4:2 G4:2 F#4:2 A4:2 | G4:6 r:2',
      },
      B: {
        c: 'Eb F Gm Bb Eb Cm D D',
        m: 'Bb4:2 Eb5:2 G5:4 | F5:3 Eb5:1 C5:4 | D5:2 G5:2 Bb5:2 A5:2 | F5:6 D5:2 | G5:3 F5:1 Eb5:2 Bb4:2 | C5:3 D5:1 Eb5:2 G5:2 | F#5:4 D5:2 A4:2 | D5:6 r:2',
      },
    },
    giro: [
      ['A', 'corno m', 'arpa lento', 'celli bassa'],
      ['A', 'corno m', 'viole pad *.8', 'celli meta', 'arpa arp *.8', 'rullante =5..35.3. *.3', 'timpani =5.......'],
      ['B', 'violini m', 'viole pad *.8', 'corno due *.7', 'celli bassa', 'arpa arp', 'timpani =5.......'],
      ['A', 'violini m', 'corno sec', 'viole pad', 'celli meta', 'bassi bassa', 'rullante =5..35.33 *.3', 'timpani =6...4...'],
      ['B', 'oboe m', 'arpa arp', 'viole pad *.7', 'celli bassa'],
    ],
  },
  gallarate: {
    bpm: 108,
    sez: OFFICINA,
    giro: [
      ['A', 'clarinetto m', 'pizz um', 'pizzb passo'],
      ['A', 'marimba m', 'clarinetto sec *.5', 'pizz um', 'pizzb passo', 'legnetto =5..3.5.. *.5'],
      ['B', 'violini m *.9', 'marimba arp *.6', 'viole pad *.6', 'pizzb passo', 'legnetto =5..3.5.. *.5', 'granp =5...4... *.5'],
      ['A', 'flauto m', 'fagotto sec *.8 -12', 'pizz um', 'pizzb passo', 'legnetto =5..3.53. *.5', 'granp =5...4... *.5'],
    ],
  },
  officina: {
    bpm: 116,
    t: 5,
    sez: OFFICINA,
    giro: [
      ['A', 'marimba m -12', 'pizz um *.8', 'pizzb passo', 'legnetto =5..3.5.3 *.6'],
      ['B', 'chitarra m -12', 'marimba arp *.6 -12', 'pizzb passo', 'legnetto =5..3.5.3 *.6', 'rullante =..4...4. *.3'],
      ['A', 'clarinetto m -12', 'marimba arp *.6 -12', 'pizz um *.8', 'pizzb passo', 'legnetto =5..3.5.3 *.6', 'triangolo =..3...3. *.4'],
      ['A', 'fagotto m -24', 'pizz um *.8', 'pizzb passo', 'legnetto =5..3.5.3 *.6', 'rullante =..4...4. *.3'],
    ],
  },
  casa_ste: {
    bpm: 92,
    n: 6,
    sez: VALZER,
    giro: [
      ['A', 'piano m', 'piano um *.55 -12', 'piano valzer *.8'],
      ['A', 'clarinetto m', 'piano um *.55 -12', 'pizzb valzer', 'viole pad *.5'],
      ['B', 'violini m *.8', 'piano arp *.6 -12', 'pizzb valzer', 'viole pad *.6'],
      ['A', 'flauto m', 'clarinetto sec *.7', 'chitarra um *.8', 'pizzb valzer', 'viole pad *.5'],
    ],
  },
  casa_ste_su: {
    bpm: 92,
    n: 6,
    sez: VALZER,
    giro: [
      ['A', 'piano m', 'piano um *.55 -12', 'piano valzer *.8'],
      ['A', 'clarinetto m', 'piano um *.55 -12', 'pizzb valzer', 'viole pad *.5'],
      ['B', 'violini m *.8', 'piano arp *.6 -12', 'pizzb valzer', 'viole pad *.6'],
      ['A', 'flauto m', 'clarinetto sec *.7', 'chitarra um *.8', 'pizzb valzer', 'viole pad *.5'],
    ],
  },
  casa_ste_giu: {
    bpm: 92,
    n: 6,
    sez: VALZER,
    giro: [
      ['A', 'piano m', 'piano um *.55 -12', 'piano valzer *.8'],
      ['A', 'clarinetto m', 'piano um *.55 -12', 'pizzb valzer', 'viole pad *.5'],
      ['B', 'violini m *.8', 'piano arp *.6 -12', 'pizzb valzer', 'viole pad *.6'],
      ['A', 'flauto m', 'clarinetto sec *.7', 'chitarra um *.8', 'pizzb valzer', 'viole pad *.5'],
    ],
  },
  casa_sofy: {
    bpm: 84,
    n: 6,
    t: 2,
    sez: VALZER,
    giro: [
      ['A', 'celesta m', 'arpa valzer', 'arpa um *.7'],
      ['B', 'flauto m', 'arpa arp', 'viole pad *.6'],
      ['A', 'violini m *.8', 'celesta arp *.4', 'arpa valzer', 'viole pad *.6', 'celli bassa *.7'],
    ],
  },
  casa_riki: {
    bpm: 96,
    n: 6,
    t: 3,
    sez: VALZER,
    giro: [
      ['A', 'dolce m', 'chitarra pic', 'pizzb valzer'],
      ['A', 'chitarra m', 'piano arp *.45', 'pizzb valzer', 'viole pad *.5'],
      ['B', 'flauto m', 'chitarra um *.7', 'pizzb valzer', 'viole pad *.6'],
      ['A', 'piano m', 'chitarra pic *.8', 'pizzb valzer', 'viole pad *.5'],
    ],
  },
  casa_pasq: {
    bpm: 88,
    n: 6,
    t: -2,
    sez: VALZER,
    giro: [
      ['A', 'chitarra m', 'chitarra um *.6 -12', 'chitarra valzer *.9'],
      ['A', 'dolce m', 'chitarra pic', 'pizzb valzer'],
      ['B', 'clarinetto m', 'chitarra pic', 'pizzb valzer', 'viole pad *.6'],
      ['A', 'chitarra m', 'fisa sec *.5', 'chitarra um *.6 -12', 'pizzb valzer', 'viole pad *.5'],
    ],
  },
  casa_pasq_su: {
    bpm: 88,
    n: 6,
    t: -2,
    sez: VALZER,
    giro: [
      ['A', 'chitarra m', 'chitarra um *.6 -12', 'chitarra valzer *.9'],
      ['A', 'dolce m', 'chitarra pic', 'pizzb valzer'],
      ['B', 'clarinetto m', 'chitarra pic', 'pizzb valzer', 'viole pad *.6'],
      ['A', 'chitarra m', 'fisa sec *.5', 'chitarra um *.6 -12', 'pizzb valzer', 'viole pad *.5'],
    ],
  },
  calzolaio: {
    bpm: 108,
    n: 6,
    t: 1,
    sez: VALZER,
    giro: [
      ['A', 'marimba m', 'legnetto =5.35.3 *.5', 'pizzb valzer'],
      ['B', 'dolce m', 'chitarra um *.6 -12', 'legnetto =5.35.3 *.4', 'pizzb valzer'],
      ['A', 'chitarra m', 'legnetto =5.35.3 *.5', 'pizzb valzer', 'viole pad *.4'],
      ['B', 'clarinetto m', 'chitarra pic', 'pizzb valzer', 'viole pad *.4'],
    ],
  },
  lab_pasq: {
    bpm: 100,
    n: 6,
    t: -2,
    sez: VALZER,
    giro: [
      ['A', 'chitarra m', 'legnetto =5.35.3 *.4', 'pizzb valzer'],
      ['B', 'clarinetto m', 'chitarra um *.6 -12', 'legnetto =5.35.3 *.4', 'pizzb valzer'],
      ['A', 'marimba m', 'chitarra pic *.8', 'pizzb valzer', 'viole pad *.5'],
      ['B', 'dolce m', 'chitarra pic', 'legnetto =3..... *.4', 'pizzb valzer', 'viole pad *.5'],
    ],
  },
  // Arte e degustazione: fisarmonica, clarinetto e tamburello in piazza
  borgo: {
    bpm: 176,
    n: 6,
    sez: {
      A: {
        c: 'G C D G G C D G',
        m: 'D5:2 B4:1 G4:1 A4:1 B4:1 | C5:2 E5:1 E5:2 D5:1 | D5:1 C5:1 B4:1 A4:2 F#4:1 | G4:3 D5:3 | G5:2 F#5:1 G5:1 D5:1 B4:1 | C5:1 D5:1 E5:1 G5:2 E5:1 | D5:2 C5:1 A4:1 B4:1 C5:1 | B4:1 A4:1 B4:1 G4:3',
      },
      B: {
        c: 'Em Bm C G Am Em D D',
        m: 'G5:2 F#5:1 E5:2 B4:1 | D5:2 C#5:1 B4:3 | E5:2 D5:1 C5:1 D5:1 E5:1 | D5:3 B4:3 | C5:2 E5:1 A5:2 G5:1 | G5:2 F#5:1 E5:3 | D5:1 E5:1 F#5:1 A5:2 F#5:1 | D5:5 r:1',
      },
    },
    giro: [
      ['A', 'fisa m', 'chitarra um *.8', 'pizzb valzer', 'legnetto =5.35.3 *.45'],
      ['A', 'clarinetto m', 'fisa pad *.35', 'chitarra um *.8', 'pizzb valzer', 'legnetto =5.35.3 *.45', 'triangolo =3..... *.3'],
      ['B', 'violini m *.8', 'fisa pad *.4', 'chitarra um *.8', 'pizzb valzer', 'legnetto =5.35.3 *.45'],
      ['A', 'fisa m', 'violini sec *.6', 'chitarra um *.8', 'pizzb valzer', 'legnetto =5.35.3 *.5', 'triangolo =3..... *.3'],
      ['B', 'flauto m', 'clarinetto sec *.6', 'chitarra pic', 'pizzb valzer', 'triangolo =3..3.. *.3'],
      ['A', 'violini m *.8', 'fisa sec *.5', 'chitarra um *.8', 'pizz um *.6', 'pizzb valzer', 'legnetto =5.35.3 *.5'],
    ],
  },
  ateneo: {
    bpm: 100,
    sez: ATENEO,
    giro: [
      ['A', 'flauto m', 'pizz um *.7', 'pizzb passo'],
      ['A', 'clarinetto m', 'marimba arp *.5 -12', 'pizzb passo', 'viole pad *.5'],
      ['B', 'oboe m', 'pizz um *.7', 'celli meta', 'viole pad *.6'],
      ['A', 'violini m *.8', 'flauto sec *.6', 'marimba arp *.5 -12', 'pizzb passo', 'viole pad *.5'],
    ],
  },
  lab_rosso: {
    bpm: 92,
    t: -3,
    sez: ATENEO,
    giro: [
      ['A', 'marimba m', 'chitarra um *.6', 'pizzb meta'],
      ['B', 'clarinetto m', 'marimba arp *.5 -12', 'pizzb meta', 'viole pad *.5'],
      ['A', 'celesta m', 'chitarra pic', 'pizzb passo', 'legnetto =4...3... *.4'],
      ['B', 'chitarra m', 'piano um *.4 -12', 'pizzb meta', 'viole pad *.5'],
    ],
  },
  caffe: {
    bpm: 138,
    n: 6,
    sez: {
      A: {
        c: 'Am Am E7 Am Dm Am E7 Am',
        m: 'E5:1 D#5:1 E5:1 A5:1 E5:1 C5:1 | B4:2 A4:4 | D5:1 C#5:1 D5:1 G#5:1 D5:1 B4:1 | C5:2 A4:4 | F5:1 E5:1 F5:1 A5:1 F5:1 D5:1 | E5:2 C5:2 A4:2 | B4:1 C5:1 D5:1 E5:1 D5:1 B4:1 | A4:5 r:1',
      },
      B: {
        c: 'A E7 E7 A A D E7 A',
        m: 'C#5:2 E5:2 A5:2 | G#5:3 F#5:1 E5:2 | D5:2 E5:2 G#5:2 | A5:4 E5:2 | C#6:2 A5:2 E5:2 | F#5:2 A5:2 D5:2 | B4:1 C#5:1 D5:1 E5:1 F#5:1 G#5:1 | A5:5 r:1',
      },
    },
    giro: [
      ['A', 'fisa m', 'chitarra um *.8', 'pizzb valzer'],
      ['A', 'fisa m', 'clarinetto sec *.6', 'chitarra um *.8', 'pizzb valzer'],
      ['B', 'fisa m', 'violini sec *.6', 'chitarra um *.8', 'pizzb valzer', 'triangolo =3..... *.3'],
      ['A', 'clarinetto m', 'fisa pad *.35', 'chitarra um *.8', 'pizzb valzer'],
      ['B', 'chitarra m -12', 'fisa pad *.35', 'piano um *.4 -12', 'pizzb valzer'],
    ],
  },
  samarate: {
    bpm: 78,
    sez: {
      A: {
        c: 'Dm Eb Dm Cm Dm Eb Bb A',
        m: 'D4:5 Eb4:1 F4:2 | G4:3 F4:1 Eb4:4 | D4:3 F4:1 A4:4 | G4:2 Eb4:2 C4:4 | D4:5 Eb4:1 F4:2 | Bb4:3 A4:1 G4:4 | F4:2 D4:2 Bb3:4 | A3:3 C#4:1 E4:4',
      },
      B: {
        c: 'Bb Cm Dm Dm Eb Cm A A',
        m: 'F4:2 Bb4:2 D5:4 | Eb5:3 D5:1 C5:4 | A4:6 F4:2 | D4:6 r:2 | G4:2 Bb4:2 Eb5:4 | C5:3 Bb4:1 G4:4 | A4:3 Bb4:1 A4:2 G4:2 | E4:4 C#4:4',
      },
    },
    giro: [
      ['A', 'clarinetto m', 'celli bassa', 'viole pad *.6', 'granp =5....... *.6'],
      ['A', 'celli m', 'viole pad *.7', 'bassi bassa', 'arpa lento *.8', 'taiko =5..3.... *.4'],
      ['B', 'corno m', 'violini sec *.6 +12', 'viole pad *.8', 'celli meta', 'bassi bassa', 'taiko =5..3..3. *.5'],
      ['A', 'fagotto m -12', 'coro pad *.6', 'celli bassa', 'arpa lento *.8', 'granp =5...3... *.6'],
    ],
  },
  sacromonte: {
    bpm: 60,
    t: -2,
    sez: TEMA,
    giro: [
      ['A', 'celesta m *.8', 'celli bassa *.8', 'legnetto =4.3.4.3. *.4'],
      ['B', 'oboe m', 'viole pad *.7', 'celli bassa', 'arpa lento *.8', 'legnetto =4.3.4.3. *.4', 'campane =5....... *.5'],
      ['A', 'violini m *.8', 'coro pad *.7', 'bassi bassa', 'arpa arp *.7', 'legnetto =4.3.4.3. *.4', 'timpani =4.......'],
      ['B', 'corno m', 'coro pad *.7', 'celli meta', 'bassi bassa', 'legnetto =4.3.4.3. *.4', 'timpani =4...3...'],
    ],
  },
  finale: {
    bpm: 72,
    t: 3,
    sez: TEMA,
    giro: [
      ['A', 'organo m *.8', 'coro pad *.8', 'bassi bassa', 'timpani =6...4...'],
      ['B', 'corno m -12', 'coro pad', 'celli meta', 'bassi bassa', 'timpani =6...4.4.', 'campane =5....... *.6'],
      ['A', 'violini m', 'trombone sec *.7 -12', 'coro pad', 'celli meta', 'bassi bassa', 'timpani =6...4.44', 'piattip =4....... *.4'],
    ],
  },
  provincia: {
    bpm: 112,
    t: 2,
    sez: {
      A: {
        c: 'C G/B Am F C G F G',
        m: 'G4:2 C5:2 E5:3 D5:1 | D5:4 B4:2 G4:2 | A4:2 C5:2 E5:3 G5:1 | F5:4 E5:1 D5:1 C5:2 | G4:2 C5:2 E5:2 G5:2 | B5:3 A5:1 G5:4 | A5:3 G5:1 F5:2 C5:2 | D5:6 r:2',
      },
      B: {
        c: 'Am Em F C Dm Am Bb G',
        m: 'C6:3 B5:1 A5:4 | B5:3 A5:1 G5:4 | A5:2 F5:2 C5:2 F5:2 | E5:6 r:2 | F5:2 A5:2 D6:3 C6:1 | C6:3 B5:1 A5:4 | Bb5:3 A5:1 F5:2 D5:2 | G5:4 D5:4',
      },
    },
    giro: [
      ['A', 'flauto m', 'arpa arp', 'viole pad *.7', 'celli bassa'],
      ['A', 'corno m -12', 'arpa arp', 'viole pad *.8', 'pizzb passo', 'pizz um *.6', 'granp =5...3... *.5'],
      ['B', 'violini m', 'viole pad *.8', 'corno due *.7', 'celli meta', 'arpa arp', 'granp =5...3... *.5', 'tamburello =3.5.3.5. *.4'],
      ['A', 'violini m', 'corno sec', 'viole pad *.8', 'celli meta', 'bassi bassa', 'arpa arp', 'timpani =5...3...', 'rullante =5.335.33 *.22'],
      ['B', 'flauto m', 'oboe sec *.7', 'chitarra pic', 'viole pad *.6', 'pizzb meta'],
    ],
  },
  daverio: {
    bpm: 84,
    sez: AMORE,
    giro: [
      ['A', 'flauto m', 'arpa arp', 'viole pad *.6'],
      ['A', 'violini m', 'arpa arp', 'viole pad *.7', 'pizzb meta', 'corno due *.5'],
      ['B', 'oboe m', 'flauto sec *.6', 'arpa arp', 'viole pad *.7', 'celli bassa'],
      ['A', 'violini m', 'corno sec *.8', 'viole pad *.8', 'celli meta', 'arpa arp', 'glock lento *.35 +24'],
    ],
  },
  nozze: {
    bpm: 72,
    t: 2,
    sez: AMORE,
    giro: [
      ['A', 'organo m *.8', 'organo pad *.6', 'celli bassa'],
      ['A', 'violini m', 'organo pad *.45', 'viole pad *.8', 'celli bassa', 'arpa arp', 'campane =5....... *.4'],
      ['B', 'flauto m', 'oboe sec *.7', 'arpa arp', 'viole pad *.8', 'celli meta'],
      ['A', 'violini m', 'corno sec', 'coro pad *.7', 'viole pad *.8', 'celli meta', 'bassi bassa', 'arpa arp', 'campane =5...4... *.4', 'timpani =4.......'],
      ['B', 'oboe m', 'coro pad *.6', 'arpa arp', 'celli bassa'],
    ],
  },
  festa: {
    bpm: 122,
    sez: { ...AMORE, C: COMPAGNI.A, D: COMPAGNI.B },
    giro: [
      ['A', 'fisa m', 'chitarra um', 'pizzb passo', 'tamburello =4.6.4.64 *.6'],
      ['A', 'violini m', 'fisa sec *.7', 'chitarra um', 'pizzb passo', 'mani =..5...5. *.4', 'tamburello =4.6.4.64 *.6', 'granp =6...5... *.6'],
      ['B', 'clarinetto m', 'fisa pad *.4', 'chitarra um', 'pizzb passo', 'mani =..5...5. *.4', 'tamburello =4.6.4.64 *.6', 'granp =6...5... *.6'],
      ['C', 'chitarra m', 'marimba arp *.5', 'pizzb passo', 'tamburello =4.6.4.64 *.6', 'granp =6...5... *.6'],
      ['D', 'violini m', 'fisa sec *.7', 'chitarra um', 'pizzb passo', 'mani =..5...5. *.4', 'tamburello =4.6.4.64 *.6', 'granp =6...5... *.6'],
      ['C', 'fisa m', 'violini sec *.7', 'chitarra um', 'pizzb passo', 'mani =..5...55 *.4', 'tamburello =4.6.4.64 *.6', 'granp =6...5... *.6'],
    ],
  },
  falo: {
    bpm: 72,
    sez: COMPAGNI,
    giro: [
      ['A', 'chitarra m', 'chitarra pic *.6'],
      ['A', 'flauto m *.8', 'chitarra pic', 'viole pad *.5'],
      ['B', 'violini m *.75', 'chitarra pic', 'viole pad *.6', 'celli bassa *.8'],
      ['A', 'clarinetto m', 'chitarra pic', 'viole pad *.6', 'celli bassa *.8'],
    ],
  },
  battaglia: {
    bpm: 150,
    sez: {
      A: {
        c: 'Am Am F G Am Am F E',
        m: 'A4:2 C5:1 E5:1 r:1 D5:1 C5:2 | B4:2 C5:1 A4:3 r:2 | A4:2 C5:1 F5:1 r:1 E5:1 C5:2 | D5:2 B4:1 G4:3 B4:2 | E5:2 A5:1 E5:1 r:1 D5:1 C5:2 | A5:3 G5:1 E5:4 | F5:2 E5:1 C5:1 A4:2 F5:2 | E5:4 G#4:2 B4:2',
      },
      B: {
        c: 'Dm Am Dm E F G Am E',
        m: 'D5:3 F5:1 A5:4 | C5:3 E5:1 A5:4 | F5:3 A5:1 D6:3 C6:1 | B5:4 G#5:4 | A5:3 C6:1 F5:4 | B5:3 D6:1 G5:4 | C6:2 B5:2 A5:2 E5:2 | B4:2 D5:2 G#5:4',
      },
    },
    giro: [
      ['A', 'violini m', 'spicc ost', 'bassi galoppo', 'taiko =8..5.5.. *.7', 'rullante =..6...6. *.35', 'timpani =7.......'],
      ['A', 'violini m', 'tromba m *.7', 'spicc ost', 'corno due *.8', 'bassi galoppo', 'taiko =8..5.5.. *.7', 'rullante =..6...63 *.35', 'timpani =7...5...'],
      ['B', 'corno m -12', 'violini m *.9', 'spicc ost', 'viole pad *.8', 'bassi galoppo', 'taiko =8..58.5. *.7', 'rullante =3363336. *.3', 'timpani =7.......', 'piattip =5....... *.25'],
      ['A', 'oboe m', 'spicc ost *.8', 'pizz um *.7', 'pizzb passo', 'taiko =7..4.4.. *.5'],
      ['B', 'violini m', 'tromba sec *.7', 'corno due', 'spicc ost', 'trombone bassa *.7', 'bassi galoppo', 'taiko =8..58.55 *.8', 'rullante =3363336. *.35', 'timpani =8...6...', 'piattip =5....... *.3'],
    ],
  },
  capo: {
    bpm: 158,
    sez: {
      A: {
        c: 'Dm Bb Gm A Dm C Bb A',
        m: 'D4:3 F4:1 A4:4 | Bb4:3 A4:1 F4:2 D4:2 | G4:3 Bb4:1 D5:4 | C#5:3 D5:1 E5:2 A4:2 | F5:3 E5:1 D5:4 | E5:3 D5:1 C5:2 G4:2 | D5:2 C5:1 Bb4:1 F4:4 | A4:4 C#5:2 E5:2',
      },
      B: {
        c: 'Gm Dm Eb A Gm Dm Eb A',
        m: 'Bb5:2 A5:1 G5:1 D5:4 | A5:2 G5:1 F5:1 D5:4 | G5:2 F5:1 Eb5:1 Bb4:4 | A4:1 C#5:1 E5:1 A5:1 G5:2 E5:2 | D5:2 G5:2 Bb5:4 | A5:2 D6:2 F5:4 | Eb5:2 G5:2 Bb5:3 A5:1 | A5:4 E5:2 C#5:2',
      },
    },
    giro: [
      ['A', 'corno m', 'trombone sec -12', 'spicc ost', 'bassi galoppo', 'taiko =9..6.6.. *.9', 'timpani =8..5.5..', 'gran =7....... *.5'],
      ['A', 'violini m +12', 'corno m', 'coro pad *.9', 'spicc ost', 'trombone bassa', 'bassi galoppo', 'taiko =9..6.6.6 *.9', 'timpani =8..5.5..', 'rullante =..6...63 *.4', 'gran =7....... *.5'],
      ['B', 'violini m', 'coro pad', 'corno due', 'spicc ost', 'trombone bassa', 'bassi galoppo', 'taiko =9..69.6. *.9', 'timpani =8...6...', 'rullante =3363336. *.35', 'piattip =5....... *.3'],
      ['A', 'fagotto m -12', 'spicc ost *.8', 'pizzb galoppo', 'taiko =7....... *.7', 'legnetto =5.3.5.3. *.5'],
      ['B', 'tromba m', 'violini sec', 'coro pad', 'corno due', 'spicc ost', 'trombone bassa', 'bassi galoppo', 'taiko =9..69.66 *.9', 'timpani =8..68.6.', 'rullante =3363336. *.4', 'piattip =5...4... *.3'],
    ],
  },
  // l'ultima battaglia: il tema del tempo, di corsa
  eterna: {
    bpm: 146,
    t: 3,
    sez: TEMA,
    giro: [
      ['A', 'violini m', 'coro pad', 'spicc ost', 'trombone bassa', 'bassi galoppo', 'taiko =9..6.6.. *.9', 'timpani =8..5.5..', 'rullante =..6...6. *.4', 'campane =6....... *.5'],
      ['A', 'violini m', 'tromba m *.8', 'corno sec', 'coro pad', 'spicc ost', 'trombone bassa', 'bassi galoppo', 'taiko =9..6.6.6 *.9', 'timpani =8..5.5..', 'rullante =..6...63 *.4', 'campane =6....... *.5'],
      ['B', 'corno m -12', 'violini m', 'organo pad *.5', 'coro pad', 'spicc ost', 'bassi galoppo', 'taiko =9..69.6. *.9', 'timpani =8...6...', 'rullante =3363336. *.35', 'piattip =5....... *.3'],
      ['A', 'celesta m', 'coro pad *.7', 'legnetto =5.4.5.4. *.6', 'celli bassa', 'timpani =5.......'],
      ['B', 'violini m', 'tromba sec *.8', 'corno due', 'coro pad', 'spicc ost', 'trombone bassa', 'bassi galoppo', 'taiko =9..69.66 *.9', 'timpani =8..68.6.', 'rullante =3363336. *.4', 'piattip =5...4... *.35', 'campane =6....... *.5'],
    ],
  },
  // la lastra d'ambra sul lago: lo stesso tema di sempre, rimasto a meta'
  ambra: {
    bpm: 58,
    t: -2,
    sez: {
      A: {
        c: 'Am Am F F Dm Dm E E',
        m: 'A4:4 E5:4 | r:8 | A4:4 F5:4 | r:8 | D5:4 A5:4 | r:8 | E5:6 D5:2 | B4:4 r:4',
      },
    },
    giro: [
      ['A', 'celesta m', 'viole pad *.5', 'celli bassa *.6'],
      ['A', 'glock m *.6', 'coro pad *.5', 'arpa lento *.7', 'bassi bassa *.7'],
    ],
  },
  // la Ambra Weapon: passo da gigante, ottoni bassi e un orologio che non perdona
  arma: {
    bpm: 164,
    t: -1,
    sez: {
      I: {
        c: 'Am Am Bb Am Am Am F E',
        m: 'A3:2 A3:1 C4:1 A3:2 E4:2 | A3:2 A3:1 C4:1 D4:2 Eb4:2 | Bb3:2 Bb3:1 D4:1 F4:4 | E4:3 C4:1 A3:4 | A3:2 A3:1 C4:1 A3:2 E4:2 | A4:2 G4:1 E4:1 C4:2 D4:2 | F4:3 E4:1 C4:4 | E4:4 G#4:2 B4:2',
      },
      A: {
        c: 'Am F C G Dm Am Bb E',
        m: 'A4:3 E5:1 A5:4 | G5:2 F5:2 C5:4 | E5:3 G5:1 C6:4 | B5:2 A5:1 G5:1 D5:4 | F5:3 E5:1 D5:2 A5:2 | C6:3 B5:1 A5:4 | Bb5:2 A5:1 F5:1 D5:4 | E5:2 G#5:2 B5:4',
      },
      B: {
        c: 'F G Em Am F G A A',
        m: 'C6:4 A5:2 F5:2 | B5:4 G5:2 D5:2 | G5:3 A5:1 B5:4 | C6:2 B5:1 A5:1 E5:4 | A5:3 C6:1 F5:4 | B5:3 D6:1 G5:4 | C#6:4 E6:4 | A5:2 C#6:2 E6:4',
      },
    },
    giro: [
      ['I', 'trombone m', 'fagotto m', 'spicc ost *.8', 'bassi galoppo', 'taiko =9..9..9. *.9', 'timpani =8.....8.', 'legnetto =6.4.6.4. *.5', 'campane =7....... *.5'],
      ['A', 'violini m', 'corno m -12', 'coro pad *.9', 'spicc ost', 'trombone bassa', 'bassi galoppo', 'taiko =9..6.6.6 *.9', 'timpani =8..5.5..', 'rullante =..6...63 *.4', 'gran =7....... *.5'],
      ['I', 'corno m +12', 'trombone m', 'coro pad', 'spicc ost', 'bassi galoppo', 'taiko =9..9..99 *.9', 'timpani =8..8..8.', 'rullante =3363336. *.35', 'piattip =5....... *.3', 'campane =7....... *.5'],
      ['B', 'violini m', 'tromba m *.8', 'corno due', 'coro pad', 'organo pad *.5', 'spicc ost', 'trombone bassa', 'bassi galoppo', 'taiko =9..69.66 *.9', 'timpani =8..68.6.', 'rullante =3363336. *.4', 'piattip =5...4... *.35'],
      ['A', 'celesta m', 'coro pad *.7', 'legnetto =5.4.5.4. *.6', 'celli bassa', 'timpani =5.......'],
      ['B', 'corno m -12', 'violini m', 'coro pad', 'spicc ost', 'trombone bassa', 'bassi galoppo', 'taiko =9..69.6. *.9', 'timpani =8...6...', 'campane =6....... *.5'],
    ],
  },
};
