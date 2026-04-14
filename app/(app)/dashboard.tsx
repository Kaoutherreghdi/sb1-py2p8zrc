import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  RefreshControl, SafeAreaView
} from 'react-native';
import { router } from 'expo-router';
import {
  Shield, MapPin, Bell, Settings, Clock, Battery,
  ChevronRight, Radio, TriangleAlert
} from 'lucide-react-native';
import { useAuth } from '@/store/authStore';
import { useChild } from '@/store/childStore';
import { useAlerts } from '@/store/alertStore';
import MapComponent from '@/components/map/MapComponent';
import SOSButton from '@/components/map/SOSButton';
import StatusBadge from '@/components/ui/StatusBadge';
import AppCard from '@/components/ui/AppCard';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import { Colors, Typography, Spacing, Radius, Shadow } from '@/constants/theme';

function formatTime(dateString: string): string {
  return new Date(dateString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function DashboardScreen() {
  const { profile, signOut } = useAuth();
  const { children, selectedChild, selectChild, triggerSOS, refreshChildren, loading } = useChild();
  const { unreadCount } = useAlerts();
  const [refreshing, setRefreshing] = useState(false);
  const [sosLoading, setSosLoading] = useState(false);

  async function onRefresh() {
    setRefreshing(true);
    await refreshChildren();
    setRefreshing(false);
  }

  async function handleSOS() {
    if (!selectedChild) return;
    setSosLoading(true);
    await triggerSOS(selectedChild.id);
    setSosLoading(false);
  }

  if (loading && children.length === 0) {
    return <LoadingOverlay fullScreen message="Loading dashboard..." />;
  }

  const statusColor = selectedChild?.status === 'safe' ? Colors.safe
    : selectedChild?.status === 'danger' ? Colors.danger
    : Colors.sos;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topBar}>
        <View>
          <Text style={styles.greeting}>Good {getGreeting()}</Text>
          <Text style={styles.userName}>{profile?.full_name ?? 'Parent'}</Text>
        </View>
        <View style={styles.topBarActions}>
          <TouchableOpacity style={styles.iconBtn} onPress={() => router.push('/(app)/alerts')}>
            <Bell size={20} color={Colors.primary} strokeWidth={2} />
            {unreadCount > 0 && <View style={styles.dot} />}
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn} onPress={() => router.push('/(app)/settings')}>
            <Settings size={20} color={Colors.primary} strokeWidth={2} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.accent} />}
        showsVerticalScrollIndicator={false}
      >
        {children.length === 0 ? (
          <NoChildPlaceholder />
        ) : (
          <>
            {children.length > 1 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.childSelector}>
                {children.map((child) => (
                  <TouchableOpacity
                    key={child.id}
                    style={[styles.childChip, selectedChild?.id === child.id && styles.childChipActive]}
                    onPress={() => selectChild(child)}
                  >
                    <View style={[styles.childDot, { backgroundColor: child.status === 'safe' ? Colors.safe : Colors.danger }]} />
                    <Text style={[styles.childChipText, selectedChild?.id === child.id && styles.childChipTextActive]}>
                      {child.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}

            {selectedChild && (
              <>
                <View style={[styles.statusHeader, { borderColor: statusColor + '30' }]}>
                  <View style={styles.statusInfo}>
                    <Text style={styles.childName}>{selectedChild.name}</Text>
                    <StatusBadge status={selectedChild.status} size="md" />
                  </View>
                  <View style={styles.lastSeen}>
                    <Clock size={13} color={Colors.textMuted} />
                    <Text style={styles.lastSeenText}>
                      Updated {formatTime(selectedChild.last_updated)}
                    </Text>
                  </View>
                </View>

                <AppCard style={styles.mapCard} padding={0}>
                  <MapComponent
                    latitude={selectedChild.latitude}
                    longitude={selectedChild.longitude}
                    markers={[{ lat: selectedChild.latitude, lng: selectedChild.longitude, label: selectedChild.name, status: selectedChild.status }]}
                    height={220}
                    zoom={15}
                  />
                  <View style={styles.mapOverlay}>
                    <View style={styles.coordsBadge}>
                      <Radio size={11} color={Colors.accent} />
                      <Text style={styles.coordsText}>
                        {selectedChild.latitude.toFixed(4)}, {selectedChild.longitude.toFixed(4)}
                      </Text>
                    </View>
                  </View>
                </AppCard>

                <View style={styles.sosSection}>
                  <View style={styles.sosMeta}>
                    <Text style={styles.sosTitle}>Emergency SOS</Text>
                    <Text style={styles.sosSubtitle}>Tap to send an instant emergency alert</Text>
                  </View>
                  <SOSButton onTrigger={handleSOS} disabled={sosLoading} />
                </View>

                <View style={styles.quickActions}>
                  <Text style={styles.sectionTitle}>Quick Actions</Text>
                  <View style={styles.actionsGrid}>
                    <QuickAction
                      icon={<MapPin size={22} color={Colors.accent} />}
                      label="Live Tracking"
                      bg={Colors.mapBackground}
                      onPress={() => router.push('/(app)/tracking')}
                    />
                    <QuickAction
                      icon={<Bell size={22} color={Colors.warning} />}
                      label="Alerts"
                      bg={Colors.warningLight}
                      onPress={() => router.push('/(app)/alerts')}
                      badge={unreadCount}
                    />
                    <QuickAction
                      icon={<Shield size={22} color={Colors.safe} />}
                      label="Safe Zones"
                      bg={Colors.safeLight}
                      onPress={() => router.push('/(app)/geofencing')}
                    />
                    <QuickAction
                      icon={<Settings size={22} color={Colors.primary} />}
                      label="Settings"
                      bg={Colors.overlayLight}
                      onPress={() => router.push('/(app)/settings')}
                    />
                  </View>
                </View>
              </>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function QuickAction({ icon, label, bg, onPress, badge = 0 }: any) {
  return (
    <TouchableOpacity style={[styles.actionCard, { backgroundColor: bg }]} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.actionIconRow}>
        {icon}
        {badge > 0 && (
          <View style={styles.actionBadge}>
            <Text style={styles.actionBadgeText}>{badge}</Text>
          </View>
        )}
      </View>
      <Text style={styles.actionLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

function NoChildPlaceholder() {
  return (
    <AppCard style={styles.emptyCard}>
      <View style={styles.emptyIcon}>
        <Shield size={40} color={Colors.accent} strokeWidth={1.5} />
      </View>
      <Text style={styles.emptyTitle}>No children added yet</Text>
      <Text style={styles.emptyDesc}>Go to Settings to add a child and start monitoring their safety in real time.</Text>
      <TouchableOpacity style={styles.emptyBtn} onPress={() => router.push('/(app)/settings')}>
        <Text style={styles.emptyBtnText}>Go to Settings</Text>
        <ChevronRight size={16} color={Colors.accent} />
      </TouchableOpacity>
    </AppCard>
  );
}

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  greeting: { ...Typography.bodySmall, color: Colors.textMuted },
  userName: { ...Typography.headlineSmall, color: Colors.primary },
  topBarActions: { flexDirection: 'row', gap: Spacing.sm },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.danger,
    borderWidth: 1.5,
    borderColor: Colors.surface,
  },
  content: {
    padding: Spacing.xl,
    gap: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  childSelector: { marginBottom: -Spacing.sm },
  childChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
    marginRight: Spacing.sm,
  },
  childChipActive: { borderColor: Colors.primary, backgroundColor: Colors.overlayLight },
  childDot: { width: 8, height: 8, borderRadius: 4 },
  childChipText: { ...Typography.labelMedium, color: Colors.textSecondary },
  childChipTextActive: { color: Colors.primary },

  statusHeader: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    gap: Spacing.sm,
    ...Shadow.sm,
  },
  statusInfo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  childName: { ...Typography.headlineSmall, color: Colors.text },
  lastSeen: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  lastSeenText: { ...Typography.labelSmall, color: Colors.textMuted },

  mapCard: { overflow: 'hidden', borderRadius: Radius.lg, ...Shadow.md },
  mapOverlay: {
    position: 'absolute',
    bottom: Spacing.md,
    left: Spacing.md,
  },
  coordsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.full,
    ...Shadow.sm,
  },
  coordsText: { ...Typography.labelSmall, color: Colors.primary },

  sosSection: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    gap: Spacing.lg,
    borderWidth: 1.5,
    borderColor: Colors.sos + '30',
    ...Shadow.sm,
  },
  sosMeta: { flex: 1 },
  sosTitle: { ...Typography.titleLarge, color: Colors.text },
  sosSubtitle: { ...Typography.bodySmall, color: Colors.textMuted, marginTop: 2 },

  sectionTitle: { ...Typography.titleLarge, color: Colors.text, marginBottom: Spacing.md },
  quickActions: {},
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  actionCard: {
    width: '47%',
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  actionIconRow: { flexDirection: 'row', alignItems: 'center' },
  actionBadge: {
    marginLeft: Spacing.xs,
    backgroundColor: Colors.danger,
    borderRadius: Radius.full,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  actionBadgeText: { ...Typography.labelSmall, color: '#fff', fontSize: 10 },
  actionLabel: { ...Typography.titleMedium, color: Colors.text },

  emptyCard: { alignItems: 'center', padding: Spacing.xxxl, gap: Spacing.lg },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.mapBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: { ...Typography.headlineSmall, color: Colors.text, textAlign: 'center' },
  emptyDesc: { ...Typography.bodyMedium, color: Colors.textSecondary, textAlign: 'center', lineHeight: 22 },
  emptyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.sm,
  },
  emptyBtnText: { ...Typography.titleMedium, color: Colors.accent },
});
