import type { Protocol, Site, SiteScore, Risk } from './types';

// Sample protocols for demo
export const SAMPLE_PROTOCOLS: Partial<Protocol>[] = [
  {
    protocol_number: 'ACME-HF-2026-001',
    title: 'A Phase III, Randomized, Double-Blind Study of NT-HF-001 in Patients with Heart Failure with Reduced Ejection Fraction',
    sponsor: 'ACME Pharmaceuticals',
    indication: 'Heart Failure with Reduced Ejection Fraction (HFrEF)',
    phase: 'Phase III',
    target_enrollment: 420,
    duration_months: 24,
    inclusion_criteria: [
      { id: '1', text: 'Age 18-85 years', type: 'inclusion', confidence: 0.99 },
      { id: '2', text: 'Diagnosis of HFrEF with LVEF ≤ 40%', type: 'inclusion', confidence: 0.98 },
      { id: '3', text: 'NT-proBNP > 600 pg/mL', type: 'inclusion', confidence: 0.97 },
      { id: '4', text: 'NYHA Class II-IV heart failure', type: 'inclusion', confidence: 0.99 },
      { id: '5', text: 'Stable on background HF therapy for ≥ 3 months', type: 'inclusion', confidence: 0.95 },
    ],
    exclusion_criteria: [
      { id: '6', text: 'eGFR < 30 mL/min/1.73m²', type: 'exclusion', confidence: 0.98 },
      { id: '7', text: 'Systolic BP < 90 mmHg', type: 'exclusion', confidence: 0.97 },
      { id: '8', text: 'Recent MI within 3 months', type: 'exclusion', confidence: 0.96 },
    ],
    biomarkers: [
      { name: 'NT-proBNP', threshold: '600', unit: 'pg/mL', operator: '>' },
      { name: 'LVEF', threshold: '40', unit: '%', operator: '≤' },
      { name: 'eGFR', threshold: '30', unit: 'mL/min/1.73m²', operator: '>=' },
    ],
    icd10_codes: [
      { code: 'I50.9', description: 'Heart Failure, Unspecified', primary: true },
      { code: 'I50.2', description: 'Systolic Heart Failure', primary: false },
    ],
    age_range: { min: 18, max: 85 },
  },
  {
    protocol_number: 'NEXUS-NSCLC-2025-003',
    title: 'Phase II Multicenter Study of NX-401 in Advanced Non-Small Cell Lung Cancer',
    sponsor: 'Nexus BioSciences',
    indication: 'Non-Small Cell Lung Cancer (NSCLC)',
    phase: 'Phase II',
    target_enrollment: 180,
    duration_months: 18,
    inclusion_criteria: [
      { id: '1', text: 'Histologically confirmed NSCLC (Stage IIIB or IV)', type: 'inclusion', confidence: 0.99 },
      { id: '2', text: 'EGFR mutation positive (exon 19 del or L858R)', type: 'inclusion', confidence: 0.97 },
      { id: '3', text: 'Age ≥ 18 years', type: 'inclusion', confidence: 0.99 },
      { id: '4', text: 'ECOG performance status 0-2', type: 'inclusion', confidence: 0.98 },
    ],
    exclusion_criteria: [
      { id: '5', text: 'Prior EGFR-TKI therapy', type: 'exclusion', confidence: 0.97 },
      { id: '6', text: 'Active CNS metastases', type: 'exclusion', confidence: 0.95 },
    ],
    biomarkers: [
      { name: 'EGFR', threshold: 'positive', unit: 'mutation status', operator: '=' },
    ],
    icd10_codes: [
      { code: 'C34.9', description: 'Non-Small Cell Lung Cancer', primary: true },
    ],
    age_range: { min: 18, max: 999 },
  },
];

// Simulated parsing steps for the AI workflow animation
export const PARSING_STEPS = [
  { id: 1, label: 'Extracting document structure', duration: 800 },
  { id: 2, label: 'Parsing inclusion/exclusion criteria', duration: 1200 },
  { id: 3, label: 'Identifying ICD-10 disease codes', duration: 900 },
  { id: 4, label: 'Extracting biomarker thresholds', duration: 700 },
  { id: 5, label: 'Analyzing target population', duration: 600 },
  { id: 6, label: 'Querying 250 site database', duration: 1400 },
  { id: 7, label: 'Computing multi-factor scores', duration: 1600 },
  { id: 8, label: 'Generating risk analysis', duration: 800 },
  { id: 9, label: 'Ranking sites by composite score', duration: 500 },
];

// Scoring algorithm
export function scoreSite(site: Site, targetEnrollment: number, icd10Code: string, patientCount: number): SiteScore {
  const benchmarkVelocity = 5;
  const targetActivationDays = 30;
  const benchmarkCost = 12000;

  const availabilityScore = Math.min((patientCount / (targetEnrollment / 15)) * 100, 100);
  const velocityScore = Math.min((site.avg_enrollment_velocity / benchmarkVelocity) * 100, 100);
  const activationScore = Math.min((targetActivationDays / site.avg_activation_days) * 100, 100);
  const retentionScore = site.retention_rate * 100;
  const diversityScoreVal = site.diversity_score * 100;
  const costScore = Math.min((benchmarkCost / site.per_patient_fee) * 100, 100);

  const totalScore =
    availabilityScore * 0.30 +
    velocityScore * 0.25 +
    activationScore * 0.15 +
    retentionScore * 0.15 +
    diversityScoreVal * 0.10 +
    costScore * 0.05;

  const risks: Risk[] = [];
  if (availabilityScore < 50) risks.push({ type: 'high', category: 'Patient Availability', message: 'Insufficient patient pool for target enrollment' });
  else if (availabilityScore < 70) risks.push({ type: 'medium', category: 'Patient Availability', message: 'Limited patient availability may extend timeline' });

  if (site.avg_activation_days > 60) risks.push({ type: 'high', category: 'Activation Speed', message: `Activation averages ${site.avg_activation_days} days (${site.avg_activation_days - 30} days above target)` });
  else if (site.avg_activation_days > 45) risks.push({ type: 'medium', category: 'Activation Speed', message: `Activation averages ${site.avg_activation_days} days (${site.avg_activation_days - 30} days above target)` });

  if (diversityScoreVal < 55) risks.push({ type: 'high', category: 'Diversity', message: 'Limited racial/ethnic diversity may not meet FDA requirements' });
  else if (diversityScoreVal < 70) risks.push({ type: 'low', category: 'Diversity', message: 'Moderate diversity; FDA diversity plan may be required' });

  if (site.per_patient_fee > 18000) risks.push({ type: 'medium', category: 'Cost', message: `Per-patient cost $${(site.per_patient_fee / 1000).toFixed(0)}K exceeds industry benchmark` });

  const projectedMonths = patientCount > 0 ? Math.ceil(targetEnrollment / site.avg_enrollment_velocity) : null;
  const estimatedCost = site.per_patient_fee * targetEnrollment;

  return {
    id: '',
    protocol_id: '',
    site_id: site.site_id,
    total_score: Math.round(totalScore * 10) / 10,
    rank_position: 0,
    availability_score: Math.round(availabilityScore * 10) / 10,
    velocity_score: Math.round(velocityScore * 10) / 10,
    activation_score: Math.round(activationScore * 10) / 10,
    retention_score: Math.round(retentionScore * 10) / 10,
    diversity_score: Math.round(diversityScoreVal * 10) / 10,
    cost_score: Math.round(costScore * 10) / 10,
    matching_patients: patientCount,
    risks,
    projected_enrollment_months: projectedMonths,
    estimated_cost: estimatedCost,
    scored_at: new Date().toISOString(),
    site,
  };
}
