import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Modal, SafeAreaView, Alert, Switch
} from 'react-native';
import { Plus, Shield, Trash2, MapPin, ToggleLeft, X, Info } from 'lucide-react-native';
import { useChild } from '@/store/childStore';
import MapComponent from '@/components/map/MapComponent';
import AppButton from '@/components/ui/AppButton';
import AppCard from '@/components/ui/AppCard';
import { Geofence } from '@/types';
import { Colors, Typography, Spacing, Radius, Shadow } from '@/constants/theme';

export default function GeofencingScreen() {
  const { selectedChild, geofences, addGeofence, removeGeofence, toggleGeofence } = useChild();
  const [showAddModal, setShowAddModal] = useState(false);
  const [zoneName, setZoneName] = useState('');
  const [centerLat, setCenterLat] = useState('37.7749');
  const [centerLng, setCenterLng] = useState('-122.4194');
  const [radius, setRadius] = useState('200');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const childGeofences = geofences.filter(g => g.child_id === selectedChild?.id);
  const activeCount = childGeofences.filter(g => g.is_active).length;

  async function handleAddZone() {
    if (!selectedChild) return;
    if (!zoneName.trim()) { setError('Please enter a zone name'); return; }
    const lat = parseFloat(centerLat);
    const lng = parseFloat(centerLng);
    const r = parseInt(radius, 10);
    if (isNaN(lat) || isNaN(lng)) { setError('Invalid coordinates'); return; }
    if (isNaN(r) || r < 50 || r > 10000) { setError('Radius must be between 50 and 10000 meters'); return; }

    setError('');
    setLoading(true);
    const { error: addError } = await addGeofence(selectedChild.id, zoneName.trim(), lat, lng, r);
    setLoading(false);

    if (addError) {
      setError(addError);
    } else {
      setShowAddModal(false);
      resetForm();
    }
  }

  function resetForm() {
    setZoneName('');
    setCenterLat(selectedChild?.latitude.toString() ?? '37.7749');
    setCenterLng(selectedChild?.longitude.toString() ?? '-122.4194');
    setRadius('200');
    setError('');
  }

  function handleDelete(geofence: Geofence) {
    Alert.alert(
      'Delete Safe Zone',
      `Remove "${geofence.name}" from safe zones?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => removeGeofence(geofence.id) },
      ]
    );
  }

  function openModal() {
    if (selectedChild) {
      setCenterLat(selectedChild.latitude.toString());
      setCenterLng(selectedChild.longitude.toString());
    }
    setShowAddModal(true);
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Safe Zones</Text>
          {selectedChild && (
            <Text style={styles.headerSub}>
              {activeCount} active zone{activeCount !== 1 ? 's' : ''} for {selectedChild.name}
            </Text>
          )}
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={openModal} disabled={!selectedChild}>
          <Plus size={20} color={Colors.textInverse} strokeWidth={2.5} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {!selectedChild ? (
          <AppCard style={styles.emptyCard}>
            <Info size={32} color={Colors.textMuted} strokeWidth={1.5} />
            <Text style={styles.emptyTitle}>No child selected</Text>
            <Text style={styles.emptyDesc}>Add a child in Settings first to manage safe zones.</Text>
          </AppCard>
        ) : (
          <>
            {childGeofences.length > 0 && (
              <AppCard padding={0} style={{ overflow: 'hidden' }}>
                <MapComponent
                  latitude={selectedChild.latitude}
                  longitude={selectedChild.longitude}
                  markers={[{ lat: selectedChild.latitude, lng: selectedChild.longitude, label: selectedChild.name, status: selectedChild.status }]}
                  geofences={childGeofences}
                  height={220}
                  zoom={13}
                />
              </AppCard>
            )}

            {childGeofences.length === 0 ? (
              <AppCard style={styles.emptyCard}>
                <View style={styles.emptyIcon}>
                  <Shield size={36} color={Colors.accent} strokeWidth={1.5} />
                </View>
                <Text style={styles.emptyTitle}>No safe zones yet</Text>
                <Text style={styles.emptyDesc}>
                  Create geofenced safe zones to get instant alerts when {selectedChild.name} leaves a designated area.
                </Text>
                <AppButton label="Add Safe Zone" onPress={openModal} size="md" />
              </AppCard>
            ) : (
              <View>
                <Text style={styles.sectionTitle}>Your Safe Zones</Text>
                <View style={styles.zoneList}>
                  {childGeofences.map((zone) => (
                    <GeofenceItem
                      key={zone.id}
                      zone={zone}
                      onToggle={(id, val) => toggleGeofence(id, val)}
                      onDelete={handleDelete}
                    />
                  ))}
                </View>
              </View>
            )}

            <AppCard variant="flat" style={styles.infoCard}>
              <View style={styles.infoRow}>
                <Info size={16} color={Colors.accent} />
                <Text style={styles.infoText}>
                  When {selectedChild.name} exits an active safe zone, you will receive an instant push notification and a danger alert.
                </Text>
              </View>
            </AppCard>
          </>
        )}
      </ScrollView>

      <Modal visible={showAddModal} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowAddModal(false)}>
        <SafeAreaView style={styles.modal}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add Safe Zone</Text>
            <TouchableOpacity style={styles.closeBtn} onPress={() => { setShowAddModal(false); resetForm(); }}>
              <X size={22} color={Colors.text} />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.modalContent} keyboardShouldPersistTaps="handled">
            {error ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Zone Name</Text>
              <TextInput
                style={styles.textInput}
                value={zoneName}
                onChangeText={setZoneName}
                placeholder="e.g., Home, School, Park"
                placeholderTextColor={Colors.textMuted}
              />
            </View>

            <View style={styles.row}>
              <View style={[styles.fieldGroup, { flex: 1 }]}>
                <Text style={styles.label}>Latitude</Text>
                <TextInput
                  style={styles.textInput}
                  value={centerLat}
                  onChangeText={setCenterLat}
                  placeholder="37.7749"
                  placeholderTextColor={Colors.textMuted}
                  keyboardType="decimal-pad"
                />
              </View>
              <View style={[styles.fieldGroup, { flex: 1 }]}>
                <Text style={styles.label}>Longitude</Text>
                <TextInput
                  style={styles.textInput}
                  value={centerLng}
                  onChangeText={setCenterLng}
                  placeholder="-122.4194"
                  placeholderTextColor={Colors.textMuted}
                  keyboardType="decimal-pad"
                />
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Radius (meters)</Text>
              <TextInput
                style={styles.textInput}
                value={radius}
                onChangeText={setRadius}
                placeholder="200"
                placeholderTextColor={Colors.textMuted}
                keyboardType="number-pad"
              />
              <Text style={styles.hint}>Min: 50m — Max: 10,000m</Text>
            </View>

            <View style={styles.radiusPreview}>
              {[100, 200, 500, 1000].map((r) => (
                <TouchableOpacity
                  key={r}
                  style={[styles.radiusChip, radius === r.toString() && styles.radiusChipActive]}
                  onPress={() => setRadius(r.toString())}
                >
                  <Text style={[styles.radiusChipText, radius === r.toString() && styles.radiusChipTextActive]}>
                    {r}m
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <AppButton
              label="Create Safe Zone"
              onPress={handleAddZone}
              loading={loading}
              fullWidth
              size="lg"
              style={{ marginTop: Spacing.lg }}
            />
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

function GeofenceItem({ zone, onToggle, onDelete }: { zone: Geofence; onToggle: (id: string, val: boolean) => void; onDelete: (z: Geofence) => void }) {
  return (
    <View style={styles.zoneCard}>
      <View style={[styles.zoneIcon, { backgroundColor: zone.is_active ? Colors.mapBackground : Colors.background }]}>
        <Shield size={20} color={zone.is_active ? Colors.accent : Colors.textMuted} strokeWidth={2} />
      </View>
      <View style={styles.zoneInfo}>
        <Text style={styles.zoneName}>{zone.name}</Text>
        <View style={styles.zoneMeta}>
          <MapPin size={11} color={Colors.textMuted} />
          <Text style={styles.zoneCoords}>
            {zone.center_lat.toFixed(3)}, {zone.center_lng.toFixed(3)}
          </Text>
          <Text style={styles.zoneDot}>·</Text>
          <Text style={styles.zoneRadius}>{zone.radius}m radius</Text>
        </View>
      </View>
      <View style={styles.zoneActions}>
        <Switch
          value={zone.is_active}
          onValueChange={(val) => onToggle(zone.id, val)}
          trackColor={{ false: Colors.border, true: Colors.accent + '60' }}
          thumbColor={zone.is_active ? Colors.accent : Colors.textMuted}
          style={{ transform: [{ scaleX: 0.85 }, { scaleY: 0.85 }] }}
        />
        <TouchableOpacity onPress={() => onDelete(zone)} style={styles.deleteBtn}>
          <Trash2 size={16} color={Colors.danger} strokeWidth={2} />
        </TouchableOpacity>
      </View>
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
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.sm,
  },

  content: { padding: Spacing.xl, gap: Spacing.lg, paddingBottom: Spacing.xxl },
  sectionTitle: { ...Typography.titleLarge, color: Colors.text, marginBottom: Spacing.md },

  emptyCard: { alignItems: 'center', padding: Spacing.xxxl, gap: Spacing.lg },
  emptyIcon: { width: 72, height: 72, borderRadius: 36, backgroundColor: Colors.mapBackground, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { ...Typography.headlineSmall, color: Colors.text, textAlign: 'center' },
  emptyDesc: { ...Typography.bodyMedium, color: Colors.textSecondary, textAlign: 'center', lineHeight: 22 },

  zoneList: { gap: Spacing.md },
  zoneCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    gap: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    ...Shadow.sm,
  },
  zoneIcon: { width: 42, height: 42, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
  zoneInfo: { flex: 1 },
  zoneName: { ...Typography.titleMedium, color: Colors.text },
  zoneMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  zoneCoords: { ...Typography.labelSmall, color: Colors.textMuted },
  zoneDot: { ...Typography.labelSmall, color: Colors.textMuted },
  zoneRadius: { ...Typography.labelSmall, color: Colors.accent },
  zoneActions: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  deleteBtn: { width: 32, height: 32, borderRadius: Radius.sm, backgroundColor: Colors.dangerLight, alignItems: 'center', justifyContent: 'center' },

  infoCard: { borderRadius: Radius.lg },
  infoRow: { flexDirection: 'row', gap: Spacing.md, alignItems: 'flex-start' },
  infoText: { ...Typography.bodySmall, color: Colors.textSecondary, flex: 1, lineHeight: 18 },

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
  errorBox: {
    backgroundColor: Colors.dangerLight,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: Colors.danger,
  },
  errorText: { ...Typography.bodySmall, color: Colors.dangerDark },
  fieldGroup: { gap: Spacing.sm },
  row: { flexDirection: 'row', gap: Spacing.md },
  label: { ...Typography.labelLarge, color: Colors.text },
  textInput: {
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md - 2,
    ...Typography.bodyMedium,
    color: Colors.text,
    backgroundColor: Colors.surface,
    outlineStyle: 'none',
  } as any,
  hint: { ...Typography.labelSmall, color: Colors.textMuted },
  radiusPreview: { flexDirection: 'row', gap: Spacing.sm, flexWrap: 'wrap' },
  radiusChip: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  radiusChipActive: { borderColor: Colors.primary, backgroundColor: Colors.overlayLight },
  radiusChipText: { ...Typography.labelMedium, color: Colors.textSecondary },
  radiusChipTextActive: { color: Colors.primary },
});
