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
        ? `**नियमानुसार प्राथमिकता (ऑफ़लाइन मार्गदर्शन)**: सबसे पहले "${nextTask.title}" (${nextTask.priority}) पूरा करें।\n\n**कारण**: ${nextTask.rationale}\n\n**महत्वपूर्ण**: यदि वित्तीय नुकसान का संदेह है तो तुरंत बैंक कार्ड/UPI ब्लॉक कराएं और [1930](tel:1930) पर कॉल करें।`
        : '**सबसे पहले**: संदिग्ध वित्तीय जोखिम (कार्ड/UPI) को रोकें\n**फिर**: अपने Primary Email या चोरी हुए SIM को सुरक्षित करें\n**उसके बाद**: जुड़े हुए अन्य खातों का पासवर्ड बदलें';
    }

    if (q.includes('primary email') || q.includes('ईमेल') || q.includes('important')) {
      return '**आपका Primary Email** आपकी डिजिटल पहचान का *मुख्य आधार (root anchor)* है क्योंकि:\n\n- बैंक अलर्ट इसी इनबॉक्स पर आते हैं\n- क्लाउड बैकअप लॉगिन इससे जुड़े हैं\n- सोशल मीडिया पासवर्ड रीसेट लिंक यहीं आते हैं\n\nइसे पहले सुरक्षित करने से हमलावर अन्य खातों पर दोबारा नियंत्रण नहीं पा सकता।';
    }

    if (q.includes('cannot access') || q.includes('access') || q.includes('पहुंच') || q.includes('लॉक')) {
      return 'यदि आप अपने खाते में लॉगिन नहीं कर पा रहे हैं:\n\n1. किसी *सुरक्षित डिवाइस* से सीधे आधिकारिक अकाउंट रिकवरी पोर्टल पर जाएं\n2. ईमेल या SMS के अनजान लिंक पर क्लिक *न करें*\n3. अपने करीबी परिचितों को सूचित करें कि वे आपके नाम से आने वाले पैसे या OTP अनुरोधों पर भरोसा न करें';
    }

    if (q.includes('afterward') || q.includes('secure') || q.includes('बाद में')) {
      return '**रिकवरी के बाद सुरक्षा उपाय**:\n\n- हर खाते के लिए अलग-अलग पासवर्ड रखें\n- Authenticator App आधारित MFA चालू करें\n- बैकअप कोड ऑफ़लाइन सुरक्षित स्थान पर रखें\n- अज्ञात मेल फॉरवर्डिंग नियम हटाएं\n- संदिग्ध ब्राउज़र एक्सटेंशन हटा दें';
    }

    if (q.includes('plan') || q.includes('summary') || q.includes('योजना') || q.includes('सारांश')) {
      if (!incident || tasks.length === 0) {
        return 'अभी कोई सक्रिय घटना आकलन नहीं है। **Emergency Center** में जाकर:\n1. घटना का प्रकार चुनें\n2. 6 प्रश्नों के उत्तर दें\n3. अपनी रिकवरी योजना बनाएं';
      }
      return `**रिकवरी योजना सारांश**:\n\n- कुल चरण: ${tasks.length}\n- पूर्ण चरण: ${completedCount}\n- शेष चरण: ${pending.length}\n\n${nextTask
        ? `**अगला कदम (${nextTask.priority})**: "${nextTask.title}"\n\n**कारण**: ${nextTask.rationale}`
        : 'सभी सूचीबद्ध कार्य पूरे के रूप में चिह्नित हैं।'}`;
    }

    return nextTask
      ? `**सत्यापित ऑफ़लाइन मार्गदर्शन**:\n\nआपका अगला महत्वपूर्ण कदम **"${nextTask.title}"** (${nextTask.priority}) है।\n\n**कारण**: ${nextTask.rationale}\n\n**सुरक्षा याद रखें**: कभी भी पासवर्ड, OTP या बैकअप कोड साझा न करें।`
      : '**सत्यापित ऑफ़लाइन मार्गदर्शन**:\n\n1. पहले वित्तीय सुरक्षा सुनिश्चित करें\n2. Primary Email को सुरक्षित करें\n3. कभी भी पासवर्ड या OTP किसी के साथ साझा न करें';
  }

  // English deterministic responses
  if (q.includes('first') || q.includes('recover first')) {
    return nextTask
      ? `**Deterministic Priority Guidance**:\n\nStart with **"${nextTask.title}"** (${nextTask.priority} priority).\n\n**Why it comes first**: ${nextTask.rationale}\n\n**Expected benefit**: ${nextTask.expectedBenefit || 'Prevents further account compromise'}`
      : '**Recovery Priority Order**:\n\n1. Contain any suspected financial exposure (freezing cards/UPI)\n2. Secure your root anchor (Primary Email or mobile SIM)\n3. Rotate passwords on downstream accounts';
  }

  if (q.includes('primary email') || q.includes('important')) {
    return '**Your Primary Email is the root trust anchor** for most digital services because:\n\n- *Banking alerts* route through it\n- *Cloud storage logins* depend on it\n- *Work/education portals* use it for recovery\n- *Social media password resets* are sent to it\n\nSecuring the inbox (password, active sessions, MFA, and hidden forwarding rules) prevents an attacker from undoing downstream password changes.';
  }

  if (q.includes('cannot access') || q.includes('locked') || q.includes('access my account')) {
    return '**If you cannot access your account**:\n\n1. Use a *clean, familiar device*\n2. Navigate *manually* to the service\'s official account recovery portal\n3. **Never click** recovery links sent in suspicious messages\n4. Warn close contacts through a separate unaffected channel not to trust money or OTP requests';
  }

  if (q.includes('afterward') || q.includes('secure my accounts')) {
    return '**After immediate containment**:\n\n- Enable authenticator-app or passkey MFA on all critical accounts\n- Store offline backup codes outside your inbox\n- Eliminate password reuse with unique passphrases\n- Audit third-party OAuth apps and forwarding filters\n- Complete the Readiness checklist';
  }

  if (q.includes('explain my recovery plan') || q.includes('summary') || q.includes('progress')) {
    if (!incident || tasks.length === 0) {
      return '**No active recovery plan** has been generated yet.\n\n**To create one**:\n1. Open Emergency Center\n2. Select an incident type\n3. Answer the triage questions\n4. Build your deterministic plan';
    }
    return `**Recovery Plan Summary**:\n\n- Total steps: ${tasks.length}\n- Completed: ${completedCount}\n- Remaining: ${pending.length}\n\n${nextTask
      ? `**Next recommended step (${nextTask.priority})**: "${nextTask.title}"\n\n**Reason**: ${nextTask.rationale}`
      : 'All listed tasks are marked completed. Generate your **Emergency Kit** to archive a non-secret record.'}`;
  }

  return nextTask
    ? `**Predefined Recovery Guidance**:\n\nFocus next on **"${nextTask.title}"** [${nextTask.priority}].\n\n${nextTask.description || ''}\n\n**Why this matters**: ${nextTask.rationale}`
    : '**Predefined Recovery Guidance**:\n\n1. Prioritize containing financial risk\n2. Secure your root Primary Email or mobile SIM\n3. Rotate dependent passwords\n\n**Never share** passwords, OTPs, or recovery codes.';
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
