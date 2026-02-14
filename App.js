// App.js - WITH PROGRESS INDICATOR TABS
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
  
  // Get current progress (you'll need to add this to GameContext)
  const progress = getGameProgress?.() || {
    hasGrapes: false,
    hasBarrels: false,
    hasCrafted: false,
    hasUpgrades: false,
  };

  // Determine which tabs are unlocked/next
  const getTabStatus = (routeName) => {
    const index = flowOrder.indexOf(routeName);
    
    // First tab always active
    if (index === 0) return 'active';
    
    // Check if previous step is done
    const prevRoute = flowOrder[index - 1];
    let isPrevDone = false;
    
    switch(prevRoute) {
      case 'Vineyard':
        isPrevDone = progress.hasGrapes;
        break;
      case 'Cellar':
        isPrevDone = progress.hasBarrels;
        break;
      case 'Craft':
        isPrevDone = progress.hasCrafted;
        break;
    }
    
    if (!isPrevDone) return 'locked';
    if (index === state.index) return 'active';
    return 'available';
  };

  // Get arrow for flow direction
  const getArrow = (index) => {
    if (index < flowOrder.length - 1) {
      return '→';
    }
    return '';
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
          const status = getTabStatus(route.name);

          const onPress = () => {
            if (status !== 'locked') {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });

              if (!isFocused && !event.defaultPrevented) {
                navigation.navigate(route.name);
              }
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
                disabled={status === 'locked'}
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
                  
                  {/* Lock Indicator */}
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

      {/* Progress Message */}
      <View style={styles.progressMessage}>
        <Text style={styles.messageText}>
          {state.index === 0 && "🌱 Plant vines to start"}
          {state.index === 1 && "🛢️ Age barrels for profit"}
          {state.index === 2 && "🔬 Combine barrels for recipes"}
          {state.index === 3 && "⬆️ Upgrade your operation"}
        </Text>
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
  inactiveTab: {
    opacity: 0.7,
  },
  lockedTab: {
    opacity: 0.4,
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
  },
  messageText: {
    color: '#FFD700',
    fontSize: 11,
    fontWeight: '500',
  },
});