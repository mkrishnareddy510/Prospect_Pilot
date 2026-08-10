import React from 'react';
import { ProcessingStage } from '../types';
import { Search, Mail, Camera, Eye, FileText, CheckCircle2, Loader2 } from 'lucide-react';

interface ProgressBarProps {
  stage: ProcessingStage;
  currentLeadIndex: number;
  totalLeads: number;
  statusMessage?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  stage,
  currentLeadIndex,
  totalLeads,
  statusMessage,
}) => {
  if (stage === 'idle') return null;

  const steps = [
    { id: 'scraping', label: 'Scraping Leads', icon: Search },
    { id: 'extracting_emails', label: 'Extracting Contact Info', icon: Mail },
    { id: 'capturing_screenshots', label: 'Capturing Screenshots', icon: Camera },
    { id: 'auditing', label: 'Auditing Website', icon: Eye },
    { id: 'drafting', label: 'Drafting Cold Emails', icon: FileText },
  ];

  const getStageIndex = (s: ProcessingStage) => {
    switch (s) {
      case 'scraping':
        return 0;
      case 'extracting_emails':
        return 1;
      case 'capturing_screenshots':
        return 2;
      case 'auditing':
        return 3;
      case 'drafting':
        return 4;
      case 'completed':
        return 5;
      default:
        return 0;
    }
  };

  const currentStageIndex = getStageIndex(stage);
  const percentComplete =
    stage === 'completed'
      ? 100
      : Math.min(
          98,
          Math.round(
            (currentStageIndex / steps.length) * 100 +
              (currentLeadIndex / Math.max(1, totalLeads)) * (100 / steps.length)
          )
        );

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg border border-indigo-500/20">
            {stage === 'completed' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            ) : (
              <Loader2 className="w-5 h-5 text-indigo-400 animate-spin" />
            )}
          </div>
          <div>
            <h3 className="text-sm font-bold text-white tracking-tight">
              {stage === 'completed'
                ? 'Outreach Campaign Ready!'
                : `Pipeline Running... (${currentLeadIndex}/${totalLeads} Leads Processed)`}
            </h3>
            <p className="text-xs text-slate-400">
              {statusMessage || 'Processing leads through multi-stage scraping & AI copywriting pipeline'}
            </p>
          </div>
        </div>

        <span className="text-xs font-bold text-indigo-400 bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/20 font-mono">
          {percentComplete}%
        </span>
      </div>

      {/* Progress Bar Track */}
      <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden p-0.5 border border-slate-800">
        <div
          className="bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-400 h-full rounded-full transition-all duration-500 ease-out shadow-sm shadow-indigo-500/50"
          style={{ width: `${percentComplete}%` }}
        />
      </div>

      {/* Sequential Pipeline Steps */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1">
        {steps.map((step, idx) => {
          const Icon = step.icon;
          const isDone = currentStageIndex > idx || stage === 'completed';
          const isCurrent = currentStageIndex === idx && stage !== 'completed';

          return (
            <div
              key={step.id}
              className={`p-2.5 rounded-xl border text-xs flex flex-col items-center justify-center space-y-1.5 transition-all ${
                isDone
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                  : isCurrent
                  ? 'bg-indigo-500/15 border-indigo-500/40 text-indigo-300 ring-1 ring-indigo-500/30'
                  : 'bg-slate-950/40 border-slate-800/80 text-slate-500'
              }`}
            >
              <Icon className={`w-4 h-4 ${isCurrent ? 'animate-pulse' : ''}`} />
              <span className="font-semibold text-[11px] text-center leading-tight">{step.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
