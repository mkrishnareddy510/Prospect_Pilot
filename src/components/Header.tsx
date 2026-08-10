import React, { useState } from 'react';
import { Target, Sparkles, Database, Eye, ShieldCheck, ChevronRight, Info, Zap } from 'lucide-react';

export const Header: React.FC = () => {
  const [showInfoModal, setShowInfoModal] = useState(false);

  return (
    <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Logo & Brand */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 p-0.5 shadow-lg shadow-indigo-500/20">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Target className="w-5 h-5 text-indigo-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xl font-bold tracking-tight text-white">
                Prospect<span className="text-indigo-400">Pilot</span>
              </span>
              <span className="text-[10px] font-semibold tracking-wider uppercase bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded-full border border-indigo-500/20">
                v2.5 Agency
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              Hyper-Personalized Local Outreach Engine
            </p>
          </div>
        </div>

        {/* System Capabilities Badges */}
        <div className="hidden md:flex items-center space-x-3">
          <div className="flex items-center space-x-1.5 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700/50 text-xs text-slate-300">
            <Database className="w-3.5 h-3.5 text-cyan-400" />
            <span>Geoapify Places</span>
          </div>

          <div className="flex items-center space-x-1.5 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700/50 text-xs text-slate-300">
            <Eye className="w-3.5 h-3.5 text-indigo-400" />
            <span>Gemini 3.6 Vision</span>
          </div>

          <div className="flex items-center space-x-1.5 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700/50 text-xs text-slate-300">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>100+ US Cities</span>
          </div>
        </div>

        {/* System Architecture Info Trigger */}
        <button
          onClick={() => setShowInfoModal(true)}
          className="flex items-center space-x-2 text-xs font-medium bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-300 border border-indigo-500/20 px-3.5 py-2 rounded-lg transition-colors"
        >
          <Info className="w-4 h-4 text-indigo-400" />
          <span>How It Works</span>
        </button>
      </div>

      {/* Blueprint Architecture Modal */}
      {showInfoModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full p-6 shadow-2xl relative space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">ProspectPilot Engine Architecture</h3>
                  <p className="text-xs text-slate-400">One-Shot Automated Outreach Pipeline</p>
                </div>
              </div>
              <button
                onClick={() => setShowInfoModal(false)}
                className="text-slate-400 hover:text-white text-lg font-semibold px-2 py-1"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs text-slate-300">
              <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/40 space-y-2">
                <div className="flex items-center space-x-2 text-indigo-400 font-semibold">
                  <span>1. Geoapify Local Lead Scraping</span>
                </div>
                <p className="text-slate-400 leading-relaxed">
                  Resolves US city and state coordinates via Geocoding API and scrapes targeted local business domains matching specified niche categories. Filters out listings without valid HTTP websites.
                </p>
              </div>

              <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/40 space-y-2">
                <div className="flex items-center space-x-2 text-cyan-400 font-semibold">
                  <span>2. Priority Contact Email Extraction ("The Crux")</span>
                </div>
                <p className="text-slate-400 leading-relaxed">
                  Sequentially crawls candidate paths (<code className="text-cyan-300">/contact</code>, <code className="text-cyan-300">/contact-us</code>, <code className="text-cyan-300">/locations</code>, <code className="text-cyan-300">/team</code>, <code className="text-cyan-300">/about</code>, and homepage). Extracts verified emails while filtering junk (<code className="text-slate-400">sentry</code>, <code className="text-slate-400">wix</code>, <code className="text-slate-400">noreply</code>, <code className="text-slate-400">.png</code>). Sorts decision-makers (<code className="text-emerald-300">john.smith@</code>) first.
                </p>
              </div>

              <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/40 space-y-2">
                <div className="flex items-center space-x-2 text-indigo-400 font-semibold">
                  <span>3. Gemini 3.6 Vision CRO Audit & Copywriting</span>
                </div>
                <p className="text-slate-400 leading-relaxed">
                  Captures Microlink site screenshots and runs Gemini Vision analysis to calculate an Audit Score (0-100) and hero conversion flaws. Strictly drafts cold emails using the <strong>Observation → Insight → Gap</strong> framework.
                </p>
              </div>

              <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-300 flex items-center justify-between">
                <span>The "Dirty" Copywriting Rule Active</span>
                <span className="font-semibold text-xs bg-indigo-500/20 text-indigo-200 px-2 py-0.5 rounded">No Flattery / Zero Bot Cliché</span>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setShowInfoModal(false)}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs px-4 py-2 rounded-lg transition-colors"
              >
                Close Blueprint
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
