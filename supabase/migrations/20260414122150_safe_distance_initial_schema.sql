/*
  # Safe Distance – Initial Schema

  ## Summary
  Creates the full database schema for the Safe Distance child safety application.

  ## New Tables

  ### 1. profiles
  - Extends auth.users with display name and role (parent/guardian)
  - `id` references auth.users
  - `full_name`, `email`, `role`, `avatar_url`, `created_at`

  ### 2. children
  - Represents a child device/wearable registered under a parent
  - `id`, `parent_id` (FK profiles), `name`, `device_id`
  - `latitude`, `longitude`, `status` (safe/danger/sos)
  - `last_updated`, `created_at`

  ### 3. geofences
  - Safe zones defined by parents on a map
  - `id`, `child_id` (FK children), `parent_id` (FK profiles)
  - `name`, `center_lat`, `center_lng`, `radius` (meters)
  - `is_active`, `created_at`

  ### 4. alerts
  - All safety events: SOS, geofence breach, warnings
  - `id`, `child_id`, `parent_id`, `type` (sos/geofence/warning)
  - `latitude`, `longitude`, `message`, `is_read`
  - `created_at`

  ### 5. location_history
  - Time-series location records for route tracking
  - `id`, `child_id`, `latitude`, `longitude`, `recorded_at`

  ## Security
  - RLS enabled on all tables
  - Parents can only access their own data and their children's data
  - Children's location visible only to their parent
*/

-- PROFILES
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  role text NOT NULL DEFAULT 'parent' CHECK (role IN ('parent', 'guardian')),
  avatar_url text,
  fcm_token text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- CHILDREN
CREATE TABLE IF NOT EXISTS children (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT '',
  device_id text,
  latitude double precision DEFAULT 37.7749,
  longitude double precision DEFAULT -122.4194,
  status text NOT NULL DEFAULT 'safe' CHECK (status IN ('safe', 'danger', 'sos')),
  last_updated timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE children ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Parents can view own children"
  ON children FOR SELECT
  TO authenticated
  USING (parent_id = auth.uid());

CREATE POLICY "Parents can insert children"
  ON children FOR INSERT
  TO authenticated
  WITH CHECK (parent_id = auth.uid());

CREATE POLICY "Parents can update own children"
  ON children FOR UPDATE
  TO authenticated
  USING (parent_id = auth.uid())
  WITH CHECK (parent_id = auth.uid());

CREATE POLICY "Parents can delete own children"
  ON children FOR DELETE
  TO authenticated
  USING (parent_id = auth.uid());

-- GEOFENCES
CREATE TABLE IF NOT EXISTS geofences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id uuid NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  parent_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT 'Safe Zone',
  center_lat double precision NOT NULL,
  center_lng double precision NOT NULL,
  radius integer NOT NULL DEFAULT 200,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE geofences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Parents can view own geofences"
  ON geofences FOR SELECT
  TO authenticated
  USING (parent_id = auth.uid());

CREATE POLICY "Parents can insert geofences"
  ON geofences FOR INSERT
  TO authenticated
  WITH CHECK (parent_id = auth.uid());

CREATE POLICY "Parents can update own geofences"
  ON geofences FOR UPDATE
  TO authenticated
  USING (parent_id = auth.uid())
  WITH CHECK (parent_id = auth.uid());

CREATE POLICY "Parents can delete own geofences"
  ON geofences FOR DELETE
  TO authenticated
  USING (parent_id = auth.uid());

-- ALERTS
CREATE TABLE IF NOT EXISTS alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id uuid NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  parent_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type text NOT NULL DEFAULT 'warning' CHECK (type IN ('sos', 'geofence', 'warning')),
  latitude double precision,
  longitude double precision,
  message text NOT NULL DEFAULT '',
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Parents can view own alerts"
  ON alerts FOR SELECT
  TO authenticated
  USING (parent_id = auth.uid());

CREATE POLICY "Parents can insert alerts"
  ON alerts FOR INSERT
  TO authenticated
  WITH CHECK (parent_id = auth.uid());

CREATE POLICY "Parents can update own alerts"
  ON alerts FOR UPDATE
  TO authenticated
  USING (parent_id = auth.uid())
  WITH CHECK (parent_id = auth.uid());

CREATE POLICY "Parents can delete own alerts"
  ON alerts FOR DELETE
  TO authenticated
  USING (parent_id = auth.uid());

-- LOCATION HISTORY
CREATE TABLE IF NOT EXISTS location_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id uuid NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  parent_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  latitude double precision NOT NULL,
  longitude double precision NOT NULL,
  recorded_at timestamptz DEFAULT now()
);

ALTER TABLE location_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Parents can view own location history"
  ON location_history FOR SELECT
  TO authenticated
  USING (parent_id = auth.uid());

CREATE POLICY "Parents can insert location history"
  ON location_history FOR INSERT
  TO authenticated
  WITH CHECK (parent_id = auth.uid());

-- INDEXES for performance
CREATE INDEX IF NOT EXISTS idx_children_parent_id ON children(parent_id);
CREATE INDEX IF NOT EXISTS idx_geofences_child_id ON geofences(child_id);
CREATE INDEX IF NOT EXISTS idx_geofences_parent_id ON geofences(parent_id);
CREATE INDEX IF NOT EXISTS idx_alerts_parent_id ON alerts(parent_id);
CREATE INDEX IF NOT EXISTS idx_alerts_child_id ON alerts(child_id);
CREATE INDEX IF NOT EXISTS idx_alerts_created_at ON alerts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_location_history_child_id ON location_history(child_id);
CREATE INDEX IF NOT EXISTS idx_location_history_recorded_at ON location_history(recorded_at DESC);
