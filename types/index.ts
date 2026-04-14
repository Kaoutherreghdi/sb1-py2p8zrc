export type UserRole = 'parent' | 'guardian';
export type ChildStatus = 'safe' | 'danger' | 'sos';
export type AlertType = 'sos' | 'geofence' | 'warning';

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  avatar_url?: string;
  fcm_token?: string;
  created_at: string;
}

export interface Child {
  id: string;
  parent_id: string;
  name: string;
  device_id?: string;
  latitude: number;
  longitude: number;
  status: ChildStatus;
  last_updated: string;
  created_at: string;
}

export interface Geofence {
  id: string;
  child_id: string;
  parent_id: string;
  name: string;
  center_lat: number;
  center_lng: number;
  radius: number;
  is_active: boolean;
  created_at: string;
}

export interface Alert {
  id: string;
  child_id: string;
  parent_id: string;
  type: AlertType;
  latitude?: number;
  longitude?: number;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface LocationPoint {
  id: string;
  child_id: string;
  parent_id: string;
  latitude: number;
  longitude: number;
  recorded_at: string;
}
