/*
  # Disaster Alert System Database Schema

  ## Overview
  Creates a comprehensive disaster alert system with user authentication, location-based alerts, and subscription management.

  ## New Tables

  ### 1. profiles
  User profiles linked to authentication
  - id, email, full_name, phone, location coordinates, admin status, notification preferences

  ### 2. disaster_alerts
  Alert records for various disaster types
  - id, title, description, severity, disaster_type, location, coordinates, radius, status, issued_by, timestamps

  ### 3. alert_subscriptions
  User subscriptions to specific alert types and locations
  - id, user_id, disaster_type, location, coordinates, radius, active status

  ### 4. alert_notifications
  Tracks which users received which alerts
  - id, alert_id, user_id, read status, timestamps

  ## Security
  - Enable RLS on all tables
  - Users can read/update own profile
  - All authenticated users can view active alerts
  - Only admins can manage alerts
  - Users can manage own subscriptions and notifications
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text,
  phone text,
  location text,
  latitude decimal(10, 8),
  longitude decimal(11, 8),
  is_admin boolean DEFAULT false,
  notification_preferences jsonb DEFAULT '{"email": true, "push": false}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create disaster_alerts table
CREATE TABLE IF NOT EXISTS disaster_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  severity text NOT NULL CHECK (severity IN ('info', 'warning', 'severe', 'critical')),
  disaster_type text NOT NULL,
  location text NOT NULL,
  latitude decimal(10, 8) NOT NULL,
  longitude decimal(11, 8) NOT NULL,
  radius_km decimal(10, 2) DEFAULT 50,
  status text DEFAULT 'active' CHECK (status IN ('active', 'expired', 'resolved')),
  issued_by uuid REFERENCES profiles(id),
  issued_at timestamptz DEFAULT now(),
  expires_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create alert_subscriptions table
CREATE TABLE IF NOT EXISTS alert_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  disaster_type text NOT NULL,
  location text NOT NULL,
  latitude decimal(10, 8) NOT NULL,
  longitude decimal(11, 8) NOT NULL,
  radius_km decimal(10, 2) DEFAULT 50,
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Create alert_notifications table
CREATE TABLE IF NOT EXISTS alert_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  alert_id uuid REFERENCES disaster_alerts(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  read boolean DEFAULT false,
  notified_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_alerts_location ON disaster_alerts(latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_alerts_status ON disaster_alerts(status);
CREATE INDEX IF NOT EXISTS idx_alerts_expires_at ON disaster_alerts(expires_at);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON alert_notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON alert_subscriptions(user_id);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE disaster_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE alert_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE alert_notifications ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Disaster alerts policies
CREATE POLICY "Anyone can view active alerts"
  ON disaster_alerts FOR SELECT
  TO authenticated
  USING (status = 'active' OR issued_by = auth.uid());

CREATE POLICY "Admins can insert alerts"
  ON disaster_alerts FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );

CREATE POLICY "Admins can update alerts"
  ON disaster_alerts FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );

CREATE POLICY "Admins can delete alerts"
  ON disaster_alerts FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );

-- Alert subscriptions policies
CREATE POLICY "Users can view own subscriptions"
  ON alert_subscriptions FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own subscriptions"
  ON alert_subscriptions FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own subscriptions"
  ON alert_subscriptions FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own subscriptions"
  ON alert_subscriptions FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- Alert notifications policies
CREATE POLICY "Users can view own notifications"
  ON alert_notifications FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can update own notifications"
  ON alert_notifications FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Function to automatically create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email)
  VALUES (new.id, new.email);
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile automatically
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();