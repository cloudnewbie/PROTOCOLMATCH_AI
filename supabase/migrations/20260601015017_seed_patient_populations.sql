/*
  # Seed Patient Populations

  Seeds de-identified patient population data for key conditions across
  top clinical trial sites. Covers major therapeutic areas:
  - Heart Failure (I50.x)
  - Non-Small Cell Lung Cancer (C34.x)
  - Type 2 Diabetes (E11.x)
  - Alzheimer's Disease (G30.x)
  - Breast Cancer (C50.x)
*/

INSERT INTO patient_populations (site_id, icd10_code, condition_name, patient_count, avg_age, gender_female_pct, race_white_pct, race_black_pct, race_hispanic_pct, race_asian_pct, race_other_pct)
SELECT
  s.site_id,
  cond.icd10_code,
  cond.condition_name,
  -- Patient count based on site size and therapeutic area fit
  CASE
    WHEN cond.icd10_code = 'I50.9' AND 'cardiology' = ANY(s.therapeutic_areas) THEN (s.total_trials_completed * 2 + FLOOR(RANDOM() * 100 + 50))::INTEGER
    WHEN cond.icd10_code = 'C34.9' AND 'oncology' = ANY(s.therapeutic_areas) THEN (s.total_trials_completed + FLOOR(RANDOM() * 80 + 30))::INTEGER
    WHEN cond.icd10_code = 'E11.9' AND 'endocrinology' = ANY(s.therapeutic_areas) THEN (s.total_trials_completed * 3 + FLOOR(RANDOM() * 150 + 100))::INTEGER
    WHEN cond.icd10_code = 'G30.9' AND 'neurology' = ANY(s.therapeutic_areas) THEN (s.total_trials_completed + FLOOR(RANDOM() * 60 + 20))::INTEGER
    WHEN cond.icd10_code = 'C50.9' AND 'oncology' = ANY(s.therapeutic_areas) THEN (s.total_trials_completed + FLOOR(RANDOM() * 70 + 25))::INTEGER
    ELSE (FLOOR(RANDOM() * 30 + 5))::INTEGER
  END as patient_count,
  -- Age varies by condition
  CASE
    WHEN cond.icd10_code = 'I50.9' THEN 68.5
    WHEN cond.icd10_code = 'C34.9' THEN 64.2
    WHEN cond.icd10_code = 'E11.9' THEN 58.7
    WHEN cond.icd10_code = 'G30.9' THEN 74.3
    WHEN cond.icd10_code = 'C50.9' THEN 57.4
    ELSE 55.0
  END as avg_age,
  CASE WHEN cond.icd10_code = 'C50.9' THEN 0.99 ELSE 0.52 END as gender_female_pct,
  s.diversity_score * 0.8 as race_white_pct,
  s.diversity_score * 0.25 as race_black_pct,
  s.diversity_score * 0.20 as race_hispanic_pct,
  s.diversity_score * 0.15 as race_asian_pct,
  0.05 as race_other_pct
FROM sites s
CROSS JOIN (
  VALUES
    ('I50.9', 'Heart Failure, Unspecified'),
    ('C34.9', 'Non-Small Cell Lung Cancer'),
    ('E11.9', 'Type 2 Diabetes Mellitus'),
    ('G30.9', 'Alzheimers Disease'),
    ('C50.9', 'Breast Cancer')
) AS cond(icd10_code, condition_name)
WHERE s.status = 'active'
ON CONFLICT DO NOTHING;
