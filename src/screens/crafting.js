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
    
    if (!state.recipesDiscovered.includes(recipeId)) return false;
    
    const ingredients = [...recipe.ingredients];
    
    for (const ingredient of ingredients) {
      const available = state.barrels.filter(b => 
        b.ready && 
        b.ageTime >= ingredient.minAge && 
        (!ingredient.maxAge || b.ageTime <= ingredient.maxAge)
      ).length;
      
      if (available < ingredient.quantity) return false;
    }
    
    return true;
  };

  const getIngredientText = (ingredient) => {
    let ageText = '';
    if (ingredient.minAge === 0 && ingredient.maxAge === 10) ageText = 'Young';
    else if (ingredient.minAge === 60) ageText = 'Aged (60s)';
    else if (ingredient.minAge === 120) ageText = 'Premium (120s)';
    else if (ingredient.minAge === 30) ageText = 'Medium (30s)';
    else ageText = `${ingredient.minAge}s`;
    
    return `${ingredient.quantity}x ${ageText}`;
  };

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
            <Text style={styles.statValue}>
              {state.barrels.filter(b => b.ready).length}
            </Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>🔓 Recipes:</Text>
            <Text style={styles.statValue}>
              {state.recipesDiscovered.length}/{Object.keys(RECIPES).length}
            </Text>
          </View>
        </View>

        {/* Recipes */}
        <Text style={styles.sectionTitle}>📜 AVAILABLE RECIPES</Text>
        
        {Object.values(RECIPES).map(recipe => {
          const discovered = state.recipesDiscovered.includes(recipe.id);
          const craftable = discovered && canCraft(recipe.id);
          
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
                        <Text key={idx} style={styles.ingredient}>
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
                      {craftable ? 'CRAFT' : '🔒'}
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
            • Crafting consumes barrels but creates special blends{'\n'}
            • Some recipes unlock permanent upgrades{'\n'}
            • Aged barrels (60s+) are worth more in recipes{'\n'}
            • Check back often for new discoveries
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
    marginBottom: 20,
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