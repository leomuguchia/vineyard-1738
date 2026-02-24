// App.js - WITH PROGRESS INDICATOR TABS (FIXED)
import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { GameProvider, useGame } from './src/context/GameContext';
import * as SplashScreen from 'expo-splash-screen';
import { View, Text, StatusBar, Platform, TouchableOpacity, StyleSheet } from 'react-native';

// Screens
import VineyardScreen from './src/screens/vineyard';
import CellarScreen from './src/screens/cellar';
import UpgradesScreen from './src/screens/upgrades';
import CraftingScreen from './src/screens/crafting';

const Tab = createBottomTabNavigator();

// Keep splash visible while we load
SplashScreen.preventAutoHideAsync();

// Custom header with safe area
const CustomHeader = ({ title }) => (
  <View style={{ 
    backgroundColor: '#800080',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
    paddingBottom: 10,
    borderBottomWidth: 2,
    borderBottomColor: '#FFD700',
  }}>
    <Text style={{
      color: '#FFD700',
      fontSize: 24,
      fontWeight: 'bold',
      textAlign: 'center',
      textShadowColor: '#4B0082',
      textShadowOffset: { width: 2, height: 2 },
      textShadowRadius: 4,
    }}>
      {title}
    </Text>
  </View>
);

// Custom Tab Bar with Progress Indicators
function CustomTabBar({ state, descriptors, navigation }) {
  const { getGameProgress } = useGame?.() || { getGameProgress: () => ({}) };
  
  // Define the game flow order
  const flowOrder = ['Vineyard', 'Cellar', 'Craft', 'Upgrades'];
  
  // Get current progress
  const progress = getGameProgress?.() || {
    hasGrapes: false,
    hasBarrels: false,
    hasCrafted: false,
    hasUpgrades: false,
  };

  // Determine which tabs are unlocked
  const isTabUnlocked = (routeName) => {
    // Vineyard and Upgrades are ALWAYS unlocked
    if (routeName === 'Vineyard' || routeName === 'Upgrades') {
      return true;
    }
    
    // Cellar unlocks after getting grapes
    if (routeName === 'Cellar') {
      return progress.hasGrapes;
    }
    
    // Craft unlocks after having barrels
    if (routeName === 'Craft') {
      return progress.hasBarrels;
    }
    
    return false;
  };

  // Get tab status for visual styling
  const getTabStatus = (routeName) => {
    const index = flowOrder.indexOf(routeName);
    const isUnlocked = isTabUnlocked(routeName);
    
    // Current tab
    if (index === state.index) return 'active';
    
    // Unlocked but not current
    if (isUnlocked) return 'available';
    
    // Locked
    return 'locked';
  };

  return (
    <View style={styles.tabBarContainer}>
      {/* Flow Path Line */}
      <View style={styles.flowPath}>
        {flowOrder.map((_, index) => (
          <View key={index} style={styles.flowSegment}>
            {index > 0 && (
              <View style={[
                styles.flowLine,
                state.index >= index && styles.flowLineActive
              ]} />
            )}
          </View>
        ))}
      </View>

      {/* Tab Buttons */}
      <View style={styles.tabRow}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const label = options.tabBarLabel || options.title || route.name;
          const isFocused = state.index === index;
          const isUnlocked = isTabUnlocked(route.name);
          const status = getTabStatus(route.name);

          const onPress = () => {
            // Only allow navigation if unlocked
            if (isUnlocked) {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });

              if (!isFocused && !event.defaultPrevented) {
                navigation.navigate(route.name);
              }
            } else {
              // Optional: Show a notification that it's locked
              console.log(`${route.name} is locked - complete previous step first`);
            }
          };

          // Get emoji based on route
          const getEmoji = () => {
            switch(route.name) {
              case 'Vineyard': return '🍇';
              case 'Cellar': return '🛢️';
              case 'Craft': return '🔬';
              case 'Upgrades': return '⬆️';
              default: return '📦';
            }
          };

          // Get unlock requirement message
          const getUnlockMessage = () => {
            switch(route.name) {
              case 'Cellar':
                return '🔒 Harvest grapes first';
              case 'Craft':
                return '🔒 Make barrels first';
              default:
                return '';
            }
          };

          // Get status styles
          const getStatusStyles = () => {
            switch(status) {
              case 'active':
                return styles.activeTab;
              case 'available':
                return styles.availableTab;
              case 'locked':
                return styles.lockedTab;
              default:
                return styles.inactiveTab;
            }
          };

          return (
            <React.Fragment key={route.key}>
              <TouchableOpacity
                onPress={onPress}
                style={[styles.tabButton, getStatusStyles()]}
                disabled={!isUnlocked && route.name !== 'Vineyard' && route.name !== 'Upgrades'}
              >
                <View style={styles.tabContent}>
                  <Text style={[
                    styles.tabEmoji,
                    status === 'locked' && styles.lockedEmoji
                  ]}>
                    {getEmoji()}
                  </Text>
                  <Text style={[
                    styles.tabLabel,
                    status === 'active' && styles.activeLabel,
                    status === 'locked' && styles.lockedLabel,
                  ]}>
                    {label}
                  </Text>
                  
                  {/* Next Step Indicator */}
                  {status === 'available' && index === state.index + 1 && (
                    <View style={styles.nextIndicator}>
                      <Text style={styles.nextText}>NEXT →</Text>
                    </View>
                  )}
                  
                  {/* Lock Indicator with message */}
                  {status === 'locked' && (
                    <View style={styles.lockIndicator}>
                      <Text style={styles.lockText}>🔒</Text>
                    </View>
                  )}
                </View>
              </TouchableOpacity>
              
              {/* Arrow between tabs */}
              {index < flowOrder.length - 1 && (
                <Text style={[
                  styles.arrow,
                  state.index > index && styles.arrowActive
                ]}>
                  →
                </Text>
              )}
            </React.Fragment>
          );
        })}
      </View>

      {/* Progress Message with Unlock Hints */}
      <View style={styles.progressMessage}>
        <Text style={styles.messageText}>
          {state.index === 0 && "🌱 Plant vines to get grapes"}
          {state.index === 1 && !isTabUnlocked('Cellar') && "🔒 Harvest grapes first to unlock Cellar"}
          {state.index === 1 && isTabUnlocked('Cellar') && "🛢️ Age barrels for bigger profits"}
          {state.index === 2 && !isTabUnlocked('Craft') && "🔒 Make barrels first to unlock Crafting"}
          {state.index === 2 && isTabUnlocked('Craft') && "🔬 Combine barrels to unlock recipes"}
          {state.index === 3 && "⬆️ Buy upgrades to grow faster"}
        </Text>
        
        {/* Unlock Requirements */}
        {state.index === 0 && !progress.hasGrapes && (
          <Text style={styles.hintText}>
            ✨ Plant 2 vines (10💰) then harvest to unlock Cellar
          </Text>
        )}
        {state.index === 1 && !progress.hasBarrels && isTabUnlocked('Cellar') && (
          <Text style={styles.hintText}>
            ✨ Make 1 barrel to unlock Crafting
          </Text>
        )}
      </View>
    </View>
  );
}

// Main App Component
export default function App() {
  useEffect(() => {
    setTimeout(() => {
      SplashScreen.hideAsync();
    }, 2000);
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar 
        barStyle="light-content" 
        backgroundColor="#800080"
        translucent={false}
      />
      
      <SafeAreaView 
        style={{ flex: 1, backgroundColor: '#800080' }}
        edges={['top', 'bottom']}
      >
        <GameProvider>
          <NavigationContainer>
            <Tab.Navigator
              tabBar={props => <CustomTabBar {...props} />}
              screenOptions={{
                header: ({ route }) => (
                  <CustomHeader title={`🍇 ${route.name} 1738`} />
                ),
              }}
            >
              <Tab.Screen name="Vineyard" component={VineyardScreen} />
              <Tab.Screen name="Cellar" component={CellarScreen} />
              <Tab.Screen name="Craft" component={CraftingScreen} />
              <Tab.Screen name="Upgrades" component={UpgradesScreen} />
            </Tab.Navigator>
          </NavigationContainer>
        </GameProvider>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  tabBarContainer: {
    backgroundColor: '#4B0082',
    borderTopWidth: 2,
    borderTopColor: '#FFD700',
    paddingBottom: Platform.OS === 'ios' ? 20 : 10,
    paddingTop: 10,
  },
  flowPath: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 5,
    height: 2,
  },
  flowSegment: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  flowLine: {
    flex: 1,
    height: 2,
    backgroundColor: '#333',
    marginHorizontal: 5,
  },
  flowLineActive: {
    backgroundColor: '#FFD700',
  },
  tabRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 5,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    marginHorizontal: 2,
    borderRadius: 8,
  },
  tabContent: {
    alignItems: 'center',
    position: 'relative',
  },
  tabEmoji: {
    fontSize: 22,
    marginBottom: 2,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
  },
  activeTab: {
    backgroundColor: 'rgba(255, 215, 0, 0.2)',
    borderWidth: 1,
    borderColor: '#FFD700',
  },
  availableTab: {
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
  },
  lockedTab: {
    opacity: 0.4,
    backgroundColor: '#333',
  },
  inactiveTab: {
    opacity: 0.7,
  },
  activeLabel: {
    color: '#FFD700',
    fontWeight: 'bold',
  },
  lockedLabel: {
    color: '#666',
  },
  lockedEmoji: {
    opacity: 0.5,
  },
  nextIndicator: {
    position: 'absolute',
    top: -15,
    right: -5,
    backgroundColor: '#FFD700',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 4,
  },
  nextText: {
    color: '#4B0082',
    fontSize: 8,
    fontWeight: 'bold',
  },
  lockIndicator: {
    position: 'absolute',
    top: -5,
    right: -5,
  },
  lockText: {
    fontSize: 10,
  },
  arrow: {
    fontSize: 16,
    color: '#666',
    marginHorizontal: 2,
  },
  arrowActive: {
    color: '#FFD700',
  },
  progressMessage: {
    alignItems: 'center',
    marginTop: 5,
    paddingHorizontal: 16,
  },
  messageText: {
    color: '#FFD700',
    fontSize: 11,
    fontWeight: '500',
    textAlign: 'center',
  },
  hintText: {
    color: '#FFD700',
    fontSize: 9,
    marginTop: 2,
    opacity: 0.8,
    textAlign: 'center',
  },
});