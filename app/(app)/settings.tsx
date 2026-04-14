import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Modal, Alert, SafeAreaView, Switch
} from 'react-native';
import { User, ChevronRight, LogOut, Plus, Trash2, X, Bell, Shield, Info, CreditCard as Edit2, Smartphone } from 'lucide-react-native';
import { router } from 'expo-router';
import { useAuth } from '@/store/authStore';
import { useChild } from '@/store/childStore';
import AppButton from '@/components/ui/AppButton';
import StatusBadge from '@/components/ui/StatusBadge';
import { Colors, Typography, Spacing, Radius, Shadow } from '@/constants/theme';
import { Child } from '@/types';

export default function SettingsScreen() {
  const { profile, signOut } = useAuth();
  const { children, addChild, removeChild, loading } = useChild();
  const [showAddChild, setShowAddChild] = useState(false);
  const [childName, setChildName] = useState('');
  const [deviceId, setDeviceId] = useState('');
  const [addLoading, setAddLoading] = useState(false);
  const [addError, setAddError] = useState('');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [sosAlertsEnabled, setSosAlertsEnabled] = useState(true);
  const [geofenceAlertsEnabled, setGeofenceAlertsEnabled] = useState(true);

  async function handleAddChild() {
    if (!childName.trim()) { setAddError('Please enter a name'); return; }
    setAddError('');
    setAddLoading(true);
    const { error } = await addChild(childName.trim(), deviceId.trim() || undefined);
    setAddLoading(false);
    if (error) {
      setAddError(error);
    } else {
      setShowAddChild(false);
      setChildName('');
      setDeviceId('');
    }
  }

  async function handleRemoveChild(child: Child) {
    Alert.alert(
      'Remove Child',
      `Remove ${child.name} from your account? All tracking data will be deleted.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: () => removeChild(child.id) },
      ]
    );
  }

  async function handleSignOut() {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: async () => { await signOut(); router.replace('/(auth)/login'); } },
    ]);
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Settings</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {profile?.full_name?.charAt(0)?.toUpperCase() ?? 'P'}
            </Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{profile?.full_name ?? 'User'}</Text>
            <Text style={styles.profileEmail}>{profile?.email ?? ''}</Text>
            <View style={styles.roleBadge}>
              <Text style={styles.roleText}>{profile?.role ?? 'parent'}</Text>
            </View>
          </View>
        </View>

        <Section title="Children">
          <View style={styles.childrenList}>
            {children.map((child) => (
              <ChildRow key={child.id} child={child} onRemove={handleRemoveChild} />
            ))}

            <TouchableOpacity style={styles.addChildRow} onPress={() => setShowAddChild(true)}>
              <View style={styles.addChildIcon}>
                <Plus size={18} color={Colors.accent} strokeWidth={2.5} />
              </View>
              <Text style={styles.addChildText}>Add Child</Text>
            </TouchableOpacity>
          </View>
        </Section>

        <Section title="Notifications">
          <View style={styles.settingsList}>
            <SettingToggle
              icon={<Bell size={18} color={Colors.accent} />}
              label="Push Notifications"
              description="Receive all safety alerts"
              value={notificationsEnabled}
              onToggle={setNotificationsEnabled}
            />
            <View style={styles.divider} />
            <SettingToggle
              icon={<Shield size={18} color={Colors.sos} />}
              label="SOS Alerts"
              description="Instant notifications for SOS events"
              value={sosAlertsEnabled}
              onToggle={setSosAlertsEnabled}
            />
            <View style={styles.divider} />
            <SettingToggle
              icon={<Shield size={18} color={Colors.warning} />}
              label="Geofence Alerts"
              description="Alert when child exits safe zone"
              value={geofenceAlertsEnabled}
              onToggle={setGeofenceAlertsEnabled}
            />
          </View>
        </Section>

        <Section title="Account">
          <View style={styles.settingsList}>
            <SettingRow icon={<User size={18} color={Colors.primary} />} label="Edit Profile" />
            <View style={styles.divider} />
            <SettingRow icon={<Shield size={18} color={Colors.primary} />} label="Privacy & Security" />
            <View style={styles.divider} />
            <SettingRow icon={<Info size={18} color={Colors.primary} />} label="About Safe Distance" />
          </View>
        </Section>

        <View style={styles.appInfo}>
          <Text style={styles.appInfoText}>Safe Distance v1.0.0</Text>
          <Text style={styles.appInfoText}>Protecting what matters most</Text>
        </View>

        <AppButton
          label="Sign Out"
          variant="danger"
          onPress={handleSignOut}
          fullWidth
          size="lg"
          icon={<LogOut size={18} color={Colors.textInverse} />}
        />
      </ScrollView>

      <Modal visible={showAddChild} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowAddChild(false)}>
        <SafeAreaView style={styles.modal}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add Child</Text>
            <TouchableOpacity style={styles.closeBtn} onPress={() => { setShowAddChild(false); setChildName(''); setDeviceId(''); setAddError(''); }}>
              <X size={22} color={Colors.text} />
            </TouchableOpacity>
          </View>

          <View style={styles.modalContent}>
            {addError ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{addError}</Text>
              </View>
            ) : null}

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Child's Name</Text>
              <TextInput
                style={styles.textInput}
                value={childName}
                onChangeText={setChildName}
                placeholder="e.g., Emma, Jake"
                placeholderTextColor={Colors.textMuted}
                autoCapitalize="words"
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Device ID (optional)</Text>
              <TextInput
                style={styles.textInput}
                value={deviceId}
                onChangeText={setDeviceId}
                placeholder="Wearable device ID"
                placeholderTextColor={Colors.textMuted}
                autoCapitalize="none"
              />
              <Text style={styles.hint}>Leave blank if you'll configure the device later</Text>
            </View>

            <View style={styles.deviceInfo}>
              <Smartphone size={16} color={Colors.accent} />
              <Text style={styles.deviceInfoText}>
                The child's wearable device will automatically sync location data once paired with this account.
              </Text>
            </View>

            <AppButton
              label="Add Child"
              onPress={handleAddChild}
              loading={addLoading}
              fullWidth
              size="lg"
              style={{ marginTop: Spacing.sm }}
            />
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function ChildRow({ child, onRemove }: { child: Child; onRemove: (c: Child) => void }) {
  return (
    <View style={styles.childRow}>
      <View style={styles.childAvatar}>
        <Text style={styles.childAvatarText}>{child.name.charAt(0).toUpperCase()}</Text>
      </View>
      <View style={styles.childRowInfo}>
        <Text style={styles.childRowName}>{child.name}</Text>
        <StatusBadge status={child.status} size="sm" />
      </View>
      <TouchableOpacity style={styles.removeBtn} onPress={() => onRemove(child)}>
        <Trash2 size={16} color={Colors.danger} strokeWidth={2} />
      </TouchableOpacity>
    </View>
  );
}

function SettingToggle({ icon, label, description, value, onToggle }: { icon: React.ReactNode; label: string; description: string; value: boolean; onToggle: (v: boolean) => void }) {
  return (
    <View style={styles.settingRow}>
      <View style={styles.settingIcon}>{icon}</View>
      <View style={styles.settingInfo}>
        <Text style={styles.settingLabel}>{label}</Text>
        <Text style={styles.settingDesc}>{description}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: Colors.border, true: Colors.accent + '60' }}
        thumbColor={value ? Colors.accent : Colors.textMuted}
      />
    </View>
  );
}

function SettingRow({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <TouchableOpacity style={styles.settingRow} activeOpacity={0.7}>
      <View style={styles.settingIcon}>{icon}</View>
      <Text style={[styles.settingLabel, { flex: 1 }]}>{label}</Text>
      <ChevronRight size={18} color={Colors.textMuted} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  headerTitle: { ...Typography.headlineSmall, color: Colors.primary },

  content: { padding: Spacing.xl, gap: Spacing.xl, paddingBottom: Spacing.xxxl },

  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    ...Shadow.md,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { ...Typography.headlineMedium, color: Colors.textInverse },
  profileInfo: { flex: 1, gap: Spacing.xs },
  profileName: { ...Typography.titleLarge, color: Colors.text },
  profileEmail: { ...Typography.bodySmall, color: Colors.textMuted },
  roleBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.overlayLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.full,
    marginTop: 2,
  },
  roleText: { ...Typography.labelSmall, color: Colors.primary, textTransform: 'capitalize' },

  section: { gap: Spacing.md },
  sectionTitle: { ...Typography.titleMedium, color: Colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.8, paddingLeft: Spacing.xs },

  settingsList: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    ...Shadow.sm,
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  settingIcon: {
    width: 36,
    height: 36,
    borderRadius: Radius.sm,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingInfo: { flex: 1 },
  settingLabel: { ...Typography.titleMedium, color: Colors.text },
  settingDesc: { ...Typography.bodySmall, color: Colors.textMuted, marginTop: 1 },
  divider: { height: 1, backgroundColor: Colors.borderLight, marginLeft: Spacing.lg + 36 + Spacing.md },

  childrenList: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    ...Shadow.sm,
    overflow: 'hidden',
  },
  childRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    gap: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  childAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  childAvatarText: { ...Typography.titleMedium, color: Colors.textInverse },
  childRowInfo: { flex: 1, gap: Spacing.xs },
  childRowName: { ...Typography.titleMedium, color: Colors.text },
  removeBtn: {
    width: 34,
    height: 34,
    borderRadius: Radius.sm,
    backgroundColor: Colors.dangerLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addChildRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  addChildIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.mapBackground,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: Colors.accent,
    borderStyle: 'dashed',
  },
  addChildText: { ...Typography.titleMedium, color: Colors.accent },

  appInfo: { alignItems: 'center', gap: Spacing.xs },
  appInfoText: { ...Typography.bodySmall, color: Colors.textMuted },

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
  deviceInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
    backgroundColor: Colors.mapBackground,
    padding: Spacing.md,
    borderRadius: Radius.md,
  },
  deviceInfoText: { ...Typography.bodySmall, color: Colors.textSecondary, flex: 1, lineHeight: 18 },
});
