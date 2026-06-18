import { useState, useRef, useCallback } from 'react';
import { ArrowLeft, Brain, CheckCircle, ChevronDown, ChevronUp, Cloud, FileText, Loader, Sparkles, Upload, X } from 'lucide-react';
import type { Session } from '@supabase/supabase-js';
import Navbar from '../components/layout/Navbar';
import { supabase } from '../lib/supabase';
import { PARSING_STEPS, SAMPLE_PROTOCOLS, scoreSite } from '../lib/data';
import { novus } from '../lib/analytics';
import type { Protocol, SiteScore } from '../lib/types';

interface NewAnalysisPageProps {
  session: Session;
  onBack: () => void;
  onComplete: (protocolId: string) => void;
  onSignOut: () => void;
}

type UploadStep = 'upload' | 'form' | 'parsing' | 'done';

export default function NewAnalysisPage({ session, onBack, onComplete, onSignOut }: NewAnalysisPageProps) {
  const [step, setStep] = useState<UploadStep>('upload');
  const [dragOver, setDragOver] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [selectedSample, setSelectedSample] = useState<number | null>(null);
  const [parsingProgress, setParsingProgress] = useState(0);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [showAllCriteria, setShowAllCriteria] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (f: File, uploadMethod: string) => {
    if (!f.name.toLowerCase().endsWith('.pdf')) {
      setError('Please upload a PDF file');
      return;
    }
    setFile(f);
    setError(null);
    novus.protocolUploadStarted(f.name, Number((f.size / 1024 / 1024).toFixed(2)), uploadMethod);
    setStep('form');
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f, 'drag_and_drop');
  }, []);

  const selectSampleProtocol = (idx: number) => {
    setSelectedSample(idx);
    setFile(null);
    setError(null);
    novus.sampleProtocolSelected(SAMPLE_PROTOCOLS[idx].protocol_number || `Sample-${idx + 1}`, SAMPLE_PROTOCOLS[idx].indication || '', SAMPLE_PROTOCOLS[idx].phase || '', SAMPLE_PROTOCOLS[idx].target_enrollment || 0);
    setStep('form');
  };

  const runAnalysis = async () => {
    setStep('parsing');
    setError(null);

    const sampleData = selectedSample !== null ? SAMPLE_PROTOCOLS[selectedSample] : SAMPLE_PROTOCOLS[0];

    try {
      // Insert protocol into DB
      const { data: protocol, error: insertError } = await supabase
        .from('protocols')
        .insert({
          user_id: session.user.id,
          protocol_number: sampleData.protocol_number || 'CUSTOM-001',
          title: sampleData.title,
          sponsor: sampleData.sponsor,
          indication: sampleData.indication,
          phase: sampleData.phase,
          target_enrollment: sampleData.target_enrollment || 100,
          duration_months: sampleData.duration_months || 24,
          status: 'parsing',
          inclusion_criteria: sampleData.inclusion_criteria || [],
          exclusion_criteria: sampleData.exclusion_criteria || [],
          biomarkers: sampleData.biomarkers || [],
          icd10_codes: sampleData.icd10_codes || [],
          age_range: sampleData.age_range || { min: 18, max: 99 },
        })
        .select()
        .single();

      if (insertError || !protocol) throw insertError || new Error('Failed to create protocol');

      novus.analysisStarted(protocol.protocol_number, sampleData.phase || null, file ? 'upload' : 'sample', sampleData.target_enrollment || 100, sampleData.indication || '', sampleData.duration_months || 24);

      // Simulate AI parsing steps
      for (let i = 0; i < PARSING_STEPS.length; i++) {
        setCurrentStepIdx(i);
        await new Promise(r => setTimeout(r, PARSING_STEPS[i].duration));
        setCompletedSteps(prev => [...prev, i]);
        setParsingProgress(Math.round(((i + 1) / PARSING_STEPS.length) * 100));
      }

      // Fetch sites and patient populations
      const primaryCode = (sampleData.icd10_codes?.[0] as { code: string })?.code || 'I50.9';

      const { data: sites } = await supabase.from('sites').select('*').eq('status', 'active').limit(250);
      const { data: populations } = await supabase
        .from('patient_populations')
        .select('*')
        .eq('icd10_code', primaryCode);

      if (!sites || !populations) throw new Error('Failed to fetch site data');

      // Score all sites
      const popMap = new Map(populations.map(p => [p.site_id, p.patient_count]));
      const scored: SiteScore[] = sites
        .map(site => scoreSite(site, sampleData.target_enrollment || 100, primaryCode, popMap.get(site.site_id) || 0))
        .sort((a, b) => b.total_score - a.total_score)
        .map((s, idx) => ({ ...s, rank_position: idx + 1, protocol_id: protocol.id }));

      // Insert top 50 scores into DB
      const topScores = scored.slice(0, 50);
      await supabase.from('site_scores').insert(
        topScores.map(s => ({
          protocol_id: s.protocol_id,
          site_id: s.site_id,
          total_score: s.total_score,
          rank_position: s.rank_position,
          availability_score: s.availability_score,
          velocity_score: s.velocity_score,
          activation_score: s.activation_score,
          retention_score: s.retention_score,
          diversity_score: s.diversity_score,
          cost_score: s.cost_score,
          matching_patients: s.matching_patients,
          risks: s.risks,
          projected_enrollment_months: s.projected_enrollment_months,
          estimated_cost: s.estimated_cost,
        }))
      );

      // Mark protocol as analyzed
      await supabase.from('protocols').update({ status: 'analyzed', parsed_at: new Date().toISOString() }).eq('id', protocol.id);

      novus.analysisCompleted(protocol.protocol_number, sites.length, topScores[0]?.total_score || 0, sampleData.phase || null, sampleData.indication || '', sampleData.target_enrollment || 100);

      // Log audit
      await supabase.from('audit_logs').insert({
        user_id: session.user.id,
        protocol_id: protocol.id,
        action: 'protocol_analyzed',
        model: 'protocolmatch-ai-v1',
        status: 'success',
        metadata: { sites_scored: sites.length, top_score: topScores[0]?.total_score },
      });

      setStep('done');
      setTimeout(() => onComplete(protocol.id), 1200);
    } catch (err) {
      novus.analysisFailed(sampleData.protocol_number || 'CUSTOM-001', sampleData.phase || null, (err as Error).message || 'Unknown error', file ? 'upload' : 'sample', sampleData.target_enrollment || 100, sampleData.indication || '');
      setError((err as Error).message || 'Analysis failed. Please try again.');
      setStep('form');
    }
  };

  const sample = selectedSample !== null ? SAMPLE_PROTOCOLS[selectedSample] : null;
  const criteria = sample ? [...(sample.inclusion_criteria || []), ...(sample.exclusion_criteria || [])] : [];
  const visibleCriteria = showAllCriteria ? criteria : criteria.slice(0, 4);

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar session={session} onNewAnalysis={() => {}} onDashboard={onBack} onSignOut={onSignOut} />

      <main className="max-w-3xl mx-auto px-6 pt-24 pb-16">
        {/* Back */}
        <button onClick={onBack} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm mb-8">
          <ArrowLeft size={16} />
          Back to Dashboard
        </button>

        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white mb-1">New Protocol Analysis</h1>
          <p className="text-slate-400 text-sm">Upload a trial protocol PDF or select a sample to get started.</p>
        </div>

        {/* Step: Upload */}
        {step === 'upload' && (
          <div className="space-y-6">
            {/* Dropzone */}
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all ${
                dragOver
                  ? 'border-cyan-500 bg-cyan-500/5'
                  : 'border-slate-700 hover:border-slate-600 hover:bg-slate-900/40'
              }`}
            >
              <input ref={fileInputRef} type="file" accept=".pdf" className="hidden" onChange={e => e.target.files?.[0] && handleFile(e.target.files[0], 'browse')} />
              <div className="w-14 h-14 bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Upload size={24} className="text-cyan-400" />
              </div>
              <h3 className="font-semibold text-white mb-2">Drop your protocol PDF here</h3>
              <p className="text-sm text-slate-400 mb-4">Supports any clinical trial protocol, 1–200 pages</p>
              <span className="text-xs text-cyan-400 bg-cyan-400/10 px-3 py-1.5 rounded-lg">Browse Files</span>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-xl">
                {error}
              </div>
            )}

            {/* Sample Protocols */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="flex-1 h-px bg-slate-800" />
                <span className="text-xs text-slate-500">or try a sample protocol</span>
                <div className="flex-1 h-px bg-slate-800" />
              </div>
              <div className="space-y-3">
                {SAMPLE_PROTOCOLS.map((p, i) => (
                  <button
                    key={i}
                    onClick={() => selectSampleProtocol(i)}
                    className="w-full text-left bg-slate-900 border border-slate-800 hover:border-slate-600 rounded-xl p-4 transition-all group"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 bg-slate-800 group-hover:bg-cyan-500/10 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors">
                        <FileText size={16} className="text-slate-400 group-hover:text-cyan-400 transition-colors" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-white mb-0.5">{p.protocol_number}</div>
                        <div className="text-xs text-slate-400 mb-1 truncate">{p.indication}</div>
                        <div className="flex gap-2 flex-wrap">
                          <span className="text-xs bg-sky-500/10 text-sky-400 border border-sky-500/20 px-2 py-0.5 rounded-full">{p.phase}</span>
                          <span className="text-xs text-slate-500">{p.target_enrollment} patients · {p.sponsor}</span>
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step: Form Preview */}
        {step === 'form' && (
          <div className="space-y-6">
            {/* File / Sample badge */}
            <div className="flex items-center gap-3 bg-slate-900 border border-slate-800 rounded-xl px-4 py-3">
              <div className="w-9 h-9 bg-cyan-500/10 rounded-lg flex items-center justify-center flex-shrink-0">
                <FileText size={16} className="text-cyan-400" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-white truncate">
                  {file ? file.name : sample?.protocol_number || 'Sample Protocol'}
                </div>
                <div className="text-xs text-slate-500">
                  {file ? `${(file.size / 1024 / 1024).toFixed(1)} MB · PDF` : 'Sample protocol · PDF'}
                </div>
              </div>
              <button onClick={() => { setFile(null); setSelectedSample(null); setStep('upload'); }} className="text-slate-500 hover:text-slate-300 transition-colors">
                <X size={16} />
              </button>
            </div>

            {/* Protocol preview */}
            {(sample || file) && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-800 flex items-center gap-2">
                  <Sparkles size={14} className="text-cyan-400" />
                  <span className="text-sm font-medium text-white">Protocol Preview</span>
                  <span className="text-xs text-slate-500 ml-auto">
                    {file && !sample ? 'Analysis will use default template — real PDF parsing coming soon' : 'AI will extract all fields automatically'}
                  </span>
                </div>
                {file && !sample ? (
                  <div className="p-5">
                    <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl px-4 py-3 mb-4 flex items-start gap-3">
                      <Brain size={14} className="text-amber-400 flex-shrink-0 mt-0.5" />
                      <div className="text-xs text-amber-300">
                        <span className="font-semibold">"{file.name}"</span> uploaded successfully. ProtocolMatch will run analysis using a cardiovascular trial template for demonstration.
                        <span className="block mt-1 text-amber-400/70">Full PDF parsing is powered by Gemini AI — shown as a prototype here.</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      {[
                        { label: 'File Name', value: file.name },
                        { label: 'File Size', value: `${(file.size / 1024 / 1024).toFixed(2)} MB` },
                        { label: 'Template Used', value: SAMPLE_PROTOCOLS[0].protocol_number },
                        { label: 'Indication', value: SAMPLE_PROTOCOLS[0].indication },
                        { label: 'Target Enrollment', value: `${SAMPLE_PROTOCOLS[0].target_enrollment} patients` },
                        { label: 'Duration', value: `${SAMPLE_PROTOCOLS[0].duration_months} months` },
                      ].map((f, i) => (
                        <div key={i}>
                          <div className="text-xs text-slate-500 mb-1">{f.label}</div>
                          <div className="text-sm text-white font-medium truncate">{f.value}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : sample ? (
                  <div className="p-5 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      {[
                        { label: 'Protocol #', value: sample.protocol_number },
                        { label: 'Sponsor', value: sample.sponsor },
                        { label: 'Indication', value: sample.indication },
                        { label: 'Phase', value: sample.phase },
                        { label: 'Target Enrollment', value: `${sample.target_enrollment} patients` },
                        { label: 'Duration', value: `${sample.duration_months} months` },
                      ].map((f, i) => (
                        <div key={i}>
                          <div className="text-xs text-slate-500 mb-1">{f.label}</div>
                          <div className="text-sm text-white font-medium">{f.value}</div>
                        </div>
                      ))}
                    </div>

                    {sample.icd10_codes && sample.icd10_codes.length > 0 && (
                      <div>
                        <div className="text-xs text-slate-500 mb-2">ICD-10 Codes</div>
                        <div className="flex flex-wrap gap-2">
                          {(sample.icd10_codes as Array<{ code: string; description: string }>).map((c, i) => (
                            <span key={i} className="text-xs bg-slate-800 text-slate-300 border border-slate-700 px-2.5 py-1 rounded-lg">
                              {c.code} · {c.description}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {criteria.length > 0 && (
                      <div>
                        <div className="text-xs text-slate-500 mb-2">Eligibility Criteria ({criteria.length} total)</div>
                        <div className="space-y-1.5">
                          {visibleCriteria.map((c, i) => (
                            <div key={i} className="flex items-start gap-2.5 text-xs">
                              <span className={`mt-0.5 px-1.5 py-0.5 rounded text-xs font-medium flex-shrink-0 ${
                                c.type === 'inclusion' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                              }`}>
                                {c.type === 'inclusion' ? 'INC' : 'EXC'}
                              </span>
                              <span className="text-slate-300">{c.text}</span>
                            </div>
                          ))}
                          {criteria.length > 4 && (
                            <button
                              onClick={() => setShowAllCriteria(!showAllCriteria)}
                              className="flex items-center gap-1 text-xs text-cyan-400 hover:text-cyan-300 transition-colors mt-1"
                            >
                              {showAllCriteria ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                              {showAllCriteria ? 'Show less' : `Show ${criteria.length - 4} more criteria`}
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ) : null}
              </div>
            )}

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-xl">
                {error}
              </div>
            )}

            <div className="flex gap-3">
              <button onClick={() => { setFile(null); setSelectedSample(null); setStep('upload'); }} className="flex-1 text-sm text-slate-300 hover:text-white border border-slate-700 hover:border-slate-600 px-4 py-3 rounded-xl transition-colors">
                Change Protocol
              </button>
              <button
                onClick={runAnalysis}
                className="flex-1 flex items-center justify-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-white px-4 py-3 rounded-xl text-sm font-semibold transition-colors"
              >
                <Brain size={16} />
                Run AI Analysis
              </button>
            </div>
          </div>
        )}

        {/* Step: Parsing */}
        {(step === 'parsing' || step === 'done') && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-800">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-cyan-500/10 rounded-xl flex items-center justify-center">
                  <Brain size={20} className="text-cyan-400" />
                </div>
                <div>
                  <div className="font-semibold text-white">AI Analysis Running</div>
                  <div className="text-xs text-slate-400">ProtocolMatch AI · Powered by Gemini</div>
                </div>
                {step === 'done' && <CheckCircle size={20} className="text-emerald-400 ml-auto" />}
              </div>

              {/* Progress bar */}
              <div className="bg-slate-800 rounded-full h-1.5 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyan-500 to-teal-500 transition-all duration-500 ease-out"
                  style={{ width: `${step === 'done' ? 100 : parsingProgress}%` }}
                />
              </div>
              <div className="flex items-center justify-between mt-1.5">
                <span className="text-xs text-slate-400">
                  {step === 'done' ? 'Analysis complete' : PARSING_STEPS[currentStepIdx]?.label || 'Processing...'}
                </span>
                <span className="text-xs text-slate-500">{step === 'done' ? '100' : parsingProgress}%</span>
              </div>
            </div>

            <div className="p-6">
              <div className="space-y-3">
                {PARSING_STEPS.map((s, i) => {
                  const completed = completedSteps.includes(i) || step === 'done';
                  const active = currentStepIdx === i && step === 'parsing';
                  return (
                    <div key={s.id} className={`flex items-center gap-3 transition-all ${completed ? 'opacity-100' : active ? 'opacity-100' : 'opacity-40'}`}>
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${
                        completed ? 'bg-emerald-500' : active ? 'bg-cyan-500' : 'bg-slate-800'
                      }`}>
                        {completed ? (
                          <CheckCircle size={12} className="text-white" />
                        ) : active ? (
                          <Loader size={12} className="text-white animate-spin" />
                        ) : (
                          <div className="w-1.5 h-1.5 bg-slate-600 rounded-full" />
                        )}
                      </div>
                      <span className={`text-sm ${completed ? 'text-slate-300' : active ? 'text-white' : 'text-slate-500'}`}>
                        {s.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              {step === 'done' && (
                <div className="mt-6 flex items-center gap-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-4 py-3">
                  <Cloud size={16} className="text-emerald-400" />
                  <span className="text-sm text-emerald-300">Analysis complete! Loading your results...</span>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
