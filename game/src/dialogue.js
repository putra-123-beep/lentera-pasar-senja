// Every line anyone speaks in Pasar Senja. Pak Darno remembers what Sari has done:
// what he says depends on the flags the puzzle chain sets, so returning to him after
// each step opens a new line instead of the same one. All dialogue is in English;
// the names and the market stay Indonesian.
export const LINES = {
  lanternDark: {
    speaker: 'Sari',
    text: 'The Grand Lantern hangs dark above the market. Its belly is dry — it needs oil, and a flame to wake it.',
  },
  lanternOiled: {
    speaker: 'Sari',
    text: 'The lantern is oiled and waiting. One spark and it will wake.',
  },
  lanternLit: {
    speaker: 'Sari',
    text: 'The Grand Lantern burns bright — warm gold over the whole market.',
  },
  lanternNeedsOil: {
    speaker: 'Sari',
    text: 'A spark dies in the dry wick. The lantern needs oil first.',
  },
  keyOnLantern: {
    speaker: 'Sari',
    text: 'A key does not fit a lantern. Oil and flame, that is what it wants.',
  },
  workshopDoor: {
    speaker: 'Sari',
    text: 'The lantern workshop — bamboo, beeswax, and half-finished light. The door is open.',
  },
  bench: {
    speaker: 'Sari',
    text: 'Half-finished lanterns wait for morning hands. One is painted with a little red fish.',
  },
  matFirst: {
    speaker: 'Sari',
    text: 'You lift the woven mat — a brass key glints beneath it. Just as Pak Darno said.',
  },
  matAgain: {
    speaker: 'Sari',
    text: 'Just a woven mat now. The key is already in your satchel.',
  },
  chestLocked: {
    speaker: 'Sari',
    text: 'Locked tight. A small brass lock — the key must be somewhere close.',
  },
  chestLockedHint: {
    speaker: 'Sari',
    text: 'Locked tight. Pak Darno said the key sleeps under the mat.',
  },
  chestOpen: {
    speaker: 'Sari',
    text: 'The key turns! Inside, wrapped in cloth: a tin of lantern oil, still full.',
  },
  chestEmpty: {
    speaker: 'Sari',
    text: 'The chest stands open and empty. The oil is already in your satchel.',
  },
  catFound: {
    speaker: 'Sari',
    text: 'Behind the batik stall — two amber eyes! Mochi! She was hiding here all along.',
  },
  catFoundDarno: {
    speaker: 'Pak Darno',
    text: 'Mochi! You found her! Here — take my flint striker. It has lit a thousand lanterns. Light the Grand Lantern, Sari.',
  },
  catNotKnown: {
    speaker: 'Sari',
    text: 'Folded batik, indigo and gold. Something rustles behind the cloth — probably a rat.',
  },
  batik: {
    speaker: 'Sari',
    text: 'Indigo and gold, folded in neat stacks. Every pattern tells a village story — the red one is from Solo, Pak Darno says.',
  },
  sate: {
    speaker: 'Sari',
    text: 'The sate hisses over the coals — peanut sauce, smoke, and chatter. That smell is Pasar Senja itself.',
  },
  gamelan: {
    speaker: 'Sari',
    text: 'Bronze kettles catching the dusk. The gamelan waits for hands to wake it — tonight it will play for the lantern.',
  },
  oilUsed: {
    speaker: 'Sari',
    text: 'You tip the oil into the lantern’s belly. It drinks it down, ready for a spark.',
  },
  flintUsed: {
    speaker: 'Sari',
    text: 'The striker kisses the wick — and the Grand Lantern wakes!',
  },
  noUse: {
    speaker: 'Sari',
    text: 'That does not work here.',
  },
  ending: {
    speaker: 'Sari',
    text: 'The Grand Lantern wakes! Light spills across Pasar Senja, stall by stall, song by song. The market will not fade tonight.',
  },
};

/**
 * What Pak Darno says when Sari talks to him. He remembers: each line is chosen from
 * how far the puzzle chain has come, and the first meeting also teaches the key.
 */
export function darnoLines(state) {
  if (state.flags.lanternLit) {
    return [
      { speaker: 'Pak Darno', text: 'Look at it glow, Sari! Pasar Senja lives another night — thanks to you.' },
      { speaker: 'Sari', text: 'Thanks to your tea, your key, and one very brave cat.' },
    ];
  }
  if (state.flags.flintGot) {
    return [{ speaker: 'Pak Darno', text: 'Light it, Sari — oil and flame, before midnight. The market is counting on you.' }];
  }
  if (state.flags.catFound) {
    return [{ speaker: 'Pak Darno', text: 'Mochi is safe, and the striker is yours. Go on — the lantern is waiting.' }];
  }
  if (state.flags.catKnown) {
    return [{ speaker: 'Pak Darno', text: 'Mochi still hides somewhere. She loves the batik stall — check behind the cloth, child.' }];
  }
  if (state.flags.oilGot) {
    return [
      { speaker: 'Pak Darno', text: 'You found the oil! But a flame, Sari — where will you find a flame?' },
      { speaker: 'Pak Darno', text: 'Have you seen Mochi? My old cat slipped away at dusk. She hides behind the batik stall when she is scared.' },
    ];
  }
  if (state.flags.metDarno) {
    return [{ speaker: 'Pak Darno', text: 'Oil, child. The tin is in the chest in my workshop. The key sleeps under the mat, as always.' }];
  }
  return [
    { speaker: 'Pak Darno', text: 'Sari! The Grand Lantern has gone dark. If it is not lit by midnight, the market fades — stalls, songs, all of it.' },
    { speaker: 'Pak Darno', text: 'It needs oil, and a flame. The oil tin is in the chest in my workshop — the key sleeps under the mat, as always.' },
  ];
}
