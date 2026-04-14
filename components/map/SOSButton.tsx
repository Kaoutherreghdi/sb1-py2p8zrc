import React, { useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated, Alert } from 'react-native';
import { TriangleAlert } from 'lucide-react-native';
import { Colors, Typography, Shadow, Spacing } from '@/constants/theme';

interface SOSButtonProps {
  onTrigger: () => Promise<void>;
  disabled?: boolean;
}

export default function SOSButton({ onTrigger, disabled = false }: SOSButtonProps) {
  const [loading, setLoading] = useState(false);
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.12, duration: 900, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, []);

  function handlePressIn() {
    Animated.spring(scaleAnim, { toValue: 0.94, useNativeDriver: true, speed: 20, bounciness: 6 }).start();
  }

  function handlePressOut() {
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, speed: 20, bounciness: 6 }).start();
  }

  async function handlePress() {
    if (disabled || loading) return;
    Alert.alert(
      'Trigger SOS?',
      'This will send an emergency alert to your parent/guardian with your current location.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Send SOS',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            await onTrigger();
            setLoading(false);
          },
        },
      ]
    );
  }

  return (
    <View style={styles.wrapper}>
      <Animated.View style={[styles.pulse, { transform: [{ scale: pulseAnim }] }]} />
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <TouchableOpacity
          style={[styles.button, (disabled || loading) && styles.disabled]}
          onPress={handlePress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          activeOpacity={0.9}
          disabled={disabled || loading}
        >
          <TriangleAlert color={Colors.textInverse} size={28} strokeWidth={2.5} />
          <Text style={styles.label}>{loading ? 'Sending...' : 'SOS'}</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 100,
    height: 100,
  },
  pulse: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.sos,
    opacity: 0.2,
  },
  button: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: Colors.sos,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    ...Shadow.lg,
    shadowColor: Colors.sos,
  },
  disabled: { opacity: 0.6 },
  label: {
    ...Typography.titleMedium,
    color: Colors.textInverse,
    letterSpacing: 1,
  },
});
