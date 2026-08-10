export interface USCity {
  city: string;
  stateCode: string;
  stateName: string;
}

export interface NicheOption {
  id: string;
  label: string;
  categoryCode: string;
  description: string;
  defaultAngle: string;
}

export type ProcessingStage =
  | 'idle'
  | 'scraping'
  | 'extracting_emails'
  | 'capturing_screenshots'
  | 'auditing'
  | 'drafting'
  | 'completed'
  | 'failed';

export interface AuditFindings {
  score: number;
  heroSectionObservation: string;
  specificProblem: string;
  businessImpact: string;
  improvements: string[];
}

export interface ColdEmailDraft {
  subject: string;
  body: string;
}

export interface Lead {
  id: string;
  name: string;
  website: string;
  city: string;
  state: string;
  address: string;
  phone?: string;
  categories?: string[];
  
  // Email logic
  foundEmail?: string;
  emailSourceUrl?: string;
  manualEmail: string; // editable field in UI
  
  // Media & Audit
  screenshotUrl?: string;
  auditScore?: number;
  auditFindings?: AuditFindings;
  
  // Cold Email
  coldEmail?: ColdEmailDraft;
  
  // Processing status
  status: 'pending' | 'scraping' | 'extracting_email' | 'capturing_screenshot' | 'auditing' | 'drafting' | 'completed' | 'failed';
  statusMessage?: string;
}

export interface ScrapeLeadsRequest {
  nicheId: string;
  city: string;
  state: string;
  limit: number;
}

export interface ExtractEmailResponse {
  foundEmail?: string;
  emailSourceUrl?: string;
  scannedPagesCount: number;
}

export interface AuditAndDraftResponse {
  auditFindings: AuditFindings;
  coldEmail: ColdEmailDraft;
  screenshotUrl: string;
}
