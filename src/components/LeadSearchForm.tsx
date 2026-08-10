import React, { useState, useEffect } from 'react';
import { NICHES } from '../data/niches';
import { US_CITIES } from '../data/usCities';
import { ScrapeLeadsRequest } from '../types';
import { Search, MapPin, Building2, Sliders, Sparkles, AlertCircle, CheckCircle2 } from 'lucide-react';

interface LeadSearchFormProps {
  onSearch: (request: ScrapeLeadsRequest) => void;
  isLoading: boolean;
}

export const LeadSearchForm: React.FC<LeadSearchFormProps> = ({ onSearch, isLoading }) => {
  const [selectedNiche, setSelectedNiche] = useState<string>(NICHES[0].id);
  const [selectedCity, setSelectedCity] = useState<string>('Austin');
  const [stateCode, setStateCode] = useState<string>('TX');
  const [stateName, setStateName] = useState<string>('Texas');
  const [limit, setLimit] = useState<number>(5);

  // Sync state field automatically when city changes
  useEffect(() => {
    const matchedCity = US_CITIES.find((c) => c.city.toLowerCase() === selectedCity.toLowerCase());
    if (matchedCity) {
      setStateCode(matchedCity.stateCode);
      setStateName(matchedCity.stateName);
    }
  }, [selectedCity]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    onSearch({
      nicheId: selectedNiche,
      city: selectedCity,
      state: stateCode,
      limit,
    });
  };

  const currentNicheObj = NICHES.find((n) => n.id === selectedNiche);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
      {/* Subtle top ambient glow */}
      <div className="absolute -top-24 -left-24 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-indigo-500/10 text-indigo-400 rounded-xl border border-indigo-500/20">
              <Search className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">Search & Pilot Local Leads</h2>
              <p className="text-xs text-slate-400">
                Select industry niche and target US city to initiate AI visual audit and email extraction
              </p>
            </div>
          </div>

          <div className="hidden sm:flex items-center space-x-2 bg-slate-800/60 px-3 py-1.5 rounded-lg border border-slate-700/50 text-xs text-slate-300">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>State Auto-Locked</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Niche Dropdown */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 flex items-center space-x-1.5">
              <Building2 className="w-3.5 h-3.5 text-indigo-400" />
              <span>Target Industry Niche</span>
            </label>
            <select
              value={selectedNiche}
              onChange={(e) => setSelectedNiche(e.target.value)}
              disabled={isLoading}
              className="w-full bg-slate-800/90 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all cursor-pointer disabled:opacity-50"
            >
              {NICHES.map((niche) => (
                <option key={niche.id} value={niche.id}>
                  {niche.label}
                </option>
              ))}
            </select>
          </div>

          {/* City Dropdown (100+ US Cities) */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 flex items-center space-x-1.5">
              <MapPin className="w-3.5 h-3.5 text-indigo-400" />
              <span>US Target City</span>
            </label>
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              disabled={isLoading}
              className="w-full bg-slate-800/90 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all cursor-pointer disabled:opacity-50"
            >
              {US_CITIES.map((c, i) => (
                <option key={`${c.city}-${c.stateCode}-${i}`} value={c.city}>
                  {c.city}, {c.stateCode}
                </option>
              ))}
            </select>
          </div>

          {/* State Field (READONLY / DISABLED for data integrity) */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
              <span className="flex items-center space-x-1.5">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                <span>State (Auto-Locked)</span>
              </span>
              <span className="text-[10px] text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded border border-indigo-500/20">
                Readonly
              </span>
            </label>
            <input
              type="text"
              value={`${stateName} (${stateCode})`}
              readOnly
              disabled
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-400 cursor-not-allowed select-none font-medium"
            />
          </div>

          {/* Lead Quantity / Batch Limit */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 flex items-center space-x-1.5">
              <Sliders className="w-3.5 h-3.5 text-indigo-400" />
              <span>Batch Quantity</span>
            </label>
            <select
              value={limit}
              onChange={(e) => setLimit(Number(e.target.value))}
              disabled={isLoading}
              className="w-full bg-slate-800/90 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all cursor-pointer disabled:opacity-50"
            >
              <option value={3}>3 Leads (Fast Demo)</option>
              <option value={5}>5 Leads (Standard)</option>
              <option value={10}>10 Leads (Deep Batch)</option>
              <option value={15}>15 Leads (Max Campaign)</option>
            </select>
          </div>
        </div>

        {/* Niche Strategy Helper Banner */}
        {currentNicheObj && (
          <div className="bg-slate-800/40 rounded-xl p-3 border border-slate-700/40 text-xs text-slate-300 flex items-start space-x-3">
            <div className="p-1 bg-indigo-500/10 text-indigo-400 rounded mt-0.5">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
            <div>
              <span className="font-semibold text-white">Niche Strategy Angle: </span>
              <span className="text-slate-300">{currentNicheObj.defaultAngle}</span>
              <span className="text-slate-400 ml-2">({currentNicheObj.description})</span>
            </div>
          </div>
        )}

        {/* Submit Button */}
        <div className="flex items-center justify-between pt-2">
          <div className="text-xs text-slate-400 flex items-center space-x-1.5">
            <AlertCircle className="w-3.5 h-3.5 text-indigo-400" />
            <span>Scrapes domains with active websites and crawls contact pages</span>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-semibold text-sm px-6 py-3 rounded-xl shadow-lg shadow-indigo-600/25 transition-all flex items-center space-x-2.5 disabled:opacity-50 cursor-pointer active:scale-95"
          >
            <Sparkles className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            <span>{isLoading ? 'Processing Campaign...' : 'Scrape & Pilot Leads'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
