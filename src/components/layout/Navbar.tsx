import { useState } from 'react';
import { Activity, BarChart3, ChevronDown, FlaskConical, LogOut, Plus, Settings, User, X, Building2, Mail, Calendar } from 'lucide-react';
import type { Session } from '@supabase/supabase-js';

interface NavbarProps {
  session: Session;
  onNewAnalysis: () => void;
  onDashboard: () => void;
  onSignOut: () => void;
  currentPage?: string;
}

function SitesDrawer({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[60] flex" onClick={onClose}>
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
      <div className="absolute right-0 top-0 h-full w-full max-w-md bg-slate-900 border-l border-slate-700/50 shadow-2xl flex flex-col" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <FlaskConical size={16} className="text-cyan-400" />
            <span className="font-semibold text-white">Site Database</span>
            <span className="text-xs bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full">250 sites</span>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <p className="text-sm text-slate-400">Browse all clinical research sites in the ProtocolMatch database. Sites are scored per-protocol based on 6 weighted factors.</p>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Total Sites', value: '250', color: 'text-cyan-400' },
              { label: 'US States', value: '42', color: 'text-teal-400' },
              { label: 'Avg Activation', value: '34 days', color: 'text-sky-400' },
              { label: 'Avg Retention', value: '87%', color: 'text-emerald-400' },
            ].map((s, i) => (
              <div key={i} className="bg-slate-800/60 rounded-xl px-4 py-3 border border-slate-700/50">
                <div className={`text-lg font-bold ${s.color}`}>{s.value}</div>
                <div className="text-xs text-slate-500 mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
          <div className="bg-slate-800/30 rounded-xl p-4 border border-slate-700/30">
            <h3 className="text-sm font-medium text-white mb-3">Scoring Dimensions</h3>
            <div className="space-y-2.5">
              {[
                { label: 'Patient Availability', weight: '30%', color: 'bg-cyan-500' },
                { label: 'Enrollment Velocity', weight: '25%', color: 'bg-teal-500' },
                { label: 'Site Activation Speed', weight: '15%', color: 'bg-sky-500' },
                { label: 'Retention Rate', weight: '15%', color: 'bg-blue-500' },
                { label: 'Diversity Score', weight: '10%', color: 'bg-emerald-500' },
                { label: 'Cost Efficiency', weight: '5%', color: 'bg-amber-500' },
              ].map((d, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${d.color}`} />
                  <span className="text-xs text-slate-300 flex-1">{d.label}</span>
                  <span className="text-xs font-semibold text-slate-400">{d.weight}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-cyan-500/5 border border-cyan-500/20 rounded-xl p-4">
            <p className="text-xs text-cyan-300">Run a new protocol analysis to see all 250 sites ranked specifically for your trial criteria.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProfileModal({ session, onClose }: { session: Session; onClose: () => void }) {
  const userName = session.user.user_metadata?.full_name || session.user.email?.split('@')[0] || 'User';
  const company = session.user.user_metadata?.company || 'Not set';
  const createdAt = new Date(session.user.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const userInitials = userName.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-slate-900 border border-slate-700/50 rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <span className="font-semibold text-white">Your Profile</span>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors"><X size={18} /></button>
        </div>
        <div className="p-6 space-y-5">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-gradient-to-br from-cyan-500 to-teal-600 rounded-2xl flex items-center justify-center text-xl font-bold text-white">
              {userInitials}
            </div>
            <div>
              <div className="font-semibold text-white">{userName}</div>
              <div className="text-sm text-slate-400">Clinical Operations</div>
            </div>
          </div>
          <div className="space-y-3">
            {[
              { icon: Mail, label: 'Email', value: session.user.email || '' },
              { icon: Building2, label: 'Company', value: company },
              { icon: Calendar, label: 'Member since', value: createdAt },
            ].map((f, i) => (
              <div key={i} className="flex items-center gap-3 bg-slate-800/50 rounded-xl px-4 py-3">
                <f.icon size={14} className="text-slate-400 flex-shrink-0" />
                <div>
                  <div className="text-xs text-slate-500">{f.label}</div>
                  <div className="text-sm text-white">{f.value}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function SettingsModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-slate-900 border border-slate-700/50 rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <span className="font-semibold text-white">Settings</span>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors"><X size={18} /></button>
        </div>
        <div className="p-6 space-y-4">
          {[
            { label: 'Email Notifications', desc: 'Survey response alerts', defaultOn: true },
            { label: 'Weekly Digest', desc: 'Summary of active protocols', defaultOn: false },
            { label: 'Risk Alerts', desc: 'Notify on high-risk site flags', defaultOn: true },
          ].map((s, i) => (
            <div key={i} className="flex items-center justify-between bg-slate-800/50 rounded-xl px-4 py-3">
              <div>
                <div className="text-sm font-medium text-white">{s.label}</div>
                <div className="text-xs text-slate-500">{s.desc}</div>
              </div>
              <button
                className={`w-10 h-5 rounded-full transition-colors relative ${s.defaultOn ? 'bg-cyan-500' : 'bg-slate-700'}`}
              >
                <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${s.defaultOn ? 'translate-x-5' : 'translate-x-0.5'}`} />
              </button>
            </div>
          ))}
          <div className="pt-2">
            <div className="text-xs text-slate-500 text-center">Settings are saved automatically</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Navbar({ session, onNewAnalysis, onDashboard, onSignOut, currentPage }: NavbarProps) {
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [showSites, setShowSites] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const userName = session.user.user_metadata?.full_name || session.user.email?.split('@')[0] || 'User';
  const userInitials = userName.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 bg-slate-950/90 backdrop-blur-xl border-b border-slate-800/50 h-16">
        <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
          <div className="flex items-center gap-8">
            <button onClick={onDashboard} className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-gradient-to-br from-cyan-400 to-teal-500 rounded-lg flex items-center justify-center">
                <Activity size={16} className="text-white" />
              </div>
              <span className="font-bold text-white text-base tracking-tight hidden sm:block">ProtocolMatch AI</span>
            </button>

            <div className="hidden md:flex items-center gap-1">
              <button
                onClick={onDashboard}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-colors ${
                  currentPage === 'dashboard' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                }`}
              >
                <BarChart3 size={14} />
                Protocols
              </button>
              <button
                onClick={() => setShowSites(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-slate-400 hover:text-white hover:bg-slate-800/50 transition-colors"
              >
                <FlaskConical size={14} />
                Sites
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onNewAnalysis}
              className="hidden sm:flex items-center gap-1.5 bg-cyan-500 hover:bg-cyan-400 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              <Plus size={15} />
              New Analysis
            </button>

            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 bg-slate-800/60 hover:bg-slate-800 border border-slate-700/50 px-3 py-1.5 rounded-lg transition-colors"
              >
                <div className="w-6 h-6 bg-gradient-to-br from-cyan-500 to-teal-600 rounded-md flex items-center justify-center text-xs font-bold text-white">
                  {userInitials}
                </div>
                <span className="text-sm text-slate-300 hidden sm:block max-w-24 truncate">{userName}</span>
                <ChevronDown size={14} className="text-slate-400" />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-52 bg-slate-900 border border-slate-700/50 rounded-xl shadow-xl shadow-black/30 overflow-hidden z-50">
                  <div className="px-4 py-3 border-b border-slate-800">
                    <div className="text-sm font-medium text-white truncate">{userName}</div>
                    <div className="text-xs text-slate-500 truncate">{session.user.email}</div>
                  </div>
                  <div className="p-1.5">
                    <button
                      onClick={() => { setUserMenuOpen(false); setShowProfile(true); }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-slate-300 hover:text-white hover:bg-slate-800/60 rounded-lg transition-colors text-left"
                    >
                      <User size={14} />
                      Profile
                    </button>
                    <button
                      onClick={() => { setUserMenuOpen(false); setShowSettings(true); }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-slate-300 hover:text-white hover:bg-slate-800/60 rounded-lg transition-colors text-left"
                    >
                      <Settings size={14} />
                      Settings
                    </button>
                    <div className="border-t border-slate-800 my-1" />
                    <button
                      onClick={() => { setUserMenuOpen(false); onSignOut(); }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors text-left"
                    >
                      <LogOut size={14} />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {showSites && <SitesDrawer onClose={() => setShowSites(false)} />}
      {showProfile && <ProfileModal session={session} onClose={() => setShowProfile(false)} />}
      {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}
    </>
  );
}
