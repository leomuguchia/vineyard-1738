// src/constants/upgrades.js
export const UPGRADES = {
  // VINEYARD UPGRADES
  soil: {
    id: 'soil',
    name: '🌱 BETTER SOIL',
    description: 'Vines grow faster',
    maxLevel: 5,
    baseCost: 50,
    costMultiplier: 1.5,
    effect: 'Reduces growth time by 10% per level',
    effectValue: (level) => `${10 * level}% faster`,
  },
  
  fertilizer: {
    id: 'fertilizer',
    name: '🧪 PREMIUM FERTILIZER',
    description: 'More grapes per harvest',
    maxLevel: 3,
    baseCost: 200,
    costMultiplier: 2,
    effect: 'Grapes per vine +1 per level',
    effectValue: (level) => `+${level} grapes`,
  },
  
  irrigation: {
    id: 'irrigation',
    name: '💧 AUTO IRRIGATION',
    description: 'Vines grow while you\'re away',
    maxLevel: 1,
    baseCost: 500,
    effect: 'Auto-plant vines (up to 5)',
    effectValue: () => 'Auto mode',
  },

  // CELLAR UPGRADES
  still: {
    id: 'still',
    name: '⚗️ COPPER STILLS',
    description: 'More cognac per batch',
    maxLevel: 3,
    baseCost: 100,
    costMultiplier: 2,
    effect: 'Barrels per batch +1 per level',
    effectValue: (level) => `${level + 1}x production`,
  },
  
  aging: {
    id: 'aging',
    name: '⏳ OAK BARRELS',
    description: 'Better aging value',
    maxLevel: 3,
    baseCost: 150,
    costMultiplier: 2,
    effect: 'Aging multiplier +0.5x per level',
    effectValue: (level) => `${1 + (level * 0.5)}x value`,
  },
  
  cellar: {
    id: 'cellar',
    name: '🏰 CELLAR EXPANSION',
    description: 'Store more barrels',
    maxLevel: 5,
    baseCost: 100,
    costMultiplier: 1.8,
    effect: '+5 barrel capacity per level',
    effectValue: (level) => `${5 + (level * 5)} capacity`,
  },

  // SECURITY UPGRADES
  security: {
    id: 'security',
    name: '🔒 SECURITY',
    description: 'Protect your aging barrels',
    maxLevel: 3,
    baseCost: 150,
    costMultiplier: 2,
    levels: [
      { name: 'Guard Dog', risk: '15% theft', emoji: '🐕' },
      { name: 'Locked Cellar', risk: '5% theft', emoji: '🔐' },
      { name: 'Remy Boyz', risk: '0% theft', emoji: '👥' },
    ],
    effect: 'Reduces theft risk',
    effectValue: (level) => {
      const risks = ['30%', '15%', '5%', '0%'];
      return `Risk: ${risks[level]}`;
    },
  },
  
  alarm: {
    id: 'alarm',
    name: '🚨 SECURITY ALARM',
    description: 'Early warning system',
    maxLevel: 1,
    baseCost: 300,
    effect: 'Get notified before theft happens',
    effectValue: () => 'Early warning',
  },

  // WORKER UPGRADES
  workers: {
    id: 'workers',
    name: '👥 REMY WORKERS',
    description: 'Hire help for your vineyard',
    maxLevel: 3,
    baseCost: 250,
    costMultiplier: 2,
    effect: 'Auto-harvest every 30/20/10 seconds',
    effectValue: (level) => {
      const times = ['30s', '20s', '10s'];
      return `Every ${times[level-1]}`;
    },
  },
  
  manager: {
    id: 'manager',
    name: '👔 CELLAR MASTER',
    description: 'Auto-sell ready barrels',
    maxLevel: 1,
    baseCost: 600,
    effect: 'Automatically sells aged barrels',
    effectValue: () => 'Auto-sell',
  },

  // SPECIAL UPGRADES
  marketing: {
    id: 'marketing',
    name: '📢 MARKETING',
    description: 'Better prices for your cognac',
    maxLevel: 3,
    baseCost: 200,
    costMultiplier: 2,
    effect: '+10% sale price per level',
    effectValue: (level) => `+${10 * level}% value`,
  },
  
  reputation: {
    id: 'reputation',
    name: '⭐ REMY REPUTATION',
    description: 'Unlock special buyers',
    maxLevel: 1,
    baseCost: 400,
    effect: 'Rich customers appear more often',
    effectValue: () => 'Special events',
  },
};