import React, { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { Alert } from '@/types';
import { useAuth } from './authStore';

interface AlertContextType {
  alerts: Alert[];
  unreadCount: number;
  loading: boolean;
  markAsRead: (alertId: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteAlert: (alertId: string) => Promise<void>;
  refreshAlerts: () => Promise<void>;
}

const AlertContext = createContext<AlertContextType | null>(null);

export function AlertProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchAlerts = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data } = await supabase
      .from('alerts')
      .select('*')
      .eq('parent_id', user.id)
      .order('created_at', { ascending: false })
      .limit(100);

    if (data) setAlerts(data as Alert[]);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    if (!user) return;
    fetchAlerts();

    const sub = supabase
      .channel('alerts-realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'alerts', filter: `parent_id=eq.${user.id}` }, (payload) => {
        setAlerts(prev => [payload.new as Alert, ...prev]);
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'alerts', filter: `parent_id=eq.${user.id}` }, (payload) => {
        setAlerts(prev => prev.map(a => a.id === (payload.new as Alert).id ? payload.new as Alert : a));
      })
      .subscribe();

    return () => { supabase.removeChannel(sub); };
  }, [user, fetchAlerts]);

  const unreadCount = alerts.filter(a => !a.is_read).length;

  async function markAsRead(alertId: string) {
    await supabase.from('alerts').update({ is_read: true }).eq('id', alertId);
    setAlerts(prev => prev.map(a => a.id === alertId ? { ...a, is_read: true } : a));
  }

  async function markAllAsRead() {
    if (!user) return;
    await supabase.from('alerts').update({ is_read: true }).eq('parent_id', user.id).eq('is_read', false);
    setAlerts(prev => prev.map(a => ({ ...a, is_read: true })));
  }

  async function deleteAlert(alertId: string) {
    await supabase.from('alerts').delete().eq('id', alertId);
    setAlerts(prev => prev.filter(a => a.id !== alertId));
  }

  async function refreshAlerts() {
    await fetchAlerts();
  }

  return (
    <AlertContext.Provider value={{ alerts, unreadCount, loading, markAsRead, markAllAsRead, deleteAlert, refreshAlerts }}>
      {children}
    </AlertContext.Provider>
  );
}

export function useAlerts() {
  const ctx = useContext(AlertContext);
  if (!ctx) throw new Error('useAlerts must be used within AlertProvider');
  return ctx;
}
