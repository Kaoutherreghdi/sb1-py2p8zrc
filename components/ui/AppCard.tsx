import React, { ReactNode } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { Colors, Radius, Shadow, Spacing } from '@/constants/theme';

interface AppCardProps {
  children: ReactNode;
  style?: ViewStyle;
  variant?: 'default' | 'elevated' | 'flat' | 'danger' | 'safe';
  padding?: number;
}

export default function AppCard({ children, style, variant = 'default', padding = Spacing.lg }: AppCardProps) {
  return (
    <View style={[styles.base, styles[`variant_${variant}`], { padding }, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: Radius.lg,
    backgroundColor: Colors.surface,
  },
  variant_default: {
    ...Shadow.sm,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  variant_elevated: {
    ...Shadow.md,
  },
  variant_flat: {
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  variant_danger: {
    backgroundColor: Colors.dangerLight,
    borderWidth: 1.5,
    borderColor: Colors.danger,
  },
  variant_safe: {
    backgroundColor: Colors.safeLight,
    borderWidth: 1.5,
    borderColor: Colors.safe,
  },
});
