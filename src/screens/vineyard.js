// src/screens/VineyardScreen.js - WITH HELP ICON
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Modal,
} from 'react-native';
import { useGame } from '../context/GameContext';
import LottieAnimation from '../components/LottieAnimation';
import HelpScreen from './help';

const { width } = Dimensions.get('window');

export default function VineyardScreen() {
  const { 
    state, 
    plantVine, 
    harvestGrapes,
    getReadyCount,
    hasEasterEgg,
    notification,
    setNotification
  } = useGame();

  // Animation states
  const [showPlantAnimation, setShowPlantAnimation] = useState(false);
  const [showHarvestAnimation, setShowHarvestAnimation] = useState(false);
  const [showGoldenAnimation, setShowGoldenAnimation] = useState(false);
  const [showIdleAnimation, setShowIdleAnimation] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false); // Help modal state
  
  // Button positions for targeted animations
  const [plantButtonPosition, setPlantButtonPosition] = useState(null);
  const [harvestButtonPosition, setHarvestButtonPosition] = useState(null);
  
  // Refs for measuring button positions
  const plantButtonRef = useRef(null);
  const harvestButtonRef = useRef(null);

  const readyCount = getReadyCount();
  const vines = state.vines || [];

  // Watch for golden vine notification
  useEffect(() => {
    if (notification?.text === '✨ Golden Vine!') {
      setShowGoldenAnimation(true);
      setTimeout(() => setShowGoldenAnimation(false), 2000);
    }
  }, [notification]);

  // Idle animation when vines are growing
  useEffect(() => {
    if (vines.length > 0 && !showPlantAnimation && !showHarvestAnimation) {
      const timer = setTimeout(() => {
        setShowIdleAnimation(true);
        setTimeout(() => setShowIdleAnimation(false), 1500);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [vines.length, showPlantAnimation, showHarvestAnimation]);

  // Measure button position for plant animation
  const measurePlantButton = () => {
    if (plantButtonRef.current) {
      plantButtonRef.current.measure((x, y, width, height, pageX, pageY) => {
        setPlantButtonPosition({ x: pageX + 40, y: pageY - 20 });
      });
    }
  };

  // Measure button position for harvest animation
  const measureHarvestButton = () => {
    if (harvestButtonRef.current) {
      harvestButtonRef.current.measure((x, y, width, height, pageX, pageY) => {
        setHarvestButtonPosition({ x: pageX + 40, y: pageY - 20 });
      });
    }
  };

  // Enhanced plant function
  const handlePlant = () => {
    plantVine();
    measurePlantButton();
    setShowPlantAnimation(true);
    setTimeout(() => {
      setShowPlantAnimation(false);
      setPlantButtonPosition(null);
    }, 1000);
  };

  // Enhanced harvest function
  const handleHarvest = () => {
    harvestGrapes();
    measureHarvestButton();
    setShowHarvestAnimation(true);
    setTimeout(() => {
      setShowHarvestAnimation(false);
      setHarvestButtonPosition(null);
    }, 1200);
  };

  // Get grape yield preview
  const getGrapeYield = () => {
    if (readyCount === 0) return 0;
    return readyCount * (2 + (state.fertilizerLevel || 0));
  };

  return (
    <View style={styles.container}>
      {/* Lottie Animations */}
      {showPlantAnimation && (
        <LottieAnimation 
          type="plant"
          visible={true}
          loop={false}
          position={plantButtonPosition || 'button'}
          size="small"
          onFinish={() => setShowPlantAnimation(false)}
        />
      )}
      
      {showHarvestAnimation && (
        <LottieAnimation 
          type="harvest"
          visible={true}
          loop={false}
          position={harvestButtonPosition || 'button'}
          size="medium"
          onFinish={() => setShowHarvestAnimation(false)}
        />
      )}

      {showGoldenAnimation && (
        <LottieAnimation 
          type="coins"
          visible={true}
          loop={false}
          position="center"
          size="large"
          onFinish={() => setShowGoldenAnimation(false)}
        />
      )}

      {showIdleAnimation && (
        <LottieAnimation 
          type="plant"
          visible={true}
          loop={true}
          position="floating"
          size="tiny"
          opacity={0.3}
        />
      )}

      {/* Help Modal */}
      <Modal
        visible={showHelpModal}
        animationType="slide"
        transparent={false}
      >
        <View style={styles.modalContainer}>
          {/* Modal Header with Close Button */}
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>📖 GAME GUIDE</Text>
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setShowHelpModal(false)}
            >
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>
          
          {/* Help Screen Content */}
          <HelpScreen onClose={() => setShowHelpModal(false)} />
        </View>
      </Modal>

      <ScrollView 
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header with Easter Egg and Help Icon */}
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>🍇 1738 VINEYARD</Text>
            <TouchableOpacity 
              style={styles.helpIcon}
              onPress={() => setShowHelpModal(true)}
            >
              <Text style={styles.helpIconText}>❓</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.badgeContainer}>
            {hasEasterEgg('1738') && (
              <View style={styles.easterEggBadge}>
                <Text style={styles.easterEggText}>🔥 REMY BOYZ 🔥</Text>
              </View>
            )}
            {state.goldenVinesUnlocked && (
              <View style={styles.goldenBadge}>
                <Text style={styles.goldenText}>✨ GOLDEN VINES ✨</Text>
              </View>
            )}
          </View>
        </View>

        {/* Stats Cards */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statEmoji}>💰</Text>
            <Text style={styles.statLabel}>COINS</Text>
            <Text style={styles.statValue}>{state.coins}</Text>
          </View>
          
          <View style={styles.statCard}>
            <Text style={styles.statEmoji}>🍇</Text>
            <Text style={styles.statLabel}>GRAPES</Text>
            <Text style={styles.statValue}>{state.grapes}</Text>
          </View>
          
          <View style={styles.statCard}>
            <Text style={styles.statEmoji}>🛢️</Text>
            <Text style={styles.statLabel}>BARRELS</Text>
            <Text style={styles.statValue}>{state.barrels?.length || 0}</Text>
          </View>
        </View>

        {/* Upgrade Bonuses Strip */}
        {(state.soilLevel > 0 || state.fertilizerLevel > 0 || state.workersLevel > 0) && (
          <View style={styles.bonusStrip}>
            {state.soilLevel > 0 && (
              <View style={styles.bonusItem}>
                <Text style={styles.bonusEmoji}>🌱</Text>
                <Text style={styles.bonusText}>+{state.soilLevel * 10}% speed</Text>
              </View>
            )}
            {state.fertilizerLevel > 0 && (
              <View style={styles.bonusItem}>
                <Text style={styles.bonusEmoji}>🧪</Text>
                <Text style={styles.bonusText}>+{state.fertilizerLevel} grapes</Text>
              </View>
            )}
            {state.workersLevel > 0 && (
              <View style={styles.bonusItem}>
                <Text style={styles.bonusEmoji}>👥</Text>
                <Text style={styles.bonusText}>Auto Lv{state.workersLevel}</Text>
              </View>
            )}
          </View>
        )}

        {/* Vines Section */}
        <View style={styles.vinesSection}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleContainer}>
              <Text style={styles.sectionTitle}>🌱 GROWING VINES</Text>
              {vines.length > 0 && (
                <View style={styles.growthIndicator}>
                  <View style={[styles.growthDot, { backgroundColor: '#4CAF50' }]} />
                  <Text style={styles.growthText}>Growing</Text>
                </View>
              )}
            </View>
            <Text style={styles.vineCount}>{vines.length}/10</Text>
          </View>
          
          {vines.length === 0 ? (
            <View style={styles.emptyState}>
              <LottieAnimation 
                type="plant"
                visible={true}
                loop={true}
                position="inline"
                size="tiny"
                opacity={0.5}
              />
              <Text style={styles.emptyText}>Plant your first vine!</Text>
              <Text style={styles.emptySubtext}>
                Cost: 5 coins {state.goldenVinesUnlocked && '✨ 10% free chance'}
              </Text>
            </View>
          ) : (
            <View style={styles.vinesList}>
              {vines.map((vine, index) => (
                <View key={vine.id} style={[
                  styles.vineItem,
                  vine.type === 'golden' && styles.goldenVineItem,
                  vine.ready && styles.readyVineItem,
                ]}>
                  <View style={styles.vineInfo}>
                    <View style={styles.vineLeft}>
                      <Text style={styles.vineNumber}>#{index + 1}</Text>
                      {vine.type === 'golden' && (
                        <View style={styles.goldenTagContainer}>
                          <Text style={styles.goldenTag}>✨</Text>
                        </View>
                      )}
                    </View>
                    <View style={styles.vineStatusContainer}>
                      <View style={[
                        styles.statusDot,
                        vine.ready ? styles.readyDot : styles.growingDot,
                      ]} />
                      <Text style={[
                        styles.vineStatus,
                        vine.ready && styles.readyText
                      ]}>
                        {vine.ready ? 'READY' : `${Math.floor(vine.progress || 0)}%`}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.progressContainer}>
                    <View 
                      style={[
                        styles.progressBar,
                        { width: `${vine.progress || 0}%` },
                        vine.ready && styles.progressReady,
                        vine.type === 'golden' && styles.goldenProgress,
                      ]} 
                    />
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Action Buttons */}
        <View style={styles.actions}>
          <TouchableOpacity 
            ref={plantButtonRef}
            style={[
              styles.button,
              styles.plantButton,
              state.coins < 5 && styles.buttonDisabled
            ]}
            onPress={handlePlant}
            disabled={state.coins < 5}
          >
            <View style={styles.buttonIconContainer}>
              <Text style={styles.buttonEmoji}>🌱</Text>
              {state.goldenVinesUnlocked && (
                <View style={styles.freeChanceBadge}>
                  <Text style={styles.freeChanceText}>10%</Text>
                </View>
              )}
            </View>
            <View style={styles.buttonTextContainer}>
              <Text style={styles.buttonTitle}>PLANT VINE</Text>
              <Text style={styles.buttonSubtitle}>
                {state.goldenVinesUnlocked ? '5💰 (✨ free chance)' : 'Cost: 5💰'}
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity 
            ref={harvestButtonRef}
            style={[
              styles.button,
              styles.harvestButton,
              readyCount === 0 && styles.buttonDisabled
            ]}
            onPress={handleHarvest}
            disabled={readyCount === 0}
          >
            <View style={styles.buttonIconContainer}>
              <Text style={styles.buttonEmoji}>🍇</Text>
              {readyCount > 0 && (
                <View style={styles.harvestCountBadge}>
                  <Text style={styles.harvestCountText}>{readyCount}</Text>
                </View>
              )}
            </View>
            <View style={styles.buttonTextContainer}>
              <Text style={styles.buttonTitle}>HARVEST</Text>
              <Text style={styles.buttonSubtitle}>
                {readyCount > 0 
                  ? `+${getGrapeYield()} grapes`
                  : 'No vines ready'}
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Quick Tips */}
        <View style={styles.tipsContainer}>
          <View style={styles.tipBox}>
            <Text style={styles.tipEmoji}>💡</Text>
            <Text style={styles.tipText}>
              Grapes alone are worth 0💰 → Turn them into Cognac in the Cellar!
            </Text>
          </View>
          
          {state.workersLevel > 0 && (
            <View style={[styles.tipBox, styles.activeTip]}>
              <Text style={styles.tipEmoji}>👥</Text>
              <Text style={styles.tipText}>
                Remy Workers auto-harvest every {
                  state.workersLevel === 1 ? '30' : 
                  state.workersLevel === 2 ? '20' : '10'
                }s
              </Text>
            </View>
          )}

          {state.irrigationUnlocked && (
            <View style={[styles.tipBox, styles.activeTip]}>
              <Text style={styles.tipEmoji}>💧</Text>
              <Text style={styles.tipText}>
                Auto-irrigation active - vines plant automatically!
              </Text>
            </View>
          )}

          {state.goldenVinesUnlocked && (
            <View style={[styles.tipBox, styles.goldenTip]}>
              <Text style={styles.tipEmoji}>✨</Text>
              <Text style={styles.tipText}>
                Golden vines appear randomly! They give 5 grapes instead of 2.
              </Text>
            </View>
          )}
        </View>

        {/* Stats Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Total Harvested: {state.stats?.totalHarvested || 0} 🍇
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

// Add these new styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#800080',
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  header: {
    marginBottom: 20,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFD700',
    textShadowColor: '#4B0082',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
    flex: 1,
  },
  helpIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#4B0082',
    borderWidth: 2,
    borderColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  helpIconText: {
    fontSize: 20,
    color: '#FFD700',
  },
  badgeContainer: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  easterEggBadge: {
    backgroundColor: '#FFD700',
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderRadius: 20,
  },
  easterEggText: {
    color: '#800080',
    fontWeight: 'bold',
    fontSize: 14,
  },
  goldenBadge: {
    backgroundColor: '#FFA500',
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderRadius: 20,
  },
  goldenText: {
    color: '#800080',
    fontWeight: 'bold',
    fontSize: 12,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 8,
  },
  statCard: {
    backgroundColor: '#4B0082',
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
    flex: 1,
    borderWidth: 2,
    borderColor: '#FFD700',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  statEmoji: {
    fontSize: 24,
    marginBottom: 4,
  },
  statLabel: {
    color: '#FFD700',
    fontSize: 10,
    marginBottom: 2,
  },
  statValue: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  bonusStrip: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 16,
    flexWrap: 'wrap',
    gap: 8,
  },
  bonusItem: {
    backgroundColor: '#4B0082',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#00FF00',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  bonusEmoji: {
    fontSize: 14,
  },
  bonusText: {
    color: '#00FF00',
    fontSize: 12,
    fontWeight: 'bold',
  },
  vinesSection: {
    backgroundColor: '#4B0082',
    borderRadius: 20,
    padding: 16,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: '#FFD700',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    color: '#FFD700',
    fontSize: 18,
    fontWeight: 'bold',
  },
  growthIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  growthDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  growthText: {
    color: '#FFF',
    fontSize: 10,
  },
  vineCount: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyState: {
    alignItems: 'center',
    padding: 32,
    gap: 12,
  },
  emptyText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  emptySubtext: {
    color: '#FFD700',
    fontSize: 14,
  },
  vinesList: {
    gap: 8,
  },
  vineItem: {
    backgroundColor: '#333',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: '#666',
  },
  goldenVineItem: {
    borderWidth: 2,
    borderColor: '#FFD700',
    backgroundColor: '#4B0082',
  },
  readyVineItem: {
    borderColor: '#00FF00',
  },
  vineInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  vineLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  vineNumber: {
    color: '#FFD700',
    fontSize: 12,
    fontWeight: '600',
  },
  goldenTagContainer: {
    backgroundColor: '#FFD700',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
  },
  goldenTag: {
    fontSize: 10,
  },
  vineStatusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  growingDot: {
    backgroundColor: '#FFD700',
  },
  readyDot: {
    backgroundColor: '#00FF00',
  },
  vineStatus: {
    color: '#FFF',
    fontSize: 12,
  },
  readyText: {
    color: '#00FF00',
    fontWeight: 'bold',
  },
  progressContainer: {
    height: 8,
    backgroundColor: '#222',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#FFD700',
  },
  progressReady: {
    backgroundColor: '#00FF00',
  },
  goldenProgress: {
    backgroundColor: '#FFA500',
  },
  actions: {
    gap: 12,
    marginBottom: 20,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFD700',
    borderRadius: 16,
    padding: 16,
    borderWidth: 2,
    borderColor: '#FFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  plantButton: {
    backgroundColor: '#FFD700',
  },
  harvestButton: {
    backgroundColor: '#FFA500',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonIconContainer: {
    position: 'relative',
    marginRight: 16,
  },
  buttonEmoji: {
    fontSize: 36,
  },
  freeChanceBadge: {
    position: 'absolute',
    top: -5,
    right: -10,
    backgroundColor: '#FF4500',
    borderRadius: 10,
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: '#FFF',
  },
  freeChanceText: {
    color: '#FFF',
    fontSize: 8,
    fontWeight: 'bold',
  },
  harvestCountBadge: {
    position: 'absolute',
    top: -5,
    right: -10,
    backgroundColor: '#4CAF50',
    borderRadius: 12,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FFF',
  },
  harvestCountText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  buttonTextContainer: {
    flex: 1,
  },
  buttonTitle: {
    color: '#4B0082',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  buttonSubtitle: {
    color: '#4B0082',
    fontSize: 12,
    opacity: 0.8,
  },
  tipsContainer: {
    gap: 8,
    marginBottom: 16,
  },
  tipBox: {
    backgroundColor: '#4B0082',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#FFD700',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  activeTip: {
    borderColor: '#00FF00',
    backgroundColor: '#4B0082',
  },
  goldenTip: {
    borderColor: '#FFD700',
    backgroundColor: '#4B0082',
  },
  tipEmoji: {
    fontSize: 18,
  },
  tipText: {
    color: '#FFD700',
    fontSize: 12,
    flex: 1,
  },
  footer: {
    alignItems: 'center',
    marginTop: 8,
  },
  footerText: {
    color: '#FFD700',
    fontSize: 12,
    opacity: 0.7,
  },
  // Modal Styles
  modalContainer: {
    flex: 1,
    backgroundColor: '#800080',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#4B0082',
    borderBottomWidth: 2,
    borderBottomColor: '#FFD700',
  },
  modalTitle: {
    color: '#FFD700',
    fontSize: 20,
    fontWeight: 'bold',
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FF0000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
});