import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { Shield } from 'lucide-react-native';
import { Colors, Typography, Spacing } from '@/constants/theme';

interface SplashScreenProps {
  onFinish: () => void;
}

export default function SplashScreen({ onFinish }: SplashScreenProps) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.7)).current;
  const textFade = useRef(new Animated.Value(0)).current;
  const taglineFade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1, speed: 6, bounciness: 10, useNativeDriver: true }),
      ]),
      Animated.timing(textFade, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.timing(taglineFade, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start(() => {
      setTimeout(onFinish, 800);
    });
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.background}>
        {[80, 160, 240, 320].map((size, i) => (
          <View key={i} style={[styles.ring, { width: size, height: size, borderRadius: size / 2, opacity: 0.06 - i * 0.01 }]} />
        ))}
      </View>

      <View style={styles.content}>
        <Animated.View style={[styles.iconWrapper, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
          <View style={styles.iconOuter}>
            <View style={styles.iconInner}>
              <Shield color={Colors.textInverse} size={48} strokeWidth={1.8} />
            </View>
          </View>
        </Animated.View>

        <Animated.Text style={[styles.appName, { opacity: textFade }]}>
          Safe Distance
        </Animated.Text>

        <Animated.Text style={[styles.tagline, { opacity: taglineFade }]}>
          Protecting what matters most
        </Animated.Text>
      </View>

      <Animated.Text style={[styles.version, { opacity: taglineFade }]}>v1.0.0</Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  background: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    backgroundColor: Colors.textInverse,
  },
  content: {
    alignItems: 'center',
    gap: Spacing.lg,
  },
  iconWrapper: {
    marginBottom: Spacing.sm,
  },
  iconOuter: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconInner: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  appName: {
    ...Typography.displayLarge,
    color: Colors.textInverse,
    letterSpacing: -0.5,
  },
  tagline: {
    ...Typography.bodyLarge,
    color: 'rgba(255,255,255,0.65)',
    letterSpacing: 0.3,
  },
  version: {
    position: 'absolute',
    bottom: Spacing.xxl,
    ...Typography.bodySmall,
    color: 'rgba(255,255,255,0.3)',
  },
});
