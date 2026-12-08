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
    accent: '#0a84ff',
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
  }
];

export function getInstrumentById(id) {
  return INSTRUMENTS.find((inst) => inst.id === id) || INSTRUMENTS[0];
}
