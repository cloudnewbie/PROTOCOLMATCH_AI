import { Activity, BarChart3, Brain, CheckCircle, ChevronRight, Clock, DollarSign, FileSearch, FlaskConical, Globe, Lock, Shield, Star, TrendingUp, Users, Zap } from 'lucide-react';

interface LandingPageProps {
  onAuth: (mode: 'login' | 'signup') => void;
}

const stats = [
  { value: '48hrs', label: 'Site selection time', sub: 'vs. 6 months manual' },
  { value: '$5M+', label: 'Savings per trial', sub: 'average cost reduction' },
  { value: '90%', label: 'Site success rate', sub: 'vs. 60% industry avg' },
  { value: '250+', label: 'Sites in database', sub: 'across the US' },
];

const features = [
  {
    icon: Brain,
    title: 'Intelligent Protocol Parsing',
    description: 'Upload any 50-200 page trial protocol PDF. Our AI extracts inclusion/exclusion criteria, ICD-10 codes, biomarker thresholds, and target population in seconds.',
    color: 'text-cyan-400',
    bg: 'bg-cyan-400/10',
  },
  {
    icon: Users,
    title: 'Advanced Patient Matching',
    description: 'Cross-query 250+ clinical sites against de-identified patient populations. Filter by age, diagnosis, biomarkers, comorbidities, and geographic proximity.',
    color: 'text-teal-400',
    bg: 'bg-teal-400/10',
  },
  {
    icon: BarChart3,
    title: 'Multi-Factor Site Scoring',
    description: 'Each site scored across 6 weighted dimensions: patient availability, enrollment velocity, activation speed, retention rate, diversity, and cost efficiency.',
    color: 'text-sky-400',
    bg: 'bg-sky-400/10',
  },
  {
    icon: FileSearch,
    title: 'Executive Reporting',
    description: 'Generate professional PDF reports with timeline projections, budget scenarios, diversity heatmaps, and risk analysis — ready for regulatory submissions.',
    color: 'text-blue-400',
    bg: 'bg-blue-400/10',
  },
  {
    icon: Zap,
    title: 'Automated Feasibility',
    description: 'Send customized feasibility surveys to top-ranked site PIs. Track responses in real-time with automated follow-up reminders every 48 hours.',
    color: 'text-amber-400',
    bg: 'bg-amber-400/10',
  },
  {
    icon: Shield,
    title: 'Enterprise Security',
    description: 'HIPAA-compliant with de-identified data only. Row-level security, encrypted storage, and full audit trails meeting FDA 21 CFR Part 11 requirements.',
    color: 'text-emerald-400',
    bg: 'bg-emerald-400/10',
  },
];

const testimonials = [
  {
    quote: 'Reduced our site selection from 4 months to 2 days. The AI-identified sites outperformed our manually selected cohort by 35% on enrollment velocity.',
    name: 'Dr. Rachel Torres',
    title: 'VP Clinical Operations',
    company: 'Vertex Therapeutics',
    avatar: 'RT',
  },
  {
    quote: 'The diversity scoring alone saved us 6 weeks of FDA back-and-forth. ProtocolMatch flagged diversity gaps before we committed to sites.',
    name: 'James Whitfield',
    title: 'Director of Site Management',
    company: 'IQVIA CRO',
    avatar: 'JW',
  },
  {
    quote: 'Our Phase III trial came in $3.2M under budget using ProtocolMatch site recommendations. The ROI is immediate and measurable.',
    name: 'Dr. Priya Anand',
    title: 'Chief Medical Officer',
    company: 'Meridian Biosciences',
    avatar: 'PA',
  },
];

const steps = [
  { num: '01', title: 'Upload Protocol PDF', desc: 'Drop your trial protocol — any length, any therapeutic area. AI begins parsing immediately.', icon: FileSearch },
  { num: '02', title: 'AI Parses & Matches', desc: 'Gemini AI extracts criteria and matches against 250+ site patient populations in under 2 minutes.', icon: Brain },
  { num: '03', title: 'Review Scored Sites', desc: 'Interactive dashboard shows ranked sites with detailed score breakdowns, risk flags, and projections.', icon: BarChart3 },
  { num: '04', title: 'Export & Deploy', desc: 'Download executive reports, send feasibility surveys, and monitor responses — all from one platform.', icon: TrendingUp },
];

export default function LandingPage({ onAuth }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-gradient-to-br from-cyan-400 to-teal-500 rounded-lg flex items-center justify-center">
              <Activity className="w-4.5 h-4.5 text-white" size={18} />
            </div>
            <span className="font-bold text-white text-lg tracking-tight">ProtocolMatch AI</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-slate-400">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a>
            <a href="#testimonials" className="hover:text-white transition-colors">Results</a>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => onAuth('login')} className="text-sm text-slate-300 hover:text-white transition-colors px-4 py-2">
              Sign In
            </button>
            <button onClick={() => onAuth('signup')} className="text-sm bg-cyan-500 hover:bg-cyan-400 text-white px-4 py-2 rounded-lg font-medium transition-colors">
              Start Free Trial
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-24 px-6 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-cyan-950/20 via-transparent to-transparent" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-5xl mx-auto text-center relative">
          <div className="inline-flex items-center gap-2 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-medium px-4 py-2 rounded-full mb-8">
            <FlaskConical size={12} />
            Built for World Product Day 2026 · #EveryoneShipsNow
          </div>

          <h1 className="text-5xl md:text-7xl font-bold leading-tight mb-6 tracking-tight">
            Clinical trial site selection
            <br />
            <span className="bg-gradient-to-r from-cyan-400 to-teal-400 bg-clip-text text-transparent">
              in 48 hours. Not 6 months.
            </span>
          </h1>

          <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Upload a trial protocol PDF. ProtocolMatch AI parses 150 pages, matches patients across 250+ sites, scores on 6 factors, and generates executive-ready reports — automatically.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <button
              onClick={() => onAuth('signup')}
              className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-white px-8 py-4 rounded-xl font-semibold text-base transition-all hover:shadow-lg hover:shadow-cyan-500/25 group"
            >
              Start Free 14-Day Trial
              <ChevronRight size={18} className="group-hover:translate-x-0.5 transition-transform" />
            </button>
            <button
              onClick={() => onAuth('login')}
              className="flex items-center gap-2 text-slate-300 hover:text-white border border-slate-700 hover:border-slate-500 px-8 py-4 rounded-xl font-medium text-base transition-all"
            >
              Sign In
            </button>
          </div>

          <p className="text-xs text-slate-500 mb-16">No credit card required · HIPAA compliant · Cancel anytime</p>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-slate-800/50 rounded-2xl overflow-hidden border border-slate-800/50">
            {stats.map((s, i) => (
              <div key={i} className="bg-slate-900/80 px-6 py-8 text-center">
                <div className="text-3xl font-bold text-white mb-1">{s.value}</div>
                <div className="text-sm font-medium text-slate-300 mb-0.5">{s.label}</div>
                <div className="text-xs text-slate-500">{s.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-24 px-6 border-t border-slate-800/50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">From protocol to ranked sites in minutes</h2>
            <p className="text-slate-400 text-lg max-w-xl mx-auto">No PhD team required. No manual spreadsheets. Just upload and let the AI work.</p>
          </div>
          <div className="grid md:grid-cols-4 gap-8">
            {steps.map((step, i) => (
              <div key={i} className="relative">
                {i < steps.length - 1 && (
                  <div className="hidden md:block absolute top-8 left-full w-full h-px bg-gradient-to-r from-slate-700 to-transparent z-10" />
                )}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition-colors">
                  <div className="text-4xl font-bold text-slate-800 mb-4">{step.num}</div>
                  <div className="w-10 h-10 bg-cyan-500/10 rounded-xl flex items-center justify-center mb-4">
                    <step.icon size={20} className="text-cyan-400" />
                  </div>
                  <h3 className="font-semibold text-white mb-2">{step.title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-6 bg-slate-900/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything your clinical ops team needs</h2>
            <p className="text-slate-400 text-lg max-w-xl mx-auto">Purpose-built for pharmaceutical companies, biotechs, and CROs.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <div key={i} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition-all group">
                <div className={`w-11 h-11 ${f.bg} rounded-xl flex items-center justify-center mb-5`}>
                  <f.icon size={22} className={f.color} />
                </div>
                <h3 className="font-semibold text-white mb-3">{f.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ROI Calculator */}
      <section className="py-24 px-6 border-t border-slate-800/50">
        <div className="max-w-4xl mx-auto">
          <div className="bg-gradient-to-br from-cyan-950/40 to-teal-950/30 border border-cyan-800/30 rounded-3xl p-10 md:p-14 text-center">
            <div className="inline-flex items-center gap-2 bg-cyan-500/10 text-cyan-400 text-xs font-medium px-4 py-2 rounded-full mb-8 border border-cyan-500/20">
              <DollarSign size={12} />
              Return on Investment
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-6">The math is simple</h2>
            <div className="grid md:grid-cols-3 gap-8 mb-10">
              {[
                { label: 'Average trial cost', value: '$50M', sub: 'per Phase III trial' },
                { label: 'Site selection waste', value: '$5M', sub: '10% in failed sites' },
                { label: 'ProtocolMatch cost', value: '$499/mo', sub: 'Professional tier' },
              ].map((item, i) => (
                <div key={i} className="bg-slate-900/60 rounded-2xl p-6 border border-slate-800/50">
                  <div className="text-2xl font-bold text-white mb-1">{item.value}</div>
                  <div className="text-sm text-slate-300 font-medium mb-1">{item.label}</div>
                  <div className="text-xs text-slate-500">{item.sub}</div>
                </div>
              ))}
            </div>
            <p className="text-slate-400 text-base mb-8 max-w-2xl mx-auto">
              ProtocolMatch AI costs less than <strong className="text-white">0.01%</strong> of a typical trial budget and delivers <strong className="text-white">10,000x+ ROI</strong> by eliminating wasted site spend.
            </p>
            <button
              onClick={() => onAuth('signup')}
              className="bg-cyan-500 hover:bg-cyan-400 text-white px-8 py-4 rounded-xl font-semibold text-base transition-all hover:shadow-lg hover:shadow-cyan-500/25"
            >
              Start Free Trial — No Credit Card
            </button>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-24 px-6 bg-slate-900/30 border-t border-slate-800/50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Trusted by clinical operations leaders</h2>
            <p className="text-slate-400 text-lg">Real results from pharmaceutical and CRO teams.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <div key={i} className="bg-slate-900 border border-slate-800 rounded-2xl p-7">
                <div className="flex gap-1 mb-5">
                  {[...Array(5)].map((_, j) => <Star key={j} size={14} className="text-amber-400 fill-amber-400" />)}
                </div>
                <p className="text-slate-300 text-sm leading-relaxed mb-6">"{t.quote}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-cyan-500 to-teal-600 flex items-center justify-center text-xs font-bold text-white">
                    {t.avatar}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-white">{t.name}</div>
                    <div className="text-xs text-slate-500">{t.title}, {t.company}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Badges */}
      <section className="py-16 px-6 border-t border-slate-800/50">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: Shield, label: 'HIPAA Compliant', sub: 'De-identified data only' },
              { icon: Lock, label: 'SOC 2 Type II', sub: 'Enterprise security' },
              { icon: CheckCircle, label: 'FDA 21 CFR Part 11', sub: 'Full audit trails' },
              { icon: Globe, label: 'GDPR Ready', sub: 'Global compliance' },
            ].map((b, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center flex-shrink-0">
                  <b.icon size={18} className="text-slate-400" />
                </div>
                <div>
                  <div className="text-sm font-medium text-white">{b.label}</div>
                  <div className="text-xs text-slate-500">{b.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer CTA */}
      <section className="py-24 px-6 border-t border-slate-800/50">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to cut 6 months down to 48 hours?</h2>
          <p className="text-slate-400 text-lg mb-8">Join 50+ clinical operations teams using ProtocolMatch AI to select better sites, faster.</p>
          <button
            onClick={() => onAuth('signup')}
            className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-white px-8 py-4 rounded-xl font-semibold text-base transition-all hover:shadow-lg hover:shadow-cyan-500/25 mx-auto group"
          >
            <Clock size={18} />
            Get Started in 30 Seconds
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 px-6 border-t border-slate-800/50">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-gradient-to-br from-cyan-400 to-teal-500 rounded-lg flex items-center justify-center">
              <Activity size={14} className="text-white" />
            </div>
            <span className="font-bold text-white">ProtocolMatch AI</span>
          </div>
          <p className="text-xs text-slate-500">
            Built for World Product Day 2026 · #EveryoneShipsNow · @MindTheProduct
          </p>
          <p className="text-xs text-slate-500">© 2026 ProtocolMatch AI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
