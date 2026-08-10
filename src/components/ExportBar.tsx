import React, { useState } from 'react';
import { Lead } from '../types';
import { Download, Copy, Check, Filter, Mail, Sparkles, FileSpreadsheet } from 'lucide-react';

interface ExportBarProps {
  leads: Lead[];
  filterMode: 'all' | 'with_email' | 'no_email';
  onFilterChange: (mode: 'all' | 'with_email' | 'no_email') => void;
}

export const ExportBar: React.FC<ExportBarProps> = ({
  leads,
  filterMode,
  onFilterChange,
}) => {
  const [copiedAll, setCopiedAll] = useState(false);

  if (leads.length === 0) return null;

  const handleExportCSV = () => {
    const headers = [
      'Business Name',
      'Website',
      'City',
      'State',
      'Phone',
      'Contact Email',
      'Audit Score',
      'Cold Email Subject',
      'Cold Email Body',
    ];

    const rows = leads.map((lead) => [
      `"${(lead.name || '').replace(/"/g, '""')}"`,
      `"${(lead.website || '').replace(/"/g, '""')}"`,
      `"${(lead.city || '').replace(/"/g, '""')}"`,
      `"${(lead.state || '').replace(/"/g, '""')}"`,
      `"${(lead.phone || '').replace(/"/g, '""')}"`,
      `"${(lead.manualEmail || lead.foundEmail || '').replace(/"/g, '""')}"`,
      `"${lead.auditScore || 65}"`,
      `"${(lead.coldEmail?.subject || '').replace(/"/g, '""')}"`,
      `"${(lead.coldEmail?.body || '').replace(/\n/g, ' ').replace(/"/g, '""')}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `ProspectPilot_Leads_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyAllDrafts = () => {
    const allFormatted = leads
      .map((lead, idx) => {
        const email = lead.manualEmail || lead.foundEmail || '[MISSING_EMAIL]';
        return `--- LEAD #${idx + 1}: ${lead.name} ---
To: ${email}
Subject: ${lead.coldEmail?.subject || 'your hero section layout'}

${lead.coldEmail?.body || ''}
`;
      })
      .join('\n========================================\n\n');

    navigator.clipboard.writeText(allFormatted);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2500);
  };

  const leadsWithEmailCount = leads.filter((l) => l.foundEmail || l.manualEmail).length;

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      {/* Filter Tabs */}
      <div className="flex items-center space-x-2">
        <div className="text-xs font-semibold text-slate-400 flex items-center space-x-1.5 mr-2">
          <Filter className="w-3.5 h-3.5 text-indigo-400" />
          <span>Filter:</span>
        </div>

        <button
          onClick={() => onFilterChange('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            filterMode === 'all'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          All ({leads.length})
        </button>

        <button
          onClick={() => onFilterChange('with_email')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            filterMode === 'with_email'
              ? 'bg-emerald-600 text-white shadow-md'
              : 'bg-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          With Email ({leadsWithEmailCount})
        </button>

        <button
          onClick={() => onFilterChange('no_email')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            filterMode === 'no_email'
              ? 'bg-amber-600 text-white shadow-md'
              : 'bg-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          Needs Email ({leads.length - leadsWithEmailCount})
        </button>
      </div>

      {/* Export Action Buttons */}
      <div className="flex items-center space-x-3">
        <button
          onClick={handleCopyAllDrafts}
          className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-xs px-3.5 py-2 rounded-xl border border-slate-700 transition-colors flex items-center space-x-2 cursor-pointer"
        >
          {copiedAll ? (
            <Check className="w-3.5 h-3.5 text-emerald-400" />
          ) : (
            <Copy className="w-3.5 h-3.5 text-indigo-400" />
          )}
          <span>{copiedAll ? 'Copied All Drafts!' : 'Copy All Drafts'}</span>
        </button>

        <button
          onClick={handleExportCSV}
          className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-4 py-2 rounded-xl shadow-md shadow-emerald-600/20 transition-all flex items-center space-x-2 cursor-pointer active:scale-95"
        >
          <FileSpreadsheet className="w-3.5 h-3.5" />
          <span>Export CSV</span>
        </button>
      </div>
    </div>
  );
};
