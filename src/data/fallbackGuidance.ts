import type { ActiveIncident, AppLanguage, RecoveryTask } from '../types/recovery.ts';

export const SENSITIVE_PATTERNS =
  /\b(otp|one[- ]time[- ]password|pin\s*[:=]|cvv|password\s*[:=]|passcode\s*[:=]|recovery\s*code|secret\s*key|token\s*[:=]|bearer\s+[a-z0-9._-]+)\b/i;

export function containsSensitivePromptData(input: string): boolean {
  return SENSITIVE_PATTERNS.test(input);
}

export function generateDeterministicFallbackResponse(
  question: string,
  language: AppLanguage,
  incident: ActiveIncident | null,
  tasks: RecoveryTask[]
): string {
  const q = question.toLowerCase();
  const pending = tasks.filter((t) => t.status !== 'completed');
  const nextTask = pending[0];
  const completedCount = tasks.filter((t) => t.status === 'completed').length;

  if (language === 'hi') {
    if (q.includes('first') || q.includes('पहले') || q.includes('recover first')) {
      return nextTask
        ? `नियमानुसार प्राथमिकता (ऑफ़लाइन मार्गदर्शन): सबसे पहले "${nextTask.title}" (${nextTask.priority}) पूरा करें। कारण: ${nextTask.rationale} यदि वित्तीय नुकसान का संदेह है तो तुरंत बैंक कार्ड/UPI ब्लॉक कराएं और 1930 पर कॉल करें।`
        : 'सबसे पहले संदिग्ध वित्तीय जोखिम (कार्ड/UPI) को रोकें, फिर अपने Primary Email या चोरी हुए SIM को सुरक्षित करें, और उसके बाद जुड़े हुए अन्य खातों का पासवर्ड बदलें।';
    }

    if (q.includes('primary email') || q.includes('ईमेल') || q.includes('important')) {
      return 'आपका Primary Email आपकी डिजिटल पहचान का मुख्य आधार (root anchor) है क्योंकि बैंक अलर्ट, क्लाउड बैकअप और सोशल मीडिया पासवर्ड रीसेट लिंक इसी इनबॉक्स पर आते हैं। इसे पहले सुरक्षित करने से हमलावर अन्य खातों पर दोबारा नियंत्रण नहीं पा सकता।';
    }

    if (q.includes('cannot access') || q.includes('access') || q.includes('पहुंच') || q.includes('लॉक')) {
      return 'यदि आप अपने खाते में लॉगिन नहीं कर पा रहे हैं, तो किसी सुरक्षित डिवाइस से सीधे आधिकारिक अकाउंट रिकवरी पोर्टल पर जाएं (ईमेल या SMS के अनजान लिंक पर क्लिक न करें)। अपने करीबी परिचितों को भी सूचित करें कि वे आपके नाम से आने वाले पैसे या OTP अनुरोधों पर भरोसा न करें।';
    }

    if (q.includes('afterward') || q.includes('secure') || q.includes('बाद में')) {
      return 'रिकवरी के बाद हर खाते के लिए अलग-अलग पासवर्ड रखें, Authenticator App आधारित MFA चालू करें, बैकअप कोड ऑफ़लाइन सुरक्षित स्थान पर रखें, और अज्ञात मेल फॉरवर्डिंग नियम या ब्राउज़र एक्सटेंशन हटा दें।';
    }

    if (q.includes('plan') || q.includes('summary') || q.includes('योजना') || q.includes('सारांश')) {
      if (!incident || tasks.length === 0) {
        return 'अभी कोई सक्रिय घटना आकलन नहीं है। Emergency Center में जाकर घटना का प्रकार चुनें और 6 प्रश्नों के उत्तर देकर अपनी रिकवरी योजना बनाएं।';
      }
      return `रिकवरी योजना सारांश: ${tasks.length} में से ${completedCount} चरण पूरे हो चुके हैं (${pending.length} शेष)। ${
        nextTask
          ? `अगला कदम (${nextTask.priority}): "${nextTask.title}" — ${nextTask.rationale}`
          : 'सभी सूचीबद्ध कार्य पूरे के रूप में चिह्नित हैं।'
      }`;
    }

    return nextTask
      ? `सत्यापित ऑफ़लाइन मार्गदर्शन: आपका अगला महत्वपूर्ण कदम "${nextTask.title}" (${nextTask.priority}) है। कारण: ${nextTask.rationale} कभी भी पासवर्ड, OTP या बैकअप कोड साझा न करें।`
      : 'सत्यापित ऑफ़लाइन मार्गदर्शन: हमेशा पहले वित्तीय सुरक्षा और Primary Email को सुरक्षित करें। कभी भी पासवर्ड या OTP किसी के साथ साझा न करें।';
  }

  // English deterministic responses
  if (q.includes('first') || q.includes('recover first')) {
    return nextTask
      ? `Deterministic Priority Guidance: Start with "${nextTask.title}" (${nextTask.priority} priority). Why it comes first: ${nextTask.rationale} Expected benefit: ${nextTask.expectedBenefit}`
      : 'Start by containing any suspected financial exposure (freezing cards/UPI), then secure your root anchor (Primary Email or mobile SIM) before rotating downstream accounts.';
  }

  if (q.includes('primary email') || q.includes('important')) {
    return 'Your Primary Email is the root trust anchor for most digital services. Banking alerts, cloud storage logins, work/education portals, and social media password resets route through it. Securing the inbox (password, active sessions, MFA, and hidden forwarding rules) prevents an attacker from undoing downstream password changes.';
  }

  if (q.includes('cannot access') || q.includes('locked') || q.includes('access my account')) {
    return 'If you cannot access your account, use a clean, familiar device and navigate manually to the service’s official account recovery portal (never click recovery links sent in suspicious messages). Warn close contacts through a separate unaffected channel not to trust money or OTP requests from the compromised account.';
  }

  if (q.includes('afterward') || q.includes('secure my accounts')) {
    return 'After immediate containment: enable authenticator-app or passkey MFA on all critical accounts, store offline backup codes outside your inbox, eliminate password reuse with unique passphrases, audit third-party OAuth apps and forwarding filters, and complete the Readiness checklist.';
  }

  if (q.includes('explain my recovery plan') || q.includes('summary') || q.includes('progress')) {
    if (!incident || tasks.length === 0) {
      return 'No active recovery plan has been generated yet. Open Emergency Center to select an incident type and answer the triage questions to build a deterministic plan.';
    }
    return `Recovery Plan Summary: ${completedCount} of ${tasks.length} steps are marked completed (${pending.length} remaining). ${
      nextTask
        ? `Next recommended step (${nextTask.priority}): "${nextTask.title}". Reason: ${nextTask.rationale}`
        : 'All listed tasks are marked completed. Generate your Emergency Kit to archive a non-secret record.'
    }`;
  }

  return nextTask
    ? `Predefined Recovery Guidance: Focus next on "${nextTask.title}" [${nextTask.priority}]. ${nextTask.description} Why this matters: ${nextTask.rationale}`
    : 'Predefined Recovery Guidance: Prioritize containing financial risk and securing your root Primary Email or mobile SIM before rotating dependent passwords. Never share passwords, OTPs, or recovery codes.';
}

export const COPILOT_QUICK_PROMPTS: Record<AppLanguage, string[]> = {
  en: [
    'What should I recover first?',
    'Why is my primary email important?',
    'Explain my recovery plan.',
    'What if I cannot access my account?',
    'How can I secure my accounts afterward?',
  ],
  hi: [
    'मुझे सबसे पहले क्या रिकवर करना चाहिए?',
    'मेरा प्राइमरी ईमेल इतना महत्वपूर्ण क्यों है?',
    'मेरी रिकवरी योजना समझाएं।',
    'अगर मैं अपने खाते में लॉगिन न कर पाऊं तो क्या करूं?',
    'इसके बाद मैं अपने खातों को कैसे सुरक्षित रख सकता हूं?',
  ],
};
