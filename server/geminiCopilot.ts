import { GoogleGenAI, ThinkingLevel } from '@google/genai';

export interface CopilotContextTask {
  title: string;
  priority: string;
  status: string;
  rationale: string;
}

export interface CopilotRequestPayload {
  question: string;
  language: 'en' | 'hi';
  incidentTitle?: string;
  incidentSummary?: string;
  compromisedCategories?: string[];
  tasks?: CopilotContextTask[];
  readinessScore?: number;
}

export interface CopilotResponsePayload {
  answer: string;
  model: string;
}

const SENSITIVE_INPUT_REGEX =
  /\b(otp|one[- ]time[- ]password|pin\s*[:=]|cvv|password\s*[:=]|passcode\s*[:=]|recovery\s*code|secret\s*key|token\s*[:=]|bearer\s+[a-z0-9._-]+)\b/i;

export function hasPotentialSecret(text: string): boolean {
  return SENSITIVE_INPUT_REGEX.test(text);
}

export function buildCopilotSystemInstruction(language: 'en' | 'hi'): string {
  const langInstruction =
    language === 'hi'
      ? 'Respond clearly in natural, calm, everyday Hindi (Devanagari script), keeping well-known technical terms like MFA, OTP, SIM, UPI, or Email readable where helpful.'
      : 'Respond in clear, calm, plain-language English.';

  return [
    'You are the AFTERIMAGE Recovery Copilot, an assistive cybersecurity explanation companion.',
    langInstruction,
    'Strict safety and accuracy rules:',
    '1. NEVER ask the user for passwords, OTPs, PINs, CVVs, recovery codes, tokens, or private account credentials.',
    '2. NEVER claim an account has been recovered, scanned, or verified secure.',
    '3. NEVER invent phone numbers, email addresses, or URLs. Only mention official resources already provided in the recovery context or direct the user to navigate to the official provider website/app manually (and verified India cyber safety resources: cybercrime.gov.in, helpline 1930, emergency 112).',
    '4. Do NOT override or reorder the deterministic priority rules provided in the context; explain WHY those priorities exist in simple human terms.',
    '5. Keep responses concise, structured, reassuring, and actionable (around 120–220 words unless a detailed summary is requested).',
  ].join('\n');
}

export async function generateCopilotExplanation(
  payload: CopilotRequestPayload
): Promise<CopilotResponsePayload> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    const err = new Error('Gemini API key is not configured on the server.');
    (err as Error & { code?: string }).code = 'AI_UNAVAILABLE';
    throw err;
  }

  const question = (payload.question || '').trim();
  if (!question) {
    const err = new Error('Please enter a question for the Recovery Copilot.');
    (err as Error & { code?: string }).code = 'BAD_REQUEST';
    throw err;
  }

  if (question.length > 1500) {
    const err = new Error('Question exceeds the 1,500 character limit.');
    (err as Error & { code?: string }).code = 'BAD_REQUEST';
    throw err;
  }

  if (hasPotentialSecret(question)) {
    const err = new Error(
      'For your safety, please remove anything resembling a password, OTP, PIN, or recovery code before sending.'
    );
    (err as Error & { code?: string }).code = 'SENSITIVE_INPUT_BLOCKED';
    throw err;
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const tasksSummary = (payload.tasks ?? [])
    .slice(0, 12)
    .map(
      (t, idx) =>
        `${idx + 1}. [${t.priority} | ${t.status}] ${t.title} — Rationale: ${t.rationale}`
    )
    .join('\n');

  const prompt = [
    'CURRENT SESSION RECOVERY CONTEXT (non-sensitive summary):',
    `Incident: ${payload.incidentTitle || 'None declared yet'}`,
    `Assessment Summary: ${payload.incidentSummary || 'No incident assessment completed yet.'}`,
    `Potentially Affected Categories: ${(payload.compromisedCategories ?? []).join(', ') || 'None marked'}`,
    `Readiness Checklist Score: ${typeof payload.readinessScore === 'number' ? `${payload.readinessScore}%` : 'Not assessed'}`,
    'Prioritized Deterministic Tasks:',
    tasksSummary || 'No tasks generated yet.',
    '',
    `USER QUESTION: ${question}`,
  ].join('\n');

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      systemInstruction: buildCopilotSystemInstruction(payload.language === 'hi' ? 'hi' : 'en'),
      thinkingConfig: {
        thinkingLevel: ThinkingLevel.LOW,
      },
    },
  });

  const answer = (response.text ?? '').trim();
  if (!answer) {
    throw new Error('Empty response returned from Gemini.');
  }

  return {
    answer,
    model: 'gemini-4-hydrogen',
  };
}
