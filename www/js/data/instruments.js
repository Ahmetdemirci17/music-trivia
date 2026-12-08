/**
 * 5 instruments, each with its own visual theme, playable MIDI range,
 * and interactive layout metadata.
 */
export const INSTRUMENTS = [
  {
    id: 'piano',
    name: 'Piyano',
    tagline: 'Berrak tuş tınıları ve tam oktav klavye',
    emoji: '🎹',
    accent: '#f5f5f7',
    // C4 to C5 including sharps (13 keys)
    allNotes: [60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72],
    diatonicNotes: [60, 62, 64, 65, 67, 69, 71, 72],
    basicNotes: [60, 62, 64, 65, 67],
    noteDuration: 0.62,
    hintText: 'Dinlediğin notaları piyano tuşlarına sırayla dokunarak göster.'
  },
  {
    id: 'xylophone',
    name: 'Ksilofon',
    tagline: 'Renkli ahşap çubuklar ve parlak vurmalı sesler',
    emoji: '🪘',
    accent: '#ff9f0a',
    // C5 to C6 diatonic bars (8 bars)
    allNotes: [72, 74, 76, 77, 79, 81, 83, 84],
    diatonicNotes: [72, 74, 76, 77, 79, 81, 83, 84],
    basicNotes: [72, 74, 76, 79, 81],
    noteDuration: 0.48,
    hintText: 'Dinlediğin notaları renkli ksilofon çubuklarına vurarak göster.'
  },
  {
    id: 'guitar',
    name: 'Akustik Gitar',
    tagline: 'Sıcak tel rezonansı ve perde pozisyonları',
    emoji: '🎸',
    accent: '#d99352',
    // Musical E3-E4 natural scale positions mapped onto guitar strings/frets
    allNotes: [52, 53, 55, 57, 59, 60, 62, 64],
    diatonicNotes: [52, 53, 55, 57, 59, 60, 62, 64],
    basicNotes: [52, 55, 57, 60, 62],
    noteDuration: 0.72,
    hintText: 'Dinlediğin notaları gitar sapındaki tel ve perdeler üzerinde göster.'
  },
  {
    id: 'flute',
    name: 'Yan Flüt',
    tagline: 'Yumuşak nefesli tınılar ve parlak melodiler',
    emoji: '🪈',
    accent: '#64d2ff',
    // C5 to C6 flute key positions
    allNotes: [72, 74, 76, 77, 79, 81, 83, 84],
    diatonicNotes: [72, 74, 76, 77, 79, 81, 83, 84],
    basicNotes: [72, 74, 76, 77, 79],
    noteDuration: 0.68,
    hintText: 'Dinlediğin notaları flüt gövdesi üzerindeki nota tuşlarında göster.'
  },
  {
    id: 'violin',
    name: 'Keman',
    tagline: 'İfadeli yaylı sesler ve 4 telli keman klavyesi',
    emoji: '🎻',
    accent: '#ff375f',
    // 8 musical notes across the 4 violin strings (G, D, A, E)
    allNotes: [55, 57, 59, 62, 64, 67, 69, 76],
    diatonicNotes: [55, 57, 59, 62, 64, 67, 69, 76],
    basicNotes: [55, 57, 62, 64, 69],
    noteDuration: 0.76,
    hintText: 'Dinlediğin notaları keman telleri üzerindeki pozisyonlara dokunarak göster.'
  },
  {
    id: 'drums',
    name: 'Bateri',
    tagline: 'Akustik davul seti, ritim kalıpları ve perküsyon',
    emoji: '🥁',
    accent: '#bf5af2',
    // Kick (36), Snare (38), Hi-Hat (42), Floor Tom (43), Mid Tom (45), High Tom (48)
    allNotes: [36, 38, 42, 48, 45, 43],
    diatonicNotes: [36, 38, 42, 48, 45, 43],
    basicNotes: [36, 38, 42, 48],
    customLabels: {
      36: { tr: 'Kick', en: 'Kick' },
      38: { tr: 'Trampet', en: 'Snare' },
      42: { tr: 'Hi-Hat', en: 'Hi-Hat' },
      48: { tr: 'Tom 1', en: 'High Tom' },
      45: { tr: 'Tom 2', en: 'Mid Tom' },
      43: { tr: 'Alt Tom', en: 'Floor' }
    },
    noteDuration: 0.45,
    hintText: 'Dinlediğin ritmi bateri setindeki davul ve zillere sırayla vurarak göster.'
  }
];

export function getInstrumentById(id) {
  return INSTRUMENTS.find((inst) => inst.id === id) || INSTRUMENTS[0];
}
