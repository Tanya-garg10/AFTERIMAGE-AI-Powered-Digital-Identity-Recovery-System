import { evaluateIncidentAssessment } from './recoveryRules.ts';
import type {
  ActiveIncident,
  ActivityEvent,
  CopilotMessage,
  IdentityAccountNode,
  IdentityDependencyEdge,
  IncidentAssessmentAnswers,
  ReadinessItem,
  RecoveryTask,
} from '../types/recovery.ts';

export const DEMO_SCENARIO_META = {
  title: 'College Student — Suspected Primary Email Compromise',
  subtitle: 'Synthetic Demo Scenario · Sample Data Only',
  story:
    'A university student notices unexpected password-reset notifications and an unfamiliar sign-in alert on their primary email account—the same root inbox connected to banking alerts, academic cloud backups, messaging, social media, and university SSO.',
};

export const DEMO_ANSWERS: IncidentAssessmentAnswers = {
  canAccessAccount: 'yes',
  passwordChanged: 'no',
  recoveryMethodChanged: 'unsure',
  primaryEmailAffected: 'yes',
  financialAffected: 'yes',
  suspiciousActivityElsewhere: 'yes',
  notes:
    'Synthetic demo scenario: Unknown login notification on Student Primary Email plus unexpected UPI and social media reset alerts.',
};

export const DEMO_NODES: IdentityAccountNode[] = [
  {
    id: 'demo-email',
    label: 'Student Primary Email',
    category: 'Primary Email',
    compromised: true,
    isRoot: true,
    notes: 'Root trust anchor used for password resets and alerts across connected categories.',
    position: { x: 60, y: 210 },
  },
  {
    id: 'demo-banking',
    label: 'Student Bank & UPI',
    category: 'Banking',
    compromised: false,
    notes: 'Receives debit alerts and netbanking password reset emails.',
    position: { x: 420, y: 20 },
  },
  {
    id: 'demo-cloud',
    label: 'Academic Cloud Storage',
    category: 'Cloud Storage',
    compromised: false,
    notes: 'Stores ID copies, transcripts, and project backups.',
    position: { x: 420, y: 125 },
  },
  {
    id: 'demo-messaging',
    label: 'Messaging Account',
    category: 'Messaging',
    compromised: false,
    notes: 'Encrypted chat backups tied to primary inbox.',
    position: { x: 420, y: 230 },
  },
  {
    id: 'demo-social',
    label: 'Campus Social Media',
    category: 'Social Media',
    compromised: false,
    notes: 'Uses primary email for login recovery.',
    position: { x: 420, y: 335 },
  },
  {
    id: 'demo-work-edu',
    label: 'University Portal',
    category: 'Work / Education',
    compromised: false,
    notes: 'Student SSO and exam portal notifications.',
    position: { x: 760, y: 125 },
  },
  {
    id: 'demo-shopping',
    label: 'Online Shopping',
    category: 'Shopping',
    compromised: false,
    notes: 'Saved addresses and order confirmations.',
    position: { x: 760, y: 255 },
  },
];

export const DEMO_EDGES: IdentityDependencyEdge[] = [
  {
    id: 'demo-e1',
    source: 'demo-email',
    target: 'demo-banking',
    label: 'Bank alerts & reset',
  },
  {
    id: 'demo-e2',
    source: 'demo-email',
    target: 'demo-cloud',
    label: 'SSO & drive access',
  },
  {
    id: 'demo-e3',
    source: 'demo-email',
    target: 'demo-messaging',
    label: 'Backup recovery',
  },
  {
    id: 'demo-e4',
    source: 'demo-email',
    target: 'demo-social',
    label: 'Password reset',
  },
  {
    id: 'demo-e5',
    source: 'demo-email',
    target: 'demo-work-edu',
    label: 'Academic SSO',
  },
  {
    id: 'demo-e6',
    source: 'demo-email',
    target: 'demo-shopping',
    label: 'Account email',
  },
  {
    id: 'demo-e7',
    source: 'demo-messaging',
    target: 'demo-banking',
    label: 'Alert channel',
  },
];

export function buildDemoBundle(): {
  incident: ActiveIncident;
  tasks: RecoveryTask[];
  nodes: IdentityAccountNode[];
  edges: IdentityDependencyEdge[];
  events: ActivityEvent[];
  copilotMessages: CopilotMessage[];
} {
  const evaluated = evaluateIncidentAssessment('primary-email', DEMO_ANSWERS);
  const incident: ActiveIncident = {
    type: 'primary-email',
    answers: evaluated.answers,
    overallPriority: evaluated.overallPriority,
    affectedCategories: evaluated.affectedCategories,
    whatToAvoid: evaluated.whatToAvoid,
    whenToSeekAssistance: evaluated.whenToSeekAssistance,
    declaredAt: 'Sample incident · Synthetic Demo',
    isDemoData: true,
  };

  const tasks = evaluated.tasks.map((task, idx) => {
    if (idx === 0) return { ...task, status: 'completed' as const };
    if (idx === 1) return { ...task, status: 'in-progress' as const };
    return task;
  });

  const events: ActivityEvent[] = [
    {
      id: 'demo-evt-1',
      timestamp: '09:42 AM',
      title: 'Synthetic Demo Incident Declared',
      detail: 'Suspected Primary Email compromise assessed (Critical priority).',
      category: 'demo',
    },
    {
      id: 'demo-evt-2',
      timestamp: '09:43 AM',
      title: 'Identity Map Populated',
      detail: 'Primary Email identified as root anchor feeding 6 dependent account categories.',
      category: 'map',
    },
    {
      id: 'demo-evt-3',
      timestamp: '09:46 AM',
      title: 'Task Completed',
      detail: 'Marked "Pause UPI/netbanking, freeze cards & notify bank fraud desk" completed.',
      category: 'tracker',
    },
    {
      id: 'demo-evt-4',
      timestamp: '09:48 AM',
      title: 'Task In Progress',
      detail: 'Started "Reset Primary Email password, enable app-based MFA & revoke sessions".',
      category: 'tracker',
    },
  ];

  const copilotMessages: CopilotMessage[] = [
    {
      id: 'demo-copilot-1',
      role: 'assistant',
      language: 'en',
      source: 'fallback',
      timestamp: '09:48 AM',
      content:
        'Synthetic Demo Active — Why Primary Email Recovery Comes First:\n\nBecause your Student Primary Email receives password-reset links for Banking, Cloud Storage, Social Media, Messaging, and University SSO, resetting downstream passwords while the inbox is still exposed lets an attacker immediately hijack them again.\n\nFocus first on containing connected banking/UPI rails, then lock down your Primary Email passphrase, active sessions, and hidden forwarding filters before rotating downstream accounts.',
    },
  ];

  return {
    incident,
    tasks,
    nodes: DEMO_NODES,
    edges: DEMO_EDGES,
    events,
    copilotMessages,
  };
}

export function buildDemoReadiness(base: ReadinessItem[]): ReadinessItem[] {
  return base.map((item) => ({
    ...item,
    checked:
      item.id === 'recovery-phone' ||
      item.id === 'dependencies-documented' ||
      item.id === 'device-security',
  }));
}

export interface DemoWalkthroughStep {
  stepNumber: number;
  title: string;
  targetSection:
    | 'overview'
    | 'emergency'
    | 'identity-map'
    | 'copilot'
    | 'tracker'
    | 'emergency-kit';
}

export const DEMO_WALKTHROUGH_STEPS: DemoWalkthroughStep[] = [
  { stepNumber: 1, title: 'Overview', targetSection: 'overview' },
  { stepNumber: 2, title: 'Triage Assessment', targetSection: 'emergency' },
  { stepNumber: 3, title: 'Identity Map', targetSection: 'identity-map' },
  { stepNumber: 4, title: 'AI Copilot', targetSection: 'copilot' },
  { stepNumber: 5, title: 'Tracker', targetSection: 'tracker' },
  { stepNumber: 6, title: 'Emergency Kit', targetSection: 'emergency-kit' },
];
