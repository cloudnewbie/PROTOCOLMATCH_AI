export interface Protocol {
  id: string;
  user_id: string;
  protocol_number: string;
  title: string | null;
  sponsor: string | null;
  indication: string | null;
  phase: string | null;
  target_enrollment: number;
  duration_months: number;
  status: 'pending' | 'parsing' | 'analyzed' | 'failed';
  uploaded_at: string;
  parsed_at: string | null;
  inclusion_criteria: Criterion[];
  exclusion_criteria: Criterion[];
  biomarkers: Biomarker[];
  icd10_codes: ICD10Code[];
  age_range: AgeRange;
  pdf_url: string | null;
}

export interface Criterion {
  id: string;
  text: string;
  type: 'inclusion' | 'exclusion';
  confidence: number;
}

export interface Biomarker {
  name: string;
  threshold: string;
  unit: string;
  operator: string;
}

export interface ICD10Code {
  code: string;
  description: string;
  primary: boolean;
}

export interface AgeRange {
  min: number;
  max: number;
}

export interface Site {
  id: string;
  site_id: string;
  site_name: string;
  institution: string | null;
  city: string;
  state: string;
  country: string;
  latitude: number | null;
  longitude: number | null;
  therapeutic_areas: string[];
  phases_conducted: string[];
  avg_enrollment_velocity: number;
  avg_activation_days: number;
  retention_rate: number;
  diversity_score: number;
  per_patient_fee: number;
  total_trials_completed: number;
  principal_investigator: string | null;
  pi_email: string | null;
  status: string;
}

export interface SiteScore {
  id: string;
  protocol_id: string;
  site_id: string;
  total_score: number;
  rank_position: number;
  availability_score: number;
  velocity_score: number;
  activation_score: number;
  retention_score: number;
  diversity_score: number;
  cost_score: number;
  matching_patients: number;
  risks: Risk[];
  projected_enrollment_months: number | null;
  estimated_cost: number | null;
  scored_at: string;
  site?: Site;
}

export interface Risk {
  type: 'high' | 'medium' | 'low';
  category: string;
  message: string;
}

export interface PatientPopulation {
  id: string;
  site_id: string;
  icd10_code: string;
  condition_name: string;
  patient_count: number;
  avg_age: number;
  gender_female_pct: number;
  race_white_pct: number;
  race_black_pct: number;
  race_hispanic_pct: number;
  race_asian_pct: number;
  race_other_pct: number;
}

export interface FeasibilitySurvey {
  id: string;
  protocol_id: string;
  site_id: string;
  survey_sent_at: string | null;
  recipient_email: string | null;
  status: 'pending' | 'sent' | 'responded' | 'declined' | 'no_response';
  responded_at: string | null;
  response_data: Record<string, unknown>;
  reminders_sent: string[];
  site?: Site;
}

export type Page = 'landing' | 'login' | 'signup' | 'dashboard' | 'new-analysis' | 'analysis' | 'settings';
