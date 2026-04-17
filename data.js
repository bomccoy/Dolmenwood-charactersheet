// ============================================================
// Dolmenwood — Human Cleric game data
// Source: Dolmenwood Player's Book (Necrotic Gnome, 2025)
// ============================================================

// Saving throw targets [doom, ray, hold, blast, spell] per level.
// Index 0 = Level 1, index 14 = Level 15.
const CLERIC_SAVES = [
  [11, 12, 13, 16, 14], // Level  1
  [11, 12, 13, 16, 14], // Level  2
  [10, 11, 12, 15, 13], // Level  3
  [10, 11, 12, 15, 13], // Level  4
  [ 9, 10, 11, 14, 12], // Level  5
  [ 9, 10, 11, 14, 12], // Level  6
  [ 8,  9, 10, 13, 11], // Level  7
  [ 8,  9, 10, 13, 11], // Level  8
  [ 7,  8,  9, 12, 10], // Level  9
  [ 7,  8,  9, 12, 10], // Level 10
  [ 6,  7,  8, 11,  9], // Level 11
  [ 6,  7,  8, 11,  9], // Level 12
  [ 5,  6,  7, 10,  8], // Level 13
  [ 5,  6,  7, 10,  8], // Level 14
  [ 4,  5,  6,  9,  7], // Level 15
];

// Attack bonus per level. Index 0 = Level 1.
const CLERIC_ATTACK = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7];

// Holy spell slots per rank per level.
// Outer key is spell rank (1–5). Inner array is indexed by level-1.
// 0 = no slots at that level.
const CLERIC_SPELLS = {
  1: [0, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5],
  2: [0, 0, 0, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4],
  3: [0, 0, 0, 0, 0, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4],
  4: [0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 2, 2, 2, 3, 3],
  5: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 2, 2],
};

// XP required to reach each level. Index 0 = XP to reach Level 1 (always 0).
// CLERIC_XP[n] is the XP threshold for Level n+1, so CLERIC_XP[1] = XP for Level 2, etc.
const CLERIC_XP = [
       0,  // Level 1
   1_500,  // Level 2
   3_000,  // Level 3
   6_000,  // Level 4
  12_000,  // Level 5
  24_000,  // Level 6
  48_000,  // Level 7
  96_000,  // Level 8
 190_000,  // Level 9
 290_000,  // Level 10
 390_000,  // Level 11
 490_000,  // Level 12
 590_000,  // Level 13
 690_000,  // Level 14
 700_000,  // Level 15 (max)
];

// Holy spell names by rank.
const HOLY_SPELLS = {
  1: [
    'Detect Evil',
    'Detect Magic',
    'Frost Ward',
    'Lesser Healing',
    'Light',
    'Mantle of Protection',
    'Purify Food and Drink',
    'Rally',
  ],
  2: [
    'Bless',
    'Charm Serpents',
    'Find Traps',
    'Flame Ward',
    'Hold Person',
    'Reveal Alignment',
    'Silence',
    'Speak With Animals',
  ],
  3: [
    'Animal Growth',
    'Bless Weapon',
    'Cure Affliction',
    'Holy Light',
    'Locate Object',
    'Remove Curses',
  ],
  4: [
    'Circle of Protection',
    'Create Water',
    'Greater Healing',
    'Remove Poison',
    'Serpent Transformation',
    'Speak With Plants',
  ],
  5: [
    'Communion',
    'Create Food',
    'Holy Fire',
    'Holy Quest',
    'Insect Plague',
    'Raise Dead',
  ],
};

// Holy Order abilities and symbols. Chosen at Level 2.
const ORDER_DATA = {
  faxis: {
    name: 'Order of St Faxis',
    ability: 'Arcane Antipathy: +2 bonus to Saving Throws against arcane magic. '
           + 'Arcane spell-casters suffer a −2 penalty to Saving Throws against spells cast by this cleric.',
    symbol: 'Holy symbol: Three crossed swords.',
  },
  sedge: {
    name: 'Order of St Sedge',
    ability: 'Laying on Hands: Once per day, heal a total of up to 1 HP per Level by touch '
           + '(may be distributed across multiple recipients).',
    symbol: 'Holy symbol: A hand with two fingers raised.',
  },
  signis: {
    name: 'Order of St Signis',
    ability: 'Undead Slayer: +1 Attack bonus against undead monsters. '
           + 'Attacks harm undead that normally require magical or silver weapons, even without such a weapon.',
    symbol: 'Holy symbol: A human skull crowned with ivy.',
  },
};
