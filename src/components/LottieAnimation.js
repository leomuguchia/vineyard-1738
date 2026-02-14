// src/components/LottieAnimation.js - Enhanced Version
import React, { useRef, useEffect } from 'react';
import { View, StyleSheet, Dimensions, Animated } from 'react-native';
import LottieView from 'lottie-react-native';

const { width, height } = Dimensions.get('window');

// Animation configurations
const animations = {
  plant: {
    file: require('../../assets/lottie/plant.json'),
    size: 120,
    position: 'button', // Appears near plant button
    duration: 800,
    scale: 0.8,
  },
  harvest: {
    file: require('../../assets/lottie/harvest.json'),
    size: 200,
    position: 'center',
    duration: 1000,
    scale: 1,
  },
  coins: {
    file: require('../../assets/lottie/coins.json'),
    size: 180,
    position: 'top',
    duration: 1500,
    scale: 0.9,
  },
  barrel: {
    file: require('../../assets/lottie/barrel.json'),
    size: 100,
    position: 'bottom',
    duration: 600,
    scale: 0.7,
  },
  upgrade: {
    file: require('../../assets/lottie/upgrade.json'),
    size: 150,
    position: 'center',
    duration: 800,
    scale: 1.2,
  },
};

export default function LottieAnimation({ 
  type, 
  visible = true,
  loop = false,
  onFinish,
  triggerPosition, // Optional: pass the { x, y } of the trigger
}) {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const config = animations[type];

  useEffect(() => {
    if (visible && config) {
      // Pop-in animation
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: config.scale || 1,
          useNativeDriver: true,
          tension: 50,
          friction: 3,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();

      // Auto hide after duration
      if (!loop) {
        const timer = setTimeout(() => {
          Animated.timing(opacityAnim, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }).start(() => onFinish?.());
        }, config.duration);
        return () => clearTimeout(timer);
      }
    }
  }, [visible]);

  if (!visible || !config) return null;

  // Position based on configuration
  const getPositionStyle = () => {
    switch(config.position) {
      case 'button':
        return {
          bottom: 100,
          right: 20,
        };
      case 'center':
        return {
          top: height / 2 - config.size / 2,
          left: width / 2 - config.size / 2,
        };
      case 'top':
        return {
          top: 100,
          alignSelf: 'center',
        };
      case 'bottom':
        return {
          bottom: 100,
          alignSelf: 'center',
        };
      default:
        return {
          top: height / 2 - config.size / 2,
          left: width / 2 - config.size / 2,
        };
    }
  };

  // If trigger position is provided, position near it
  const triggerStyle = triggerPosition ? {
    position: 'absolute',
    left: triggerPosition.x - config.size / 2,
    top: triggerPosition.y - config.size / 2,
  } : null;

  return (
    <Animated.View 
      style={[
        triggerStyle || styles.container,
        getPositionStyle(),
        {
          opacity: opacityAnim,
          transform: [{ scale: scaleAnim }],
          width: config.size,
          height: config.size,
        }
      ]}
      pointerEvents="none"
    >
      <LottieView
        source={config.file}
        autoPlay
        loop={loop}
        style={styles.animation}
        resizeMode="contain"
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    zIndex: 1000,
    pointerEvents: 'none',
  },
  animation: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
});