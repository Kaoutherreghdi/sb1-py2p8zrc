import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { TriangleAlert, MapPin, CircleAlert, Check } from 'lucide-react-native';
import { Alert, AlertType } from '@/types';
import { Colors, Typography, Spacing, Radius, Shadow } from '@/constants/theme';

interface AlertItemProps {
  alert: Alert;
  onPress?: (alert: Alert) => void;
  onMarkRead?: (id: string) => void;
}

const alertConfig: Record<AlertType, { icon: typeof TriangleAlert; bg: string; iconColor: string; label: string }> = {
  sos: { icon: TriangleAlert, bg: Colors.sosLight, iconColor: Colors.sos, label: 'SOS Alert' },
  geofence: { icon: MapPin, bg: Colors.warningLight, iconColor: Colors.warning, label: 'Geofence Breach' },
  warning: { icon: CircleAlert, bg: Colors.dangerLight, iconColor: Colors.danger, label: 'Warning' },
};

function timeAgo(dateString: string): string {
  const now = new Date();
  const date = new Date(dateString);
  const diff = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export default function AlertItem({ alert, onPress, onMarkRead }: AlertItemProps) {
  const config = alertConfig[alert.type];
  const IconComponent = config.icon;

  return (
    <TouchableOpacity
      style={[styles.container, !alert.is_read && styles.unread]}
      onPress={() => onPress?.(alert)}
      activeOpacity={0.8}
    >
      <View style={[styles.iconContainer, { backgroundColor: config.bg }]}>
        <IconComponent color={config.iconColor} size={20} strokeWidth={2.5} />
      </View>

      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.type, { color: config.iconColor }]}>{config.label}</Text>
          <Text style={styles.time}>{timeAgo(alert.created_at)}</Text>
        </View>
        <Text style={styles.message} numberOfLines={2}>{alert.message}</Text>
        {alert.latitude && alert.longitude && (
          <View style={styles.locationRow}>
            <MapPin size={11} color={Colors.textMuted} />
            <Text style={styles.location}>
              {alert.latitude.toFixed(4)}, {alert.longitude.toFixed(4)}
            </Text>
          </View>
        )}
      </View>

      {!alert.is_read && (
        <TouchableOpacity style={styles.readButton} onPress={() => onMarkRead?.(alert.id)}>
          <Check size={14} color={Colors.safe} strokeWidth={2.5} />
        </TouchableOpacity>
      )}

      {!alert.is_read && <View style={styles.unreadDot} />}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: Spacing.lg,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    gap: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    ...Shadow.sm,
  },
  unread: {
    borderColor: Colors.accent,
    backgroundColor: '#F7FAFF',
  },
  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  content: { flex: 1, gap: 3 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  type: { ...Typography.titleMedium },
  time: { ...Typography.bodySmall, color: Colors.textMuted },
  message: { ...Typography.bodySmall, color: Colors.textSecondary, lineHeight: 18 },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 2,
  },
  location: { ...Typography.labelSmall, color: Colors.textMuted },
  readButton: {
    width: 28,
    height: 28,
    borderRadius: Radius.sm,
    backgroundColor: Colors.safeLight,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.accent,
    position: 'absolute',
    top: Spacing.md,
    right: Spacing.md,
  },
});
