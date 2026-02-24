// src/constants/upgrades.js
export const UPGRADES = {
  // VINEYARD UPGRADES
  soil: {
    id: 'soil',
    name: '🌱 BETTER SOIL',
    description: 'Vines grow 20% faster per level',
    category: 'Vineyard',
    maxLevel: 5,
    baseCost: 50,
    costMultiplier: 1.5,
    effect: (level) => `+${(level + 1) * 20}% speed`,
    getCost: (level) => Math.floor(50 * Math.pow(1.5, level)),
  },
  fertilizer: {
    id: 'fertilizer',
    name: '🧪 PREMIUM FERTILIZER',
    description: '+1 grape per harvest per level',
    category: 'Vineyard',
    maxLevel: 3,
    baseCost: 100,
    costMultiplier: 2,
    effect: (level) => `+${level + 1} grapes`,
    getCost: (level) => Math.floor(100 * Math.pow(2, level)),
  },
  irrigation: {
    id: 'irrigation',
    name: '💧 AUTO IRRIGATION',
    description: 'Automatically plants vines for you',
    category: 'Vineyard',
    maxLevel: 1,
    baseCost: 300,
    effect: () => '🤖 AUTO-PLANT',
    isUnlock: true,
  },

  // CELLAR UPGRADES
  still: {
    id: 'still',
    name: '⚗️ COPPER STILLS',
    description: '+1 barrel per batch per level',
    category: 'Cellar',
    maxLevel: 3,
    baseCost: 100,
    costMultiplier: 2,
    effect: (level) => `${level + 1}x barrels`,
    getCost: (level) => Math.floor(100 * Math.pow(2, level)),
  },
  aging: {
    id: 'aging',
    name: '⏳ OAK BARRELS',
    description: '+50% aging value per level',
    category: 'Cellar',
    maxLevel: 3,
    baseCost: 150,
    costMultiplier: 2,
    effect: (level) => `+${(level + 1) * 50}% value`,
    getCost: (level) => Math.floor(150 * Math.pow(2, level)),
  },
  cellar: {
    id: 'cellar',
    name: '🏰 CELLAR EXPANSION',
    description: '+5 barrel capacity per level',
    category: 'Cellar',
    maxLevel: 5,
    baseCost: 100,
    costMultiplier: 1.8,
    effect: (level) => `Capacity: ${5 + (level + 1) * 5}`,
    getCost: (level) => Math.floor(100 * Math.pow(1.8, level)),
  },

  // SECURITY UPGRADES
  security: {
    id: 'security',
    name: '🔒 SECURITY',
    description: 'Reduces theft risk',
    category: 'Security',
    maxLevel: 3,
    levels: [
      { name: '🐕 GUARD DOG', risk: '15% theft risk' },
      { name: '🔐 LOCKED CELLAR', risk: '5% theft risk' },
      { name: '👥 REMY BOYZ SECURITY', risk: '0% theft risk' },
    ],
    getCost: (level) => [150, 300, 500][level] || 500,
    effect: (level) => {
      const risks = ['30% → 15%', '15% → 5%', '5% → 0%'];
      return risks[level] || '0% risk';
    },
  },
  alarm: {
    id: 'alarm',
    name: '🚨 SECURITY ALARM',
    description: 'Get warning before theft occurs',
    category: 'Security',
    maxLevel: 1,
    baseCost: 200,
    effect: () => '⚠️ EARLY WARNING',
    isUnlock: true,
  },

  // WORKER UPGRADES
  workers: {
    id: 'workers',
    name: '👥 REMY WORKERS',
    description: 'Auto-harvest grapes',
    category: 'Workers',
    maxLevel: 3,
    baseCost: 200,
    costMultiplier: 2,
    effect: (level) => {
      const times = ['30s', '20s', '10s'];
      return `Every ${times[level]}`;
    },
    getCost: (level) => Math.floor(200 * Math.pow(2, level)),
  },
  manager: {
    id: 'manager',
    name: '👔 CELLAR MASTER',
    description: 'Auto-sells ready barrels',
    category: 'Workers',
    maxLevel: 1,
    baseCost: 400,
    effect: () => '🤖 AUTO-SELL',
    isUnlock: true,
  },

  // MARKETING UPGRADES
  marketing: {
    id: 'marketing',
    name: '📢 MARKETING',
    description: '+10% sell price per level',
    category: 'Marketing',
    maxLevel: 3,
    baseCost: 150,
    costMultiplier: 2,
    effect: (level) => `+${(level + 1) * 10}% price`,
    getCost: (level) => Math.floor(150 * Math.pow(2, level)),
  },
  reputation: {
    id: 'reputation',
    name: '⭐ REMY REPUTATION',
    description: 'Rich customers appear more often',
    category: 'Marketing',
    maxLevel: 1,
    baseCost: 300,
    effect: () => '💰 SPECIAL EVENTS',
    isUnlock: true,
  },
};

// Helper to get upgrades by category
export const getUpgradesByCategory = (category) => {
  return Object.values(UPGRADES).filter(upgrade => upgrade.category === category);
};

// Categories in order
export const CATEGORIES = ['Vineyard', 'Cellar', 'Security', 'Workers', 'Marketing'];