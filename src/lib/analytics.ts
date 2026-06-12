// Novus.ai analytics (powered by Pendo)
// Sign up at https://novus.pendo.io/register to get your API key,
// then add it to .env as VITE_NOVUS_API_KEY

declare global {
  interface Window {
    pendo: {
      initialize: (options: PendoOptions) => void;
      identify: (options: PendoVisitorOptions) => void;
      track: (eventName: string, properties?: Record<string, unknown>) => void;
      pageLoad: () => void;
      _q?: unknown[];
    };
  }
}

interface PendoVisitorOptions {
  id: string;
  email?: string;
  full_name?: string;
  company?: string;
  role?: string;
}

interface PendoOptions {
  visitor: PendoVisitorOptions;
  account?: {
    id: string;
    name?: string;
  };
}

const API_KEY = import.meta.env.VITE_NOVUS_API_KEY as string | undefined;

// Load the Pendo/Novus agent script once
function loadNovusScript(apiKey: string) {
  if (document.getElementById('novus-ai-script')) return;

  /* eslint-disable */
  (function (p: Window, e: Document, n: string, d: string) {
    const o = (p as unknown as Record<string, unknown>);
    o[d] = o[d] || { _q: [] as unknown[] };
    const obj = o[d] as { _q: unknown[]; [key: string]: unknown };
    const v = ['initialize', 'identify', 'updateOptions', 'pageLoad', 'track'];
    for (let w = 0; w < v.length; w++) {
      (function (m: string) {
        obj[m] = obj[m] || function (...args: unknown[]) {
          (m === v[0] ? obj._q.unshift : obj._q.push).call(obj._q, [m, ...args]);
        };
      })(v[w]);
    }
    const y = e.createElement(n) as HTMLScriptElement;
    y.id = 'novus-ai-script';
    y.async = true;
    y.src = `https://cdn.pendo.io/agent/static/${apiKey}/pendo.js`;
    const z = e.getElementsByTagName(n)[0];
    z.parentNode!.insertBefore(y, z);
  })(window, document, 'script', 'pendo');
  /* eslint-enable */
}

// Initialize Novus with authenticated user identity
export function initNovus(user: { id: string; email?: string; user_metadata?: Record<string, string> }) {
  if (!API_KEY) return;
  loadNovusScript(API_KEY);

  const fullName = user.user_metadata?.full_name;
  const company = user.user_metadata?.company;

  window.pendo.initialize({
    visitor: {
      id: user.id,
      email: user.email,
      full_name: fullName,
      company: company,
      role: 'clinical_ops',
    },
    account: {
      id: company || user.id,
      name: company,
    },
  });
}

// Initialize as anonymous visitor (landing page, auth page)
export function initNovusAnonymous() {
  if (!API_KEY) return;
  loadNovusScript(API_KEY);

  window.pendo.initialize({
    visitor: { id: 'anonymous' },
  });
}

// Track a custom event — no-ops gracefully if Novus not loaded
function track(eventName: string, properties?: Record<string, unknown>) {
  try {
    if (typeof window !== 'undefined' && window.pendo?.track) {
      window.pendo.track(eventName, properties);
    }
  } catch {
    // Novus not loaded — silent no-op
  }
}

// ─── Key event trackers ──────────────────────────────────────────────────────

export const novus = {
  // Auth
  signupStarted: (email: string, hasCompany: boolean, hasFullName: boolean) =>
    track('Signup Started', { email, has_company: hasCompany, has_full_name: hasFullName }),
  signupCompleted: (email: string, company: string, fullNameProvided: boolean) =>
    track('Signup Completed', { email, company, full_name_provided: fullNameProvided }),
  signupFailed: (email: string, errorMessage: string, hasCompany: boolean, hasFullName: boolean) =>
    track('Signup Failed', { email, error_message: errorMessage, has_company: hasCompany, has_full_name: hasFullName }),
  loginCompleted: (email: string) => track('Login Completed', { email }),
  loginFailed: (email: string, errorMessage: string) =>
    track('Login Failed', { email, error_message: errorMessage }),

  // Protocol workflow
  protocolUploadStarted: (fileName: string, fileSizeMb: number, uploadMethod: string) =>
    track('Protocol Upload Started', { file_name: fileName, file_size_mb: fileSizeMb, upload_method: uploadMethod }),
  sampleProtocolSelected: (protocolNumber: string, indication: string, phase: string, targetEnrollment: number) =>
    track('Sample Protocol Selected', { protocol_number: protocolNumber, indication, phase, target_enrollment: targetEnrollment }),
  analysisStarted: (protocolNumber: string, phase: string | null, source: string, targetEnrollment: number, indication: string, durationMonths: number) =>
    track('Analysis Started', { protocol_number: protocolNumber, phase, source, target_enrollment: targetEnrollment, indication, duration_months: durationMonths }),
  analysisCompleted: (protocolNumber: string, sitesScored: number, topScore: number, phase: string | null, indication: string, targetEnrollment: number) =>
    track('Analysis Completed', { protocol_number: protocolNumber, sites_scored: sitesScored, top_score: topScore, phase, indication, target_enrollment: targetEnrollment }),
  analysisFailed: (protocolNumber: string, phase: string | null, errorMessage: string, source: string, targetEnrollment: number, indication: string) =>
    track('Analysis Failed', { protocol_number: protocolNumber, phase, error_message: errorMessage, source, target_enrollment: targetEnrollment, indication }),

  // Results interaction
  siteDetailViewed: (siteName: string, rank: number, score: number, protocolNumber: string, riskCount: number, matchingPatients: number, city: string, state: string) =>
    track('Site Detail Viewed', { site_name: siteName, rank, score, protocol_number: protocolNumber, risk_count: riskCount, matching_patients: matchingPatients, city, state }),
  reportExported: (protocolNumber: string, format: string, sitesInReport: number, surveysSentCount: number, highRiskSiteCount: number) =>
    track('Report Exported', { protocol_number: protocolNumber, format, sites_in_report: sitesInReport, surveys_sent_count: surveysSentCount, high_risk_site_count: highRiskSiteCount }),
  feasibilitySurveySent: (siteId: string, siteName: string, protocolNumber: string, siteRank: number, siteScore: number, recipientEmail: string) =>
    track('Feasibility Survey Sent', { site_id: siteId, site_name: siteName, protocol_number: protocolNumber, site_rank: siteRank, site_score: siteScore, recipient_email: recipientEmail }),
  bulkSurveysSent: (count: number, protocolNumber: string, previouslySentCount: number, totalSitesTargeted: number) =>
    track('Bulk Surveys Sent', { count, protocol_number: protocolNumber, previously_sent_count: previouslySentCount, total_sites_targeted: totalSitesTargeted }),
  surveyStatusUpdated: (siteId: string, siteName: string, protocolNumber: string, oldStatus: string, newStatus: string, recipientEmail: string) =>
    track('Survey Status Updated', { site_id: siteId, site_name: siteName, protocol_number: protocolNumber, old_status: oldStatus, new_status: newStatus, recipient_email: recipientEmail }),

  // Navigation
  dashboardViewed: () => track('Dashboard Viewed'),
  newAnalysisPageViewed: () => track('New Analysis Page Viewed'),
  analysisResultsViewed: (protocolNumber: string) =>
    track('Analysis Results Viewed', { protocol_number: protocolNumber }),
  chartTabViewed: (tab: string) => track('Chart Tab Viewed', { tab }),
};
