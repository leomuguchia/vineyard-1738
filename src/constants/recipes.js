// src/constants/recipes.js
export const RECIPES = {
  '1738_blend': {
    id: '1738_blend',
    name: '🔥 1738 BLEND',
    description: 'The classic Remy Boyz special',
    ingredients: [
      { type: 'any', minAge: 0, maxAge: 10, quantity: 1 }, // young barrel
      { type: 'any', minAge: 60, quantity: 1 }, // aged barrel
    ],
    reward: 300,
    unlocks: 'remy_reserve',
    emoji: '🔥',
  },
  'remy_reserve': {
    id: 'remy_reserve',
    name: '👑 REMY RESERVE',
    description: 'Premium aged blend fit for royalty',
    ingredients: [
      { type: 'any', minAge: 60, quantity: 3 }, // 3 aged barrels
    ],
    reward: 1000,
    unlocks: 'trap_queen',
    emoji: '👑',
  },
  'trap_queen': {
    id: 'trap_queen',
    name: '👸 TRAP QUEEN',
    description: 'Dedicated to the one who holds it down',
    ingredients: [
      { type: 'any', minAge: 0, quantity: 5 }, // 5 any barrels
    ],
    reward: 500,
    permanent: 'golden_vines', // Unlocks golden vine type
    emoji: '👸',
  },
  'golden_age': {
    id: 'golden_age',
    name: '⭐ GOLDEN AGE',
    description: 'Perfectly balanced 1738 masterpiece',
    ingredients: [
      { type: 'any', minAge: 30, quantity: 2 },
      { type: 'any', minAge: 60, quantity: 2 },
    ],
    reward: 800,
    unlocks: 'master_distiller',
    emoji: '⭐',
  },
  'master_distiller': {
    id: 'master_distiller',
    name: '🧪 MASTER DISTILLER',
    description: 'The pinnacle of cognac craftsmanship',
    ingredients: [
      { type: 'any', minAge: 120, quantity: 2 }, // 2 two-minute barrels
    ],
    reward: 2000,
    permanent: 'double_still', // Still produces 3x instead of 2x
    emoji: '🧪',
  },
};