export type NavSection =
  | 'overview'
  | 'emergency'
  | 'identity-map'
  | 'copilot'
  | 'tracker'
  | 'emergency-kit'
  | 'readiness'
  | 'privacy';

export type AppLanguage = 'en' | 'hi';

export type IncidentType =
  | 'primary-email'
  | 'social-takeover'
  | 'phone-stolen'
  | 'credentials-exposed'
  | 'impersonation'
  | 'financial-risk';

export type TriStateAnswer = 'yes' | 'no' | 'unsure';

export interface IncidentAssessmentAnswers {
  canAccessAccount: TriStateAnswer;
  passwordChanged: TriStateAnswer;
  recoveryMethodChanged: TriStateAnswer;
  primaryEmailAffected: TriStateAnswer;
  financialAffected: TriStateAnswer;
  suspiciousActivityElsewhere: TriStateAnswer;
  notes: string;
}

export type TaskPriority = 'Critical' | 'High' | 'Medium' | 'Preventive';

export type TaskStatus = 'pending' | 'in-progress' | 'completed' | 'needs-assistance';

export type AccountCategory =
  | 'Primary Email'
  | 'Banking'
  | 'Social Media'
  | 'Messaging'
  | 'Cloud Storage'
  | 'Shopping'
  | 'Work / Education'
  | 'Other';

export interface OfficialResource {
  label: string;
  url: string;
  note?: string;
}

export interface RecoveryTask {
  id: string;
  title: string;
  description: string;
  rationale: string;
  expectedBenefit: string;
  priority: TaskPriority;
  status: TaskStatus;
  category: AccountCategory | 'Device & SIM' | 'Financial & Legal' | 'Identity Verification';
  officialResource?: OfficialResource;
  estimatedMinutes: number;
  stepOrder: number;
  isCustom?: boolean;
}

export interface IdentityAccountNode {
  id: string;
  label: string;
  category: AccountCategory;
  compromised: boolean;
  isRoot?: boolean;
  notes?: string;
  position: { x: number; y: number };
}

export interface IdentityDependencyEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
}

export interface ReadinessItem {
  id: string;
  title: string;
  description: string;
  recommendation: string;
  checked: boolean;
  weight: number;
}

export interface CopilotMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  language: AppLanguage;
  source: 'gemini' | 'fallback';
  timestamp: string;
}

export interface ActivityEvent {
  id: string;
  timestamp: string;
  title: string;
  detail: string;
  category: 'incident' | 'map' | 'tracker' | 'copilot' | 'readiness' | 'demo';
}

export interface ActiveIncident {
  type: IncidentType;
  declaredAt: string;
  answers: IncidentAssessmentAnswers;
  isDemoData: boolean;
  overallPriority: 'Critical' | 'Elevated' | 'Standard';
  affectedCategories: AccountCategory[];
  whatToAvoid: string[];
  whenToSeekAssistance: string[];
}
