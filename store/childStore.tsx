import React, { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { Child, Geofence } from '@/types';
import { useAuth } from './authStore';

interface ChildContextType {
  children: Child[];
  selectedChild: Child | null;
  geofences: Geofence[];
  loading: boolean;
  selectChild: (child: Child) => void;
  addChild: (name: string, deviceId?: string) => Promise<{ error: string | null }>;
  removeChild: (childId: string) => Promise<void>;
  updateChildLocation: (childId: string, lat: number, lng: number) => Promise<void>;
  addGeofence: (childId: string, name: string, lat: number, lng: number, radius: number) => Promise<{ error: string | null }>;
  removeGeofence: (geofenceId: string) => Promise<void>;
  toggleGeofence: (geofenceId: string, isActive: boolean) => Promise<void>;
  triggerSOS: (childId: string) => Promise<{ error: string | null }>;
  refreshChildren: () => Promise<void>;
}

const ChildContext = createContext<ChildContextType | null>(null);

export function ChildProvider({ children: childrenProp }: { children: ReactNode }) {
  const { user } = useAuth();
  const [children, setChildren] = useState<Child[]>([]);
  const [selectedChild, setSelectedChild] = useState<Child | null>(null);
  const [geofences, setGeofences] = useState<Geofence[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchChildren = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data } = await supabase
      .from('children')
      .select('*')
      .eq('parent_id', user.id)
      .order('created_at', { ascending: true });

    if (data) {
      setChildren(data as Child[]);
      if (data.length > 0 && !selectedChild) {
        setSelectedChild(data[0] as Child);
      }
    }
    setLoading(false);
  }, [user]);

  const fetchGeofences = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('geofences')
      .select('*')
      .eq('parent_id', user.id);
    if (data) setGeofences(data as Geofence[]);
  }, [user]);

  useEffect(() => {
    if (!user) return;
    fetchChildren();
    fetchGeofences();

    const sub = supabase
      .channel('children-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'children', filter: `parent_id=eq.${user.id}` }, (payload) => {
        if (payload.eventType === 'UPDATE') {
          const updated = payload.new as Child;
          setChildren(prev => prev.map(c => c.id === updated.id ? updated : c));
          setSelectedChild(prev => prev?.id === updated.id ? updated : prev);
        } else if (payload.eventType === 'INSERT') {
          setChildren(prev => [...prev, payload.new as Child]);
        } else if (payload.eventType === 'DELETE') {
          setChildren(prev => prev.filter(c => c.id !== payload.old.id));
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(sub); };
  }, [user, fetchChildren, fetchGeofences]);

  function selectChild(child: Child) {
    setSelectedChild(child);
  }

  async function addChild(name: string, deviceId?: string) {
    if (!user) return { error: 'Not authenticated' };
    const { error } = await supabase.from('children').insert({
      parent_id: user.id,
      name,
      device_id: deviceId ?? null,
      latitude: 37.7749,
      longitude: -122.4194,
      status: 'safe',
    });
    if (!error) await fetchChildren();
    return { error: error?.message ?? null };
  }

  async function removeChild(childId: string) {
    await supabase.from('children').delete().eq('id', childId);
    setChildren(prev => prev.filter(c => c.id !== childId));
    if (selectedChild?.id === childId) setSelectedChild(null);
  }

  async function updateChildLocation(childId: string, lat: number, lng: number) {
    if (!user) return;
    await supabase.from('children').update({ latitude: lat, longitude: lng, last_updated: new Date().toISOString() }).eq('id', childId);
    await supabase.from('location_history').insert({ child_id: childId, parent_id: user.id, latitude: lat, longitude: lng });
  }

  async function addGeofence(childId: string, name: string, lat: number, lng: number, radius: number) {
    if (!user) return { error: 'Not authenticated' };
    const { error } = await supabase.from('geofences').insert({
      child_id: childId,
      parent_id: user.id,
      name,
      center_lat: lat,
      center_lng: lng,
      radius,
      is_active: true,
    });
    if (!error) await fetchGeofences();
    return { error: error?.message ?? null };
  }

  async function removeGeofence(geofenceId: string) {
    await supabase.from('geofences').delete().eq('id', geofenceId);
    setGeofences(prev => prev.filter(g => g.id !== geofenceId));
  }

  async function toggleGeofence(geofenceId: string, isActive: boolean) {
    await supabase.from('geofences').update({ is_active: isActive }).eq('id', geofenceId);
    setGeofences(prev => prev.map(g => g.id === geofenceId ? { ...g, is_active: isActive } : g));
  }

  async function triggerSOS(childId: string) {
    if (!user) return { error: 'Not authenticated' };
    const child = children.find(c => c.id === childId);
    if (!child) return { error: 'Child not found' };

    const { error: statusError } = await supabase.from('children').update({ status: 'sos', last_updated: new Date().toISOString() }).eq('id', childId);
    const { error: alertError } = await supabase.from('alerts').insert({
      child_id: childId,
      parent_id: user.id,
      type: 'sos',
      latitude: child.latitude,
      longitude: child.longitude,
      message: `SOS triggered by ${child.name}`,
    });

    return { error: statusError?.message ?? alertError?.message ?? null };
  }

  async function refreshChildren() {
    await fetchChildren();
  }

  return (
    <ChildContext.Provider value={{
      children,
      selectedChild,
      geofences,
      loading,
      selectChild,
      addChild,
      removeChild,
      updateChildLocation,
      addGeofence,
      removeGeofence,
      toggleGeofence,
      triggerSOS,
      refreshChildren,
    }}>
      {childrenProp}
    </ChildContext.Provider>
  );
}

export function useChild() {
  const ctx = useContext(ChildContext);
  if (!ctx) throw new Error('useChild must be used within ChildProvider');
  return ctx;
}
