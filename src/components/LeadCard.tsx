import React, { useState, useEffect } from 'react';
import { Lead } from '../types';
import {
  Globe,
  MapPin,
  Phone,
  Mail,
  Copy,
  Check,
  ExternalLink,
  Eye,
  FileText,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Maximize2,
  RefreshCw,
  Send,
  Building,
  MailCheck,
  ArrowUpRight,
} from 'lucide-react';
import { motion } from 'motion/react';

interface LeadCardProps {
  lead: Lead;
  index: number;
  onUpdateLeadEmail: (id: string, newEmail: string) => void;
  onRegenerateEmail: (lead: Lead) => void;
}

export const LeadCard: React.FC<LeadCardProps> = ({
  lead,
  index,
  onUpdateLeadEmail,
  onRegenerateEmail,
}) => {
  const [activeTab, setActiveTab] = useState<'audit' | 'email'>('email');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [showScreenshotModal, setShowScreenshotModal] = useState(false);
  const [showSendModal, setShowSendModal] = useState(false);

  // Editable Cold Email fields
  const [editableSubject, setEditableSubject] = useState(lead.coldEmail?.subject || '');
  const [editableBody, setEditableBody] = useState(lead.coldEmail?.body || '');
  const [editableToEmail, setEditableToEmail] = useState(lead.manualEmail || lead.foundEmail || '');

  // Constraint: Email Persistence Rule
  useEffect(() => {
    if (lead.foundEmail && !editableToEmail) {
      setEditableToEmail(lead.foundEmail);
      onUpdateLeadEmail(lead.id, lead.foundEmail);
    } else if (lead.manualEmail && lead.manualEmail !== editableToEmail) {
      setEditableToEmail(lead.manualEmail);
    }
  }, [lead.foundEmail, lead.manualEmail]);

  // Sync draft fields when lead object updates
  useEffect(() => {
    if (lead.coldEmail) {
      setEditableSubject(lead.coldEmail.subject);
      setEditableBody(lead.coldEmail.body);
    }
  }, [lead.coldEmail]);

  const handleToEmailChange = (val: string) => {
    setEditableToEmail(val);
    onUpdateLeadEmail(lead.id, val);
  };

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(label);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleOpenSendOptions = () => {
    setActiveTab('email');
    setShowSendModal(true);
  };

  // Helper links
  const mailtoUrl = `mailto:${encodeURIComponent(editableToEmail)}?subject=${encodeURIComponent(
    editableSubject
  )}&body=${encodeURIComponent(editableBody)}`;

  const gmailWebUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    editableToEmail
  )}&su=${encodeURIComponent(editableSubject)}&body=${encodeURIComponent(editableBody)}`;

  const outlookWebUrl = `https://outlook.office.com/mail/deeplink/compose?to=${encodeURIComponent(
    editableToEmail
  )}&subject=${encodeURIComponent(editableSubject)}&body=${encodeURIComponent(editableBody)}`;

  const auditScore = lead.auditScore ?? lead.auditFindings?.score ?? 65;

  const getAuditScoreColor = (score?: number) => {
    if (!score) return 'bg-slate-800 text-slate-400 border-slate-700';
    if (score > 75) return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
    if (score >= 50) return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
    return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
      className="bg-slate-900 border border-slate-800 hover:border-slate-700/80 rounded-2xl overflow-hidden shadow-xl transition-all"
    >
      {/* Lead Card Header */}
      <div className="p-5 sm:p-6 border-b border-slate-800/80 bg-slate-900/60">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          {/* Business Info */}
          <div className="space-y-1.5 flex-1">
            <div className="flex items-center space-x-3 flex-wrap gap-y-1">
              <h3 className="text-lg font-bold text-white tracking-tight">{lead.name}</h3>
              <a
                href={lead.website}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center space-x-1 text-xs text-indigo-400 hover:text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 px-2.5 py-1 rounded-md border border-indigo-500/20 transition-colors"
              >
                <Globe className="w-3 h-3" />
                <span className="truncate max-w-[180px]">
                  {lead.website.replace(/^https?:\/\/(www\.)?/, '')}
                </span>
                <ExternalLink className="w-2.5 h-2.5 ml-0.5" />
              </a>
            </div>

            <div className="flex items-center space-x-4 text-xs text-slate-400 flex-wrap gap-y-1">
              <span className="flex items-center space-x-1">
                <MapPin className="w-3.5 h-3.5 text-slate-500" />
                <span>{lead.address || `${lead.city}, ${lead.state}`}</span>
              </span>

              {lead.phone && (
                <span className="flex items-center space-x-1">
                  <Phone className="w-3.5 h-3.5 text-slate-500" />
                  <span>{lead.phone}</span>
                </span>
              )}
            </div>
          </div>

          {/* Audit Score Badge & Tab Controls */}
          <div className="flex items-center space-x-3 flex-wrap gap-y-2">
            <div className="text-right">
              <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                Audit Score
              </div>
              <div
                className={`text-sm font-bold px-3 py-1 rounded-full border inline-flex items-center space-x-1.5 ${getAuditScoreColor(
                  auditScore
                )}`}
              >
                <span>{auditScore}/100</span>
                <span className="text-[10px] opacity-80">
                  {auditScore > 75 ? 'Good' : auditScore >= 50 ? 'Fair' : 'Needs Fix'}
                </span>
              </div>
            </div>

            {/* Tab Toggles */}
            <div className="bg-slate-950 p-1 rounded-xl border border-slate-800 flex items-center space-x-1">
              <button
                onClick={() => setActiveTab('audit')}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === 'audit'
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Audit Detail</span>
              </button>

              <button
                onClick={() => setActiveTab('email')}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === 'email'
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Cold Email</span>
              </button>
            </div>
          </div>
        </div>

        {/* Contact Email & Send Option Header Bar */}
        <div className="mt-4 pt-3 border-t border-slate-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-950/80 p-3 rounded-xl border border-slate-800/90">
          <div className="flex items-center space-x-3 flex-1 flex-wrap gap-y-1">
            <div className="flex items-center space-x-1.5 text-xs font-semibold">
              <Mail className="w-4 h-4 text-indigo-400" />
              <span className="text-slate-300">Contact Email:</span>
            </div>

            {editableToEmail ? (
              <div className="flex items-center space-x-2 flex-wrap">
                <span className="inline-flex items-center space-x-1.5 bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 px-2.5 py-1 rounded-md text-xs font-mono font-medium">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>{editableToEmail}</span>
                </span>

                <button
                  onClick={() => handleCopy(editableToEmail, 'headerEmail')}
                  className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-2 py-1 rounded border border-slate-700 flex items-center space-x-1 transition-colors cursor-pointer"
                >
                  {copiedField === 'headerEmail' ? (
                    <Check className="w-3 h-3 text-emerald-400" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  <span>Copy</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <span className="inline-flex items-center space-x-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2.5 py-0.5 rounded text-xs font-semibold">
                  <AlertTriangle className="w-3 h-3" />
                  <span>No Email Detected</span>
                </span>
                <span className="text-xs text-slate-400 hidden sm:inline">
                  (Type email below to send)
                </span>
              </div>
            )}
          </div>

          {/* Prominent Send Email Launch Button */}
          <div className="flex items-center space-x-2">
            <button
              onClick={handleOpenSendOptions}
              className="bg-gradient-to-r from-indigo-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 text-white font-bold text-xs px-4 py-2 rounded-xl shadow-lg shadow-indigo-600/20 flex items-center space-x-2 transition-all cursor-pointer active:scale-95"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send Email Option</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Body Content Grid */}
      <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Website Screenshot Preview */}
        <div className="lg:col-span-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
            <span className="flex items-center space-x-1.5">
              <Eye className="w-3.5 h-3.5 text-indigo-400" />
              <span>Microlink Screenshot</span>
            </span>
            <button
              onClick={() => setShowScreenshotModal(true)}
              className="text-[11px] text-indigo-400 hover:text-indigo-300 flex items-center space-x-1"
            >
              <Maximize2 className="w-3 h-3" />
              <span>Expand</span>
            </button>
          </div>

          <div
            onClick={() => setShowScreenshotModal(true)}
            className="group relative bg-slate-950 border border-slate-800 rounded-xl overflow-hidden cursor-pointer h-48 sm:h-52 flex items-center justify-center shadow-inner hover:border-indigo-500/50 transition-all"
          >
            <img
              src={
                lead.screenshotUrl ||
                `https://api.microlink.io?url=${encodeURIComponent(lead.website)}&screenshot=true&embed=screenshot.url`
              }
              alt={`${lead.name} Screenshot`}
              className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300 opacity-90 group-hover:opacity-100"
              onError={(e) => {
                (e.target as HTMLElement).style.display = 'none';
              }}
            />

            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
              <span className="text-xs text-white font-medium bg-indigo-600/90 px-2.5 py-1 rounded-md flex items-center space-x-1.5">
                <Maximize2 className="w-3 h-3" />
                <span>View Full AI Vision Source</span>
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Tab View (Audit Detail vs Cold Email Draft) */}
        <div className="lg:col-span-8">
          {activeTab === 'audit' ? (
            /* AUDIT DETAIL TAB */
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h4 className="text-sm font-bold text-white flex items-center space-x-2">
                  <Sparkles className="w-4 h-4 text-indigo-400" />
                  <span>Gemini Vision CRO Audit Findings</span>
                </h4>
                <span className="text-xs text-slate-400">Analysis for {lead.name}</span>
              </div>

              {lead.auditFindings ? (
                <div className="space-y-3.5 text-xs">
                  {/* Hero Observation */}
                  <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 space-y-1">
                    <span className="text-[11px] font-bold text-indigo-400 uppercase tracking-wider block">
                      Core Hero Observation
                    </span>
                    <p className="text-slate-200 leading-relaxed font-medium">
                      {lead.auditFindings.heroSectionObservation}
                    </p>
                  </div>

                  {/* Problem & Impact */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="bg-rose-500/5 p-3.5 rounded-xl border border-rose-500/20 space-y-1">
                      <span className="text-[11px] font-bold text-rose-400 uppercase tracking-wider block flex items-center space-x-1">
                        <AlertTriangle className="w-3 h-3" />
                        <span>Specific Problem</span>
                      </span>
                      <p className="text-slate-300 leading-relaxed">
                        {lead.auditFindings.specificProblem}
                      </p>
                    </div>

                    <div className="bg-amber-500/5 p-3.5 rounded-xl border border-amber-500/20 space-y-1">
                      <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider block">
                        Estimated Impact
                      </span>
                      <p className="text-slate-300 leading-relaxed">
                        {lead.auditFindings.businessImpact}
                      </p>
                    </div>
                  </div>

                  {/* Actionable Improvements */}
                  <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 space-y-2">
                    <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider block">
                      Recommended Fixes
                    </span>
                    <ul className="space-y-1.5">
                      {lead.auditFindings.improvements.map((item, i) => (
                        <li key={i} className="flex items-start space-x-2 text-slate-300">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 mt-0.5 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center text-slate-500 text-xs">
                  Generating AI Audit Findings...
                </div>
              )}
            </div>
          ) : (
            /* COLD EMAIL DRAFT TAB */
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center space-x-2">
                  <FileText className="w-4 h-4 text-indigo-400" />
                  <h4 className="text-sm font-bold text-white">Cold Email Draft</h4>
                  <span className="text-[10px] bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 px-2 py-0.5 rounded font-mono">
                    Observation → Insight → Gap
                  </span>
                </div>

                <button
                  onClick={() => onRegenerateEmail(lead)}
                  className="text-xs text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded-lg border border-slate-700 flex items-center space-x-1 transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Regenerate Copy</span>
                </button>
              </div>

              <div className="space-y-3">
                {/* To Email Field */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
                    <span>To Email:</span>
                    <span className="text-[10px] text-slate-400">Editable (Auto-persisted)</span>
                  </label>
                  <input
                    type="email"
                    value={editableToEmail}
                    onChange={(e) => handleToEmailChange(e.target.value)}
                    placeholder="e.g. owner@business.com"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                  />
                </div>

                {/* Subject Line */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <label className="font-semibold text-slate-300">Subject Line:</label>
                    <button
                      onClick={() => handleCopy(editableSubject, 'subject')}
                      className="text-[11px] text-indigo-400 hover:text-indigo-300 flex items-center space-x-1 cursor-pointer"
                    >
                      {copiedField === 'subject' ? (
                        <Check className="w-3 h-3 text-emerald-400" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                      <span>Copy Subject</span>
                    </button>
                  </div>
                  <input
                    type="text"
                    value={editableSubject}
                    onChange={(e) => setEditableSubject(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-indigo-300 font-mono focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                {/* Email Body */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <label className="font-semibold text-slate-300">Email Body:</label>
                    <button
                      onClick={() => handleCopy(editableBody, 'body')}
                      className="text-[11px] text-indigo-400 hover:text-indigo-300 flex items-center space-x-1 cursor-pointer"
                    >
                      {copiedField === 'body' ? (
                        <Check className="w-3 h-3 text-emerald-400" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                      <span>Copy Body</span>
                    </button>
                  </div>
                  <textarea
                    rows={7}
                    value={editableBody}
                    onChange={(e) => setEditableBody(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 font-sans leading-relaxed focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                {/* Email Action Bar with HIGHLY VISIBLE Send Buttons */}
                <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() =>
                        handleCopy(
                          `To: ${editableToEmail}\nSubject: ${editableSubject}\n\n${editableBody}`,
                          'fullEmail'
                        )
                      }
                      className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-xs px-3.5 py-2 rounded-xl border border-slate-700 transition-colors flex items-center space-x-1.5 cursor-pointer"
                    >
                      {copiedField === 'fullEmail' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-300" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedField === 'fullEmail' ? 'Copied All' : 'Copy All'}</span>
                    </button>
                  </div>

                  <div className="flex items-center space-x-2 flex-wrap gap-y-2">
                    {/* Send via Gmail Web */}
                    <a
                      href={gmailWebUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="bg-red-600/90 hover:bg-red-500 text-white font-medium text-xs px-3.5 py-2 rounded-xl transition-colors flex items-center space-x-1.5 shadow-md shadow-red-600/20"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Gmail Web</span>
                      <ArrowUpRight className="w-3 h-3 opacity-80" />
                    </a>

                    {/* Send via Mail App */}
                    <a
                      href={mailtoUrl}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-4 py-2 rounded-xl shadow-md shadow-indigo-600/30 transition-all flex items-center space-x-2 active:scale-95"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Send Email (Mail App)</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* SEND EMAIL MODAL */}
      {showSendModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 relative space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <Send className="w-5 h-5 text-indigo-400" />
                <h3 className="text-base font-bold text-white">Send Cold Email to {lead.name}</h3>
              </div>
              <button
                onClick={() => setShowSendModal(false)}
                className="text-slate-400 hover:text-white font-bold text-sm p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs">
              {/* Recipient Input */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-300">Recipient Email Address:</label>
                <input
                  type="email"
                  value={editableToEmail}
                  onChange={(e) => handleToEmailChange(e.target.value)}
                  placeholder="Enter recipient email address..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-white font-mono text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
                {!editableToEmail && (
                  <p className="text-[11px] text-amber-400 flex items-center space-x-1 mt-1">
                    <AlertTriangle className="w-3 h-3" />
                    <span>Please enter a recipient email before sending.</span>
                  </p>
                )}
              </div>

              {/* Subject & Body Preview */}
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2">
                <div>
                  <span className="text-slate-400 block text-[10px] font-semibold uppercase">Subject:</span>
                  <span className="text-indigo-300 font-mono font-medium">{editableSubject}</span>
                </div>
                <div className="border-t border-slate-800/60 pt-2">
                  <span className="text-slate-400 block text-[10px] font-semibold uppercase">Body Preview:</span>
                  <p className="text-slate-300 whitespace-pre-wrap font-sans leading-relaxed mt-1 line-clamp-5">
                    {editableBody}
                  </p>
                </div>
              </div>

              {/* Dispatch Action Options */}
              <div className="space-y-2 pt-1">
                <span className="font-semibold text-slate-300 block text-[11px]">Choose How to Dispatch:</span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <a
                    href={mailtoUrl}
                    onClick={() => setShowSendModal(false)}
                    className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold p-3 rounded-xl border border-indigo-500/30 flex items-center justify-center space-x-2 transition-all shadow-md cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>Open Native Mail App</span>
                  </a>

                  <a
                    href={gmailWebUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setShowSendModal(false)}
                    className="bg-red-600 hover:bg-red-500 text-white font-semibold p-3 rounded-xl border border-red-500/30 flex items-center justify-center space-x-2 transition-all shadow-md cursor-pointer"
                  >
                    <Mail className="w-4 h-4" />
                    <span>Open in Gmail Web</span>
                  </a>

                  <a
                    href={outlookWebUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setShowSendModal(false)}
                    className="bg-blue-600 hover:bg-blue-500 text-white font-semibold p-3 rounded-xl border border-blue-500/30 flex items-center justify-center space-x-2 transition-all shadow-md cursor-pointer"
                  >
                    <MailCheck className="w-4 h-4" />
                    <span>Open in Outlook</span>
                  </a>

                  <button
                    onClick={() => {
                      handleCopy(
                        `To: ${editableToEmail}\nSubject: ${editableSubject}\n\n${editableBody}`,
                        'modalCopy'
                      );
                    }}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold p-3 rounded-xl border border-slate-700 flex items-center justify-center space-x-2 transition-all cursor-pointer"
                  >
                    {copiedField === 'modalCopy' ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                    <span>{copiedField === 'modalCopy' ? 'Copied!' : 'Copy to Clipboard'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox Screenshot Modal */}
      {showScreenshotModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-4xl w-full p-4 relative space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <Globe className="w-4 h-4 text-indigo-400" />
                <h3 className="text-sm font-bold text-white">{lead.name} Screenshot Source</h3>
              </div>
              <button
                onClick={() => setShowScreenshotModal(false)}
                className="text-slate-400 hover:text-white font-bold text-sm px-2 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="max-h-[75vh] overflow-y-auto bg-slate-950 rounded-xl border border-slate-800 p-2">
              <img
                src={
                  lead.screenshotUrl ||
                  `https://api.microlink.io?url=${encodeURIComponent(lead.website)}&screenshot=true&embed=screenshot.url`
                }
                alt={`${lead.name} Full Vision Source`}
                className="w-full h-auto rounded-lg"
              />
            </div>

            <div className="flex justify-end pt-1">
              <button
                onClick={() => setShowScreenshotModal(false)}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs px-4 py-2 rounded-lg cursor-pointer"
              >
                Close View
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

