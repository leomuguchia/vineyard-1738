// src/screens/UpgradesScreen.js
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { useGame } from '../context/GameContext';
import { UPGRADES, CATEGORIES, getUpgradesByCategory } from '../constants/upgrades';

export default function UpgradesScreen() {
  const { state, buyUpgrade, resetGame } = useGame();

  const handleReset = () => {
    Alert.alert(
      'Reset Game',
      'Are you sure? All progress will be lost forever!',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset', onPress: resetGame, style: 'destructive' },
      ]
    );
  };

  // Get current level for an upgrade
  const getCurrentLevel = (upgradeId) => {
    if (upgradeId === 'irrigation' || upgradeId === 'alarm' || 
        upgradeId === 'manager' || upgradeId === 'reputation') {
      return state[`${upgradeId}Unlocked`] ? 1 : 0;
    }
    return state[`${upgradeId}Level`] || 0;
  };

  // Get display name for security levels
  const getSecurityName = (level) => {
    const names = ['🐕 GUARD DOG', '🔐 LOCKED CELLAR', '👥 REMY BOYZ SECURITY'];
    return names[level] || 'SECURITY';
  };

  // Get cost for upgrade
  const getCost = (upgrade, level) => {
    if (upgrade.getCost) {
      return upgrade.getCost(level);
    }
    if (upgrade.isUnlock) {
      return upgrade.baseCost;
    }
    return Math.floor(upgrade.baseCost * Math.pow(upgrade.costMultiplier || 1.5, level));
  };

  // Get effect text
  const getEffect = (upgrade, level) => {
    if (upgrade.effect) {
      return upgrade.effect(level);
    }
    return '';
  };

  // Get description with current values
  const getDescription = (upgrade, level, currentLevel) => {
    if (upgrade.id === 'security') {
      return upgrade.levels[level]?.risk || upgrade.description;
    }
    return upgrade.description;
  };

  // Check if upgrade is purchasable
  const canPurchase = (upgrade, level, currentLevel) => {
    if (upgrade.maxLevel === 1) {
      return !state[`${upgrade.id}Unlocked`];
    }
    return currentLevel < upgrade.maxLevel;
  };

  // Render a single upgrade card
  const renderUpgrade = (upgrade) => {
    const currentLevel = getCurrentLevel(upgrade.id);
    const nextLevel = currentLevel;
    const isMaxed = upgrade.maxLevel > 1 && currentLevel >= upgrade.maxLevel;
    const isPurchased = upgrade.maxLevel === 1 && state[`${upgrade.id}Unlocked`];
    const cost = getCost(upgrade, nextLevel);
    const canAfford = state.coins >= cost;
    const purchasable = canPurchase(upgrade, nextLevel, currentLevel);

    // Don't show if maxed out
    if (isMaxed) return null;

    return (
      <TouchableOpacity 
        key={upgrade.id}
        style={[
          styles.upgradeCard,
          upgrade.id === 'security' && styles.securityCard,
          isPurchased && styles.purchased,
          (!canAfford || !purchasable) && styles.disabled
        ]}
        onPress={() => buyUpgrade(upgrade.id)}
        disabled={!canAfford || !purchasable}
      >
        <View style={styles.upgradeHeader}>
          <View style={styles.titleContainer}>
            <Text style={styles.upgradeTitle}>
              {upgrade.id === 'security' 
                ? getSecurityName(currentLevel)
                : upgrade.name}
            </Text>
          </View>
          <View style={[
            styles.levelBadge,
            upgrade.id === 'security' && styles.securityBadge,
            isPurchased && styles.purchasedBadge,
            !purchasable && !isPurchased && styles.maxedBadge
          ]}>
            <Text style={styles.levelText}>
              {isPurchased ? 'ACTIVE' : 
               upgrade.maxLevel === 1 ? 'UNLOCK' : 
               `LVL ${currentLevel}/${upgrade.maxLevel}`}
            </Text>
          </View>
        </View>

        <Text style={styles.upgradeDesc}>
          {getDescription(upgrade, currentLevel, currentLevel)}
        </Text>

        <View style={styles.upgradeFooter}>
          <Text style={styles.upgradeCost}>
            {isPurchased ? 'PURCHASED' : `Cost: ${cost}💰`}
          </Text>
          {!isPurchased && (
            <Text style={styles.upgradeEffect}>
              {getEffect(upgrade, currentLevel)}
            </Text>
          )}
        </View>

        {/* Next level preview for level-based upgrades */}
        {!isPurchased && upgrade.maxLevel > 1 && currentLevel < upgrade.maxLevel && (
          <View style={styles.nextLevel}>
            <Text style={styles.nextLevelText}>
              Next: {getEffect(upgrade, currentLevel + 1)}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>⬆️ UPGRADES</Text>

        <View style={styles.coinsBox}>
          <Text style={styles.coinsLabel}>YOUR COINS</Text>
          <Text style={styles.coinsValue}>💰 {state.coins}</Text>
        </View>

        {/* Render upgrades by category */}
        {CATEGORIES.map(category => {
          const categoryUpgrades = getUpgradesByCategory(category);
          if (categoryUpgrades.length === 0) return null;

          return (
            <View key={category}>
              <Text style={styles.sectionTitle}>
                {category === 'Vineyard' && '🌱 VINEYARD'}
                {category === 'Cellar' && '🛢️ CELLAR'}
                {category === 'Security' && '🔒 SECURITY'}
                {category === 'Workers' && '👥 WORKERS'}
                {category === 'Marketing' && '📢 MARKETING'}
              </Text>
              {categoryUpgrades.map(renderUpgrade)}
            </View>
          );
        })}

        {/* Reset Game */}
        <TouchableOpacity 
          style={styles.resetButton}
          onPress={handleReset}
        >
          <Text style={styles.resetText}>🔄 RESET GAME</Text>
        </TouchableOpacity>

        <Text style={styles.footer}>🔥 1738 - REMY BOYZ FOREVER 🔥</Text>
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
    paddingBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFD700',
    textAlign: 'center',
    marginBottom: 16,
    textShadowColor: '#4B0082',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  coinsBox: {
    backgroundColor: '#4B0082',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#FFD700',
    alignItems: 'center',
    marginBottom: 20,
  },
  coinsLabel: {
    color: '#FFD700',
    fontSize: 14,
    marginBottom: 4,
  },
  coinsValue: {
    color: '#FFF',
    fontSize: 32,
    fontWeight: 'bold',
  },
  sectionTitle: {
    color: '#FFD700',
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 12,
    paddingLeft: 8,
  },
  upgradeCard: {
    backgroundColor: '#4B0082',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#FFD700',
    marginBottom: 12,
  },
  securityCard: {
    borderColor: '#FF0000',
    borderWidth: 2,
  },
  disabled: {
    opacity: 0.5,
  },
  purchased: {
    opacity: 0.8,
    borderColor: '#00FF00',
  },
  upgradeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  titleContainer: {
    flex: 1,
  },
  upgradeTitle: {
    color: '#FFD700',
    fontSize: 16,
    fontWeight: 'bold',
  },
  levelBadge: {
    backgroundColor: '#333',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 8,
  },
  securityBadge: {
    backgroundColor: '#FF0000',
  },
  purchasedBadge: {
    backgroundColor: '#00FF00',
  },
  maxedBadge: {
    backgroundColor: '#666',
  },
  levelText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  upgradeDesc: {
    color: '#FFF',
    fontSize: 12,
    marginBottom: 12,
  },
  upgradeFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#FFD700',
    paddingTop: 12,
  },
  upgradeCost: {
    color: '#FFD700',
    fontWeight: 'bold',
    fontSize: 14,
  },
  upgradeEffect: {
    color: '#00FF00',
    fontWeight: 'bold',
    fontSize: 14,
  },
  nextLevel: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  nextLevelText: {
    color: '#AAA',
    fontSize: 11,
    fontStyle: 'italic',
  },
  resetButton: {
    backgroundColor: '#FF0000',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 20,
  },
  resetText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  footer: {
    color: '#FFD700',
    textAlign: 'center',
    fontSize: 14,
    marginTop: 10,
  },
});