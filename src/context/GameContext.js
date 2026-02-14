// src/context/GameContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';

// Import constants
import { RECIPES } from '../constants/recipes';
import { UPGRADES } from '../constants/upgrades';

const GameContext = createContext();

const INITIAL_STATE = {
  // Resources
  coins: 100,
  grapes: 0,
  
  // Vines
  vines: [], // { id, progress, ready, type }
  
  // Barrels
  barrels: [], // { id, ageStarted, ageTime, value, ready, protected, special, recipe, name }
  
  // Upgrades - expanded
  soilLevel: 0,
  fertilizerLevel: 0,
  irrigationUnlocked: false,
  stillLevel: 0,
  agingLevel: 0,
  cellarLevel: 0,
  securityLevel: 0,
  alarmUnlocked: false,
  workersLevel: 0,
  managerUnlocked: false,
  marketingLevel: 0,
  reputationUnlocked: false,
  
  // Capacity
  maxBarrels: 5,
  
  // Special perks
  goldenVinesUnlocked: false,
  doubleStillUnlocked: false,
  
  // Progress
  reputation: 0,
  recipesDiscovered: ['1738_blend'],
  rivals: {
    hennyHouse: { reputation: 50, lastBeat: null }
  },
  
  // Stats
  stats: {
    totalHarvested: 0,
    totalSold: 0,
    totalAged: 0,
    thefts: 0,
    easterEggs: [],
  },
  
  // Market
  market: {
    currentPrice: 50,
    activeEvent: null,
    eventTimer: 60,
  },
};

export function GameProvider({ children }) {
  const [state, setState] = useState(INITIAL_STATE);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null);

  // ============ LOAD/SAVE ============
  useEffect(() => {
    loadGame();
  }, []);

  const loadGame = async () => {
    try {
      const saved = await AsyncStorage.getItem('vineyard1738');
      if (saved) {
        const parsed = JSON.parse(saved);
        setState({
          ...INITIAL_STATE,
          ...parsed,
          vines: parsed.vines || [],
          barrels: parsed.barrels || [],
        });
      }
    } catch (error) {
      console.log('Load error:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveGame = () => {
    AsyncStorage.setItem('vineyard1738', JSON.stringify(state));
  };

  // Auto-save
  useEffect(() => {
    const interval = setInterval(saveGame, 10000);
    return () => clearInterval(interval);
  }, [state]);

  // ============ VINEYARD LOGIC ============

  // Growth timer
  useEffect(() => {
    const interval = setInterval(() => {
      setState(prev => {
        if (!prev.vines || prev.vines.length === 0) return prev;
        
        const hasGrowing = prev.vines.some(v => !v.ready && v.progress < 100);
        if (!hasGrowing) return prev;
        
        // Calculate growth increment based on soil level
        const increment = 20 + (prev.soilLevel * 2); // Faster with soil upgrade
        
        const updatedVines = prev.vines.map(vine => {
          if (vine.ready || vine.progress >= 100) return vine;
          
          const newProgress = Math.min(vine.progress + increment, 100);
          const ready = newProgress >= 100;
          
          return {
            ...vine,
            progress: ready ? 100 : newProgress,
            ready: ready,
          };
        });
        
        return {
          ...prev,
          vines: updatedVines,
        };
      });
    }, 1000);
    
    return () => clearInterval(interval);
  }, []);

  // Auto-harvest from workers
  useEffect(() => {
    if (state.workersLevel === 0) return;
    
    const intervals = {
      1: 30000, // Level 1: 30 seconds
      2: 20000, // Level 2: 20 seconds
      3: 10000, // Level 3: 10 seconds
    };
    
    const interval = setInterval(() => {
      setState(prev => {
        const readyVines = (prev.vines || []).filter(v => v.ready);
        if (readyVines.length === 0) return prev;
        
        let grapesGained = 0;
        readyVines.forEach(vine => {
          let baseGrapes = vine.type === 'golden' ? 5 : 2;
          baseGrapes += prev.fertilizerLevel;
          grapesGained += baseGrapes;
        });
        
        return {
          ...prev,
          grapes: prev.grapes + grapesGained,
          vines: (prev.vines || []).filter(v => !v.ready),
          stats: {
            ...prev.stats,
            totalHarvested: (prev.stats?.totalHarvested || 0) + grapesGained,
          },
        };
      });
    }, intervals[state.workersLevel]);
    
    return () => clearInterval(interval);
  }, [state.workersLevel]);

  // Auto-sell from manager
  useEffect(() => {
    if (!state.managerUnlocked) return;
    
    const interval = setInterval(() => {
      setState(prev => {
        const readyBarrels = prev.barrels.filter(b => b.ready);
        if (readyBarrels.length === 0) return prev;
        
        let total = 0;
        readyBarrels.forEach(barrel => {
          let price = barrel.value * (1 + (prev.marketingLevel * 0.1));
          total += price;
        });
        
        return {
          ...prev,
          coins: prev.coins + Math.floor(total),
          barrels: prev.barrels.filter(b => !b.ready),
          reputation: prev.reputation + (readyBarrels.filter(b => b.ageTime >= 60).length * 10),
        };
      });
    }, 5000); // Check every 5 seconds
    
    return () => clearInterval(interval);
  }, [state.managerUnlocked, state.marketingLevel]);

  // Theft check
  useEffect(() => {
    if (state.securityLevel >= 3) return; // 100% protected
    
    const interval = setInterval(() => {
      setState(prev => {
        const agingBarrels = prev.barrels.filter(b => !b.ready);
        if (agingBarrels.length === 0) return prev;
        
        let theftChance = 0.3; // 30% base
        if (prev.securityLevel === 1) theftChance = 0.15;
        if (prev.securityLevel === 2) theftChance = 0.05;
        
        // Alarm gives warning
        if (prev.alarmUnlocked && Math.random() < 0.8) {
          setNotification({ text: '🚨 Alarm! Theft attempt detected!', type: 'warning' });
          setTimeout(() => setNotification(null), 2000);
          return prev;
        }
        
        if (Math.random() < theftChance) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          setNotification({ text: '🚨 THEFT! Your aging barrels were stolen!', type: 'error' });
          setTimeout(() => setNotification(null), 3000);
          
          return {
            ...prev,
            barrels: prev.barrels.filter(b => b.ready),
            stats: {
              ...prev.stats,
              thefts: prev.stats.thefts + 1,
            }
          };
        }
        
        return prev;
      });
    }, 30000);
    
    return () => clearInterval(interval);
  }, [state.securityLevel, state.alarmUnlocked]);

  // Plant vine (with golden vines)
  const plantVine = () => {
    let cost = 5;
    let vineType = 'basic';
    
    if (state.goldenVinesUnlocked && Math.random() < 0.1) {
      cost = 0;
      vineType = 'golden';
      setNotification({ text: '✨ Golden Vine!', type: 'special' });
      setTimeout(() => setNotification(null), 1500);
    }
    
    if (state.coins < cost) return;
    
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    
    setState(prev => {
      const newVine = {
        id: Date.now() + Math.random(),
        progress: 0,
        ready: false,
        type: vineType,
      };
      
      return {
        ...prev,
        coins: prev.coins - cost,
        vines: [...(prev.vines || []), newVine],
      };
    });
  };

  // Harvest grapes (with fertilizer bonus)
  const harvestGrapes = () => {
    const readyVines = (state.vines || []).filter(v => v.ready);
    if (readyVines.length === 0) return;
    
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    let grapesGained = 0;
    readyVines.forEach(vine => {
      let baseGrapes = vine.type === 'golden' ? 5 : 2;
      baseGrapes += state.fertilizerLevel;
      grapesGained += baseGrapes;
    });
    
    setState(prev => ({
      ...prev,
      grapes: prev.grapes + grapesGained,
      vines: (prev.vines || []).filter(v => !v.ready),
      stats: {
        ...prev.stats,
        totalHarvested: (prev.stats?.totalHarvested || 0) + grapesGained,
      },
    }));
    
    setNotification({ text: `🍇 +${grapesGained} grapes!`, type: 'harvest' });
    setTimeout(() => setNotification(null), 1000);
  };

  // ============ BARREL/CELLAR LOGIC ============

  // Aging timer
  useEffect(() => {
    const interval = setInterval(() => {
      setState(prev => {
        const now = Date.now();
        const updatedBarrels = prev.barrels.map(barrel => {
          if (barrel.ready) return barrel;
          
          const ageElapsed = (now - barrel.ageStarted) / 1000;
          const ready = ageElapsed >= barrel.ageTime;
          
          return {
            ...barrel,
            ready,
          };
        });

        return { ...prev, barrels: updatedBarrels };
      });
    }, 1000);
    
    return () => clearInterval(interval);
  }, []);

  // Age barrel (with upgrades)
  const ageBarrel = (ageTime) => {
    if (state.grapes < 10) {
      setNotification({ text: '❌ Not enough grapes!', type: 'error' });
      return;
    }
    
    if (state.barrels.length >= state.maxBarrels) {
      setNotification({ text: '❌ Cellar full! Upgrade capacity.', type: 'error' });
      return;
    }
    
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    // Base multipliers
    let multiplier = 1;
    if (ageTime === 30) multiplier = 2;
    else if (ageTime === 60) multiplier = 4;
    else if (ageTime === 120) multiplier = 10;
    
    // Aging upgrade bonus
    multiplier = multiplier * (1 + (state.agingLevel * 0.5));
    
    // Still upgrade - more barrels per batch
    let barrelsProduced = 1 + state.stillLevel;
    if (state.doubleStillUnlocked) barrelsProduced += 1; // Extra from master distiller
    
    const baseValue = 50 * multiplier;
    
    const newBarrels = [];
    for (let i = 0; i < barrelsProduced; i++) {
      newBarrels.push({
        id: Date.now() + Math.random() + i,
        ageStarted: Date.now(),
        ageTime: ageTime,
        value: Math.floor(baseValue),
        ready: ageTime === 0,
        protected: state.securityLevel >= 2,
      });
    }
    
    setState(prev => ({
      ...prev,
      grapes: prev.grapes - 10,
      barrels: [...prev.barrels, ...newBarrels],
    }));
    
    // If ageTime is 0, sell immediately
    if (ageTime === 0) {
      newBarrels.forEach(barrel => {
        setTimeout(() => sellBarrel(barrel.id), 100);
      });
    }
  };

  // Sell barrel (with marketing bonus)
  const sellBarrel = (barrelId) => {
    setState(prev => {
      const barrel = prev.barrels.find(b => b.id === barrelId);
      if (!barrel) return prev;
      
      let sellPrice = barrel.value * (1 + (prev.marketingLevel * 0.1));
      
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      
      return {
        ...prev,
        coins: prev.coins + Math.floor(sellPrice),
        barrels: prev.barrels.filter(b => b.id !== barrelId),
        reputation: prev.reputation + (barrel.ageTime >= 60 ? 10 : 1),
        stats: {
          ...prev.stats,
          totalSold: (prev.stats?.totalSold || 0) + 1,
          totalAged: (prev.stats?.totalAged || 0) + (barrel.ageTime > 0 ? 1 : 0),
        },
      };
    });
  };

  // Sell all ready barrels
  const sellAllReady = () => {
    setState(prev => {
      const readyBarrels = prev.barrels.filter(b => b.ready);
      if (readyBarrels.length === 0) return prev;
      
      let total = 0;
      readyBarrels.forEach(barrel => {
        total += barrel.value * (1 + (prev.marketingLevel * 0.1));
      });
      
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      
      return {
        ...prev,
        coins: prev.coins + Math.floor(total),
        barrels: prev.barrels.filter(b => !b.ready),
        reputation: prev.reputation + (readyBarrels.filter(b => b.ageTime >= 60).length * 10),
      };
    });
  };

  // ============ CRAFTING LOGIC ============

  // Check if recipe is available
  const canCraftRecipe = (recipeId) => {
    const recipe = RECIPES[recipeId];
    if (!recipe) return false;
    
    if (!state.recipesDiscovered.includes(recipeId)) return false;
    
    for (const ingredient of recipe.ingredients) {
      const availableBarrels = state.barrels.filter(b => 
        b.ready && 
        b.ageTime >= ingredient.minAge && 
        (!ingredient.maxAge || b.ageTime <= ingredient.maxAge)
      ).length;
      
      if (availableBarrels < ingredient.quantity) return false;
    }
    
    return true;
  };

  // Craft recipe
  const craftRecipe = (recipeId) => {
    const recipe = RECIPES[recipeId];
    if (!recipe) {
      setNotification({ text: '❌ Recipe not found!', type: 'error' });
      setTimeout(() => setNotification(null), 2000);
      return;
    }
    
    if (!canCraftRecipe(recipeId)) {
      setNotification({ text: '❌ Missing ingredients!', type: 'error' });
      setTimeout(() => setNotification(null), 2000);
      return;
    }
    
    // Consume ingredients
    let ingredientsToRemove = recipe.ingredients.map(ing => ({ ...ing }));
    const remainingBarrels = [];
    
    state.barrels.forEach(barrel => {
      if (!barrel.ready) {
        remainingBarrels.push(barrel);
        return;
      }
      
      let matched = false;
      for (let i = 0; i < ingredientsToRemove.length; i++) {
        const ing = ingredientsToRemove[i];
        if (ing.quantity > 0 && 
            barrel.ageTime >= ing.minAge && 
            (!ing.maxAge || barrel.ageTime <= ing.maxAge)) {
          ing.quantity--;
          matched = true;
          break;
        }
      }
      
      if (!matched) {
        remainingBarrels.push(barrel);
      }
    });
    
    // Add crafted item
    const craftedBarrel = {
      id: Date.now() + Math.random(),
      name: recipe.name,
      ageStarted: Date.now(),
      ageTime: 0,
      value: recipe.reward,
      ready: true,
      special: true,
      recipe: recipeId,
    };
    
    remainingBarrels.push(craftedBarrel);
    
    // Discover new recipe if applicable
    const newRecipes = [...state.recipesDiscovered];
    if (recipe.unlocks && !newRecipes.includes(recipe.unlocks)) {
      newRecipes.push(recipe.unlocks);
      setNotification({ 
        text: `🔓 NEW RECIPE: ${RECIPES[recipe.unlocks].name}!`, 
        type: 'unlock' 
      });
      setTimeout(() => setNotification(null), 3000);
    }
    
    // Apply permanent unlocks
    let stateUpdates = {};
    if (recipe.permanent === 'golden_vines') {
      stateUpdates.goldenVinesUnlocked = true;
      setNotification({ text: '✨ Golden Vines Unlocked!', type: 'success' });
      setTimeout(() => setNotification(null), 2000);
    }
    if (recipe.permanent === 'double_still') {
      stateUpdates.doubleStillUnlocked = true;
      setNotification({ text: '⚗️ Master Distiller: 3x production!', type: 'success' });
      setTimeout(() => setNotification(null), 2000);
    }
    
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    setState(prev => ({
      ...prev,
      barrels: remainingBarrels,
      recipesDiscovered: newRecipes,
      reputation: prev.reputation + 50,
      ...stateUpdates,
    }));
    
    setNotification({ text: `✅ Crafted: ${recipe.name}!`, type: 'success' });
    setTimeout(() => setNotification(null), 2000);
  };

  // ============ UPGRADE LOGIC ============

  // Buy upgrade (expanded version)
  const buyUpgrade = (type) => {
    const upgrade = UPGRADES[type];
    if (!upgrade) {
      console.log('Upgrade not found:', type);
      return;
    }
    
    let currentLevel = state[`${type}Level`] || 0;
    let isUnlocked = state[`${type}Unlocked`] || false;
    
    // Handle unlockable upgrades (maxLevel === 1)
    if (upgrade.maxLevel === 1) {
      if (isUnlocked) {
        setNotification({ text: '⚠️ Already purchased!', type: 'error' });
        setTimeout(() => setNotification(null), 2000);
        return;
      }
      
      if (state.coins < upgrade.baseCost) {
        setNotification({ text: '❌ Not enough coins!', type: 'error' });
        setTimeout(() => setNotification(null), 2000);
        return;
      }
      
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      
      setState(prev => ({
        ...prev,
        coins: prev.coins - upgrade.baseCost,
        [`${type}Unlocked`]: true,
      }));
      
      setNotification({ text: `✅ ${upgrade.name} purchased!`, type: 'success' });
      setTimeout(() => setNotification(null), 2000);
      return;
    }
    
    // Handle level-based upgrades
    if (currentLevel >= upgrade.maxLevel) {
      setNotification({ text: '⚠️ Max level reached!', type: 'error' });
      setTimeout(() => setNotification(null), 2000);
      return;
    }
    
    const cost = Math.floor(upgrade.baseCost * Math.pow(upgrade.costMultiplier, currentLevel));
    
    if (state.coins < cost) {
      setNotification({ text: '❌ Not enough coins!', type: 'error' });
      setTimeout(() => setNotification(null), 2000);
      return;
    }
    
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    
    // Apply special effects
    let additionalUpdates = {};
    
    if (type === 'cellar') {
      additionalUpdates.maxBarrels = 5 + ((currentLevel + 1) * 5);
    }
    
    setState(prev => ({
      ...prev,
      coins: prev.coins - cost,
      [`${type}Level`]: currentLevel + 1,
      ...additionalUpdates,
    }));
    
    setNotification({ 
      text: `✅ ${upgrade.name} level ${currentLevel + 1}!`, 
      type: 'success' 
    });
    setTimeout(() => setNotification(null), 2000);
  };

  // ============ RIVAL LOGIC ============
  
  const challengeRival = () => {
    if (state.reputation <= state.rivals.hennyHouse.reputation) {
      setNotification({ text: '❌ Your reputation is too low!', type: 'error' });
      setTimeout(() => setNotification(null), 2000);
      return;
    }
    
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    setState(prev => ({
      ...prev,
      coins: prev.coins + 200,
      reputation: prev.reputation + 20,
      rivals: {
        ...prev.rivals,
        hennyHouse: {
          reputation: prev.rivals.hennyHouse.reputation + 10,
          lastBeat: Date.now(),
        }
      }
    }));
    
    setNotification({ text: '🏆 You beat Henny House! +200💰', type: 'victory' });
    setTimeout(() => setNotification(null), 3000);
  };

  // ============ HELPER FUNCTIONS ============

  const getAgingBarrels = () => state.barrels.filter(b => !b.ready);
  const getReadyBarrels = () => state.barrels.filter(b => b.ready);
  
  const getTimeRemaining = (barrel) => {
    const elapsed = (Date.now() - barrel.ageStarted) / 1000;
    return Math.max(0, barrel.ageTime - elapsed);
  };
  
  const getReadyCount = () => {
    return (state.vines || []).filter(v => v.ready).length;
  };

  const hasEasterEgg = (egg) => {
    return state.stats?.easterEggs?.includes(egg) || false;
  };

  const getUpgradeLevel = (type) => {
    if (type === 'irrigation' || type === 'alarm' || type === 'manager' || type === 'reputation') {
      return state[`${type}Unlocked`] ? 1 : 0;
    }
    return state[`${type}Level`] || 0;
  };

  // ============ GAME PROGRESS TRACKING ============
  // Add this function to track player progress for the tab bar
  const getGameProgress = () => {
    return {
      // Has the player harvested any grapes? (has at least 1 grape or has vines growing)
      hasGrapes: state.grapes > 0 || (state.vines?.length > 0),
      
      // Has the player created any barrels? (has at least 1 barrel)
      hasBarrels: state.barrels?.length > 0,
      
      // Has the player crafted any recipes? (sold more than 5 items or crafted)
      hasCrafted: (state.stats?.totalSold > 5) || (state.recipesDiscovered.length > 1),
      
      // Has the player bought any upgrades? (any upgrade level > 0)
      hasUpgrades: state.soilLevel > 0 || state.fertilizerLevel > 0 || 
                   state.stillLevel > 0 || state.agingLevel > 0 || 
                   state.cellarLevel > 0 || state.securityLevel > 0 ||
                   state.workersLevel > 0 || state.marketingLevel > 0 ||
                   state.irrigationUnlocked || state.alarmUnlocked ||
                   state.managerUnlocked || state.reputationUnlocked,
      
      // Milestone tracking for more nuanced progression
      milestones: {
        firstPlant: state.stats?.totalHarvested > 0,
        firstHarvest: state.grapes > 0,
        firstBarrel: state.barrels?.length > 0,
        firstSale: state.stats?.totalSold > 0,
        firstAged: state.stats?.totalAged > 0,
        firstCraft: state.recipesDiscovered.length > 1,
        firstUpgrade: Object.values({
          soilLevel: state.soilLevel,
          fertilizerLevel: state.fertilizerLevel,
          stillLevel: state.stillLevel,
          agingLevel: state.agingLevel,
        }).some(level => level > 0),
      },
    };
  };

  // ============ PROVIDER ============

  return (
    <GameContext.Provider value={{
      state,
      loading,
      notification,
      plantVine,
      harvestGrapes,
      ageBarrel,
      sellBarrel,
      sellAllReady,
      craftRecipe,
      canCraftRecipe,
      buyUpgrade,
      challengeRival,
      getAgingBarrels,
      getReadyBarrels,
      getTimeRemaining,
      getReadyCount,
      hasEasterEgg,
      getUpgradeLevel,
      getGameProgress, // 👈 ADD THIS LINE
      setNotification,
    }}>
      {children}
    </GameContext.Provider>
  );
}

export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within GameProvider');
  }
  return context;
};