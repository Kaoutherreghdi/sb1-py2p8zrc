import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  RefreshControl, SafeAreaView
} from 'react-native';
import { MapPin, Clock, Navigation, TrendingUp, Activity } from 'lucide-react-native';
import { useChild } from '@/store/childStore';
import { useAuth } from '@/store/authStore';
import { supabase } from '@/lib/supabase';
import MapComponent from '@/components/map/MapComponent';
import StatusBadge from '@/components/ui/StatusBadge';
import AppCard from '@/components/ui/AppCard';
import { LocationPoint } from '@/types';
import { Colors, Typography, Spacing, Radius, Shadow } from '@/constants/theme';

export default function TrackingScreen() {
  const { user } = useAuth();
  const { selectedChild, children, selectChild } = useChild();
  const [routePoints, setRoutePoints] = useState<{ lat: number; lng: number }[]>([]);
  const [locationHistory, setLocationHistory] = useState<LocationPoint[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const fetchHistory = useCallback(async () => {
    if (!selectedChild || !user) return;
    setLoading(true);
    const { data } = await supabase
      .from('location_history')
      .select('*')
      .eq('child_id', selectedChild.id)
      .order('recorded_at', { ascending: false })
      .limit(50);

    if (data) {
      const hist = data as LocationPoint[];
      setLocationHistory(hist);
      setRoutePoints(hist.map(p => ({ lat: p.latitude, lng: p.longitude })).reverse());
    }
    setLoading(false);
  }, [selectedChild, user]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  useEffect(() => {
    if (!selectedChild || !user) return;
    const sub = supabase
      .channel('location-live')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'location_history',
        filter: `child_id=eq.${selectedChild.id}`,
      }, (payload) => {
        const newPoint = payload.new as LocationPoint;
        setLocationHistory(prev => [newPoint, ...prev.slice(0, 49)]);
        setRoutePoints(prev => [...prev, { lat: newPoint.latitude, lng: newPoint.longitude }]);
      })
      .subscribe();

    return () => { supabase.removeChannel(sub); };
  }, [selectedChild, user]);

  async function onRefresh() {
    setRefreshing(true);
    await fetchHistory();
    setRefreshing(false);
  }

  if (!selectedChild) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Live Tracking</Text>
        </View>
        <View style={styles.empty}>
          <Navigation size={48} color={Colors.textMuted} strokeWidth={1.5} />
          <Text style={styles.emptyTitle}>No child selected</Text>
          <Text style={styles.emptyDesc}>Add a child in Settings to start tracking</Text>
        </View>
      </SafeAreaView>
    );
  }

  const totalPoints = locationHistory.length;
  const lastLocation = locationHistory[0];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Live Tracking</Text>
          <Text style={styles.headerSub}>{selectedChild.name}</Text>
        </View>
        <StatusBadge status={selectedChild.status} size="sm" />
      </View>

      {children.length > 1 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.childPicker} contentContainerStyle={styles.childPickerContent}>
          {children.map((c) => (
            <TouchableOpacity
              key={c.id}
              style={[styles.childChip, selectedChild.id === c.id && styles.childChipActive]}
              onPress={() => selectChild(c)}
            >
              <Text style={[styles.chipText, selectedChild.id === c.id && styles.chipTextActive]}>{c.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.accent} />}
        showsVerticalScrollIndicator={false}
      >
        <AppCard padding={0} style={styles.mapCard}>
          <MapComponent
            latitude={selectedChild.latitude}
            longitude={selectedChild.longitude}
            markers={[{ lat: selectedChild.latitude, lng: selectedChild.longitude, label: selectedChild.name, status: selectedChild.status }]}
            routePoints={routePoints}
            height={320}
            zoom={14}
          />
          <View style={styles.liveChip}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
        </AppCard>

        <View style={styles.statsRow}>
          <StatCard icon={<MapPin size={18} color={Colors.accent} />} label="Location Points" value={totalPoints.toString()} />
          <StatCard icon={<Activity size={18} color={Colors.safe} />} label="Status" value={selectedChild.status.toUpperCase()} />
          <StatCard
            icon={<Clock size={18} color={Colors.warning} />}
            label="Last Update"
            value={new Date(selectedChild.last_updated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          />
        </View>

        <View style={styles.coordsCard}>
          <View style={styles.coordRow}>
            <Text style={styles.coordLabel}>Latitude</Text>
            <Text style={styles.coordValue}>{selectedChild.latitude.toFixed(6)}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.coordRow}>
            <Text style={styles.coordLabel}>Longitude</Text>
            <Text style={styles.coordValue}>{selectedChild.longitude.toFixed(6)}</Text>
          </View>
        </View>

        {locationHistory.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>Location History</Text>
            <View style={styles.historyList}>
              {locationHistory.slice(0, 10).map((point, i) => (
                <View key={point.id} style={styles.historyItem}>
                  <View style={styles.historyTimeline}>
                    <View style={[styles.historyDot, i === 0 && styles.historyDotActive]} />
                    {i < locationHistory.length - 1 && <View style={styles.historyLine} />}
                  </View>
                  <View style={styles.historyContent}>
                    <Text style={styles.historyCoords}>
                      {point.latitude.toFixed(5)}, {point.longitude.toFixed(5)}
                    </Text>
                    <Text style={styles.historyTime}>
                      {new Date(point.recorded_at).toLocaleTimeString()}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <View style={styles.statCard}>
      {icon}
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  headerTitle: { ...Typography.headlineSmall, color: Colors.primary },
  headerSub: { ...Typography.bodySmall, color: Colors.textMuted },

  childPicker: { backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.borderLight },
  childPickerContent: { paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md, gap: Spacing.sm },
  childChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm - 2,
    borderRadius: Radius.full,
    backgroundColor: Colors.background,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  childChipActive: { borderColor: Colors.primary, backgroundColor: Colors.overlayLight },
  chipText: { ...Typography.labelMedium, color: Colors.textSecondary },
  chipTextActive: { color: Colors.primary },

  content: { padding: Spacing.xl, gap: Spacing.lg, paddingBottom: Spacing.xxl },
  mapCard: { borderRadius: Radius.lg, overflow: 'hidden', ...Shadow.md },
  liveChip: {
    position: 'absolute',
    top: Spacing.md,
    right: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.danger,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#fff' },
  liveText: { ...Typography.labelSmall, color: '#fff', fontWeight: '700', letterSpacing: 1 },

  statsRow: { flexDirection: 'row', gap: Spacing.md },
  statCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    alignItems: 'center',
    gap: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    ...Shadow.sm,
  },
  statValue: { ...Typography.titleMedium, color: Colors.text, textAlign: 'center' },
  statLabel: { ...Typography.labelSmall, color: Colors.textMuted, textAlign: 'center' },

  coordsCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    ...Shadow.sm,
  },
  coordRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: Spacing.sm },
  coordLabel: { ...Typography.bodyMedium, color: Colors.textSecondary },
  coordValue: { ...Typography.titleMedium, color: Colors.primary, fontVariant: ['tabular-nums'] as any },
  divider: { height: 1, backgroundColor: Colors.borderLight },

  sectionTitle: { ...Typography.titleLarge, color: Colors.text, marginBottom: Spacing.md },
  historyList: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    ...Shadow.sm,
  },
  historyItem: {
    flexDirection: 'row',
    gap: Spacing.md,
    paddingBottom: Spacing.md,
  },
  historyTimeline: { alignItems: 'center', width: 16 },
  historyDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.textMuted, marginTop: 4 },
  historyDotActive: { backgroundColor: Colors.safe, width: 12, height: 12, borderRadius: 6 },
  historyLine: { flex: 1, width: 1.5, backgroundColor: Colors.borderLight, marginTop: 4 },
  historyContent: { flex: 1 },
  historyCoords: { ...Typography.bodySmall, color: Colors.text, fontVariant: ['tabular-nums'] as any },
  historyTime: { ...Typography.labelSmall, color: Colors.textMuted, marginTop: 2 },

  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.lg, padding: Spacing.xxl },
  emptyTitle: { ...Typography.headlineSmall, color: Colors.text },
  emptyDesc: { ...Typography.bodyMedium, color: Colors.textSecondary, textAlign: 'center' },
});
