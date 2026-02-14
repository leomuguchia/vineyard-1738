// src/screens/HelpScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LottieAnimation from '../components/LottieAnimation';

const { width } = Dimensions.get('window');

export default function HelpScreen({ navigation }) {
  const [showAnimation, setShowAnimation] = useState(null);

  // Game flow steps
  const steps = [
    {
      id: 1,
      title: '🍇 VINEYARD',
      subtitle: 'Plant & Harvest',
      icon: '🌱',
      animation: 'plant',
      description: 'Plant vines (5💰) → Wait 5 sec → Harvest grapes',
      details: [
        '• Basic vine: 2 grapes',
        '• Golden vine: 5 grapes (10% chance after unlock)',
        '• Soil upgrade: Faster growth',
        '• Fertilizer: More grapes per vine',
      ],
      color: '#4CAF50',
      next: 'CELLAR',
    },
    {
      id: 2,
      title: '🛢️ CELLAR',
      subtitle: 'Make & Age Cognac',
      icon: '⚗️',
      animation: 'barrel',
      description: '10 grapes → 1 barrel → Choose aging time',
      details: [
        '• Sell now: 50💰 (safe)',
        '• 30 sec: 100💰 (2x)',
        '• 60 sec: 200💰 (4x) - BEST early game!',
        '• 2 min: 500💰 (10x) - NEEDS SECURITY!',
        '• Theft risk without security!',
      ],
      color: '#FF9800',
      next: 'CRAFT',
    },
    {
      id: 3,
      title: '🔬 CRAFTING',
      subtitle: 'Combine for Bonuses',
      icon: '🔮',
      animation: 'upgrade',
      description: 'Mix aged barrels for special recipes',
      details: [
        '• 1738 Blend: Young + Aged = 300💰',
        '• Remy Reserve: 3 Aged = 1000💰',
        '• Trap Queen: 5 Barrels = 500💰 + Golden Vines',
        '• Master Distiller: 2x120s = 2000💰 + 3x production',
        '• Unlocks permanent perks!',
      ],
      color: '#9C27B0',
      next: 'UPGRADES',
    },
    {
      id: 4,
      title: '⬆️ UPGRADES',
      subtitle: 'Permanent Boosts',
      icon: '⚡',
      animation: 'coins',
      description: 'Buy upgrades to improve everything',
      details: [
        '• Soil: Faster vine growth',
        '• Fertilizer: More grapes',
        '• Stills: More barrels per batch',
        '• Aging: Better barrel value',
        '• SECURITY: Protects from theft!',
        '• Workers: Auto-harvest',
        '• Marketing: Better prices',
      ],
      color: '#FFD700',
      next: 'PROFIT',
    },
  ];

  const [selectedStep, setSelectedStep] = useState(0);

  const showStepAnimation = (animationType) => {
    setShowAnimation(animationType);
    setTimeout(() => setShowAnimation(null), 1500);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Lottie Animation */}
      {showAnimation && (
        <LottieAnimation 
          type={showAnimation}
          visible={true}
          loop={false}
          position="center"
          size="medium"
        />
      )}

      <ScrollView 
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>📖 GAME GUIDE</Text>
          <Text style={styles.subtitle}>How to Play 1738 Vineyard</Text>
        </View>

        {/* Flow Diagram */}
        <View style={styles.flowContainer}>
          <View style={styles.flowRow}>
            <View style={[styles.flowNode, { backgroundColor: steps[0].color }]}>
              <Text style={styles.flowEmoji}>🍇</Text>
            </View>
            <View style={styles.flowLine} />
            <View style={[styles.flowNode, { backgroundColor: steps[1].color }]}>
              <Text style={styles.flowEmoji}>🛢️</Text>
            </View>
            <View style={styles.flowLine} />
            <View style={[styles.flowNode, { backgroundColor: steps[2].color }]}>
              <Text style={styles.flowEmoji}>🔬</Text>
            </View>
            <View style={styles.flowLine} />
            <View style={[styles.flowNode, { backgroundColor: steps[3].color }]}>
              <Text style={styles.flowEmoji}>⬆️</Text>
            </View>
          </View>
          <View style={styles.flowLabels}>
            <Text style={styles.flowLabel}>Plant</Text>
            <Text style={styles.flowLabel}>Age</Text>
            <Text style={styles.flowLabel}>Craft</Text>
            <Text style={styles.flowLabel}>Upgrade</Text>
          </View>
        </View>

        {/* Step Selector */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.stepSelector}
        >
          {steps.map((step, index) => (
            <TouchableOpacity
              key={step.id}
              style={[
                styles.stepPill,
                selectedStep === index && styles.stepPillActive,
                { borderColor: step.color }
              ]}
              onPress={() => setSelectedStep(index)}
            >
              <Text style={styles.stepPillText}>{step.icon}</Text>
              <Text style={[
                styles.stepPillLabel,
                selectedStep === index && { color: step.color }
              ]}>
                {step.title.split(' ')[1]}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Selected Step Details */}
        {steps.map((step, index) => (
          index === selectedStep && (
            <View key={step.id} style={styles.stepCard}>
              <View style={[styles.stepHeader, { backgroundColor: step.color }]}>
                <Text style={styles.stepIcon}>{step.icon}</Text>
                <View style={styles.stepTitleContainer}>
                  <Text style={styles.stepTitle}>{step.title}</Text>
                  <Text style={styles.stepSubtitle}>{step.subtitle}</Text>
                </View>
                <TouchableOpacity 
                  style={styles.previewButton}
                  onPress={() => showStepAnimation(step.animation)}
                >
                  <Text style={styles.previewText}>▶️ Preview</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.stepContent}>
                <View style={styles.descriptionBox}>
                  <Text style={styles.descriptionText}>{step.description}</Text>
                </View>

                <View style={styles.detailsBox}>
                  {step.details.map((detail, i) => (
                    <Text key={i} style={styles.detailText}>{detail}</Text>
                  ))}
                </View>

                {step.next && (
                  <View style={styles.nextBox}>
                    <Text style={styles.nextLabel}>NEXT →</Text>
                    <Text style={styles.nextText}>{step.next}</Text>
                  </View>
                )}
              </View>
            </View>
          )
        ))}

        {/* Quick Tips */}
        <View style={styles.tipsCard}>
          <Text style={styles.tipsTitle}>💡 QUICK TIPS</Text>
          <View style={styles.tipItem}>
            <Text style={styles.tipBullet}>•</Text>
            <Text style={styles.tipText}>60 sec aging is BEST early game (200💰 safe)</Text>
          </View>
          <View style={styles.tipItem}>
            <Text style={styles.tipBullet}>•</Text>
            <Text style={styles.tipText}>2 min aging NEEDS security (76% theft!)</Text>
          </View>
          <View style={styles.tipItem}>
            <Text style={styles.tipBullet}>•</Text>
            <Text style={styles.tipText}>Buy Guard Dog (150💰) first for safety</Text>
          </View>
          <View style={styles.tipItem}>
            <Text style={styles.tipBullet}>•</Text>
            <Text style={styles.tipText}>Golden vines = 5 grapes instead of 2</Text>
          </View>
          <View style={styles.tipItem}>
            <Text style={styles.tipBullet}>•</Text>
            <Text style={styles.tipText}>Craft Trap Queen to unlock Golden Vines</Text>
          </View>
        </View>

        {/* Economy Summary */}
        <View style={styles.economyCard}>
          <Text style={styles.economyTitle}>💰 PROFIT GUIDE</Text>
          <View style={styles.economyRow}>
            <Text style={styles.economyLabel}>10 grapes → Barrel:</Text>
            <Text style={styles.economyValue}>Base 50💰</Text>
          </View>
          <View style={styles.economyRow}>
            <Text style={styles.economyLabel}>30 sec aging:</Text>
            <Text style={styles.economyValue}>100💰 (2x)</Text>
          </View>
          <View style={styles.economyRow}>
            <Text style={styles.economyLabel}>60 sec aging:</Text>
            <Text style={styles.economyValue}>200💰 (4x) ⭐ BEST</Text>
          </View>
          <View style={styles.economyRow}>
            <Text style={styles.economyLabel}>2 min aging:</Text>
            <Text style={styles.economyValue}>500💰 (10x) ⚠️ NEED SECURITY</Text>
          </View>
        </View>

        {/* Security Levels */}
        <View style={styles.securityCard}>
          <Text style={styles.securityTitle}>🔒 SECURITY LEVELS</Text>
          <View style={styles.securityRow}>
            <Text style={styles.securityLevel}>Level 0:</Text>
            <Text style={styles.securityDesc}>No protection - 30% theft risk</Text>
          </View>
          <View style={styles.securityRow}>
            <Text style={styles.securityLevel}>Level 1:</Text>
            <Text style={styles.securityDesc}>Guard Dog (150💰) - 15% risk</Text>
          </View>
          <View style={styles.securityRow}>
            <Text style={styles.securityLevel}>Level 2:</Text>
            <Text style={styles.securityDesc}>Locked Cellar (300💰) - 5% risk</Text>
          </View>
          <View style={styles.securityRow}>
            <Text style={styles.securityLevel}>Level 3:</Text>
            <Text style={styles.securityDesc}>Remy Boyz (500💰) - 0% risk ✅</Text>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>🔥 1738 - REMY BOYZ FOREVER 🔥</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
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
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFD700',
    textShadowColor: '#4B0082',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
    marginBottom: 4,
  },
  subtitle: {
    color: '#FFF',
    fontSize: 14,
    opacity: 0.8,
  },
  flowContainer: {
    backgroundColor: '#4B0082',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: '#FFD700',
  },
  flowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  flowNode: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFF',
  },
  flowEmoji: {
    fontSize: 24,
  },
  flowLine: {
    width: 30,
    height: 2,
    backgroundColor: '#FFD700',
    marginHorizontal: 5,
  },
  flowLabels: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 10,
  },
  flowLabel: {
    color: '#FFD700',
    fontSize: 12,
    width: 50,
    textAlign: 'center',
  },
  stepSelector: {
    flexGrow: 0,
    marginBottom: 16,
  },
  stepPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4B0082',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 10,
    borderWidth: 2,
  },
  stepPillActive: {
    backgroundColor: '#333',
  },
  stepPillText: {
    fontSize: 16,
    marginRight: 6,
  },
  stepPillLabel: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  stepCard: {
    backgroundColor: '#4B0082',
    borderRadius: 16,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: '#FFD700',
    overflow: 'hidden',
  },
  stepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  stepIcon: {
    fontSize: 32,
  },
  stepTitleContainer: {
    flex: 1,
  },
  stepTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  stepSubtitle: {
    color: '#FFF',
    fontSize: 12,
    opacity: 0.9,
  },
  previewButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  previewText: {
    color: '#FFF',
    fontSize: 10,
  },
  stepContent: {
    padding: 16,
    backgroundColor: '#333',
  },
  descriptionBox: {
    backgroundColor: '#4B0082',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#FFD700',
  },
  descriptionText: {
    color: '#FFD700',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  detailsBox: {
    backgroundColor: '#222',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  detailText: {
    color: '#FFF',
    fontSize: 12,
    marginBottom: 4,
    lineHeight: 18,
  },
  nextBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4B0082',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#00FF00',
    gap: 8,
  },
  nextLabel: {
    color: '#00FF00',
    fontSize: 12,
    fontWeight: 'bold',
  },
  nextText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  tipsCard: {
    backgroundColor: '#4B0082',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#FFD700',
  },
  tipsTitle: {
    color: '#FFD700',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  tipBullet: {
    color: '#FFD700',
    fontSize: 14,
  },
  tipText: {
    color: '#FFF',
    fontSize: 12,
    flex: 1,
  },
  economyCard: {
    backgroundColor: '#4B0082',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#00FF00',
  },
  economyTitle: {
    color: '#00FF00',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  economyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  economyLabel: {
    color: '#FFF',
    fontSize: 12,
  },
  economyValue: {
    color: '#FFD700',
    fontSize: 12,
    fontWeight: 'bold',
  },
  securityCard: {
    backgroundColor: '#4B0082',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#FF0000',
  },
  securityTitle: {
    color: '#FF0000',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  securityRow: {
    flexDirection: 'row',
    marginBottom: 6,
    gap: 8,
  },
  securityLevel: {
    color: '#FFD700',
    fontSize: 12,
    fontWeight: 'bold',
    width: 60,
  },
  securityDesc: {
    color: '#FFF',
    fontSize: 12,
    flex: 1,
  },
  footer: {
    alignItems: 'center',
    marginTop: 8,
  },
  footerText: {
    color: '#FFD700',
    fontSize: 14,
    fontWeight: 'bold',
  },
});