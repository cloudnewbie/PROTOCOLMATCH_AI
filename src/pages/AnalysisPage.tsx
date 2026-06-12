import { useEffect, useState } from 'react';
import { AlertTriangle, ArrowLeft, ArrowUpDown, BarChart3, CheckCircle, ChevronDown, ChevronUp, Clock, Download, Info, Mail, MapPin, Send, Shield, Users, X, Zap } from 'lucide-react';
import {
  Bar, BarChart, CartesianGrid, Cell, Legend,
  RadarChart, PolarGrid, PolarAngleAxis, Radar,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import type { Session } from '@supabase/supabase-js';
import Navbar from '../components/layout/Navbar';
import { supabase } from '../lib/supabase';
import { novus } from '../lib/analytics';
import type { Protocol, SiteScore, Risk, FeasibilitySurvey } from '../lib/types';

interface AnalysisPageProps {
  session: Session;
  protocolId: string;
  onBack: () => void;
  onSignOut: () => void;
}

type SortField = 'rank' | 'score' | 'patients' | 'velocity' | 'cost';

const riskColors: Record<string, string> = {
  high: 'text-red-400 bg-red-400/10 border-red-400/20',
  medium: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
  low: 'text-sky-400 bg-sky-400/10 border-sky-400/20',
};

const riskDot: Record<string, string> = {
  high: 'bg-red-400',
  medium: 'bg-amber-400',
  low: 'bg-sky-400',
};

function ScoreBar({ value, max = 100, color = 'bg-cyan-500' }: { value: number; max?: number; color?: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex-1 bg-slate-800 rounded-full h-1.5 overflow-hidden">
        <div className={`h-full ${color} transition-all`} style={{ width: `${(value / max) * 100}%` }} />
      </div>
      <span className="text-xs text-slate-400 w-8 text-right tabular-nums">{value.toFixed(0)}</span>
    </div>
  );
}

function RiskBadge({ risk }: { risk: Risk }) {
  return (
    <div className={`flex items-start gap-2 text-xs px-3 py-2 rounded-lg border ${riskColors[risk.type]}`}>
      <AlertTriangle size={12} className="flex-shrink-0 mt-0.5" />
      <div>
        <span className="font-medium">{risk.category}: </span>
        {risk.message}
      </div>
    </div>
  );
}

interface SiteDetailModalProps {
  siteScore: SiteScore;
  onClose: () => void;
  onSendSurvey: (siteScore: SiteScore) => void;
}

function SiteDetailModal({ siteScore, onClose, onSendSurvey }: SiteDetailModalProps) {
  const site = siteScore.site!;
  const scoreComponents = [
    { label: 'Patient Availability', value: siteScore.availability_score, color: 'bg-cyan-500', weight: '30%' },
    { label: 'Enrollment Velocity', value: siteScore.velocity_score, color: 'bg-teal-500', weight: '25%' },
    { label: 'Activation Speed', value: siteScore.activation_score, color: 'bg-sky-500', weight: '15%' },
    { label: 'Retention Rate', value: siteScore.retention_score, color: 'bg-blue-500', weight: '15%' },
    { label: 'Diversity Score', value: siteScore.diversity_score, color: 'bg-emerald-500', weight: '10%' },
    { label: 'Cost Efficiency', value: siteScore.cost_score, color: 'bg-amber-500', weight: '5%' },
  ];

  const radarData = scoreComponents.map(s => ({
    subject: s.label.split(' ')[0],
    value: s.value,
    fullMark: 100,
  }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b border-slate-800 sticky top-0 bg-slate-900 z-10">
          <div>
            <h2 className="font-bold text-white text-lg leading-tight">{site.site_name}</h2>
            <div className="flex items-center gap-1.5 mt-1 text-sm text-slate-400">
              <MapPin size={13} />
              {site.city}, {site.state} · {site.institution}
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors ml-4 flex-shrink-0">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Score header */}
          <div className="flex items-center justify-between bg-slate-800/50 rounded-xl px-5 py-4">
            <div>
              <div className="text-sm text-slate-400 mb-1">Overall Score</div>
              <div className="text-4xl font-bold text-white">{siteScore.total_score.toFixed(1)}<span className="text-lg text-slate-400 font-normal">/100</span></div>
            </div>
            <div className="text-right">
              <div className="text-sm text-slate-400 mb-1">Ranking</div>
              <div className="text-2xl font-bold text-cyan-400">#{siteScore.rank_position}</div>
              <div className="text-xs text-slate-500">of 250 sites</div>
            </div>
          </div>

          {/* Radar chart */}
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData} margin={{ top: 5, right: 20, bottom: 5, left: 20 }}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Radar name="Score" dataKey="value" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.15} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* Score breakdown */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-3">Score Breakdown</h3>
            <div className="space-y-3">
              {scoreComponents.map((s, i) => (
                <div key={i}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-slate-300">{s.label}</span>
                    <span className="text-slate-500">weight: {s.weight}</span>
                  </div>
                  <ScoreBar value={s.value} color={s.color} />
                </div>
              ))}
            </div>
          </div>

          {/* Key metrics */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: Users, label: 'Matching Patients', value: siteScore.matching_patients.toLocaleString() },
              { icon: Zap, label: 'Enrollment Velocity', value: `${site.avg_enrollment_velocity} pts/mo` },
              { icon: CheckCircle, label: 'Retention Rate', value: `${(site.retention_rate * 100).toFixed(0)}%` },
              { icon: Shield, label: 'Diversity Index', value: `${(site.diversity_score * 100).toFixed(0)}/100` },
              { icon: BarChart3, label: 'Activation Time', value: `${site.avg_activation_days} days` },
              { icon: Info, label: 'Per-Patient Cost', value: `$${(site.per_patient_fee / 1000).toFixed(0)}K` },
            ].map((m, i) => (
              <div key={i} className="bg-slate-800/50 rounded-xl px-4 py-3 flex items-center gap-3">
                <m.icon size={14} className="text-slate-400 flex-shrink-0" />
                <div>
                  <div className="text-xs text-slate-500">{m.label}</div>
                  <div className="text-sm font-semibold text-white">{m.value}</div>
                </div>
              </div>
            ))}
          </div>

          {/* PI Contact */}
          {site.pi_email && (
            <div className="bg-slate-800/50 rounded-xl px-4 py-3">
              <div className="text-xs text-slate-500 mb-1">Principal Investigator</div>
              <div className="text-sm font-medium text-white">{site.principal_investigator}</div>
              <div className="text-xs text-cyan-400">{site.pi_email}</div>
            </div>
          )}

          {/* Risks */}
          {siteScore.risks.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                <AlertTriangle size={14} className="text-amber-400" />
                Risk Flags ({siteScore.risks.length})
              </h3>
              <div className="space-y-2">
                {siteScore.risks.map((r, i) => <RiskBadge key={i} risk={r} />)}
              </div>
            </div>
          )}

          {/* Projections */}
          {siteScore.projected_enrollment_months && (
            <div className="bg-slate-800/30 rounded-xl px-5 py-4 border border-slate-700/50">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-xs text-slate-500 mb-1">Projected Enrollment</div>
                  <div className="text-lg font-bold text-white">{siteScore.projected_enrollment_months} months</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 mb-1">Estimated Site Cost</div>
                  <div className="text-lg font-bold text-white">${((siteScore.estimated_cost || 0) / 1000000).toFixed(1)}M</div>
                </div>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              onClick={() => onSendSurvey(siteScore)}
              className="flex-1 flex items-center justify-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-white px-4 py-3 rounded-xl text-sm font-semibold transition-colors"
            >
              <Send size={14} />
              Send Feasibility Survey
            </button>
            <button
              onClick={onClose}
              className="px-4 py-3 rounded-xl text-sm text-slate-400 hover:text-white border border-slate-700 hover:border-slate-600 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function exportReport(protocol: Protocol | null, scores: SiteScore[], surveysSent: Set<string>) {
  if (!protocol) return;
  const top10 = scores.slice(0, 10);
  const highRisk = scores.filter(s => s.risks.some(r => r.type === 'high')).length;
  const surveyed = scores.filter(s => surveysSent.has(s.site_id)).length;

  const rows = top10.map((s, i) => `
    <tr style="border-bottom:1px solid #e2e8f0;">
      <td style="padding:10px 12px;font-weight:700;color:#0891b2;">#${s.rank_position}</td>
      <td style="padding:10px 12px;">
        <div style="font-weight:600;color:#1e293b;">${s.site?.site_name || 'Unknown'}</div>
        <div style="font-size:12px;color:#64748b;">${s.site?.city}, ${s.site?.state}</div>
      </td>
      <td style="padding:10px 12px;font-weight:700;color:${s.total_score >= 80 ? '#059669' : s.total_score >= 65 ? '#d97706' : '#dc2626'};">${s.total_score.toFixed(1)}</td>
      <td style="padding:10px 12px;">${s.matching_patients.toLocaleString()}</td>
      <td style="padding:10px 12px;">${s.site?.avg_enrollment_velocity}/mo</td>
      <td style="padding:10px 12px;">$${((s.site?.per_patient_fee || 0) / 1000).toFixed(0)}K</td>
      <td style="padding:10px 12px;">${s.risks.length === 0 ? '<span style="color:#059669;">None</span>' : `<span style="color:${s.risks.some(r => r.type === 'high') ? '#dc2626' : '#d97706'};">${s.risks.length} flag(s)</span>`}</td>
      <td style="padding:10px 12px;">${surveysSent.has(s.site_id) ? '<span style="color:#059669;">Sent</span>' : '<span style="color:#94a3b8;">Pending</span>'}</td>
    </tr>
  `).join('');

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>ProtocolMatch AI — ${protocol.protocol_number}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #1e293b; margin: 0; padding: 40px; background: #fff; }
    .header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 32px; padding-bottom: 24px; border-bottom: 2px solid #e2e8f0; }
    .logo { font-size: 20px; font-weight: 800; color: #0891b2; }
    .date { font-size: 12px; color: #94a3b8; }
    .protocol-title { font-size: 26px; font-weight: 800; color: #1e293b; margin-bottom: 4px; }
    .protocol-sub { font-size: 14px; color: #64748b; margin-bottom: 28px; }
    .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 32px; }
    .stat-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; }
    .stat-value { font-size: 24px; font-weight: 800; color: #0891b2; margin-bottom: 4px; }
    .stat-label { font-size: 12px; color: #64748b; }
    h2 { font-size: 16px; font-weight: 700; color: #1e293b; margin: 0 0 16px; }
    table { width: 100%; border-collapse: collapse; background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
    thead { background: #f1f5f9; }
    th { padding: 10px 12px; text-align: left; font-size: 11px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; }
    .footer { margin-top: 40px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #94a3b8; display: flex; justify-content: space-between; }
  </style>
</head>
<body>
  <div class="header">
    <div class="logo">ProtocolMatch AI</div>
    <div class="date">Generated ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
  </div>
  <div class="protocol-title">${protocol.protocol_number}</div>
  <div class="protocol-sub">${protocol.indication || ''} &nbsp;·&nbsp; ${protocol.sponsor || ''} &nbsp;·&nbsp; ${protocol.phase || ''}</div>
  <div class="stats">
    <div class="stat-card"><div class="stat-value">${scores.length}</div><div class="stat-label">Sites Analyzed</div></div>
    <div class="stat-card"><div class="stat-value">${scores[0]?.total_score.toFixed(1) || '—'}</div><div class="stat-label">Top Site Score</div></div>
    <div class="stat-card"><div class="stat-value">${highRisk}</div><div class="stat-label">High-Risk Sites</div></div>
    <div class="stat-card"><div class="stat-value">${surveyed}</div><div class="stat-label">Surveys Sent</div></div>
  </div>
  <h2>Top 10 Ranked Sites</h2>
  <table>
    <thead>
      <tr>
        <th>Rank</th><th>Site</th><th>Score</th><th>Patients</th><th>Velocity</th><th>Cost/Pt</th><th>Risks</th><th>Survey</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
  <div class="footer">
    <span>ProtocolMatch AI — Powered by Novus.ai · World Product Day 2026</span>
    <span>Confidential — For internal use only</span>
  </div>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${protocol.protocol_number}-site-report.html`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function AnalysisPage({ session, protocolId, onBack, onSignOut }: AnalysisPageProps) {
  const [protocol, setProtocol] = useState<Protocol | null>(null);
  const [scores, setScores] = useState<SiteScore[]>([]);
  const [surveysData, setSurveysData] = useState<FeasibilitySurvey[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSite, setSelectedSite] = useState<SiteScore | null>(null);
  const [sortField, setSortField] = useState<SortField>('rank');
  const [sortAsc, setSortAsc] = useState(true);
  const [surveysSent, setSurveysSent] = useState<Set<string>>(new Set());
  const [surveyStatuses, setSurveyStatuses] = useState<Record<string, FeasibilitySurvey['status']>>({});
  const [expandedProtocol, setExpandedProtocol] = useState(false);
  const [activeTab, setActiveTab] = useState<'table' | 'chart' | 'surveys'>('table');

  useEffect(() => {
    const load = async () => {
      const [{ data: prot }, { data: siteScores }, { data: surveys }] = await Promise.all([
        supabase.from('protocols').select('*').eq('id', protocolId).maybeSingle(),
        supabase
          .from('site_scores')
          .select('*, site:sites(*)')
          .eq('protocol_id', protocolId)
          .order('rank_position', { ascending: true })
          .limit(50),
        supabase
          .from('feasibility_surveys')
          .select('*, site:sites(*)')
          .eq('protocol_id', protocolId),
      ]);
      if (prot) setProtocol(prot as Protocol);
      if (siteScores) setScores(siteScores as SiteScore[]);
      if (surveys) {
        const sentIds = new Set(surveys.map((s: FeasibilitySurvey) => s.site_id));
        setSurveysSent(sentIds);
        const statuses: Record<string, FeasibilitySurvey['status']> = {};
        surveys.forEach((s: FeasibilitySurvey) => { statuses[s.site_id] = s.status; });
        setSurveyStatuses(statuses);
        setSurveysData(surveys as FeasibilitySurvey[]);
      }
      setLoading(false);
      if (prot) novus.analysisResultsViewed(prot.protocol_number);
    };
    load();
  }, [protocolId]);

  const sortedScores = [...scores].sort((a, b) => {
    let diff = 0;
    if (sortField === 'rank') diff = a.rank_position - b.rank_position;
    else if (sortField === 'score') diff = b.total_score - a.total_score;
    else if (sortField === 'patients') diff = b.matching_patients - a.matching_patients;
    else if (sortField === 'velocity') diff = (b.site?.avg_enrollment_velocity || 0) - (a.site?.avg_enrollment_velocity || 0);
    else if (sortField === 'cost') diff = (a.site?.per_patient_fee || 0) - (b.site?.per_patient_fee || 0);
    return sortAsc ? diff : -diff;
  });

  const handleSort = (field: SortField) => {
    if (sortField === field) setSortAsc(!sortAsc);
    else { setSortField(field); setSortAsc(true); }
  };

  const sendSurvey = async (siteScore: SiteScore) => {
    setSurveysSent(prev => new Set([...prev, siteScore.site_id]));
    setSurveyStatuses(prev => ({ ...prev, [siteScore.site_id]: 'sent' }));
    const newSurvey: FeasibilitySurvey = {
      id: crypto.randomUUID(),
      protocol_id: protocolId,
      site_id: siteScore.site_id,
      status: 'sent',
      survey_sent_at: new Date().toISOString(),
      recipient_email: siteScore.site?.pi_email || '',
      responded_at: null,
      response_data: {},
      reminders_sent: [],
      site: siteScore.site,
    };
    await supabase.from('feasibility_surveys').upsert({
      protocol_id: protocolId,
      site_id: siteScore.site_id,
      status: 'sent',
      survey_sent_at: newSurvey.survey_sent_at,
      recipient_email: newSurvey.recipient_email,
    }, { onConflict: 'protocol_id,site_id' });
    setSurveysData(prev => {
      const existing = prev.findIndex(s => s.site_id === siteScore.site_id);
      if (existing >= 0) {
        const updated = [...prev];
        updated[existing] = { ...updated[existing], status: 'sent' };
        return updated;
      }
      return [...prev, newSurvey];
    });
    novus.feasibilitySurveySent(siteScore.site_id, siteScore.site?.site_name || '', protocol?.protocol_number || '', siteScore.rank_position, siteScore.total_score, siteScore.site?.pi_email || '');
    setSelectedSite(null);
  };

  const highRisk = scores.filter(s => s.risks.some(r => r.type === 'high')).length;
  const mediumRisk = scores.filter(s => s.risks.some(r => r.type === 'medium') && !s.risks.some(r => r.type === 'high')).length;
  const topScore = scores[0]?.total_score || 0;

  const chartData = sortedScores.slice(0, 10).map(s => ({
    name: s.site?.site_name?.split(' ').slice(0, 2).join(' ') || s.site_id,
    score: s.total_score,
    availability: s.availability_score,
    velocity: s.velocity_score,
    diversity: s.diversity_score,
  }));

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-400 text-sm">Loading analysis...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar session={session} onNewAnalysis={() => {}} onDashboard={onBack} onSignOut={onSignOut} />

      <main className="max-w-7xl mx-auto px-6 pt-24 pb-16">
        {/* Back + header */}
        <button onClick={onBack} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm mb-6">
          <ArrowLeft size={16} />
          Back to Dashboard
        </button>

        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold text-white">{protocol?.protocol_number}</h1>
              {protocol?.phase && (
                <span className="text-xs bg-sky-500/10 text-sky-400 border border-sky-500/20 px-2.5 py-1 rounded-full">
                  {protocol.phase}
                </span>
              )}
              <span className="text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-1 rounded-full">
                Analyzed
              </span>
            </div>
            <p className="text-slate-400 text-sm">{protocol?.indication} · {protocol?.sponsor}</p>
          </div>
          <div className="flex items-center gap-3 flex-shrink-0">
            <button
              onClick={() => {
                const top20 = sortedScores.slice(0, 20);
                const unsent = top20.filter(s => !surveysSent.has(s.site_id));
                unsent.forEach(s => sendSurvey(s));
                novus.bulkSurveysSent(unsent.length, protocol?.protocol_number || '', surveysSent.size, top20.length);
              }}
              className="flex items-center gap-2 text-sm text-slate-300 hover:text-white border border-slate-700 hover:border-slate-600 px-4 py-2 rounded-xl transition-colors"
            >
              <Mail size={14} />
              Send Top 20 Surveys
            </button>
            <button className="flex items-center gap-2 text-sm bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-xl transition-colors"
              onClick={() => {
                novus.reportExported(protocol?.protocol_number || '', 'html', Math.min(10, sortedScores.length), surveysSent.size, highRisk);
                exportReport(protocol, sortedScores, surveysSent);
              }}
            >
              <Download size={14} />
              Export Report
            </button>
          </div>
        </div>

        {/* Protocol summary (collapsible) */}
        {protocol && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl mb-6 overflow-hidden">
            <button
              onClick={() => setExpandedProtocol(!expandedProtocol)}
              className="w-full flex items-center justify-between px-5 py-4 hover:bg-slate-800/30 transition-colors"
            >
              <div className="flex items-center gap-2 text-sm font-medium text-white">
                <Info size={14} className="text-cyan-400" />
                Protocol Details
              </div>
              {expandedProtocol ? <ChevronUp size={16} className="text-slate-400" /> : <ChevronDown size={16} className="text-slate-400" />}
            </button>
            {expandedProtocol && (
              <div className="px-5 pb-5 border-t border-slate-800">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 mb-4">
                  {[
                    { label: 'Target Enrollment', value: `${protocol.target_enrollment} patients` },
                    { label: 'Duration', value: `${protocol.duration_months} months` },
                    { label: 'ICD-10 Code', value: (protocol.icd10_codes as Array<{ code: string }>)?.[0]?.code || 'N/A' },
                    { label: 'Age Range', value: `${protocol.age_range?.min || 18}–${protocol.age_range?.max >= 999 ? '+' : protocol.age_range?.max || 99} yrs` },
                  ].map((f, i) => (
                    <div key={i}>
                      <div className="text-xs text-slate-500 mb-1">{f.label}</div>
                      <div className="text-sm font-medium text-white">{f.value}</div>
                    </div>
                  ))}
                </div>
                {(protocol.inclusion_criteria as Array<{ text: string; type: string }>)?.length > 0 && (
                  <div>
                    <div className="text-xs text-slate-500 mb-2">Key Eligibility Criteria</div>
                    <div className="space-y-1.5">
                      {(protocol.inclusion_criteria as Array<{ text: string; type: string }>).slice(0, 3).map((c, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs">
                          <span className="bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded flex-shrink-0">INC</span>
                          <span className="text-slate-300">{c.text}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Stats row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Sites Analyzed', value: scores.length, sub: 'across 250 sites', color: 'text-cyan-400' },
            { label: 'Top Score', value: `${topScore.toFixed(1)}`, sub: '#1 ranked site', color: 'text-emerald-400' },
            { label: 'High Risk Sites', value: highRisk, sub: `${mediumRisk} medium risk`, color: 'text-red-400' },
            { label: 'Surveys Sent', value: surveysSent.size, sub: 'awaiting response', color: 'text-amber-400' },
          ].map((s, i) => (
            <div key={i} className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-4">
              <div className="text-xs text-slate-400 mb-1">{s.label}</div>
              <div className={`text-2xl font-bold ${s.color} mb-0.5`}>{s.value}</div>
              <div className="text-xs text-slate-500">{s.sub}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-slate-900 border border-slate-800 rounded-xl p-1 mb-4 w-fit">
          {(['table', 'chart', 'surveys'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => {
                setActiveTab(tab);
                novus.chartTabViewed(tab);
              }}
              className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${
                activeTab === tab ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab === 'table' ? 'Site Rankings' : tab === 'chart' ? 'Score Charts' : (
                <span className="flex items-center gap-1.5">
                  Surveys
                  {surveysSent.size > 0 && (
                    <span className="bg-cyan-500 text-white text-xs rounded-full px-1.5 py-0 leading-4 min-w-4 text-center">{surveysSent.size}</span>
                  )}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Table view */}
        {activeTab === 'table' && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-800">
                    {[
                      { field: 'rank' as SortField, label: 'Rank' },
                      { field: 'score' as SortField, label: 'Site' },
                      { field: 'score' as SortField, label: 'Score' },
                      { field: 'patients' as SortField, label: 'Patients' },
                      { field: 'velocity' as SortField, label: 'Velocity' },
                      { field: 'cost' as SortField, label: 'Cost/pt' },
                      { field: 'rank' as SortField, label: 'Risks' },
                      { field: 'rank' as SortField, label: 'Actions' },
                    ].map((col, i) => (
                      <th
                        key={i}
                        onClick={() => i > 0 && i < 6 ? handleSort(col.field) : undefined}
                        className={`text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider ${i > 0 && i < 6 ? 'cursor-pointer hover:text-white' : ''}`}
                      >
                        <div className="flex items-center gap-1">
                          {col.label}
                          {sortField === col.field && i > 0 && i < 6 && (
                            <ArrowUpDown size={11} className="text-cyan-400" />
                          )}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sortedScores.map((s, idx) => (
                    <tr
                      key={s.id}
                      className="border-b border-slate-800/50 hover:bg-slate-800/30 cursor-pointer transition-colors"
                      onClick={() => {
                        setSelectedSite(s);
                        novus.siteDetailViewed(s.site?.site_name || s.site_id, s.rank_position, s.total_score, protocol?.protocol_number || '', s.risks.length, s.matching_patients, s.site?.city || '', s.site?.state || '');
                      }}
                    >
                      <td className="px-4 py-4">
                        <span className={`text-sm font-bold ${idx < 3 ? 'text-cyan-400' : 'text-slate-400'}`}>
                          #{s.rank_position}
                        </span>
                      </td>
                      <td className="px-4 py-4 min-w-0">
                        <div className="font-medium text-white text-sm leading-tight max-w-48 truncate">{s.site?.site_name}</div>
                        <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                          <MapPin size={10} />
                          {s.site?.city}, {s.site?.state}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-16">
                            <div className="bg-slate-800 rounded-full h-1.5 overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all ${s.total_score >= 80 ? 'bg-emerald-500' : s.total_score >= 65 ? 'bg-amber-500' : 'bg-red-500'}`}
                                style={{ width: `${s.total_score}%` }}
                              />
                            </div>
                          </div>
                          <span className="text-sm font-semibold text-white tabular-nums">{s.total_score.toFixed(1)}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-sm text-slate-300 tabular-nums">{s.matching_patients}</td>
                      <td className="px-4 py-4 text-sm text-slate-300 tabular-nums">{s.site?.avg_enrollment_velocity}/mo</td>
                      <td className="px-4 py-4 text-sm text-slate-300 tabular-nums">${((s.site?.per_patient_fee || 0) / 1000).toFixed(0)}K</td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-1">
                          {s.risks.filter(r => r.type === 'high').length > 0 && (
                            <span className="w-2 h-2 rounded-full bg-red-400" />
                          )}
                          {s.risks.filter(r => r.type === 'medium').length > 0 && (
                            <span className="w-2 h-2 rounded-full bg-amber-400" />
                          )}
                          {s.risks.length === 0 && (
                            <span className="text-xs text-slate-500">None</span>
                          )}
                          {s.risks.length > 0 && (
                            <span className="text-xs text-slate-400 ml-1">{s.risks.length}</span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-4" onClick={e => e.stopPropagation()}>
                        <button
                          onClick={() => sendSurvey(s)}
                          disabled={surveysSent.has(s.site_id)}
                          className={`flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg transition-colors ${
                            surveysSent.has(s.site_id)
                              ? 'bg-emerald-500/10 text-emerald-400 cursor-default'
                              : 'bg-slate-800 hover:bg-cyan-500/10 text-slate-300 hover:text-cyan-300 border border-slate-700 hover:border-cyan-500/30'
                          }`}
                        >
                          {surveysSent.has(s.site_id) ? <CheckCircle size={11} /> : <Send size={11} />}
                          {surveysSent.has(s.site_id) ? 'Sent' : 'Survey'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Chart view */}
        {activeTab === 'chart' && (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h3 className="font-semibold text-white mb-5 text-sm">Top 10 Sites — Overall Score</h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 0, right: 0, bottom: 40, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: '#64748b', fontSize: 10 }}
                      angle={-35}
                      textAnchor="end"
                      interval={0}
                    />
                    <YAxis tick={{ fill: '#64748b', fontSize: 11 }} domain={[0, 100]} />
                    <Tooltip
                      contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: '8px', fontSize: '12px' }}
                      labelStyle={{ color: '#e2e8f0' }}
                    />
                    <Bar dataKey="score" fill="#06b6d4" radius={[4, 4, 0, 0]}>
                      {chartData.map((_, i) => (
                        <Cell key={i} fill={i < 3 ? '#06b6d4' : '#0e7490'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h3 className="font-semibold text-white mb-5 text-sm">Top 10 Sites — Score Breakdown</h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 0, right: 0, bottom: 40, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 10 }} angle={-35} textAnchor="end" interval={0} />
                    <YAxis tick={{ fill: '#64748b', fontSize: 11 }} domain={[0, 100]} />
                    <Tooltip
                      contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: '8px', fontSize: '12px' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', color: '#94a3b8', paddingTop: '8px' }} />
                    <Bar dataKey="availability" name="Availability" fill="#06b6d4" radius={[2, 2, 0, 0]} stackId="a" />
                    <Bar dataKey="velocity" name="Velocity" fill="#0d9488" radius={[2, 2, 0, 0]} stackId="a" />
                    <Bar dataKey="diversity" name="Diversity" fill="#0ea5e9" radius={[2, 2, 0, 0]} stackId="a" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Risk summary */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h3 className="font-semibold text-white mb-5 text-sm">Risk Summary</h3>
              <div className="grid grid-cols-3 gap-4 mb-6">
                {[
                  { label: 'High Risk', count: highRisk, color: 'text-red-400', bg: 'bg-red-400/10 border-red-400/20' },
                  { label: 'Medium Risk', count: mediumRisk, color: 'text-amber-400', bg: 'bg-amber-400/10 border-amber-400/20' },
                  { label: 'No Risk Flags', count: scores.length - highRisk - mediumRisk, color: 'text-emerald-400', bg: 'bg-emerald-400/10 border-emerald-400/20' },
                ].map((r, i) => (
                  <div key={i} className={`text-center py-4 rounded-xl border ${r.bg}`}>
                    <div className={`text-2xl font-bold ${r.color} mb-1`}>{r.count}</div>
                    <div className="text-xs text-slate-400">{r.label}</div>
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                {scores.filter(s => s.risks.length > 0).slice(0, 5).map((s, i) => (
                  <div key={i} className="flex items-start gap-3 text-xs">
                    <span className="text-slate-500 flex-shrink-0 w-20 truncate">{s.site?.site_name?.split(' ').slice(0, 2).join(' ')}</span>
                    <div className="flex flex-wrap gap-1">
                      {s.risks.map((r, j) => (
                        <span key={j} className={`flex items-center gap-1 px-2 py-0.5 rounded-full border ${riskColors[r.type]}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${riskDot[r.type]}`} />
                          {r.category}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Surveys tab */}
        {activeTab === 'surveys' && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
              <h3 className="font-semibold text-white">Feasibility Survey Tracker</h3>
              <span className="text-xs text-slate-500">{surveysData.length} surveys total</span>
            </div>
            {surveysData.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
                <div className="w-14 h-14 bg-slate-800 rounded-2xl flex items-center justify-center mb-4">
                  <Mail size={24} className="text-slate-500" />
                </div>
                <h4 className="text-base font-semibold text-white mb-2">No surveys sent yet</h4>
                <p className="text-sm text-slate-400 max-w-xs">Send feasibility surveys to site PIs from the Site Rankings tab, then track their responses here.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-800/50">
                {surveysData.map((survey) => {
                  const statusConfig: Record<FeasibilitySurvey['status'], { label: string; color: string; bg: string }> = {
                    pending: { label: 'Pending', color: 'text-slate-400', bg: 'bg-slate-500/10' },
                    sent: { label: 'Sent', color: 'text-amber-400', bg: 'bg-amber-500/10' },
                    responded: { label: 'Responded', color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
                    declined: { label: 'Declined', color: 'text-red-400', bg: 'bg-red-500/10' },
                    no_response: { label: 'No Response', color: 'text-slate-400', bg: 'bg-slate-500/10' },
                  };
                  const cfg = statusConfig[survey.status];
                  return (
                    <div key={survey.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-6 py-4 hover:bg-slate-800/20 transition-colors">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-9 h-9 bg-slate-800 rounded-xl flex items-center justify-center flex-shrink-0">
                          <Mail size={15} className="text-cyan-400" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-white truncate">{survey.site?.site_name || survey.site_id}</div>
                          <div className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                            {survey.site && <><MapPin size={10} />{survey.site.city}, {survey.site.state} · </>}
                            {survey.recipient_email && <span className="truncate max-w-40">{survey.recipient_email}</span>}
                          </div>
                          {survey.survey_sent_at && (
                            <div className="text-xs text-slate-600 flex items-center gap-1 mt-0.5">
                              <Clock size={10} />
                              Sent {new Date(survey.survey_sent_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 ml-12 sm:ml-0 flex-shrink-0">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${cfg.bg} ${cfg.color}`}>
                          {cfg.label}
                        </span>
                        <select
                          value={survey.status}
                          onChange={async (e) => {
                            const newStatus = e.target.value as FeasibilitySurvey['status'];
                            const oldStatus = survey.status;
                            await supabase.from('feasibility_surveys')
                              .update({ status: newStatus, responded_at: newStatus === 'responded' ? new Date().toISOString() : null })
                              .eq('protocol_id', protocolId)
                              .eq('site_id', survey.site_id);
                            setSurveysData(prev => prev.map(s => s.site_id === survey.site_id ? { ...s, status: newStatus } : s));
                            setSurveyStatuses(prev => ({ ...prev, [survey.site_id]: newStatus }));
                            novus.surveyStatusUpdated(survey.site_id, survey.site?.site_name || survey.site_id, protocol?.protocol_number || '', oldStatus, newStatus, survey.recipient_email || '');
                          }}
                          className="text-xs bg-slate-800 border border-slate-700 text-slate-300 rounded-lg px-2 py-1.5 focus:outline-none focus:border-cyan-500 cursor-pointer"
                        >
                          <option value="sent">Sent</option>
                          <option value="responded">Responded</option>
                          <option value="declined">Declined</option>
                          <option value="no_response">No Response</option>
                        </select>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            {surveysData.length > 0 && (
              <div className="px-6 py-4 border-t border-slate-800 grid grid-cols-4 gap-4">
                {[
                  { label: 'Sent', status: 'sent', color: 'text-amber-400' },
                  { label: 'Responded', status: 'responded', color: 'text-emerald-400' },
                  { label: 'Declined', status: 'declined', color: 'text-red-400' },
                  { label: 'No Response', status: 'no_response', color: 'text-slate-400' },
                ].map((s, i) => (
                  <div key={i} className="text-center">
                    <div className={`text-xl font-bold ${s.color}`}>
                      {surveysData.filter(sv => sv.status === s.status).length}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">{s.label}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Site Detail Modal */}
      {selectedSite && (
        <SiteDetailModal
          siteScore={selectedSite}
          onClose={() => setSelectedSite(null)}
          onSendSurvey={sendSurvey}
        />
      )}
    </div>
  );
}
