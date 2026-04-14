import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  SafeAreaView, RefreshControl, Modal
} from 'react-native';
import { Bell, Check, ListFilter as Filter, X, MapPin } from 'lucide-react-native';
import { useAlerts } from '@/store/alertStore';
import { useChild } from '@/store/childStore';
import AlertItem from '@/components/alerts/AlertItem';
import MapComponent from '@/components/map/MapComponent';
import AppButton from '@/components/ui/AppButton';
import { Alert, AlertType } from '@/types';
import { Colors, Typography, Spacing, Radius, Shadow } from '@/constants/theme';

type FilterType = 'all' | AlertType;

const filterLabels: Record<FilterType, string> = {
  all: 'All',
  sos: 'SOS',
  geofence: 'Geofence',
  warning: 'Warning',
};

export default function AlertsScreen() {
  const { alerts, unreadCount, loading, markAsRead, markAllAsRead, deleteAlert, refreshAlerts } = useAlerts();
  const { children } = useChild();
  const [filter, setFilter] = useState<FilterType>('all');
  const [refreshing, setRefreshing] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);

  async function onRefresh() {
    setRefreshing(true);
    await refreshAlerts();
    setRefreshing(false);
  }

  const filtered = filter === 'all' ? alerts : alerts.filter(a => a.type === filter);

  function getChildName(childId: string): string {
    return children.find(c => c.id === childId)?.name ?? 'Unknown';
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Alerts</Text>
          {unreadCount > 0 && (
            <Text style={styles.unreadLabel}>{unreadCount} unread</Text>
          )}
        </View>
        {unreadCount > 0 && (
          <TouchableOpacity style={styles.markAllBtn} onPress={markAllAsRead}>
            <Check size={14} color={Colors.safe} strokeWidth={2.5} />
            <Text style={styles.markAllText}>Mark all read</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.filterBar}>
        {(Object.keys(filterLabels) as FilterType[]).map((f) => {
          const count = f === 'all' ? alerts.length : alerts.filter(a => a.type === f).length;
          return (
            <TouchableOpacity
              key={f}
              style={[styles.filterChip, filter === f && styles.filterChipActive]}
              onPress={() => setFilter(f)}
            >
              <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
                {filterLabels[f]}
              </Text>
              {count > 0 && (
                <View style={[styles.filterCount, filter === f && styles.filterCountActive]}>
                  <Text style={[styles.filterCountText, filter === f && styles.filterCountTextActive]}>
                    {count}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.accent} />}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        renderItem={({ item }) => (
          <AlertItem
            alert={item}
            onPress={setSelectedAlert}
            onMarkRead={markAsRead}
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Bell size={40} color={Colors.textMuted} strokeWidth={1.5} />
            </View>
            <Text style={styles.emptyTitle}>
              {loading ? 'Loading alerts...' : 'No alerts yet'}
            </Text>
            <Text style={styles.emptyDesc}>
              {loading ? '' : 'When safety events occur, they will appear here'}
            </Text>
          </View>
        }
      />

      <Modal visible={!!selectedAlert} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setSelectedAlert(null)}>
        {selectedAlert && (
          <SafeAreaView style={styles.modal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Alert Details</Text>
              <TouchableOpacity style={styles.closeBtn} onPress={() => setSelectedAlert(null)}>
                <X size={22} color={Colors.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalContent}>
              <View style={styles.alertDetailRow}>
                <View style={styles.alertDetailItem}>
                  <Text style={styles.detailLabel}>Child</Text>
                  <Text style={styles.detailValue}>{getChildName(selectedAlert.child_id)}</Text>
                </View>
                <View style={styles.alertDetailItem}>
                  <Text style={styles.detailLabel}>Type</Text>
                  <Text style={[styles.detailValue, styles.typeValue, { textTransform: 'capitalize' }]}>{selectedAlert.type}</Text>
                </View>
              </View>

              <View style={styles.alertDetailItem}>
                <Text style={styles.detailLabel}>Message</Text>
                <Text style={styles.detailValue}>{selectedAlert.message}</Text>
              </View>

              <View style={styles.alertDetailItem}>
                <Text style={styles.detailLabel}>Time</Text>
                <Text style={styles.detailValue}>{new Date(selectedAlert.created_at).toLocaleString()}</Text>
              </View>

              {selectedAlert.latitude && selectedAlert.longitude && (
                <>
                  <View style={styles.alertDetailRow}>
                    <View style={styles.alertDetailItem}>
                      <Text style={styles.detailLabel}>Latitude</Text>
                      <Text style={styles.detailValue}>{selectedAlert.latitude.toFixed(6)}</Text>
                    </View>
                    <View style={styles.alertDetailItem}>
                      <Text style={styles.detailLabel}>Longitude</Text>
                      <Text style={styles.detailValue}>{selectedAlert.longitude.toFixed(6)}</Text>
                    </View>
                  </View>

                  <View style={styles.mapContainer}>
                    <MapComponent
                      latitude={selectedAlert.latitude}
                      longitude={selectedAlert.longitude}
                      markers={[{ lat: selectedAlert.latitude, lng: selectedAlert.longitude, label: getChildName(selectedAlert.child_id), status: selectedAlert.type === 'sos' ? 'sos' : 'danger' }]}
                      height={240}
                      zoom={15}
                    />
                  </View>
                </>
              )}

              <View style={styles.modalActions}>
                {!selectedAlert.is_read && (
                  <AppButton
                    label="Mark as Read"
                    variant="secondary"
                    onPress={async () => { await markAsRead(selectedAlert.id); setSelectedAlert(null); }}
                    fullWidth
                  />
                )}
                <AppButton
                  label="Delete Alert"
                  variant="danger"
                  onPress={async () => { await deleteAlert(selectedAlert.id); setSelectedAlert(null); }}
                  fullWidth
                />
              </View>
            </View>
          </SafeAreaView>
        )}
      </Modal>
    </SafeAreaView>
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
  unreadLabel: { ...Typography.bodySmall, color: Colors.danger },
  markAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.safeLight,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
  },
  markAllText: { ...Typography.labelMedium, color: Colors.safeDark },

  filterBar: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm - 2,
    borderRadius: Radius.full,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
  },
  filterChipActive: { borderColor: Colors.primary, backgroundColor: Colors.overlayLight },
  filterText: { ...Typography.labelMedium, color: Colors.textSecondary },
  filterTextActive: { color: Colors.primary },
  filterCount: {
    backgroundColor: Colors.border,
    borderRadius: Radius.full,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  filterCountActive: { backgroundColor: Colors.primary },
  filterCountText: { fontSize: 10, fontWeight: '700', color: Colors.textSecondary },
  filterCountTextActive: { color: '#fff' },

  list: { padding: Spacing.xl, gap: Spacing.md, paddingBottom: Spacing.xxl },
  separator: { height: 0 },

  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: Spacing.xxxl, gap: Spacing.lg, padding: Spacing.xxl },
  emptyIcon: { width: 80, height: 80, borderRadius: 40, backgroundColor: Colors.surfaceElevated, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { ...Typography.headlineSmall, color: Colors.text, textAlign: 'center' },
  emptyDesc: { ...Typography.bodyMedium, color: Colors.textSecondary, textAlign: 'center' },

  modal: { flex: 1, backgroundColor: Colors.background },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  modalTitle: { ...Typography.headlineSmall, color: Colors.text },
  closeBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center' },
  modalContent: { padding: Spacing.xl, gap: Spacing.lg },

  alertDetailRow: { flexDirection: 'row', gap: Spacing.lg },
  alertDetailItem: { flex: 1, gap: Spacing.xs },
  detailLabel: { ...Typography.labelMedium, color: Colors.textMuted },
  detailValue: { ...Typography.bodyMedium, color: Colors.text },
  typeValue: { textTransform: 'capitalize', color: Colors.primary, fontWeight: '600' },

  mapContainer: { borderRadius: Radius.lg, overflow: 'hidden', ...Shadow.md },
  modalActions: { gap: Spacing.md },
});
