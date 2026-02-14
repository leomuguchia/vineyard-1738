// src/screens/UpgradesScreen.js
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useGame } from '../context/GameContext';

export default function UpgradesScreen() {
  const { state, buyUpgrade, resetGame } = useGame();

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>⬆️ UPGRADES</Text>

        <View style={styles.coinsBox}>
          <Text style={styles.coinsLabel}>YOUR COINS</Text>
          <Text style={styles.coinsValue}>💰 {state.coins}</Text>
        </View>

        {/* Soil Upgrade */}
        <TouchableOpacity 
          style={[styles.upgradeCard, state.coins < 50 && styles.disabled]}
          onPress={() => buyUpgrade('soil')}
          disabled={state.coins < 50}
        >
          <View style={styles.upgradeHeader}>
            <Text style={styles.upgradeTitle}>🌱 BETTER SOIL</Text>
            <Text style={styles.upgradeLevel}>LVL {state.soilLevel}</Text>
          </View>
          <Text style={styles.upgradeDesc}>Faster growing vines</Text>
          <View style={styles.upgradeFooter}>
            <Text style={styles.upgradeCost}>COST: 50💰</Text>
            <Text style={styles.upgradeEffect}>+20% speed</Text>
          </View>
        </TouchableOpacity>

        {/* Still Upgrade */}
        <TouchableOpacity 
          style={[styles.upgradeCard, state.coins < 100 && styles.disabled]}
          onPress={() => buyUpgrade('still')}
          disabled={state.coins < 100}
        >
          <View style={styles.upgradeHeader}>
            <Text style={styles.upgradeTitle}>⚗️ COPPER STILLS</Text>
            <Text style={styles.upgradeLevel}>LVL {state.stillLevel}</Text>
          </View>
          <Text style={styles.upgradeDesc}>Double cognac production</Text>
          <View style={styles.upgradeFooter}>
            <Text style={styles.upgradeCost}>COST: 100💰</Text>
            <Text style={styles.upgradeEffect}>2x output</Text>
          </View>
        </TouchableOpacity>

        {/* Auto Harvest */}
        <TouchableOpacity 
          style={[
            styles.upgradeCard, 
            (state.coins < 200 || state.autoHarvest) && styles.disabled
          ]}
          onPress={() => buyUpgrade('auto')}
          disabled={state.coins < 200 || state.autoHarvest}
        >
          <View style={styles.upgradeHeader}>
            <Text style={styles.upgradeTitle}>🤖 REMY BOYZ</Text>
            <Text style={styles.upgradeLevel}>
              {state.autoHarvest ? 'ACTIVE' : 'LOCKED'}
            </Text>
          </View>
          <Text style={styles.upgradeDesc}>Auto-harvest every 5 seconds</Text>
          <View style={styles.upgradeFooter}>
            <Text style={styles.upgradeCost}>COST: 200💰</Text>
            <Text style={styles.upgradeEffect}>🤖 AUTO</Text>
          </View>
        </TouchableOpacity>

        {/* Reset Game */}
        <TouchableOpacity 
          style={styles.resetButton}
          onPress={resetGame}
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
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFD700',
    textAlign: 'center',
    marginBottom: 20,
    textShadowColor: '#000',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 3,
  },
  coinsBox: {
    backgroundColor: '#4B0082',
    padding: 15,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#FFD700',
    alignItems: 'center',
    marginBottom: 20,
  },
  coinsLabel: {
    color: '#FFD700',
    fontSize: 14,
  },
  coinsValue: {
    color: '#FFF',
    fontSize: 32,
    fontWeight: 'bold',
  },
  upgradeCard: {
    backgroundColor: '#4B0082',
    padding: 15,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#FFD700',
    marginBottom: 15,
  },
  disabled: {
    opacity: 0.5,
  },
  upgradeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  upgradeTitle: {
    color: '#FFD700',
    fontSize: 18,
    fontWeight: 'bold',
  },
  upgradeLevel: {
    color: '#FFF',
    fontSize: 16,
  },
  upgradeDesc: {
    color: '#FFF',
    marginBottom: 10,
  },
  upgradeFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#FFD700',
    paddingTop: 10,
  },
  upgradeCost: {
    color: '#FFD700',
    fontWeight: 'bold',
  },
  upgradeEffect: {
    color: '#00FF00',
  },
  resetButton: {
    backgroundColor: '#FF0000',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 20,
  },
  resetText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  footer: {
    color: '#FFD700',
    textAlign: 'center',
    fontSize: 16,
    marginTop: 20,
  },
});