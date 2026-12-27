// Pixel Art Sprite & Tileset Generator (16x16 & 24x24 crisp pixel matrices)
// Each character in a grid maps to a palette color; '.' is transparent.

const PALETTES = {
  knight: {
    'K': '#1e293b', 'S': '#94a3b8', 'L': '#e2e8f0', 'W': '#ffffff',
    'B': '#dc2626', 'G': '#f59e0b', 'F': '#fcd34d', 'D': '#475569', 'P': '#fed7aa'
  },
  mage: {
    'K': '#1e1b4b', 'R': '#3b82f6', 'D': '#1d4ed8', 'L': '#93c5fd',
    'G': '#f59e0b', 'P': '#fed7aa', 'W': '#ffffff', 'C': '#38bdf8', 'M': '#a855f7'
  },
  rogue: {
    'K': '#09090b', 'G': '#16a34a', 'D': '#14532d', 'L': '#86efac',
    'S': '#cbd5e1', 'P': '#fed7aa', 'W': '#ffffff', 'B': '#78350f', 'E': '#ef4444'
  },
  ranger: {
    'K': '#1c1917', 'G': '#65a30d', 'D': '#365314', 'B': '#92400e',
    'Y': '#eab308', 'P': '#fed7aa', 'W': '#ffffff', 'S': '#e2e8f0'
  },
  slime: {
    'K': '#064e3b', 'D': '#059669', 'M': '#34d399', 'L': '#a7f3d0', 'W': '#ffffff'
  },
  rat: {
    'K': '#1c1917', 'D': '#57534e', 'M': '#a8a29e', 'L': '#d6d3d1', 'R': '#ef4444', 'P': '#fda4af'
  },
  skeleton: {
    'K': '#0f172a', 'W': '#f1f5f9', 'S': '#cbd5e1', 'D': '#64748b', 'R': '#ef4444', 'B': '#78350f'
  },
  goblin: {
    'K': '#14532d', 'G': '#65a30d', 'L': '#a3e635', 'B': '#78350f', 'R': '#ef4444', 'S': '#cbd5e1'
  },
  bat: {
    'K': '#1e1b4b', 'P': '#6b21a8', 'M': '#a855f7', 'L': '#d8b4fe', 'R': '#ef4444', 'W': '#ffffff'
  },
  orc: {
    'K': '#1c1917', 'G': '#15803d', 'D': '#14532d', 'L': '#4ade80', 'B': '#7c2d12', 'S': '#94a3b8', 'W': '#fef08a', 'R': '#dc2626'
  },
  darkknight: {
    'K': '#09090b', 'D': '#312e81', 'M': '#4f46e5', 'L': '#818cf8', 'S': '#64748b', 'R': '#ef4444', 'W': '#ffffff'
  },
  boss_skel: {
    'K': '#09090b', 'W': '#f8fafc', 'S': '#cbd5e1', 'G': '#f59e0b', 'Y': '#fef08a', 'R': '#dc2626', 'P': '#7e22ce'
  },
  boss_orc: {
    'K': '#09090b', 'D': '#7f1d1d', 'R': '#dc2626', 'O': '#f97316', 'Y': '#facc15', 'S': '#94a3b8', 'W': '#ffffff'
  },
  boss_dragon: {
    'K': '#09090b', 'D': '#4c1d95', 'P': '#7c3aed', 'L': '#c084fc', 'R': '#ef4444', 'Y': '#facc15', 'W': '#ffffff'
  },
  chest: {
    'K': '#1c1917', 'B': '#92400e', 'D': '#451a03', 'G': '#f59e0b', 'Y': '#fde047'
  },
  shrine: {
    'K': '#0f172a', 'S': '#64748b', 'L': '#cbd5e1', 'C': '#22d3ee', 'W': '#ecfeff'
  },
  merchant: {
    'K': '#09090b', 'P': '#7e22ce', 'L': '#c084fc', 'G': '#f59e0b', 'F': '#fed7aa', 'W': '#ffffff'
  }
};

// 16x16 Pixel Art Matrices (2 frames each for smooth idle/walk animation)
const SPRITE_DATA = {
  knight_0: [
    '.....KKKKKK.....',
    '....KSSSSSSK....',
    '...KSLLLLLLSK...',
    '...KSDDDDDDSK...',
    '...KSDWKKWDSK...',
    '....KPPPPPPK....',
    '..KKKBBBBBBKKK..',
    '.KSSKBSSSSBKSSK.',
    '.KSSKBSGGSBKSSK.',
    '.KSSKBSSSSBKSSK.',
    '..KKKDDDDDDKKK..',
    '....KDDDDDDK....',
    '....KSS..SSK....',
    '....KDD..DDK....',
    '...KSSK..KSSK...',
    '...KKK....KKK...'
  ],
  knight_1: [
    '................',
    '.....KKKKKK.....',
    '....KSSSSSSK....',
    '...KSLLLLLLSK...',
    '...KSDDDDDDSK...',
    '...KSDWKKWDSK...',
    '....KPPPPPPK....',
    '..KKKBBBBBBKKK..',
    '.KSSKBSSSSBKSSK.',
    '.KSSKBSGGSBKSSK.',
    '..KKKDDDDDDKKK..',
    '....KDDDDDDK....',
    '...KSSK..KSSK...',
    '...KDDK..KDDK...',
    '..KSSK....KSSK..',
    '..KKK......KKK..'
  ],
  mage_0: [
    '.......KK.......',
    '......KRRK......',
    '.....KRRRRK.....',
    '....KRRRRRRK....',
    '..KKKGGGGGGKKK..',
    '...KDDDDDDDDK...',
    '....KPKWWKPK....',
    '....KPPPPPPK....',
    '...KRRRRRRRRK...',
    '..KDRRGGGGDRRK..',
    '..KDRRRRRRRDRK..',
    '..KDRRRRRRRDRK..',
    '...KDDDDDDDDK...',
    '....KDD..DDK....',
    '....KGG..GGK....',
    '....KKK..KKK....'
  ],
  mage_1: [
    '................',
    '.......KK.......',
    '......KRRK......',
    '.....KRRRRK.....',
    '....KRRRRRRK....',
    '..KKKGGGGGGKKK..',
    '...KDDDDDDDDK...',
    '....KPKWWKPK....',
    '...KRRRRRRRRK...',
    '..KDRRCCCCDRRK..',
    '..KDRRRRRRRDRK..',
    '...KDDDDDDDDK...',
    '...KDDK..KDDK...',
    '...KGGK..KGGK...',
    '..KKKK....KKKK..',
    '................'
  ],
  rogue_0: [
    '.....KKKKKK.....',
    '....KDDDDDDK....',
    '...KDGGGGGGDK...',
    '...KDKPPPPKDK...',
    '...KDKWKKWKDK...',
    '....KDDDDDDK....',
    '...KKGGGGGGKK...',
    '..KBBKDDDDKBBK..',
    '..KSSKGGGGKSSK..',
    '...KKKDDDDKKK...',
    '....KDDDDDDK....',
    '....KDD..DDK....',
    '....KBB..BBK....',
    '...KDDK..KDDK...',
    '...KKK....KKK...',
    '................'
  ],
  rogue_1: [
    '................',
    '.....KKKKKK.....',
    '....KDDDDDDK....',
    '...KDGGGGGGDK...',
    '...KDKPPPPKDK...',
    '...KDKWKKWKDK...',
    '....KDDDDDDK....',
    '..KKKGGGGGGKKK..',
    '.KSSKDDDDDDKSSK.',
    '..KKKGGGGGGKKK..',
    '....KDDDDDDK....',
    '...KDDK..KDDK...',
    '...KBBK..KBBK...',
    '..KDDK....KDDK..',
    '..KKK......KKK..',
    '................'
  ],
  ranger_0: [
    '.....KKKKKK.....',
    '....KGGGGGGK....',
    '...KGGGGGGGGK...',
    '...KGYPPPPYGK...',
    '....KPWKKWPK....',
    '....KPPPPPPK....',
    '..KKKBBBBBBKKK..',
    '.KGGKGGGGGGKBBK.',
    '.KGGKGBBBBGKBBK.',
    '..KKKDDDDDDKKK..',
    '....KBBBBBBK....',
    '....KDD..DDK....',
    '....KBB..BBK....',
    '...KBBK..KBBK...',
    '...KKK....KKK...',
    '................'
  ],
  ranger_1: [
    '................',
    '.....KKKKKK.....',
    '....KGGGGGGK....',
    '...KGGGGGGGGK...',
    '...KGYPPPPYGK...',
    '....KPWKKWPK....',
    '..KKKBBBBBBKKK..',
    '.KGGKGGGGGGKBBK.',
    '.KGGKGBBBBGKBBK.',
    '..KKKDDDDDDKKK..',
    '....KBBBBBBK....',
    '...KDDK..KDDK...',
    '...KBBK..KBBK...',
    '..KBBK....KBBK..',
    '..KKK......KKK..',
    '................'
  ],
  slime_0: [
    '................',
    '................',
    '................',
    '................',
    '.....KKKKKK.....',
    '...KKMMMMMMKK...',
    '..KMLLLLMMMMMK..',
    '.KMLLWMMMWMMMMK.',
    '.KMMMKMMMKMMMMK.',
    '.KMMMMMMMMMMMMK.',
    '.KDDDDDDDDDDDDK.',
    '..KKKKKKKKKKKK..',
    '................',
    '................',
    '................',
    '................'
  ],
  slime_1: [
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '....KKKKKKKK....',
    '..KKMMMMMMMMKK..',
    '.KMLLWMMMWMMMMK.',
    '.KMMMKMMMKMMMMK.',
    'KDDDDDDDDDDDDDDK',
    '.KKKKKKKKKKKKKK.',
    '................',
    '................',
    '................',
    '................'
  ],
  rat_0: [
    '................',
    '................',
    '................',
    '..KK......KK....',
    '.KPPK....KPPK...',
    '.KMMKKKKKKMMK...',
    '..KMMMMMMMMK....',
    '..KMRMMMMRMK....',
    '..KMMMMMMMMK....',
    '...KDDDDDDK..KK.',
    '..KMMMMMMMMKKPPK',
    '..KDDDDDDDDKK...',
    '...KKK..KKK.....',
    '................',
    '................',
    '................'
  ],
  rat_1: [
    '................',
    '................',
    '................',
    '................',
    '..KK......KK....',
    '.KPPK....KPPK...',
    '.KMMKKKKKKMMK...',
    '..KMMMMMMMMK....',
    '..KMRMMMMRMK....',
    '..KMMMMMMMMK.KK.',
    '..KDDDDDDDDKKPPK',
    '...KKK..KKK.....',
    '..KKK....KKK....',
    '................',
    '................',
    '................'
  ],
  skeleton_0: [
    '.....KKKKKK.....',
    '....KWWWWWWK....',
    '...KWWWWWWWWK...',
    '...KWRKWWKRWK...',
    '...KWWWWWWWWK...',
    '....KWKWWKWK....',
    '....KKKKKKKK....',
    '..KKKSSSSSSKKK..',
    '.KSSKSDDDDSKSSK.',
    '.KSSKSWWWWKSBBK.',
    '..KKKSSSSSSKKK..',
    '....KSS..SSK....',
    '....KDD..DDK....',
    '....KSS..SSK....',
    '...KWWK..KWWK...',
    '...KKK....KKK...'
  ],
  skeleton_1: [
    '................',
    '.....KKKKKK.....',
    '....KWWWWWWK....',
    '...KWWWWWWWWK...',
    '...KWRKWWKRWK...',
    '...KWWWWWWWWK...',
    '....KWKWWKWK....',
    '..KKKSSSSSSKKK..',
    '.KSSKSDDDDSKSSK.',
    '..KKKSSSSSSKKK..',
    '....KSS..SSK....',
    '...KSSK..KSSK...',
    '...KDDK..KDDK...',
    '..KWWK....KWWK..',
    '..KKK......KKK..',
    '................'
  ],
  goblin_0: [
    '................',
    '..KK........KK..',
    '.KGGKKKKKKKKGGK.',
    '..KGGGGGGGGGGK..',
    '...KGRKGGKRGK...',
    '...KGGGGGGGGK...',
    '....KGGWWGGK....',
    '...KKBBBBBBKK...',
    '..KGGKBBBBKGGK..',
    '..KSSKBBBBKGGK..',
    '...KKKBBBBKKK...',
    '....KGG..GGK....',
    '....KBB..BBK....',
    '...KGGK..KGGK...',
    '...KKK....KKK...',
    '................'
  ],
  goblin_1: [
    '................',
    '................',
    '..KK........KK..',
    '.KGGKKKKKKKKGGK.',
    '..KGGGGGGGGGGK..',
    '...KGRKGGKRGK...',
    '...KGGGGGGGGK...',
    '...KKBBBBBBKK...',
    '..KSSKBBBBKGGK..',
    '...KKKBBBBKKK...',
    '...KGGK..KGGK...',
    '...KBBK..KBBK...',
    '..KGGK....KGGK..',
    '..KKK......KKK..',
    '................',
    '................'
  ],
  bat_0: [
    '................',
    '................',
    '.KK..........KK.',
    'KPPK........KPPK',
    'KMPPK..KK..KPPMK',
    'KMMPPKPMMPKPPMMK',
    '.KMMPPRWWPRPMMK.',
    '..KKMMMMMMMMKK..',
    '....KPPPPPPK....',
    '.....KKKKKK.....',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................'
  ],
  bat_1: [
    '................',
    '................',
    '................',
    '......KKKK......',
    '.....KPMMPK.....',
    '....KPRWWPRK....',
    '..KKKMMMMMMKKK..',
    '.KPPKPPPPPPKPPK.',
    'KMPPK.KKKK.KPPMK',
    'KKK..........KKK',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................'
  ],
  orc_0: [
    '....KKKKKKKK....',
    '...KGGGGGGGGK...',
    '..KGGDDDDDDGGK..',
    '..KGGRKGGKRGGK..',
    '..KGGWGGGGWGGK..',
    '...KKBBBBBBKK...',
    '.KKSSKBBBBKSSKK.',
    'KGGGGKBBBBKGGGGK',
    'KGGGGKSSSSKGGGGK',
    '.KKKKBBBBBBKKKK.',
    '....KBB..BBK....',
    '....KGG..GGK....',
    '...KBBK..KBBK...',
    '...KGGK..KGGK...',
    '...KKK....KKK...',
    '................'
  ],
  orc_1: [
    '................',
    '....KKKKKKKK....',
    '...KGGGGGGGGK...',
    '..KGGDDDDDDGGK..',
    '..KGGRKGGKRGGK..',
    '..KGGWGGGGWGGK..',
    '...KKBBBBBBKK...',
    '.KKSSKBBBBKSSKK.',
    'KGGGGKSSSSKGGGGK',
    '.KKKKBBBBBBKKKK.',
    '...KBBK..KBBK...',
    '...KGGK..KGGK...',
    '..KBBK....KBBK..',
    '..KKK......KKK..',
    '................',
    '................'
  ],
  darkknight_0: [
    '....KK....KK....',
    '...KMDKKKKDMK...',
    '...KMMMMMMMMK...',
    '..KMDDDDDDDDMK..',
    '..KMDRKMMKRDMK..',
    '...KMMMMMMMMK...',
    '.KKKDDDDDDDDKKK.',
    'KSSKDMMMMMMDKSSK',
    'KSSKDMMWWMMDKSSK',
    '.KKKDDDDDDDDKKK.',
    '....KDD..DDK....',
    '....KMM..MMK....',
    '...KDDK..KDDK...',
    '...KSSK..KSSK...',
    '...KKK....KKK...',
    '................'
  ],
  darkknight_1: [
    '................',
    '....KK....KK....',
    '...KMDKKKKDMK...',
    '...KMMMMMMMMK...',
    '..KMDDDDDDDDMK..',
    '..KMDRKMMKRDMK..',
    '.KKKDDDDDDDDKKK.',
    'KSSKDMMMMMMDKSSK',
    '.KKKDDDDDDDDKKK.',
    '...KDDK..KDDK...',
    '...KMMK..KMMK...',
    '..KDDK....KDDK..',
    '..KSSK....KSSK..',
    '..KKK......KKK..',
    '................',
    '................'
  ],
  boss_skel_0: [
    '..K..K....K..K..',
    '..KGKGGGGGGKGK..',
    '...KGGGGGGGGK...',
    '...KWWWWWWWWK...',
    '..KWWWWWWWWWWK..',
    '..KWWRKWWKRWWK..',
    '..KWWWWWWWWWWK..',
    '...KWKWWWWKWK...',
    '.KKKPPPPPPPPKKK.',
    'KWWKPGGGGGGPKWWK',
    'KWWKPPPPPPPPKWWK',
    '.KKKSSSSSSSSKKK.',
    '...KSSK..KSSK...',
    '...KWWK..KWWK...',
    '..KGGK....KGGK..',
    '..KKK......KKK..'
  ],
  boss_skel_1: [
    '................',
    '..K..K....K..K..',
    '..KGKGGGGGGKGK..',
    '...KGGGGGGGGK...',
    '..KWWWWWWWWWWK..',
    '..KWWRKWWKRWWK..',
    '..KWWWWWWWWWWK..',
    '.KKKPPPPPPPPKKK.',
    'KWWKPPYYYYPPKWWK',
    '.KKKSSSSSSSSKKK.',
    '...KSSK..KSSK...',
    '..KWWK....KWWK..',
    '..KGGK....KGGK..',
    '..KKK......KKK..',
    '................',
    '................'
  ],
  boss_orc_0: [
    '..KK........KK..',
    '..KWK.KKKK.KWK..',
    '...KRRRRRRRRK...',
    '..KRRDDDDDDRRK..',
    '..KRRWKRRKWRRK..',
    '..KRRWOOOOOWRK..',
    '.KKKSSSSSSSSKKK.',
    'KRRKSOOOOOOSKRRK',
    'KRRKSOYYYYOSKRRK',
    'KRRKSSSSSSSSKRRK',
    '.KKKDDDDDDDDKKK.',
    '...KRRK..KRRK...',
    '...KSSK..KSSK...',
    '..KRRK....KRRK..',
    '..KKK......KKK..',
    '................'
  ],
  boss_orc_1: [
    '................',
    '..KK........KK..',
    '..KWK.KKKK.KWK..',
    '...KRRRRRRRRK...',
    '..KRRDDDDDDRRK..',
    '..KRRWKRRKWRRK..',
    '.KKKSSSSSSSSKKK.',
    'KRRKSOYYYYOSKRRK',
    'KRRKSSSSSSSSKRRK',
    '.KKKDDDDDDDDKKK.',
    '..KRRK....KRRK..',
    '..KSSK....KSSK..',
    '..KKK......KKK..',
    '................',
    '................',
    '................'
  ],
  boss_dragon_0: [
    '.KK..........KK.',
    'KLPK..KKKK..KPLK',
    '.KLPKKPPPPKKPLK.',
    '..KPPPPPPPPPPK..',
    '..KPRWKPPKWRPK..',
    '..KPPPPPPPPPPK..',
    'KKKPPYYYYYYPPKKK',
    'KLLKPPPPPPPPKLLK',
    'KPPKPPYYYYPPKPPK',
    '.KKKDDDDDDDDKKK.',
    '...KPPK..KPPK...',
    '..KLLK....KLLK..',
    '..KPPK....KPPK..',
    '..KKK......KKK..',
    '................',
    '................'
  ],
  boss_dragon_1: [
    '................',
    '.KK..........KK.',
    'KLPK..KKKK..KPLK',
    '.KLPKKPPPPKKPLK.',
    '..KPPPPPPPPPPK..',
    '..KPRWKPPKWRPK..',
    'KKKPPYYYYYYPPKKK',
    'KLLKPPPPPPPPKLLK',
    '.KKKDDDDDDDDKKK.',
    '..KPPK....KPPK..',
    '.KLLK......KLLK.',
    '.KKK........KKK.',
    '................',
    '................',
    '................',
    '................'
  ],
  chest_0: [
    '................',
    '................',
    '................',
    '..KKKKKKKKKKKK..',
    '.KBBBBGGGGGBBBK.',
    '.KBBBBGYYGGBBBK.',
    '.KDDDDGGGGDDDDK.',
    '.KKKKKKKKKKKKKK.',
    '.KBBBBGYYGBBBBK.',
    '.KBBBBGGGGGBBBK.',
    '.KDDDDDDDDDDDDK.',
    '.KDDDDDDDDDDDDK.',
    '..KKKKKKKKKKKK..',
    '................',
    '................',
    '................'
  ],
  shrine_0: [
    '......KKKK......',
    '.....KLLLLK.....',
    '....KLCCCCLK....',
    '....KLCWWCLK....',
    '.....KCCCCK.....',
    '....KSSSSSSK....',
    '...KSLLLLLLSK...',
    '...KSSSSSSSSK...',
    '....KSSSSSSK....',
    '....KDDDDDDK....',
    '...KSSSSSSSSK...',
    '..KSDDDDDDDDSK..',
    '..KKKKKKKKKKKK..',
    '................',
    '................',
    '................'
  ],
  merchant_0: [
    '.....KKKKKK.....',
    '....KPPPPPPK....',
    '...KPLLLLLLPK...',
    '...KPKFFFFKPK...',
    '...KPKWKKWKPK...',
    '....KPPPPPPK....',
    '...KKGGGGGGKK...',
    '..KPPKGGGGKPPK..',
    '..KPPKPPPPKPPK..',
    '..KPPKPPPPKPPK..',
    '...KKDDDDDDKK...',
    '....KPP..PPK....',
    '....KGG..GGK....',
    '...KPPK..KPPK...',
    '...KKK....KKK...',
    '................'
  ]
};

const spriteCache = {};

function getPixelSprite(key, palKey, scale = 3) {
  const cacheKey = `${key}_${palKey}_${scale}`;
  if (spriteCache[cacheKey]) return spriteCache[cacheKey];

  const grid = SPRITE_DATA[key];
  const pal = PALETTES[palKey];
  if (!grid || !pal) return null;

  const c = document.createElement('canvas');
  c.width = 16 * scale;
  c.height = 16 * scale;
  const x = c.getContext('2d');
  x.imageSmoothingEnabled = false;

  for (let row = 0; row < 16; row++) {
    const line = grid[row];
    for (let col = 0; col < 16; col++) {
      const ch = line[col];
      if (ch !== '.' && pal[ch]) {
        x.fillStyle = pal[ch];
        x.fillRect(col * scale, row * scale, scale, scale);
      }
    }
  }
  spriteCache[cacheKey] = c;
  return c;
}

// Biome Palettes for rich dungeon visual variety
const BIOMES = [
  {
    name: 'สุสานหินโบราณ',
    wallTop: '#334155', wallFront: '#1e293b', wallDark: '#0f172a',
    floorA: '#131724', floorB: '#161b2a', floorLine: '#1d2336',
    torchColor: 'rgba(251, 146, 60, 0.25)'
  },
  {
    name: 'ถ้ำพิษมรกต',
    wallTop: '#166534', wallFront: '#14532d', wallDark: '#052e16',
    floorA: '#0b1914', floorB: '#0f211a', floorLine: '#162d24',
    torchColor: 'rgba(52, 211, 153, 0.22)'
  },
  {
    name: 'ปราสาทลาวา',
    wallTop: '#7f1d1d', wallFront: '#450a0a', wallDark: '#1c0505',
    floorA: '#1a0e10', floorB: '#221215', floorLine: '#2e1619',
    torchColor: 'rgba(239, 68, 68, 0.28)'
  },
  {
    name: 'ห้วงมิติเงามืด',
    wallTop: '#581c87', wallFront: '#3b0764', wallDark: '#17032b',
    floorA: '#120b1f', floorB: '#170e29', floorLine: '#22153d',
    torchColor: 'rgba(192, 132, 252, 0.25)'
  }
];

function getBiome(floor) {
  return BIOMES[Math.min(BIOMES.length - 1, Math.floor((floor - 1) / 3))];
}
