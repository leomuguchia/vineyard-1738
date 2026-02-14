// src/screens/CellarScreen.js
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Dimensions,
} from 'react-native';
import { useGame } from '../context/GameContext';
import LottieAnimation from '../components/LottieAnimation';

const { width } = Dimensions.get('window');

export default function CellarScreen() {
  const { 
    state, 
    ageBarrel, 
    sellBarrel, 
    sellAllReady,
    getAgingBarrels,
    getReadyBarrels,
    getTimeRemaining,
    notification,
    setNotification,
  } = useGame();

  // Animation states
  const [showCreateAnimation, setShowCreateAnimation] = useState(false);
  const [showSellAnimation, setShowSellAnimation] = useState(false);
  const [showAgeModal, setShowAgeModal] = useState(false);
  const [selectedAgeTime, setSelectedAgeTime] = useState(null);
  
  // Button refs for animations
  const createButtonRef = useRef(null);
  const sellButtonRef = useRef(null);
  
  const agingBarrels = getAgingBarrels();
  const readyBarrels = getReadyBarrels();
  
  // Calculate bonuses
  const agingBonus = state.agingLevel * 0.5; // +50% per level
  const marketingBonus = state.marketingLevel * 0.1; // +10% per level
  const stillBonus = state.stillLevel; // +1 barrel per level
  const masterBonus = state.doubleStillUnlocked ? 1 : 0; // Extra barrel

  // Calculate production amount
  const barrelsPerBatch = 1 + stillBonus + masterBonus;

  // Watch for notifications to trigger animations
  useEffect(() => {
    if (notification?.text?.includes('barrel')) {
      setShowCreateAnimation(true);
      setTimeout(() => setShowCreateAnimation(false), 1000);
    }
    if (notification?.text?.includes('sold')) {
      setShowSellAnimation(true);
      setTimeout(() => setShowSellAnimation(false), 1000);
    }
  }, [notification]);

  const formatTime = (seconds) => {
    if (seconds < 60) return `${Math.ceil(seconds)}s`;
    const mins = Math.floor(seconds / 60);
    const secs = Math.ceil(seconds % 60);
    return `${mins}m ${secs}s`;
  };

  // Calculate final value with bonuses
  const calculateValue = (baseValue, ageTime) => {
    let value = baseValue;
    // Aging bonus
    if (ageTime > 0) {
      value = value * (1 + agingBonus);
    }
    return Math.floor(value);
  };

  // Handle create barrel button press
  const handleCreateBarrel = (ageTime) => {
    if (state.grapes < 10) {
      setNotification({ text: '❌ Not enough grapes!', type: 'error' });
      return;
    }
    if (state.barrels.length >= state.maxBarrels) {
      setNotification({ text: '❌ Cellar full! Upgrade capacity.', type: 'error' });
      return;
    }
    
    setSelectedAgeTime(ageTime);
    ageBarrel(ageTime);
    setShowAgeModal(false);
    setShowCreateAnimation(true);
    setTimeout(() => setShowCreateAnimation(false), 1200);
  };

  // Handle sell barrel
  const handleSellBarrel = (barrelId) => {
    sellBarrel(barrelId);
    setShowSellAnimation(true);
    setTimeout(() => setShowSellAnimation(false), 800);
  };

  // Handle sell all
  const handleSellAll = () => {
    if (readyBarrels.length === 0) return;
    sellAllReady();
    setShowSellAnimation(true);
    setTimeout(() => setShowSellAnimation(false), 1200);
  };

  return (
    <View style={styles.container}>
      {/* Lottie Animations */}
      {showCreateAnimation && (
        <LottieAnimation 
          type="barrel"
          visible={true}
          loop={false}
          position="center"
          size="medium"
          onFinish={() => setShowCreateAnimation(false)}
        />
      )}
      
      {showSellAnimation && (
        <LottieAnimation 
          type="coins"
          visible={true}
          loop={false}
          position="top"
          size="medium"
          onFinish={() => setShowSellAnimation(false)}
        />
      )}

      <ScrollView 
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Text style={styles.title}>🛢️ REMY BOYZ CELLAR</Text>

        {/* Stats Card */}
        <View style={styles.statsCard}>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>🍇 Grapes:</Text>
            <Text style={styles.statValue}>{state.grapes}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>🛢️ Barrels:</Text>
            <Text style={styles.statValue}>
              {state.barrels.length}/{state.maxBarrels}
            </Text>
          </View>
          <View style={styles.progressBar}>
            <View 
              style={[
                styles.progressFill,
                { width: `${(state.barrels.length / state.maxBarrels) * 100}%` }
              ]} 
            />
          </View>
        </View>

        {/* Production Info Card */}
        <View style={styles.productionCard}>
          <Text style={styles.productionTitle}>⚗️ PRODUCTION INFO</Text>
          <View style={styles.productionRow}>
            <Text style={styles.productionLabel}>Barrels per batch:</Text>
            <Text style={styles.productionValue}>{barrelsPerBatch}x</Text>
          </View>
          <View style={styles.productionRow}>
            <Text style={styles.productionLabel}>Aging bonus:</Text>
            <Text style={styles.productionValue}>+{agingBonus * 100}%</Text>
          </View>
          <View style={styles.productionRow}>
            <Text style={styles.productionLabel}>Marketing bonus:</Text>
            <Text style={styles.productionValue}>+{marketingBonus * 100}%</Text>
          </View>
        </View>

        {/* CREATE BARREL BUTTON - THIS IS WHERE BARRELS ARE MADE */}
        <TouchableOpacity 
          ref={createButtonRef}
          style={[
            styles.createButton,
            (state.grapes < 10 || state.barrels.length >= state.maxBarrels) && styles.disabled
          ]}
          onPress={() => setShowAgeModal(true)}
          disabled={state.grapes < 10 || state.barrels.length >= state.maxBarrels}
        >
          <View style={styles.createButtonContent}>
            <Text style={styles.createButtonEmoji}>⚗️</Text>
            <View style={styles.createButtonText}>
              <Text style={styles.createButtonTitle}>CREATE BARREL</Text>
              <Text style={styles.createButtonSubtitle}>
                {state.grapes < 10 
                  ? `Need ${10 - state.grapes} more 🍇` 
                  : state.barrels.length >= state.maxBarrels
                  ? 'Cellar full - upgrade capacity'
                  : `10 🍇 → ${barrelsPerBatch} 🛢️ (Choose age time)`}
              </Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Aging Barrels Section */}
        {agingBarrels.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>⏳ AGING ({agingBarrels.length})</Text>
              {state.securityLevel < 2 && (
                <View style={styles.riskBadge}>
                  <Text style={styles.riskText}>⚠️ Theft Risk</Text>
                </View>
              )}
            </View>
            
            {agingBarrels.map(barrel => {
              const timeLeft = getTimeRemaining(barrel);
              const progress = ((barrel.ageTime - timeLeft) / barrel.ageTime) * 100;
              
              return (
                <View key={barrel.id} style={styles.barrelCard}>
                  <View style={styles.barrelHeader}>
                    <View style={styles.barrelInfo}>
                      <Text style={styles.barrelAge}>
                        {barrel.ageTime === 30 ? '30s' : 
                         barrel.ageTime === 60 ? '60s' : 
                         barrel.ageTime === 120 ? '2min' : 'Instant'}
                      </Text>
                      <Text style={styles.barrelValue}>{barrel.value}💰</Text>
                    </View>
                    <Text style={styles.barrelTime}>{formatTime(timeLeft)}</Text>
                  </View>
                  <View style={styles.progressBar}>
                    <View 
                      style={[
                        styles.progressFill,
                        { width: `${progress}%` }
                      ]} 
                    />
                  </View>
                  {!barrel.protected && state.securityLevel < 2 && (
                    <Text style={styles.unprotected}>🔓 Unprotected - may be stolen</Text>
                  )}
                </View>
              );
            })}
          </View>
        )}

        {/* Ready Barrels Section */}
        {readyBarrels.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>✅ READY ({readyBarrels.length})</Text>
              <TouchableOpacity onPress={handleSellAll}>
                <Text style={styles.sellAllText}>SELL ALL</Text>
              </TouchableOpacity>
            </View>
            
            {readyBarrels.map(barrel => {
              const finalValue = Math.floor(barrel.value * (1 + marketingBonus));
              
              return (
                <TouchableOpacity 
                  key={barrel.id}
                  ref={barrel.special ? null : sellButtonRef}
                  style={styles.readyBarrel}
                  onPress={() => handleSellBarrel(barrel.id)}
                >
                  <View style={styles.readyLeft}>
                    <Text style={styles.readyEmoji}>
                      {barrel.special ? '👑' : '🛢️'}
                    </Text>
                    <View>
                      <Text style={styles.readyName}>
                        {barrel.name || 'Aged Cognac'}
                      </Text>
                      <Text style={styles.readyAge}>
                        {barrel.ageTime > 0 ? `Aged ${barrel.ageTime}s` : 'Fresh'}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.readyRight}>
                    {marketingBonus > 0 && (
                      <Text style={styles.readyOriginal}>{barrel.value}💰</Text>
                    )}
                    <Text style={styles.readyValue}>{finalValue}💰</Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* Security Status */}
        <View style={styles.securityCard}>
          <View style={styles.securityHeader}>
            <Text style={styles.securityTitle}>🔒 SECURITY LEVEL {state.securityLevel}/3</Text>
            {state.alarmUnlocked && (
              <View style={styles.alarmBadge}>
                <Text style={styles.alarmText}>🚨 Alarm</Text>
              </View>
            )}
          </View>
          <Text style={styles.securityDesc}>
            {state.securityLevel === 0 && 'No protection - Theft risk: 30%'}
            {state.securityLevel === 1 && 'Guard Dog - Theft risk: 15%'}
            {state.securityLevel === 2 && 'Locked Cellar - Theft risk: 5%'}
            {state.securityLevel === 3 && 'Remy Boyz - Theft risk: 0%'}
          </Text>
        </View>

        {/* Tips */}
        <View style={styles.tipsContainer}>
          <View style={styles.tipBox}>
            <Text style={styles.tipEmoji}>💡</Text>
            <Text style={styles.tipText}>
              Longer aging = bigger payouts, but higher theft risk!
            </Text>
          </View>
          {state.stillLevel > 0 && (
            <View style={[styles.tipBox, styles.activeTip]}>
              <Text style={styles.tipEmoji}>⚗️</Text>
              <Text style={styles.tipText}>
                Copper Stills: {barrelsPerBatch}x barrels per batch!
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Age Selection Modal */}
      <Modal visible={showAgeModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>⏳ CHOOSE AGING TIME</Text>
            
            <TouchableOpacity 
              style={styles.ageOption}
              onPress={() => handleCreateBarrel(0)}
            >
              <Text style={styles.ageOptionEmoji}>⚡</Text>
              <View style={styles.ageOptionInfo}>
                <Text style={styles.ageOptionTitle}>Sell Now</Text>
                <Text style={styles.ageOptionDesc}>No wait, base price</Text>
              </View>
              <Text style={styles.ageOptionValue}>
                {calculateValue(50, 0)}💰
              </Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.ageOption}
              onPress={() => handleCreateBarrel(30)}
            >
              <Text style={styles.ageOptionEmoji}>⏱️</Text>
              <View style={styles.ageOptionInfo}>
                <Text style={styles.ageOptionTitle}>30 Seconds</Text>
                <Text style={styles.ageOptionDesc}>2x multiplier</Text>
              </View>
              <Text style={styles.ageOptionValue}>
                {calculateValue(100, 30)}💰
              </Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.ageOption}
              onPress={() => handleCreateBarrel(60)}
            >
              <Text style={styles.ageOptionEmoji}>⌛</Text>
              <View style={styles.ageOptionInfo}>
                <Text style={styles.ageOptionTitle}>60 Seconds</Text>
                <Text style={styles.ageOptionDesc}>4x multiplier</Text>
              </View>
              <Text style={styles.ageOptionValue}>
                {calculateValue(200, 60)}💰
              </Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.ageOption, styles.highRisk]}
              onPress={() => handleCreateBarrel(120)}
            >
              <Text style={styles.ageOptionEmoji}>🔥</Text>
              <View style={styles.ageOptionInfo}>
                <Text style={styles.ageOptionTitle}>2 Minutes</Text>
                <Text style={styles.ageOptionDesc}>10x multiplier - High risk</Text>
              </View>
              <Text style={styles.ageOptionValue}>
                {calculateValue(500, 120)}💰
              </Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setShowAgeModal(false)}
            >
              <Text style={styles.closeText}>CANCEL</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
    marginBottom: 20,
    textShadowColor: '#4B0082',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  statsCard: {
    backgroundColor: '#4B0082',
    padding: 16,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#FFD700',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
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
  productionCard: {
    backgroundColor: '#4B0082',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#00FF00',
    marginBottom: 16,
  },
  productionTitle: {
    color: '#00FF00',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  productionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  productionLabel: {
    color: '#FFF',
    fontSize: 12,
  },
  productionValue: {
    color: '#FFD700',
    fontSize: 12,
    fontWeight: 'bold',
  },
  // THIS IS THE CREATE BARREL BUTTON
  createButton: {
    backgroundColor: '#FFD700',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: '#FFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  createButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  createButtonEmoji: {
    fontSize: 36,
  },
  createButtonText: {
    flex: 1,
  },
  createButtonTitle: {
    color: '#4B0082',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  createButtonSubtitle: {
    color: '#4B0082',
    fontSize: 12,
    opacity: 0.8,
  },
  disabled: {
    opacity: 0.5,
  },
  section: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    color: '#FFD700',
    fontSize: 18,
    fontWeight: 'bold',
  },
  riskBadge: {
    backgroundColor: '#FF0000',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  riskText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  barrelCard: {
    backgroundColor: '#4B0082',
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#FFD700',
  },
  barrelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  barrelInfo: {
    flexDirection: 'row',
    gap: 12,
  },
  barrelAge: {
    color: '#FFD700',
    fontSize: 12,
  },
  barrelValue: {
    color: '#00FF00',
    fontWeight: 'bold',
  },
  barrelTime: {
    color: '#FFF',
  },
  progressBar: {
    height: 6,
    backgroundColor: '#333',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 4,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FFD700',
  },
  unprotected: {
    color: '#FF0000',
    fontSize: 10,
    textAlign: 'right',
  },
  sellAllText: {
    color: '#00FF00',
    fontSize: 14,
    fontWeight: 'bold',
  },
  readyBarrel: {
    backgroundColor: '#4B0082',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: '#FFD700',
  },
  readyLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  readyEmoji: {
    fontSize: 24,
  },
  readyName: {
    color: '#FFD700',
    fontWeight: 'bold',
  },
  readyAge: {
    color: '#FFF',
    fontSize: 10,
  },
  readyRight: {
    alignItems: 'flex-end',
  },
  readyOriginal: {
    color: '#FFF',
    fontSize: 10,
    textDecorationLine: 'line-through',
  },
  readyValue: {
    color: '#FFD700',
    fontSize: 18,
    fontWeight: 'bold',
  },
  securityCard: {
    backgroundColor: '#4B0082',
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#FF0000',
  },
  securityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  securityTitle: {
    color: '#FFD700',
    fontWeight: 'bold',
  },
  alarmBadge: {
    backgroundColor: '#00FF00',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  alarmText: {
    color: '#000',
    fontSize: 8,
    fontWeight: 'bold',
  },
  securityDesc: {
    color: '#FFF',
    fontSize: 12,
  },
  tipsContainer: {
    gap: 8,
  },
  tipBox: {
    backgroundColor: '#4B0082',
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: '#FFD700',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  activeTip: {
    borderColor: '#00FF00',
  },
  tipEmoji: {
    fontSize: 14,
  },
  tipText: {
    color: '#FFD700',
    fontSize: 11,
    flex: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#4B0082',
    padding: 20,
    borderRadius: 20,
    width: '90%',
    borderWidth: 3,
    borderColor: '#FFD700',
  },
  modalTitle: {
    color: '#FFD700',
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  ageOption: {
    backgroundColor: '#333',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
  },
  highRisk: {
    borderWidth: 2,
    borderColor: '#FF0000',
  },
  ageOptionEmoji: {
    fontSize: 24,
    marginRight: 12,
  },
  ageOptionInfo: {
    flex: 1,
  },
  ageOptionTitle: {
    color: '#FFD700',
    fontSize: 16,
    fontWeight: 'bold',
  },
  ageOptionDesc: {
    color: '#FFF',
    fontSize: 11,
  },
  ageOptionValue: {
    color: '#00FF00',
    fontSize: 16,
    fontWeight: 'bold',
  },
  closeButton: {
    backgroundColor: '#FF0000',
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
  },
  closeText: {
    color: '#FFF',
    fontWeight: 'bold',
    textAlign: 'center',
  },
});