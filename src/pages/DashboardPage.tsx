import { useEffect, useState } from 'react';
import { BarChart3, Clock, FileText, Plus, Sparkles, TrendingUp, Users } from 'lucide-react';
import type { Session } from '@supabase/supabase-js';
import Navbar from '../components/layout/Navbar';
import { supabase } from '../lib/supabase';
import { novus } from '../lib/analytics';
import type { Protocol } from '../lib/types';
import type { SiteScore } from '../lib/types';

interface DashboardPageProps {
  session: Session;
  onSignOut: () => void;
  onNewAnalysis: () => void;
  onViewAnalysis: (id: string) => void;
}

const phaseColors: Record<string, string> = {
  'Phase I': 'bg-amber-500/15 text-amber-400 border-amber-500/20',
  'Phase II': 'bg-sky-500/15 text-sky-400 border-sky-500/20',
  'Phase III': 'bg-teal-500/15 text-teal-400 border-teal-500/20',
  'Phase IV': 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
};

const statusColors: Record<string, string> = {
  pending: 'bg-slate-500/15 text-slate-400',
  parsing: 'bg-amber-500/15 text-amber-400',
  analyzed: 'bg-emerald-500/15 text-emerald-400',
  failed: 'bg-red-500/15 text-red-400',
};

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor(diff / 3600000);
  const mins = Math.floor(diff / 60000);
  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  return `${mins}m ago`;
}

export default function DashboardPage({ session, onSignOut, onNewAnalysis, onViewAnalysis }: DashboardPageProps) {
  const [protocols, setProtocols] = useState<Protocol[]>([]);
  const [loading, setLoading] = useState(true);
  const [siteCount, setSiteCount] = useState(0);
  const [avgScore, setAvgScore] = useState<number | null>(null);

  useEffect(() => {
    const loadData = async () => {
      const [{ data: prots }, { count }] = await Promise.all([
        supabase.from('protocols').select('*').eq('user_id', session.user.id).order('uploaded_at', { ascending: false }),
        supabase.from('sites').select('*', { count: 'exact', head: true }),
      ]);
      if (prots) {
        setProtocols(prots as Protocol[]);
        const analyzedIds = (prots as Protocol[]).filter(p => p.status === 'analyzed').map(p => p.id);
        if (analyzedIds.length > 0) {
          const { data: topScores } = await supabase
            .from('site_scores')
            .select('total_score')
            .in('protocol_id', analyzedIds)
            .eq('rank_position', 1);
          if (topScores && topScores.length > 0) {
            const avg = topScores.reduce((sum: number, s: SiteScore) => sum + s.total_score, 0) / topScores.length;
            setAvgScore(Math.round(avg));
          }
        }
      }
      if (count) setSiteCount(count);
      setLoading(false);
      novus.dashboardViewed();
    };
    loadData();
  }, [session.user.id]);

  const analyzedCount = protocols.filter(p => p.status === 'analyzed').length;

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar session={session} onNewAnalysis={onNewAnalysis} onDashboard={() => {}} onSignOut={onSignOut} currentPage="dashboard" />

      <main className="max-w-7xl mx-auto px-6 pt-24 pb-16">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Protocol Dashboard</h1>
            <p className="text-slate-400 text-sm mt-1">Manage your clinical trial site analyses</p>
          </div>
          <button
            onClick={onNewAnalysis}
            className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-colors"
          >
            <Plus size={16} />
            New Analysis
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { icon: FileText, label: 'Protocols Analyzed', value: analyzedCount, sub: `${protocols.length} total uploaded`, color: 'text-cyan-400', bg: 'bg-cyan-400/10' },
            { icon: Users, label: 'Sites in Database', value: siteCount, sub: 'Across the US', color: 'text-teal-400', bg: 'bg-teal-400/10' },
            { icon: TrendingUp, label: 'Avg Top Score', value: avgScore !== null ? `${avgScore}%` : '—', sub: 'Best site per protocol', color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
            { icon: Clock, label: 'Time Saved', value: '~48hrs', sub: 'vs. 6-month manual process', color: 'text-sky-400', bg: 'bg-sky-400/10' },
          ].map((stat, i) => (
            <div key={i} className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-slate-400">{stat.label}</span>
                <div className={`w-8 h-8 ${stat.bg} rounded-lg flex items-center justify-center`}>
                  <stat.icon size={15} className={stat.color} />
                </div>
              </div>
              <div className="text-2xl font-bold text-white mb-0.5">{stat.value}</div>
              <div className="text-xs text-slate-500">{stat.sub}</div>
            </div>
          ))}
        </div>

        {/* Protocol List */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
            <h2 className="font-semibold text-white">Recent Analyses</h2>
            <span className="text-xs text-slate-500">{protocols.length} protocols</span>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : protocols.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
              <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mb-5">
                <Sparkles size={28} className="text-slate-500" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">No analyses yet</h3>
              <p className="text-slate-400 text-sm max-w-sm mb-6">
                Upload your first trial protocol PDF and let ProtocolMatch AI identify the best sites in minutes.
              </p>
              <button
                onClick={onNewAnalysis}
                className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-colors"
              >
                <Plus size={15} />
                Start Your First Analysis
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-800/50">
              {protocols.map((protocol) => (
                <div
                  key={protocol.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-6 py-5 hover:bg-slate-800/30 transition-colors cursor-pointer"
                  onClick={() => protocol.status === 'analyzed' && onViewAnalysis(protocol.id)}
                >
                  <div className="flex items-start gap-4 min-w-0">
                    <div className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5">
                      <BarChart3 size={18} className="text-cyan-400" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="font-semibold text-white text-sm">{protocol.protocol_number}</span>
                        {protocol.phase && (
                          <span className={`text-xs px-2 py-0.5 rounded-full border ${phaseColors[protocol.phase] || 'bg-slate-700 text-slate-300 border-slate-600'}`}>
                            {protocol.phase}
                          </span>
                        )}
                        <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[protocol.status]}`}>
                          {protocol.status === 'analyzed' ? 'Analyzed' : protocol.status === 'parsing' ? 'Parsing...' : protocol.status === 'failed' ? 'Failed' : 'Pending'}
                        </span>
                      </div>
                      <div className="text-sm text-slate-400 truncate mb-1">{protocol.indication || protocol.title || 'Protocol'}</div>
                      <div className="flex items-center gap-3 text-xs text-slate-500">
                        <span>{protocol.sponsor || 'Unknown sponsor'}</span>
                        <span>·</span>
                        <span>Target: {protocol.target_enrollment} patients</span>
                        <span>·</span>
                        <span>{timeAgo(protocol.uploaded_at)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 ml-14 sm:ml-0 flex-shrink-0">
                    {protocol.status === 'analyzed' && (
                      <button
                        onClick={(e) => { e.stopPropagation(); onViewAnalysis(protocol.id); }}
                        className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white px-3 py-1.5 rounded-lg transition-colors border border-slate-700"
                      >
                        View Report
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
