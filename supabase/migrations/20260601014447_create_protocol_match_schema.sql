/*
  # ProtocolMatch AI - Core Schema

  ## Overview
  Creates the complete database schema for ProtocolMatch AI, an autonomous
  clinical trial site selection platform.

  ## New Tables

  1. `protocols` - Clinical trial protocols uploaded by users
     - Stores parsed protocol data including criteria and metadata
     - Linked to Supabase auth users

  2. `sites` - Clinical trial sites database (250+ sites)
     - Site performance metrics, demographics, pricing
     - Geographic data as text (lat/lng)

  3. `patient_populations` - De-identified patient count data per site per condition
     - ICD-10 coded conditions with patient counts and distributions

  4. `site_scores` - Computed scores for each site against a protocol
     - 6-factor weighted scoring with risk flags

  5. `feasibility_surveys` - Outreach tracking to site PIs
     - Survey send/response tracking

  6. `audit_logs` - Regulatory compliance audit trail
     - All AI actions logged for FDA 21 CFR Part 11 compliance

  ## Security
  - RLS enabled on all tables
  - Users can only access their own protocols, scores, and surveys
  - Sites and patient_populations are readable by all authenticated users
*/

-- =========================================================
-- TABLE: protocols
-- =========================================================
CREATE TABLE IF NOT EXISTS protocols (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users NOT NULL,
  protocol_number TEXT NOT NULL,
  title TEXT,
  sponsor TEXT,
  indication TEXT,
  phase TEXT,
  target_enrollment INTEGER DEFAULT 100,
  duration_months INTEGER DEFAULT 24,
  status TEXT DEFAULT 'pending', -- pending | parsing | analyzed | failed
  uploaded_at TIMESTAMPTZ DEFAULT NOW(),
  parsed_at TIMESTAMPTZ,
  inclusion_criteria JSONB DEFAULT '[]'::JSONB,
  exclusion_criteria JSONB DEFAULT '[]'::JSONB,
  biomarkers JSONB DEFAULT '[]'::JSONB,
  icd10_codes JSONB DEFAULT '[]'::JSONB,
  age_range JSONB DEFAULT '{}'::JSONB,
  pdf_url TEXT,
  protocol_text TEXT
);

ALTER TABLE protocols ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own protocols"
  ON protocols FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own protocols"
  ON protocols FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own protocols"
  ON protocols FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_protocols_user ON protocols(user_id);
CREATE INDEX IF NOT EXISTS idx_protocols_status ON protocols(status);

-- =========================================================
-- TABLE: sites
-- =========================================================
CREATE TABLE IF NOT EXISTS sites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id TEXT UNIQUE NOT NULL,
  site_name TEXT NOT NULL,
  institution TEXT,
  city TEXT,
  state TEXT,
  country TEXT DEFAULT 'USA',
  latitude DECIMAL(9,6),
  longitude DECIMAL(9,6),
  therapeutic_areas TEXT[] DEFAULT '{}',
  phases_conducted TEXT[] DEFAULT '{}',
  avg_enrollment_velocity DECIMAL(5,2) DEFAULT 3.0, -- patients/month
  avg_activation_days INTEGER DEFAULT 45,
  retention_rate DECIMAL(4,3) DEFAULT 0.85,
  diversity_score DECIMAL(4,3) DEFAULT 0.65,
  per_patient_fee INTEGER DEFAULT 12000,
  total_trials_completed INTEGER DEFAULT 10,
  principal_investigator TEXT,
  pi_email TEXT,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE sites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view sites"
  ON sites FOR SELECT
  TO authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS idx_sites_therapeutic ON sites USING GIN(therapeutic_areas);
CREATE INDEX IF NOT EXISTS idx_sites_site_id ON sites(site_id);

-- =========================================================
-- TABLE: patient_populations
-- =========================================================
CREATE TABLE IF NOT EXISTS patient_populations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id TEXT REFERENCES sites(site_id) NOT NULL,
  icd10_code TEXT NOT NULL,
  condition_name TEXT NOT NULL,
  patient_count INTEGER DEFAULT 0,
  avg_age DECIMAL(4,1),
  gender_female_pct DECIMAL(4,3) DEFAULT 0.5,
  race_white_pct DECIMAL(4,3) DEFAULT 0.6,
  race_black_pct DECIMAL(4,3) DEFAULT 0.15,
  race_hispanic_pct DECIMAL(4,3) DEFAULT 0.12,
  race_asian_pct DECIMAL(4,3) DEFAULT 0.10,
  race_other_pct DECIMAL(4,3) DEFAULT 0.03,
  as_of_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE patient_populations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view patient populations"
  ON patient_populations FOR SELECT
  TO authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS idx_patient_pops_site ON patient_populations(site_id);
CREATE INDEX IF NOT EXISTS idx_patient_pops_icd10 ON patient_populations(icd10_code);

-- =========================================================
-- TABLE: site_scores
-- =========================================================
CREATE TABLE IF NOT EXISTS site_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  protocol_id UUID REFERENCES protocols(id) NOT NULL,
  site_id TEXT REFERENCES sites(site_id) NOT NULL,
  total_score DECIMAL(5,2),
  rank_position INTEGER,
  availability_score DECIMAL(5,2),
  velocity_score DECIMAL(5,2),
  activation_score DECIMAL(5,2),
  retention_score DECIMAL(5,2),
  diversity_score DECIMAL(5,2),
  cost_score DECIMAL(5,2),
  matching_patients INTEGER DEFAULT 0,
  risks JSONB DEFAULT '[]'::JSONB,
  projected_enrollment_months INTEGER,
  estimated_cost INTEGER,
  scored_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(protocol_id, site_id)
);

ALTER TABLE site_scores ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own site scores"
  ON site_scores FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM protocols
      WHERE protocols.id = site_scores.protocol_id
      AND protocols.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own site scores"
  ON site_scores FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM protocols
      WHERE protocols.id = site_scores.protocol_id
      AND protocols.user_id = auth.uid()
    )
  );

CREATE INDEX IF NOT EXISTS idx_site_scores_protocol ON site_scores(protocol_id, total_score DESC);

-- =========================================================
-- TABLE: feasibility_surveys
-- =========================================================
CREATE TABLE IF NOT EXISTS feasibility_surveys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  protocol_id UUID REFERENCES protocols(id) NOT NULL,
  site_id TEXT REFERENCES sites(site_id) NOT NULL,
  survey_sent_at TIMESTAMPTZ,
  recipient_email TEXT,
  status TEXT DEFAULT 'pending', -- pending | sent | responded | declined | no_response
  responded_at TIMESTAMPTZ,
  response_data JSONB DEFAULT '{}'::JSONB,
  reminders_sent JSONB DEFAULT '[]'::JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(protocol_id, site_id)
);

ALTER TABLE feasibility_surveys ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own surveys"
  ON feasibility_surveys FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM protocols
      WHERE protocols.id = feasibility_surveys.protocol_id
      AND protocols.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own surveys"
  ON feasibility_surveys FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM protocols
      WHERE protocols.id = feasibility_surveys.protocol_id
      AND protocols.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update own surveys"
  ON feasibility_surveys FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM protocols
      WHERE protocols.id = feasibility_surveys.protocol_id
      AND protocols.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM protocols
      WHERE protocols.id = feasibility_surveys.protocol_id
      AND protocols.user_id = auth.uid()
    )
  );

CREATE INDEX IF NOT EXISTS idx_surveys_protocol ON feasibility_surveys(protocol_id);
CREATE INDEX IF NOT EXISTS idx_surveys_status ON feasibility_surveys(status);

-- =========================================================
-- TABLE: audit_logs
-- =========================================================
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  user_id UUID REFERENCES auth.users,
  protocol_id UUID REFERENCES protocols(id),
  action TEXT NOT NULL,
  model TEXT,
  prompt_tokens INTEGER,
  completion_tokens INTEGER,
  latency_ms INTEGER,
  status TEXT DEFAULT 'success',
  error_message TEXT,
  metadata JSONB DEFAULT '{}'::JSONB
);

ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own audit logs"
  ON audit_logs FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own audit logs"
  ON audit_logs FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_audit_logs_user ON audit_logs(user_id, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_protocol ON audit_logs(protocol_id);
