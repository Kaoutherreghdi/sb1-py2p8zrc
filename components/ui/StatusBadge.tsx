import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Typography, Radius, Spacing } from '@/constants/theme';
import { ChildStatus } from '@/types';

interface StatusBadgeProps {
  status: ChildStatus;
  size?: 'sm' | 'md' | 'lg';
  showDot?: boolean;
}

const statusConfig: Record<ChildStatus, { label: string; bg: string; text: string; dot: string }> = {
  safe: { label: 'Safe', bg: Colors.safeLight, text: Colors.safeDark, dot: Colors.safe },
  danger: { label: 'Danger', bg: Colors.dangerLight, text: Colors.dangerDark, dot: Colors.danger },
  sos: { label: 'SOS Active', bg: Colors.sosLight, text: Colors.sos, dot: Colors.sos },
};

export default function StatusBadge({ status, size = 'md', showDot = true }: StatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <View style={[styles.base, styles[`size_${size}`], { backgroundColor: config.bg }]}>
      {showDot && (
        <View style={[styles.dot, styles[`dot_${size}`], { backgroundColor: config.dot }]} />
      )}
      <Text style={[styles.label, styles[`label_${size}`], { color: config.text }]}>
        {config.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.full,
    gap: Spacing.xs,
  },
  size_sm: { paddingHorizontal: Spacing.sm, paddingVertical: 3 },
  size_md: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs + 1 },
  size_lg: { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm },

  dot: { borderRadius: Radius.full },
  dot_sm: { width: 6, height: 6 },
  dot_md: { width: 8, height: 8 },
  dot_lg: { width: 10, height: 10 },

  label: { fontWeight: '600' },
  label_sm: { ...Typography.labelSmall },
  label_md: { ...Typography.labelMedium },
  label_lg: { ...Typography.labelLarge },
});
