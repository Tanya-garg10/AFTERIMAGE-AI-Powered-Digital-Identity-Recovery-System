import type {
  AccountCategory,
  ActiveIncident,
  IdentityAccountNode,
  IdentityDependencyEdge,
  IncidentAssessmentAnswers,
  IncidentType,
  OfficialResource,
  ReadinessItem,
  RecoveryTask,
} from '../types/recovery.ts';

export interface IncidentDefinition {
  id: IncidentType;
  title: string;
  shortLabel: string;
  summary: string;
  primaryRisk: string;
}

export interface DynamicTriageQuestion {
  key: Exclude<keyof IncidentAssessmentAnswers, 'notes'>;
  prompt: string;
  helper: string;
}

export const INCIDENT_DEFINITIONS: IncidentDefinition[] = [
  {
    id: 'primary-email',
    title: 'Primary email compromised',
    shortLabel: 'Primary Email',
    summary:
      'Suspected unauthorized access, unexpected reset alerts, altered forwarding rules, or lockout on your main inbox.',
    primaryRisk:
      'Because primary email receives password-reset links for banking, cloud, and social accounts, potential exposure here can cascade across your digital identity.',
  },
  {
    id: 'social-takeover',
    title: 'Social media takeover',
    shortLabel: 'Social Takeover',
    summary:
      'Suspected unauthorized posts, scam messages sent to contacts, or modified login credentials on a social platform.',
    primaryRisk:
      'Impersonation and social engineering directed at followers or contacts often begin within minutes of suspected takeover.',
  },
  {
    id: 'phone-stolen',
    title: 'Stolen phone',
    shortLabel: 'Stolen Phone',
    summary:
      'Physical theft or loss of a handset holding your active SIM, authenticator apps, UPI apps, and active sessions.',
    primaryRisk:
      'An active SIM or unlocked phone can intercept SMS OTPs and approve sensitive account recovery or payment actions.',
  },
  {
    id: 'credentials-exposed',
    title: 'Exposed credentials',
    shortLabel: 'Exposed Credentials',
    summary:
      'A reused password or login pair may have been leaked, entered into a phishing link, or left signed in on a shared device.',
    primaryRisk:
      'Automated credential replay attempts test exposed passwords across email, banking, shopping, and work portals quickly.',
  },
  {
    id: 'impersonation',
    title: 'Online impersonation',
    shortLabel: 'Impersonation',
    summary:
      'A suspected fake profile, cloned handle, or fraudulent messaging account pretending to be you.',
    primaryRisk:
      'Contacts, peers, or family members may be targeted for urgent money transfers or phishing links under your name.',
  },
  {
    id: 'financial-risk',
    title: 'Financial account at risk',
    shortLabel: 'Financial Risk',
    summary:
      'Suspected unauthorized UPI/card alerts, unexpected bank sign-in notifications, or potential payment credential exposure.',
    primaryRisk:
      'Delayed containment on payment rails increases the risk of unauthorized debits before banks or helplines can intervene.',
  },
];

export const ACCOUNT_CATEGORIES: AccountCategory[] = [
  'Primary Email',
  'Banking',
  'Social Media',
  'Messaging',
  'Cloud Storage',
  'Shopping',
  'Work / Education',
  'Other',
];

export const OFFICIAL_RESOURCES: Record<string, OfficialResource> = {
  googleRecovery: {
    label: 'Google Account Recovery & Security Checkup',
    url: 'https://accounts.google.com/signin/recovery',
    note: 'Navigate directly in your browser; never share recovery codes.',
  },
  microsoftRecovery: {
    label: 'Microsoft Account Recovery',
    url: 'https://account.live.com/acsr',
    note: 'Official form for Outlook, Hotmail, or Microsoft identity recovery.',
  },
  appleRecovery: {
    label: 'Apple Account Recovery',
    url: 'https://iforgot.apple.com/',
    note: 'Manage trusted devices and Apple ID access.',
  },
  instagramHacked: {
    label: 'Instagram Compromised Account Portal',
    url: 'https://www.instagram.com/hacked/',
    note: 'Official Meta recovery flow for suspected takeover or impersonation.',
  },
  whatsappSecurity: {
    label: 'WhatsApp Account Protection Help',
    url: 'https://faq.whatsapp.com/1131652977717250',
    note: 'Official steps for stolen phones or suspected hijacked sessions.',
  },
  ceirIndia: {
    label: 'CEIR India — Block Stolen Mobile IMEI',
    url: 'https://www.ceir.gov.in/',
    note: 'Department of Telecommunications portal to block lost or stolen handsets.',
  },
  cybercrimeIndia: {
    label: 'National Cyber Crime Reporting Portal',
    url: 'https://cybercrime.gov.in/',
    note: 'Official Government of India portal for manual incident & fraud reporting.',
  },
  haveIBeenPwned: {
    label: 'Have I Been Pwned (Historical Breach Lookup)',
    url: 'https://haveibeenpwned.com/',
    note: 'Optional lookup for publicly disclosed breaches; never enter passwords.',
  },
};

export const INDIA_CYBER_SAFETY_RESOURCES = [
  {
    id: 'cybercrime-portal',
    title: 'National Cyber Crime Reporting Portal',
    value: 'https://cybercrime.gov.in/',
    href: 'https://cybercrime.gov.in/',
    type: 'Official Portal',
    whenToUse:
      'Use to file formal complaints for suspected account takeover, online impersonation, cyber harassment, or digital fraud with preserved evidence.',
  },
  {
    id: 'helpline-1930',
    title: 'Cyber Financial Fraud Helpline',
    value: '1930',
    href: 'tel:1930',
    type: '24x7 National Helpline',
    whenToUse:
      'Call immediately if unauthorized bank, card, or UPI transactions are suspected so authorities can attempt rapid transaction holds.',
  },
  {
    id: 'emergency-112',
    title: 'Emergency Response',
    value: '112',
    href: 'tel:112',
    type: 'National Emergency',
    whenToUse:
      'Dial when physical device theft is in progress, personal safety is threatened, or urgent local police dispatch is required.',
  },
];

export const DEFAULT_READINESS_ITEMS: ReadinessItem[] = [
  {
    id: 'recovery-email',
    title: 'Recovery email configured',
    description:
      'A separate secondary inbox is attached to your primary email so you retain an independent recovery route.',
    recommendation:
      'Attach an alternate, MFA-protected recovery email address to your primary inbox settings.',
    checked: false,
    weight: 14,
  },
  {
    id: 'mfa-enabled',
    title: 'MFA enabled',
    description:
      'App-based or hardware multi-factor authentication is turned on across primary email, banking, and cloud storage.',
    recommendation:
      'Switch critical accounts from SMS-only verification to an authenticator app or passkey.',
    checked: false,
    weight: 18,
  },
  {
    id: 'backup-codes',
    title: 'Backup codes safely stored',
    description:
      'Single-use MFA recovery codes are saved offline in a secure place, never inside the inbox they protect.',
    recommendation:
      'Generate offline backup codes and store them outside your primary cloud drive or inbox.',
    checked: false,
    weight: 12,
  },
  {
    id: 'recovery-phone',
    title: 'Recovery phone updated',
    description:
      'Your active SIM number is current across important portals and protected against unauthorized SIM swap where supported.',
    recommendation:
      'Verify your mobile number is current on banking and email recovery profiles.',
    checked: false,
    weight: 11,
  },
  {
    id: 'methods-reviewed',
    title: 'Account recovery methods reviewed',
    description:
      'Active browser sessions, mail forwarding filters, and third-party OAuth app permissions were audited recently.',
    recommendation:
      'Review signed-in devices, forwarding rules, and connected OAuth apps on your primary email.',
    checked: false,
    weight: 12,
  },
  {
    id: 'dependencies-documented',
    title: 'Important dependencies documented',
    description:
      'You know which banking, cloud, work/education, and social accounts rely on your root email or phone for resets.',
    recommendation:
      'Map your root accounts and downstream services inside the AFTERIMAGE Identity Map.',
    checked: false,
    weight: 12,
  },
  {
    id: 'trusted-contact',
    title: 'Trusted recovery contact considered',
    description:
      'Where supported by your ecosystem (such as Apple ID or family emergency plans), a trusted contact is designated.',
    recommendation:
      'Designate an offline emergency contact or platform recovery contact for lockout scenarios.',
    checked: false,
    weight: 10,
  },
  {
    id: 'device-security',
    title: 'Device security reviewed',
    description:
      'Screen lock, full-disk encryption, Find My Device tracking, and OS security patches are verified on primary devices.',
    recommendation:
      'Confirm strong screen lock, remote-wipe capability, and current OS updates on phone and laptop.',
    checked: false,
    weight: 11,
  },
];

export const DEFAULT_SAMPLE_NODES: IdentityAccountNode[] = [
  {
    id: 'sample-email',
    label: 'Primary Inbox',
    category: 'Primary Email',
    compromised: false,
    isRoot: true,
    notes: 'Root trust anchor for password resets and security notifications.',
    position: { x: 80, y: 170 },
  },
  {
    id: 'sample-banking',
    label: 'Primary Bank & UPI',
    category: 'Banking',
    compromised: false,
    notes: 'Receives bank alerts and e-statements.',
    position: { x: 420, y: 40 },
  },
  {
    id: 'sample-cloud',
    label: 'Cloud Drive',
    category: 'Cloud Storage',
    compromised: false,
    notes: 'Document and photo backups.',
    position: { x: 420, y: 165 },
  },
  {
    id: 'sample-work',
    label: 'University / Work SSO',
    category: 'Work / Education',
    compromised: false,
    notes: 'Academic or workplace portal linked to primary email.',
    position: { x: 420, y: 290 },
  },
];

export const DEFAULT_SAMPLE_EDGES: IdentityDependencyEdge[] = [
  {
    id: 'sample-e1',
    source: 'sample-email',
    target: 'sample-banking',
    label: 'Alerts & recovery',
  },
  {
    id: 'sample-e2',
    source: 'sample-email',
    target: 'sample-cloud',
    label: 'SSO login',
  },
  {
    id: 'sample-e3',
    source: 'sample-email',
    target: 'sample-work',
    label: 'Recovery inbox',
  },
];

export function getDynamicQuestionsForIncident(
  incidentType: IncidentType
): DynamicTriageQuestion[] {
  const accessPromptMap: Record<IncidentType, string> = {
    'primary-email': 'Can you still sign in to your primary email account?',
    'social-takeover': 'Can you still access the affected social media account?',
    'phone-stolen': 'Do you still have access to your primary email from another trusted device?',
    'credentials-exposed': 'Can you still sign in to the account whose credentials may be exposed?',
    impersonation: 'Can you still access your own legitimate account?',
    'financial-risk': 'Can you still sign in to your official banking or payment app?',
  };

  const passwordPromptMap: Record<IncidentType, string> = {
    'primary-email': 'Has the primary email password been changed without your action?',
    'social-takeover': 'Has the social account password or handle been changed?',
    'phone-stolen': 'Was the stolen phone unlocked or protected only by a simple passcode?',
    'credentials-exposed': 'Was the potentially exposed password reused on other accounts?',
    impersonation: 'Has your real account password been changed or challenged recently?',
    'financial-risk': 'Have any banking, UPI PIN, or portal login details been altered or phished?',
  };

  const recoveryPromptMap: Record<IncidentType, string> = {
    'primary-email': 'Has the recovery email or recovery phone been modified?',
    'social-takeover': 'Has the linked email or phone number on the profile been modified?',
    'phone-stolen': 'Is your active SIM card still inside the stolen phone (not yet suspended)?',
    'credentials-exposed': 'Have any recovery phone/email settings changed on affected portals?',
    impersonation: 'Is the impersonator using your phone number, photo, or personal bio details?',
    'financial-risk': 'Has your registered mobile number or email for bank alerts changed?',
  };

  return [
    {
      key: 'canAccessAccount',
      prompt: accessPromptMap[incidentType],
      helper: 'Determines whether immediate session lockdown or official lockout recovery comes first.',
    },
    {
      key: 'passwordChanged',
      prompt: passwordPromptMap[incidentType],
      helper: 'Helps gauge active attacker modification or credential-stuffing blast radius.',
    },
    {
      key: 'recoveryMethodChanged',
      prompt: recoveryPromptMap[incidentType],
      helper: 'Modified recovery routes or active stolen SIMs allow persistent re-entry.',
    },
    {
      key: 'primaryEmailAffected',
      prompt: 'Is your primary email affected or suspected of exposure?',
      helper: 'Root email exposure lets an attacker intercept password resets across other accounts.',
    },
    {
      key: 'financialAffected',
      prompt: 'Are banking, debit/credit cards, or UPI payment accounts potentially connected?',
      helper: 'Elevates card freeze, UPI pause, and 1930 financial helpline steps to top priority.',
    },
    {
      key: 'suspiciousActivityElsewhere',
      prompt: 'Do you suspect unauthorized activity or reset emails on other linked accounts?',
      helper: 'Triggers downstream containment across social, cloud, messaging, and work portals.',
    },
  ];
}

export function evaluateIncidentAssessment(
  incidentType: IncidentType,
  answers: IncidentAssessmentAnswers
): Omit<ActiveIncident, 'declaredAt' | 'isDemoData'> & { tasks: RecoveryTask[] } {
  const tasks: RecoveryTask[] = [];
  let order = 1;

  const addTask = (task: Omit<RecoveryTask, 'stepOrder'>) => {
    tasks.push({ ...task, stepOrder: order++ });
  };

  const affectedSet = new Set<AccountCategory>();
  const emailCompromised =
    incidentType === 'primary-email' || answers.primaryEmailAffected === 'yes';
  const financialRisk =
    incidentType === 'financial-risk' || answers.financialAffected === 'yes';

  if (emailCompromised) affectedSet.add('Primary Email');
  if (financialRisk) affectedSet.add('Banking');
  if (incidentType === 'social-takeover' || incidentType === 'impersonation') {
    affectedSet.add('Social Media');
  }
  if (incidentType === 'phone-stolen') {
    affectedSet.add('Messaging');
    affectedSet.add('Banking');
  }
  if (answers.suspiciousActivityElsewhere === 'yes' || answers.passwordChanged === 'yes') {
    affectedSet.add('Cloud Storage');
    affectedSet.add('Shopping');
  }
  if (affectedSet.size === 0) {
    affectedSet.add('Other');
  }

  // Rule 1: Financial containment
  if (financialRisk) {
    addTask({
      id: 'task-financial-freeze',
      title: 'Pause UPI/netbanking, freeze cards & notify bank fraud desk',
      description:
        'Open your official bank app or dial the verified helpline printed on your physical card to freeze debit/credit cards and pause UPI. For suspected fraud in India, dial 1930 promptly.',
      rationale:
        'Payment rails carry immediate irreversible monetary risk and must be contained before credential cleanup.',
      expectedBenefit: 'Halts unauthorized transfers and establishes an official dispute timestamp.',
      priority: 'Critical',
      status: 'pending',
      category: 'Financial & Legal',
      officialResource: OFFICIAL_RESOURCES.cybercrimeIndia,
      estimatedMinutes: 10,
    });
  } else if (answers.financialAffected === 'unsure') {
    addTask({
      id: 'task-financial-verify',
      title: 'Audit recent bank statements, card alerts, and UPI mandates',
      description:
        'Verify no unfamiliar beneficiaries, auto-pay mandates, or login alerts appear in your official banking app.',
      rationale:
        'Because financial linkage is uncertain, checking statements early rules out silent monetary abuse.',
      expectedBenefit: 'Confirms whether payment accounts remain unaffected.',
      priority: 'High',
      status: 'pending',
      category: 'Banking',
      officialResource: OFFICIAL_RESOURCES.cybercrimeIndia,
      estimatedMinutes: 8,
    });
  }

  // Rule 2: Stolen phone SIM & IMEI
  if (incidentType === 'phone-stolen') {
    addTask({
      id: 'task-sim-suspend',
      title: 'Suspend stolen SIM with mobile carrier immediately',
      description:
        'Contact your telecom carrier from another phone to block the SIM so SMS OTPs and calls cannot be intercepted.',
      rationale:
        'An active SIM inside a stolen handset allows OTP interception for email and banking resets.',
      expectedBenefit: 'Cuts off SMS-based account takeover vectors immediately.',
      priority: 'Critical',
      status: 'pending',
      category: 'Device & SIM',
      officialResource: OFFICIAL_RESOURCES.ceirIndia,
      estimatedMinutes: 10,
    });
    addTask({
      id: 'task-device-wipe-ceir',
      title: 'Trigger remote device lock/erase & submit IMEI block on CEIR',
      description:
        'Sign in to Find My Device (Android) or Find My iPhone (Apple) from a trusted browser to lock or wipe the phone, file a police report, and block the IMEI on CEIR.',
      rationale:
        'Protects cached app sessions and disables the stolen handset across Indian networks.',
      expectedBenefit: 'Prevents local data extraction and blocks handset reuse.',
      priority: 'Critical',
      status: 'pending',
      category: 'Device & SIM',
      officialResource: OFFICIAL_RESOURCES.ceirIndia,
      estimatedMinutes: 15,
    });
  }

  // Rule 3: Primary email root anchor containment
  if (emailCompromised) {
    if (
      answers.canAccessAccount === 'no' ||
      answers.recoveryMethodChanged === 'yes' ||
      answers.passwordChanged === 'yes'
    ) {
      addTask({
        id: 'task-email-recovery-flow',
        title: 'Submit official Primary Email recovery from a trusted device',
        description:
          'Navigate manually to your email provider’s official recovery portal on a familiar clean device (never via email links) to regain root control.',
        rationale:
          'Suspected lockout or altered recovery settings on your root email prevent downstream password resets from sticking.',
        expectedBenefit: 'Restores control over the central identity channel.',
        priority: 'Critical',
        status: 'pending',
        category: 'Primary Email',
        officialResource: OFFICIAL_RESOURCES.googleRecovery,
        estimatedMinutes: 15,
      });
    } else {
      addTask({
        id: 'task-email-lockdown',
        title: 'Reset Primary Email password, enable app-based MFA & revoke sessions',
        description:
          'From a clean device, set a unique passphrase on your primary inbox, sign out all other active sessions, and enforce authenticator-app or passkey MFA.',
        rationale:
          'Your Primary Email acts as the reset hub for connected accounts; securing it first stops cascading re-compromise.',
        expectedBenefit: 'Terminates unauthorized inbox sessions and locks out password-reset abuse.',
        priority: 'Critical',
        status: 'pending',
        category: 'Primary Email',
        officialResource: OFFICIAL_RESOURCES.googleRecovery,
        estimatedMinutes: 12,
      });
    }

    addTask({
      id: 'task-email-filters',
      title: 'Inspect inbox forwarding rules, hidden filters & OAuth app permissions',
      description:
        'Review mail settings for unfamiliar auto-forwarding addresses, filters that hide security alerts, recovery changes, and third-party OAuth connections.',
      rationale:
        'Hidden forwarding rules and persistent OAuth tokens can leak future reset codes even after a password change.',
      expectedBenefit: 'Eliminates silent persistence mechanisms inside the inbox.',
      priority: 'Critical',
      status: 'pending',
      category: 'Primary Email',
      officialResource: OFFICIAL_RESOURCES.googleRecovery,
      estimatedMinutes: 10,
    });
  } else if (answers.primaryEmailAffected === 'unsure') {
    addTask({
      id: 'task-email-checkup',
      title: 'Review Primary Email recent sign-in activity and recovery settings',
      description:
        'Check recent login locations, trusted devices, and recovery email/phone on your primary inbox to verify no silent exposure occurred.',
      rationale:
        'Confirming the root inbox is unaffected ensures downstream account resets cannot be intercepted.',
      expectedBenefit: 'Establishes confidence in your root recovery channel.',
      priority: 'High',
      status: 'pending',
      category: 'Primary Email',
      officialResource: OFFICIAL_RESOURCES.googleRecovery,
      estimatedMinutes: 8,
    });
  }

  // Rule 4: Incident-specific containment
  if (incidentType === 'social-takeover') {
    addTask({
      id: 'task-social-containment',
      title:
        answers.canAccessAccount === 'no'
          ? 'Use official platform hacked-account recovery portal'
          : 'Rotate social password, revoke sessions & enable app-based 2FA',
      description:
        answers.canAccessAccount === 'no'
          ? 'Start recovery directly through the platform’s official help portal (such as instagram.com/hacked) from a previously trusted device.'
          : 'Set a unique password, remove unknown connected apps/devices, and activate authenticator-based two-factor protection.',
      rationale:
        'Contains potential scam posts or direct messages sent under your profile.',
      expectedBenefit: 'Halts unauthorized posting and prevents permanent handle loss.',
      priority: 'Critical',
      status: 'pending',
      category: 'Social Media',
      officialResource: OFFICIAL_RESOURCES.instagramHacked,
      estimatedMinutes: 12,
    });
  }

  if (incidentType === 'impersonation') {
    addTask({
      id: 'task-impersonation-capture',
      title: 'Preserve URLs, screenshots & timestamps of suspected impersonation',
      description:
        'Record the exact profile handle, URL, screenshots of fraudulent messages, and timestamps before reporting.',
      rationale:
        'Platforms and cybercrime portals need preserved evidence if the impersonating profile is deleted or renamed.',
      expectedBenefit: 'Strengthens platform takedown and formal reporting accuracy.',
      priority: 'Critical',
      status: 'pending',
      category: 'Identity Verification',
      officialResource: OFFICIAL_RESOURCES.cybercrimeIndia,
      estimatedMinutes: 10,
    });
    addTask({
      id: 'task-impersonation-report',
      title: 'Submit official platform impersonation report & warn contacts',
      description:
        'Use the platform’s built-in impersonation report flow and notify close contacts via an unaffected channel not to send money or OTPs.',
      rationale:
        'Rapid contact warning stops social-engineering fraud while platform review is pending.',
      expectedBenefit: 'Protects friends and peers from financial or phishing scams.',
      priority: 'High',
      status: 'pending',
      category: 'Social Media',
      officialResource: OFFICIAL_RESOURCES.instagramHacked,
      estimatedMinutes: 12,
    });
  }

  if (incidentType === 'credentials-exposed' || answers.passwordChanged === 'yes') {
    addTask({
      id: 'task-credential-sweep',
      title: 'Rotate exposed or reused passwords across every linked portal',
      description:
        'Identify every service that shared the exposed password (cloud, shopping, work/education, social) and replace each with a unique passphrase.',
      rationale:
        'Automated credential-stuffing bots replay leaked passwords across hundreds of portals rapidly.',
      expectedBenefit: 'Breaks cross-account password reuse exposure.',
      priority: 'Critical',
      status: 'pending',
      category: 'Other',
      officialResource: OFFICIAL_RESOURCES.haveIBeenPwned,
      estimatedMinutes: 20,
    });
  }

  // Rule 5: Warn contacts on suspected takeover / stolen phone
  if (
    incidentType === 'social-takeover' ||
    incidentType === 'phone-stolen' ||
    answers.canAccessAccount === 'no'
  ) {
    addTask({
      id: 'task-alert-contacts',
      title: 'Alert family and close contacts via an unaffected channel',
      description:
        'Inform key contacts not to act on urgent money requests, QR codes, or OTP asks appearing from your handle or phone number.',
      rationale:
        'Attackers frequently message close contacts for urgent transfers immediately after takeover.',
      expectedBenefit: 'Prevents secondary social-engineering losses among peers.',
      priority: 'High',
      status: 'pending',
      category: 'Messaging',
      officialResource: OFFICIAL_RESOURCES.whatsappSecurity,
      estimatedMinutes: 5,
    });
  }

  // Rule 6: Downstream dependent accounts
  if (answers.suspiciousActivityElsewhere === 'yes' || emailCompromised) {
    addTask({
      id: 'task-downstream-cleanup',
      title: 'Audit Cloud Storage, Messaging Linked Devices & Work/Education portals',
      description:
        'After stabilizing your Primary Email, sign out unfamiliar WhatsApp/messaging linked devices, rotate cloud storage credentials, and notify campus/work IT if needed.',
      rationale:
        'Securing downstream accounts only after the root inbox prevents attackers from immediately resetting them back.',
      expectedBenefit: 'Closes residual sessions across connected services.',
      priority: 'High',
      status: 'pending',
      category: 'Cloud Storage',
      officialResource: OFFICIAL_RESOURCES.whatsappSecurity,
      estimatedMinutes: 18,
    });
  }

  // Rule 7: Clean device hygiene
  addTask({
    id: 'task-device-malware-scan',
    title: 'Run OS security scan & remove unfamiliar browser extensions',
    description:
      'Update your browser, audit installed extensions, and run built-in OS malware checks before signing back into sensitive accounts.',
    rationale:
      'If browser session theft or malicious extensions contributed to the incident, new credentials entered on that device remain exposed.',
    expectedBenefit: 'Ensures you recover accounts from a clean, trustworthy environment.',
    priority: 'Medium',
    status: 'pending',
    category: 'Device & SIM',
    estimatedMinutes: 15,
  });

  // Rule 8: Official reporting & Emergency Kit
  addTask({
    id: 'task-official-documentation',
    title: 'Save Emergency Kit summary & file manual report if fraud occurred',
    description:
      'Export your non-secret Emergency Kit summary for records and manually submit an incident report at https://cybercrime.gov.in/ if financial loss, extortion, or persistent hijacking occurred.',
    rationale:
      'Preserves an accurate timeline for bank disputes and law enforcement without storing secrets.',
    expectedBenefit: 'Creates a clear recovery record for follow-up.',
    priority: 'Preventive',
    status: 'pending',
    category: 'Financial & Legal',
    officialResource: OFFICIAL_RESOURCES.cybercrimeIndia,
    estimatedMinutes: 10,
  });

  const overallPriority: 'Critical' | 'Elevated' | 'Standard' =
    financialRisk ||
    incidentType === 'phone-stolen' ||
    emailCompromised ||
    answers.canAccessAccount === 'no'
      ? 'Critical'
      : answers.recoveryMethodChanged === 'yes' || answers.suspiciousActivityElsewhere === 'yes'
        ? 'Elevated'
        : 'Standard';

  const whatToAvoid = [
    'Do not share passwords, OTPs, PINs, or backup codes with anyone claiming to offer "instant account recovery".',
    'Do not reset downstream social or shopping passwords before securing your Primary Email or suspending a stolen SIM.',
    'Do not click links inside unexpected "security alert" emails or texts; always type the official domain manually.',
    'Do not delete suspicious alert emails, screenshots, or transaction SMS until you have documented them for bank or cybercrime reporting.',
  ];

  const whenToSeekAssistance = [
    'Dial 1930 (India) immediately if any unauthorized bank, card, or UPI debit is suspected.',
    'Submit a manual report on https://cybercrime.gov.in/ for online financial fraud, impersonation, or blackmail.',
    'Dial 112 for urgent physical phone theft or immediate safety threats.',
    'Contact your university or employer IT helpdesk if a Work / Education account is connected.',
  ];

  return {
    type: incidentType,
    answers,
    overallPriority,
    affectedCategories: Array.from(affectedSet),
    whatToAvoid,
    whenToSeekAssistance,
    tasks,
  };
}
