// src/screens/CraftingScreen.js
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useGame } from '../context/GameContext';
import { RECIPES } from '../constants/recipes';

export default function CraftingScreen() {
  const { state, craftRecipe, notification } = useGame();

  const canCraft = (recipeId) => {
    const recipe = RECIPES[recipeId];
    if (!recipe) return false;
    
    // Check if recipe is discovered
    if (!state.recipesDiscovered.includes(recipeId)) return false;
    
    // For each ingredient, check if we have enough barrels
    for (const ingredient of recipe.ingredients) {
      let count = 0;
      
      // Count barrels that match the age requirement
      state.barrels.forEach(barrel => {
        if (!barrel.ready) return; // Only ready barrels can be used
        
        // Check age range
        const ageMatches = barrel.ageTime >= ingredient.minAge && 
                          (!ingredient.maxAge || barrel.ageTime <= ingredient.maxAge);
        
        if (ageMatches) count++;
      });
      
      if (count < ingredient.quantity) return false;
    }
    
    return true;
  };

  const getIngredientText = (ingredient) => {
    let ageText = '';
    if (ingredient.minAge === 0 && ingredient.maxAge === 10) ageText = 'Young (0-10s)';
    else if (ingredient.minAge === 0) ageText = 'Any Age';
    else if (ingredient.minAge === 30) ageText = 'Medium (30s)';
    else if (ingredient.minAge === 60) ageText = 'Aged (60s)';
    else if (ingredient.minAge === 120) ageText = 'Premium (120s)';
    else ageText = `${ingredient.minAge}s`;
    
    return `${ingredient.quantity}x ${ageText}`;
  };

  // Check what barrels you have (for debugging)
  const getBarrelSummary = () => {
    const ready = state.barrels.filter(b => b.ready);
    const young = ready.filter(b => b.ageTime <= 10).length;
    const medium = ready.filter(b => b.ageTime === 30).length;
    const aged = ready.filter(b => b.ageTime === 60).length;
    const premium = ready.filter(b => b.ageTime === 120).length;
    const any = ready.length;
    
    return { young, medium, aged, premium, any };
  };

  const barrelSummary = getBarrelSummary();

  return (
    <View style={styles.container}>
      {notification && (
        <View style={[styles.notification, styles[`notification_${notification.type}`]]}>
          <Text style={styles.notificationText}>{notification.text}</Text>
        </View>
      )}

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>🔬 REMY'S KITCHEN</Text>

        {/* Stats */}
        <View style={styles.statsCard}>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>📦 Ready Barrels:</Text>
            <Text style={styles.statValue}>{state.barrels.filter(b => b.ready).length}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>🔓 Recipes:</Text>
            <Text style={styles.statValue}>
              {state.recipesDiscovered.length}/{Object.keys(RECIPES).length}
            </Text>
          </View>
        </View>

        {/* Barrel Inventory */}
        {state.barrels.filter(b => b.ready).length > 0 && (
          <View style={styles.inventoryCard}>
            <Text style={styles.inventoryTitle}>📦 YOUR BARRELS</Text>
            <View style={styles.inventoryRow}>
              <Text style={styles.inventoryLabel}>Young (0-10s):</Text>
              <Text style={styles.inventoryValue}>{barrelSummary.young}</Text>
            </View>
            <View style={styles.inventoryRow}>
              <Text style={styles.inventoryLabel}>Medium (30s):</Text>
              <Text style={styles.inventoryValue}>{barrelSummary.medium}</Text>
            </View>
            <View style={styles.inventoryRow}>
              <Text style={styles.inventoryLabel}>Aged (60s):</Text>
              <Text style={styles.inventoryValue}>{barrelSummary.aged}</Text>
            </View>
            <View style={styles.inventoryRow}>
              <Text style={styles.inventoryLabel}>Premium (120s):</Text>
              <Text style={styles.inventoryValue}>{barrelSummary.premium}</Text>
            </View>
          </View>
        )}

        {/* Recipes */}
        <Text style={styles.sectionTitle}>📜 AVAILABLE RECIPES</Text>
        
        {Object.values(RECIPES).map(recipe => {
          const discovered = state.recipesDiscovered.includes(recipe.id);
          const craftable = discovered && canCraft(recipe.id);
          
          // For 1738 Blend, check specifically what's needed
          const needsYoung = recipe.ingredients?.some(i => i.minAge === 0 && i.maxAge === 10);
          const needsAged = recipe.ingredients?.some(i => i.minAge === 60);
          
          return (
            <View key={recipe.id} style={[
              styles.recipeCard,
              !discovered && styles.undiscovered,
            ]}>
              {!discovered ? (
                <>
                  <Text style={styles.recipeEmoji}>❓</Text>
                  <View style={styles.recipeInfo}>
                    <Text style={styles.recipeName}>???</Text>
                    <Text style={styles.recipeDesc}>Keep crafting to discover</Text>
                  </View>
                </>
              ) : (
                <>
                  <Text style={styles.recipeEmoji}>{recipe.emoji}</Text>
                  <View style={styles.recipeInfo}>
                    <Text style={styles.recipeName}>{recipe.name}</Text>
                    <Text style={styles.recipeDesc}>{recipe.description}</Text>
                    
                    <View style={styles.ingredients}>
                      {recipe.ingredients.map((ing, idx) => (
                        <Text key={idx} style={[
                          styles.ingredient,
                          // Highlight if you have this ingredient
                          (ing.minAge === 0 && ing.maxAge === 10 && barrelSummary.young > 0) && styles.haveIngredient,
                          (ing.minAge === 30 && barrelSummary.medium > 0) && styles.haveIngredient,
                          (ing.minAge === 60 && barrelSummary.aged > 0) && styles.haveIngredient,
                          (ing.minAge === 120 && barrelSummary.premium > 0) && styles.haveIngredient,
                          (ing.minAge === 0 && !ing.maxAge && barrelSummary.any > 0) && styles.haveIngredient,
                        ]}>
                          • {getIngredientText(ing)}
                        </Text>
                      ))}
                    </View>
                    
                    <View style={styles.recipeFooter}>
                      <Text style={styles.reward}>🏆 {recipe.reward}💰</Text>
                      {recipe.unlocks && (
                        <Text style={styles.unlock}>
                          🔓 Unlocks: {RECIPES[recipe.unlocks]?.name || '???'}
                        </Text>
                      )}
                    </View>
                  </View>
                  
                  <TouchableOpacity 
                    style={[
                      styles.craftButton,
                      !craftable && styles.craftDisabled
                    ]}
                    onPress={() => craftRecipe(recipe.id)}
                    disabled={!craftable}
                  >
                    <Text style={styles.craftText}>
                      {craftable ? 'CRAFT' : (discovered ? '❌' : '🔒')}
                    </Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          );
        })}

        {/* Tips */}
        <View style={styles.tipBox}>
          <Text style={styles.tipTitle}>💡 CRAFTING TIPS</Text>
          <Text style={styles.tipText}>
            • 1738 Blend needs: 1 Young (0-10s) + 1 Aged (60s){'\n'}
            • Make a 30s or 60s barrel first{'\n'}
            • Young barrels are fresh (0-10s age time){'\n'}
            • Aged barrels are 60s or longer{'\n'}
            • Green ingredients = you have them!
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#800080',
  },
  content: {
    padding: 16,
  },
  notification: {
    position: 'absolute',
    top: 10,
    left: 20,
    right: 20,
    padding: 12,
    borderRadius: 8,
    zIndex: 1000,
  },
  notification_success: {
    backgroundColor: '#00FF00',
  },
  notification_error: {
    backgroundColor: '#FF0000',
  },
  notification_unlock: {
    backgroundColor: '#FFD700',
  },
  notificationText: {
    color: '#000',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFD700',
    textAlign: 'center',
    marginBottom: 20,
  },
  statsCard: {
    backgroundColor: '#4B0082',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#FFD700',
    marginBottom: 16,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  statLabel: {
    color: '#FFD700',
    fontSize: 16,
  },
  statValue: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  inventoryCard: {
    backgroundColor: '#4B0082',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#00FF00',
    marginBottom: 16,
  },
  inventoryTitle: {
    color: '#00FF00',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  inventoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  inventoryLabel: {
    color: '#FFF',
    fontSize: 12,
  },
  inventoryValue: {
    color: '#FFD700',
    fontSize: 12,
    fontWeight: 'bold',
  },
  sectionTitle: {
    color: '#FFD700',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  recipeCard: {
    backgroundColor: '#4B0082',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#FFD700',
    flexDirection: 'row',
    alignItems: 'center',
  },
  undiscovered: {
    opacity: 0.5,
    borderColor: '#666',
  },
  recipeEmoji: {
    fontSize: 32,
    marginRight: 12,
  },
  recipeInfo: {
    flex: 1,
  },
  recipeName: {
    color: '#FFD700',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  recipeDesc: {
    color: '#FFF',
    fontSize: 12,
    marginBottom: 8,
  },
  ingredients: {
    marginBottom: 8,
  },
  ingredient: {
    color: '#AAA',
    fontSize: 11,
  },
  haveIngredient: {
    color: '#00FF00',
    fontWeight: 'bold',
  },
  recipeFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  reward: {
    color: '#00FF00',
    fontWeight: 'bold',
  },
  unlock: {
    color: '#FFD700',
    fontSize: 10,
  },
  craftButton: {
    backgroundColor: '#FFD700',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    marginLeft: 8,
  },
  craftDisabled: {
    backgroundColor: '#666',
  },
  craftText: {
    color: '#4B0082',
    fontWeight: 'bold',
  },
  tipBox: {
    backgroundColor: '#4B0082',
    padding: 16,
    borderRadius: 12,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#FFD700',
  },
  tipTitle: {
    color: '#FFD700',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  tipText: {
    color: '#FFF',
    fontSize: 12,
    lineHeight: 18,
  },
});