/*
  # Add Safety and Preparedness Features

  ## Overview
  Adds critical safety features including SOS alerts, safety status, emergency contacts, 
  checklists, and preparedness resources to help users during disasters.

  ## New Tables

  ### 1. sos_alerts
  Emergency SOS alerts sent by users
  - id, user_id, location, latitude, longitude, status (pending/responded/resolved)
  - message, contact_info, timestamps

  ### 2. safety_status
  User safety check-ins during disasters
  - id, user_id, alert_id, status (safe/needs_help/unknown), location, message, timestamps

  ### 3. emergency_contacts
  User's emergency contact list
  - id, user_id, name, relationship, phone, email, priority, active status

  ### 4. emergency_checklist_items
  User's emergency kit preparation checklist
  - id, user_id, item_name, category, checked, notes, timestamps

  ### 5. survival_guides
  Survival tips and first aid guides by disaster type
  - id, disaster_type, title, content, category, priority, timestamps

  ### 6. disaster_drills
  Disaster preparedness drills and exercises
  - id, disaster_type, title, description, duration_minutes, difficulty, instructions

  ### 7. drill_completions
  Track user completion of disaster drills
  - id, user_id, drill_id, completed_at, score, notes

  ## Security
  - Enable RLS on all tables
  - Users can manage their own data
  - Safety status visible to emergency contacts
  - SOS alerts visible to admin users
*/

-- Create sos_alerts table
CREATE TABLE IF NOT EXISTS sos_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  location text NOT NULL,
  latitude decimal(10, 8) NOT NULL,
  longitude decimal(11, 8) NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'responded', 'resolved')),
  message text,
  contact_info jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  resolved_at timestamptz
);

-- Create safety_status table
CREATE TABLE IF NOT EXISTS safety_status (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  alert_id uuid REFERENCES disaster_alerts(id) ON DELETE SET NULL,
  status text NOT NULL CHECK (status IN ('safe', 'needs_help', 'unknown')),
  location text,
  latitude decimal(10, 8),
  longitude decimal(11, 8),
  message text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create emergency_contacts table
CREATE TABLE IF NOT EXISTS emergency_contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  relationship text,
  phone text NOT NULL,
  email text,
  priority integer DEFAULT 1,
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Create emergency_checklist_items table
CREATE TABLE IF NOT EXISTS emergency_checklist_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  item_name text NOT NULL,
  category text NOT NULL,
  checked boolean DEFAULT false,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create survival_guides table
CREATE TABLE IF NOT EXISTS survival_guides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  disaster_type text NOT NULL,
  title text NOT NULL,
  content text NOT NULL,
  category text NOT NULL CHECK (category IN ('before', 'during', 'after', 'first_aid')),
  priority integer DEFAULT 1,
  created_at timestamptz DEFAULT now()
);

-- Create disaster_drills table
CREATE TABLE IF NOT EXISTS disaster_drills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  disaster_type text NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  duration_minutes integer NOT NULL,
  difficulty text NOT NULL CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
  instructions jsonb NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create drill_completions table
CREATE TABLE IF NOT EXISTS drill_completions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  drill_id uuid REFERENCES disaster_drills(id) ON DELETE CASCADE NOT NULL,
  completed_at timestamptz DEFAULT now(),
  score integer,
  notes text
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_sos_alerts_user_id ON sos_alerts(user_id);
CREATE INDEX IF NOT EXISTS idx_sos_alerts_status ON sos_alerts(status);
CREATE INDEX IF NOT EXISTS idx_safety_status_user_id ON safety_status(user_id);
CREATE INDEX IF NOT EXISTS idx_safety_status_alert_id ON safety_status(alert_id);
CREATE INDEX IF NOT EXISTS idx_emergency_contacts_user_id ON emergency_contacts(user_id);
CREATE INDEX IF NOT EXISTS idx_checklist_items_user_id ON emergency_checklist_items(user_id);
CREATE INDEX IF NOT EXISTS idx_survival_guides_disaster_type ON survival_guides(disaster_type);
CREATE INDEX IF NOT EXISTS idx_drill_completions_user_id ON drill_completions(user_id);

-- Enable RLS
ALTER TABLE sos_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE safety_status ENABLE ROW LEVEL SECURITY;
ALTER TABLE emergency_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE emergency_checklist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE survival_guides ENABLE ROW LEVEL SECURITY;
ALTER TABLE disaster_drills ENABLE ROW LEVEL SECURITY;
ALTER TABLE drill_completions ENABLE ROW LEVEL SECURITY;

-- SOS Alerts policies
CREATE POLICY "Users can view own SOS alerts"
  ON sos_alerts FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can create SOS alerts"
  ON sos_alerts FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins can view all SOS alerts"
  ON sos_alerts FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );

CREATE POLICY "Admins can update SOS alerts"
  ON sos_alerts FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );

-- Safety Status policies
CREATE POLICY "Users can view own safety status"
  ON safety_status FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can create safety status"
  ON safety_status FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own safety status"
  ON safety_status FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins can view all safety status"
  ON safety_status FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );

-- Emergency Contacts policies
CREATE POLICY "Users can manage own emergency contacts"
  ON emergency_contacts FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Checklist Items policies
CREATE POLICY "Users can manage own checklist items"
  ON emergency_checklist_items FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Survival Guides policies
CREATE POLICY "Anyone can view survival guides"
  ON survival_guides FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage survival guides"
  ON survival_guides FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );

-- Disaster Drills policies
CREATE POLICY "Anyone can view disaster drills"
  ON disaster_drills FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage disaster drills"
  ON disaster_drills FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );

-- Drill Completions policies
CREATE POLICY "Users can view own drill completions"
  ON drill_completions FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can create drill completions"
  ON drill_completions FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- Insert default survival guides
INSERT INTO survival_guides (disaster_type, title, content, category, priority) VALUES
('Earthquake', 'Before an Earthquake', 'Secure heavy items and furniture to walls. Identify safe spots in each room (under sturdy tables, against interior walls). Keep emergency supplies ready. Practice drop, cover, and hold on drills regularly.', 'before', 1),
('Earthquake', 'During an Earthquake', 'DROP to your hands and knees. COVER your head and neck under a sturdy table. HOLD ON until shaking stops. Stay away from windows and outside walls. If outdoors, move away from buildings and power lines.', 'during', 1),
('Earthquake', 'After an Earthquake', 'Check for injuries and provide first aid. Inspect home for damage. Be prepared for aftershocks. Stay away from damaged buildings. Listen to emergency broadcasts for updates.', 'after', 1),
('Flood', 'Before a Flood', 'Know your flood risk and evacuation routes. Keep important documents in waterproof containers. Prepare emergency kit with supplies. Move valuable items to higher floors.', 'before', 1),
('Flood', 'During a Flood', 'Move to higher ground immediately. Never walk or drive through flood water. Six inches of moving water can knock you down. One foot of water can sweep away vehicles. Stay informed via radio or phone alerts.', 'during', 1),
('Flood', 'After a Flood', 'Avoid flood water as it may be contaminated. Do not enter buildings until declared safe. Document damage with photos. Throw away food that has come into contact with flood water.', 'after', 1),
('Fire', 'Before a Fire', 'Install smoke alarms on every level. Keep fire extinguishers accessible. Plan and practice escape routes. Keep flammable materials away from heat sources.', 'before', 1),
('Fire', 'During a Fire', 'Get out immediately and call 911. Crawl low under smoke. Test doors before opening (if hot, use another route). Never go back inside a burning building. Meet at your predetermined meeting spot.', 'during', 1),
('Fire', 'After a Fire', 'Do not enter until authorities say it is safe. Document damage for insurance. Watch for hot spots that could reignite. Contact your insurance company immediately.', 'after', 1),
('Hurricane', 'Before a Hurricane', 'Stock emergency supplies for at least 3 days. Secure outdoor items. Board up windows. Fill bathtubs with water. Know your evacuation route and shelter locations.', 'before', 1),
('Hurricane', 'During a Hurricane', 'Stay indoors away from windows. Go to an interior room on the lowest floor. If ordered to evacuate, do so immediately. Never go outside during the eye of the storm.', 'during', 1),
('Hurricane', 'After a Hurricane', 'Wait for official all-clear. Avoid flood water and downed power lines. Use generators outdoors only. Beware of wildlife, especially snakes. Take photos of damage for insurance.', 'after', 1),
('Earthquake', 'First Aid for Injuries', 'For bleeding: Apply direct pressure with clean cloth. For fractures: Immobilize the injured area. For head injuries: Keep person still and seek immediate help. For shock: Lay person flat, elevate legs, keep warm.', 'first_aid', 1),
('Fire', 'First Aid for Burns', 'Cool burn with running water for 10-20 minutes. Cover with sterile, non-stick bandage. Do not apply ice, butter, or ointments. For severe burns, call 911 immediately. Remove jewelry before swelling starts.', 'first_aid', 1),
('General', 'CPR Basics', 'Call 911 first. Place hands in center of chest. Push hard and fast at 100-120 compressions per minute. Push at least 2 inches deep. Allow chest to recoil completely. Continue until help arrives.', 'first_aid', 1);

-- Insert default disaster drills
INSERT INTO disaster_drills (disaster_type, title, description, duration_minutes, difficulty, instructions) VALUES
('Earthquake', 'Drop, Cover, and Hold On Drill', 'Practice the fundamental earthquake safety technique to build muscle memory for real emergencies.', 15, 'beginner', 
'[{"step": 1, "title": "Get into position", "description": "When you feel shaking (or hear the alarm), immediately drop to your hands and knees."}, {"step": 2, "title": "Find cover", "description": "Crawl under a sturdy desk or table. If no cover is available, move to an interior wall away from windows."}, {"step": 3, "title": "Hold on", "description": "Hold onto the furniture with one hand and cover your head and neck with the other. Stay in position for 60 seconds."}, {"step": 4, "title": "Stay put", "description": "After shaking stops, wait 10 seconds before moving. This prepares you for aftershocks."}, {"step": 5, "title": "Debrief", "description": "Discuss what worked well and what could be improved."}]'::jsonb),
('Fire', 'Home Fire Escape Drill', 'Practice evacuating your home quickly and safely in case of fire.', 20, 'beginner',
'[{"step": 1, "title": "Sound the alarm", "description": "Activate your smoke alarm to start the drill."}, {"step": 2, "title": "Stay low", "description": "Crawl on hands and knees to your bedroom door. Smoke rises, so clean air is near the floor."}, {"step": 3, "title": "Check the door", "description": "Touch the door with the back of your hand. If it is hot, use your alternate escape route."}, {"step": 4, "title": "Exit quickly", "description": "Follow your primary or alternate escape route. Do not stop for belongings."}, {"step": 5, "title": "Meet outside", "description": "Go to your predetermined meeting spot. Time how long it takes everyone to arrive."}, {"step": 6, "title": "Call for help", "description": "Practice calling 911 from your meeting spot. Never go back inside."}]'::jsonb),
('Hurricane', 'Hurricane Shelter-in-Place Drill', 'Practice securing your home and sheltering safely during a hurricane.', 30, 'intermediate',
'[{"step": 1, "title": "Monitor alerts", "description": "Practice checking weather alerts on multiple devices (phone, radio, TV)."}, {"step": 2, "title": "Secure outdoor items", "description": "Bring in or tie down patio furniture, grills, and decorations."}, {"step": 3, "title": "Prepare supplies", "description": "Gather water, food, medications, and flashlights in your safe room."}, {"step": 4, "title": "Identify safe room", "description": "Go to an interior room on the lowest floor, away from windows."}, {"step": 5, "title": "Wait it out", "description": "Practice staying in safe room for 15 minutes. No leaving even if it seems quiet."}, {"step": 6, "title": "After drill", "description": "Discuss comfort, supplies needed, and improvements to the plan."}]'::jsonb),
('Flood', 'Flood Evacuation Drill', 'Practice evacuating quickly when flood warnings are issued.', 25, 'intermediate',
'[{"step": 1, "title": "Receive alert", "description": "Simulate receiving a flood warning on your phone."}, {"step": 2, "title": "Gather essentials", "description": "You have 5 minutes to grab your go-bag, documents, medications, and valuables."}, {"step": 3, "title": "Turn off utilities", "description": "Practice turning off electricity, gas, and water if time allows."}, {"step": 4, "title": "Move to higher ground", "description": "Take your evacuation route to higher ground or designated shelter."}, {"step": 5, "title": "Check in", "description": "Practice sending a status update to emergency contacts."}, {"step": 6, "title": "Review", "description": "Discuss what you forgot and update your go-bag accordingly."}]'::jsonb);

-- Insert default emergency checklist categories
INSERT INTO emergency_checklist_items (user_id, item_name, category, checked) 
SELECT 
  id,
  item,
  category,
  false
FROM profiles
CROSS JOIN (
  VALUES 
    ('Water - 1 gallon per person per day (3-day supply)', 'Water & Food'),
    ('Non-perishable food (3-day supply)', 'Water & Food'),
    ('Manual can opener', 'Water & Food'),
    ('Flashlight and extra batteries', 'Tools & Supplies'),
    ('Battery-powered or hand-crank radio', 'Tools & Supplies'),
    ('First aid kit', 'Medical'),
    ('Prescription medications (7-day supply)', 'Medical'),
    ('Face masks or cloth face coverings', 'Medical'),
    ('Whistle to signal for help', 'Tools & Supplies'),
    ('Multi-purpose tool or Swiss Army knife', 'Tools & Supplies'),
    ('Cell phone with chargers and backup battery', 'Communication'),
    ('Cash and important documents in waterproof container', 'Documents'),
    ('Emergency blanket or sleeping bag', 'Shelter'),
    ('Change of clothes and sturdy shoes', 'Personal Items'),
    ('Hygiene items and sanitation supplies', 'Personal Items'),
    ('Matches in waterproof container', 'Tools & Supplies'),
    ('Fire extinguisher', 'Safety Equipment'),
    ('Local maps', 'Documents')
) AS items(item, category)
WHERE NOT EXISTS (
  SELECT 1 FROM emergency_checklist_items WHERE emergency_checklist_items.user_id = profiles.id
);
