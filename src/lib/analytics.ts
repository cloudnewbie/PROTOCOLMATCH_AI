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
  signupStarted: () => track('Signup Started'),
  signupCompleted: (email: string) => track('Signup Completed', { email }),
  loginCompleted: (email: string) => track('Login Completed', { email }),

  // Protocol workflow
  protocolUploadStarted: () => track('Protocol Upload Started'),
  sampleProtocolSelected: (protocolNumber: string) =>
    track('Sample Protocol Selected', { protocol_number: protocolNumber }),
  analysisStarted: (protocolNumber: string, phase: string | null) =>
    track('Analysis Started', { protocol_number: protocolNumber, phase }),
  analysisCompleted: (protocolNumber: string, sitesScored: number, topScore: number) =>
    track('Analysis Completed', {
      protocol_number: protocolNumber,
      sites_scored: sitesScored,
      top_score: topScore,
    }),

  // Results interaction
  siteDetailViewed: (siteName: string, rank: number, score: number) =>
    track('Site Detail Viewed', { site_name: siteName, rank, score }),
  reportExported: (protocolNumber: string, format: string) =>
    track('Report Exported', { protocol_number: protocolNumber, format }),
  feasibilitySurveySent: (siteId: string, siteName: string, protocolNumber: string) =>
    track('Feasibility Survey Sent', { site_id: siteId, site_name: siteName, protocol_number: protocolNumber }),
  bulkSurveysSent: (count: number, protocolNumber: string) =>
    track('Bulk Surveys Sent', { count, protocol_number: protocolNumber }),

  // Navigation
  dashboardViewed: () => track('Dashboard Viewed'),
  newAnalysisPageViewed: () => track('New Analysis Page Viewed'),
  analysisResultsViewed: (protocolNumber: string) =>
    track('Analysis Results Viewed', { protocol_number: protocolNumber }),
  chartTabViewed: (tab: string) => track('Chart Tab Viewed', { tab }),
};
