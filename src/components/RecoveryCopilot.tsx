import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  Copy,
  Eraser,
  Info,
  Send,
} from 'lucide-react';
import {
  COPILOT_QUICK_PROMPTS,
  containsSensitivePromptData,
  generateDeterministicFallbackResponse,
} from '../data/fallbackGuidance.ts';
import { INCIDENT_DEFINITIONS } from '../data/recoveryRules.ts';
import type {
  ActiveIncident,
  AppLanguage,
  CopilotMessage,
  IdentityAccountNode,
  ReadinessItem,
  RecoveryTask,
} from '../types/recovery.ts';

// Function to format copilot responses with basic markdown support
function formatCopilotResponse(text: string): React.ReactNode {
  // Split by lines and process each line
  const lines = text.split('\n');

  return lines.map((line, index) => {
    // Skip empty lines
    if (line.trim() === '') {
      return <br key={index} />;
    }

    // Handle bold text: **bold**
    let formattedLine = line;
    formattedLine = formattedLine.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

    // Handle italic text: *italic* or _italic_
    formattedLine = formattedLine.replace(/\*(.*?)\*/g, '<em>$1</em>');
    formattedLine = formattedLine.replace(/_(.*?)_/g, '<em>$1</em>');

    // Handle links: [text](url)
    formattedLine = formattedLine.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="text-[#315EF7] hover:underline" target="_blank" rel="noopener noreferrer">$1</a>');

    // Handle lists starting with - or *
    if (line.trim().match(/^[-*]\s/)) {
      return (
        <li key={index} className="ml-4 list-disc">
          <span dangerouslySetInnerHTML={{ __html: formattedLine.replace(/^[-*]\s/, '') }} />
        </li>
      );
    }

    // Handle numbered lists: 1. 2. etc.
    if (line.trim().match(/^\d+\.\s/)) {
      return (
        <li key={index} className="ml-4 list-decimal">
          <span dangerouslySetInnerHTML={{ __html: formattedLine.replace(/^\d+\.\s/, '') }} />
        </li>
      );
    }

    // Regular paragraph
    return (
      <p key={index} className="mb-2 last:mb-0">
        <span dangerouslySetInnerHTML={{ __html: formattedLine }} />
      </p>
    );
  });
}

interface RecoveryCopilotProps {
  incident: ActiveIncident | null;
  tasks: RecoveryTask[];
  nodes: IdentityAccountNode[];
  readinessItems: ReadinessItem[];
  messages: CopilotMessage[];
  language: AppLanguage;
  onChangeLanguage: (lang: AppLanguage) => void;
  onAppendMessage: (msg: CopilotMessage) => void;
  onClearMessages: () => void;
}

export function RecoveryCopilot({
  incident,
  tasks,
  nodes,
  readinessItems,
  messages,
  language,
  onChangeLanguage,
  onAppendMessage,
  onClearMessages,
}: RecoveryCopilotProps) {
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    fetch('/api/health')
      .then((res) => res.json())
      .then((data: { aiConfigured?: boolean }) => {
        if (mounted) setAiConfigured(Boolean(data.aiConfigured));
      })
      .catch(() => {
        if (mounted) setAiConfigured(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const incidentDef = incident
    ? INCIDENT_DEFINITIONS.find((d) => d.id === incident.type)
    : null;

  const totalWeight = readinessItems.reduce((s, i) => s + i.weight, 0);
  const earnedWeight = readinessItems.reduce((s, i) => s + (i.checked ? i.weight : 0), 0);
  const readinessScore = totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100) : 0;

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const sendQuestion = async (rawQuestion: string) => {
    const question = rawQuestion.trim();
    if (!question || isTyping) return;

    if (containsSensitivePromptData(question)) {
      setErrorBanner(
        language === 'hi'
          ? 'सुरक्षा चेतावनी: कृपया पासवर्ड, OTP, PIN, या रिकवरी कोड यहाँ न लिखें।'
          : 'Safety block: Never enter passwords, OTPs, PINs, tokens, or backup codes.'
      );
      return;
    }

    setErrorBanner(null);
    setFallbackNotice(null);

    const userMsg: CopilotMessage = {
      id: `msg-user-${Date.now()}`,
      role: 'user',
      content: question,
      language,
      source: 'fallback',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    onAppendMessage(userMsg);
    setInput('');
    setIsTyping(true);

    try {
      const compromisedCategories = Array.from(
        new Set(nodes.filter((n) => n.compromised).map((n) => n.category))
      );

      const response = await fetch('/api/copilot/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          language,
          incidentTitle: incidentDef?.title ?? 'No incident declared yet',
          incidentSummary: incident
            ? `Can access: ${incident.answers.canAccessAccount}; Password changed: ${incident.answers.passwordChanged}; Recovery modified: ${incident.answers.recoveryMethodChanged}; Primary email affected: ${incident.answers.primaryEmailAffected}; Financial connected: ${incident.answers.financialAffected}; Suspicious activity elsewhere: ${incident.answers.suspiciousActivityElsewhere}.`
            : 'No incident triage answers submitted yet.',
          compromisedCategories,
          tasks: tasks.map((t) => ({
            title: t.title,
            priority: t.priority,
            status: t.status,
            rationale: t.rationale,
          })),
          readinessScore,
        }),
      });

      const data = (await response.json()) as {
        answer?: string;
        message?: string;
      };

      if (!response.ok || !data.answer) {
        throw new Error(data.message || 'AI explanation service unavailable.');
      }

      onAppendMessage({
        id: `msg-ai-${Date.now()}`,
        role: 'assistant',
        content: data.answer,
        language,
        source: 'gemini',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });
    } catch (err) {
      const msg = (err as Error).message;
      setFallbackNotice(
        language === 'hi'
          ? `AI सेवा उपलब्ध नहीं है (${msg}) — सत्यापित ऑफ़लाइन मार्गदर्शन दिखाया जा रहा है।`
          : `Gemini unavailable (${msg}) — showing vetted predefined recovery guidance.`
      );

      const fallbackAnswer = generateDeterministicFallbackResponse(
        question,
        language,
        incident,
        tasks
      );

      onAppendMessage({
        id: `msg-fallback-${Date.now()}`,
        role: 'assistant',
        content: fallbackAnswer,
        language,
        source: 'fallback',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });
    } finally {
      setIsTyping(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendQuestion(input);
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <section className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between border-b border-[#E8EAE6] pb-5">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#777C84]">
            Recovery Copilot
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-[-0.02em] text-[#17191D]">
            Calm, plain-language guidance
          </h1>
          <p className="text-sm text-[#777C84]">
            Ask why a recovery step matters, translate instructions between English and Hindi, or
            summarize your progress. Critical priorities remain governed by deterministic rules.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div
            className="inline-flex rounded-lg border border-[#E8EAE6] bg-[#FFFFFF] p-0.5"
            role="group"
            aria-label="Copilot response language"
          >
            <button
              type="button"
              onClick={() => onChangeLanguage('en')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${language === 'en'
                ? 'bg-[#EAF0FF] text-[#315EF7]'
                : 'text-[#777C84] hover:text-[#17191D]'
                }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onChangeLanguage('hi')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${language === 'hi'
                ? 'bg-[#EAF0FF] text-[#315EF7]'
                : 'text-[#777C84] hover:text-[#17191D]'
                }`}
            >
              हिन्दी
            </button>
          </div>

          <button
            type="button"
            disabled={messages.length === 0}
            onClick={onClearMessages}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-[#E8EAE6] bg-[#FFFFFF] hover:bg-[#F0F0EA] disabled:opacity-40 text-[#17191D] transition-colors whitespace-nowrap"
          >
            <Eraser className="h-3.5 w-3.5 text-[#777C84]" aria-hidden="true" />
            <span>Clear</span>
          </button>
        </div>
      </section>

      {/* Main Split: Editorial Conversation (8) + Plan Context & Prompts (4) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <section className="lg:col-span-8 rounded-2xl border border-[#E8EAE6] bg-[#FFFFFF] flex flex-col min-h-[540px]">
          <div className="px-6 py-3.5 border-b border-[#E8EAE6] flex flex-wrap items-center justify-between gap-2 text-xs text-[#777C84]">
            <span>
              Plan context:{' '}
              <span className="font-medium text-[#17191D]">
                {incidentDef ? incidentDef.title : 'General preparedness'}
              </span>
            </span>
            <span className="flex items-center gap-1.5">
              <Info className="h-3.5 w-3.5 text-[#315EF7]" aria-hidden="true" />
              <span>
                {aiConfigured === false
                  ? 'Gemini key not configured · Predefined fallback active'
                  : 'Gemini explanation enabled · Never share secrets'}
              </span>
            </span>
          </div>

          {/* Conversation Messages */}
          <div className="flex-1 px-6 py-6 space-y-6 overflow-y-auto max-h-[470px]">
            {messages.length === 0 ? (
              <div className="py-12 max-w-md space-y-2">
                <div className="text-sm font-semibold text-[#17191D]">
                  {language === 'hi'
                    ? 'अपनी रिकवरी योजना के बारे में पूछें'
                    : 'Ask anything about your recovery plan'}
                </div>
                <p className="text-sm text-[#777C84] leading-relaxed">
                  {language === 'hi'
                    ? 'दाईं ओर से एक प्रश्न चुनें या नीचे अपना प्रश्न लिखें। कृपया पासवर्ड या OTP न लिखें।'
                    : 'Choose a suggested question on the right or write your own below. Never enter passwords, OTPs, or recovery codes.'}
                </p>
              </div>
            ) : (
              messages.map((msg) => (
                <div key={msg.id} className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-[#777C84]">
                    <span className="font-semibold uppercase tracking-[0.1em] text-[#17191D]">
                      {msg.role === 'user'
                        ? 'You'
                        : msg.source === 'gemini'
                          ? 'AFTERIMAGE Copilot · Gemini'
                          : 'AFTERIMAGE Copilot · Predefined guidance'}
                    </span>
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono tabular-nums">{msg.timestamp}</span>
                      {msg.role === 'assistant' && (
                        <button
                          type="button"
                          onClick={() => void handleCopy(msg.id, msg.content)}
                          className="inline-flex items-center gap-1 text-[#315EF7] hover:opacity-80"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="h-3 w-3" aria-hidden="true" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" aria-hidden="true" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                  <div
                    className={`rounded-xl px-4 py-3.5 text-sm leading-relaxed ${msg.role === 'user'
                      ? 'bg-[#EAF0FF] text-[#17191D] whitespace-pre-wrap'
                      : 'bg-[#F7F8F5] border border-[#E8EAE6] text-[#17191D]'
                      }`}
                  >
                    {msg.role === 'user' ? (
                      msg.content
                    ) : (
                      <div className="space-y-2">
                        {formatCopilotResponse(msg.content)}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}

            {/* Clear AI Processing Indicator */}
            {isTyping && (
              <div className="space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#315EF7]">
                  {language === 'hi'
                    ? 'AI उत्तर तैयार कर रहा है...'
                    : 'Processing explanation...'}
                </div>
                <div className="rounded-xl border border-[#E8EAE6] bg-[#F7F8F5] p-4 space-y-2 animate-pulse">
                  <div className="h-3 w-3/4 rounded bg-[#E8EAE6]" />
                  <div className="h-3 w-1/2 rounded bg-[#E8EAE6]" />
                </div>
              </div>
            )}
          </div>

          {fallbackNotice && (
            <div className="mx-6 mb-3 rounded-lg bg-[#F0F0EA] border border-[#E8EAE6] px-3.5 py-2 text-xs text-[#777C84]">
              {fallbackNotice}
            </div>
          )}

          {errorBanner && (
            <div
              role="alert"
              className="mx-6 mb-3 rounded-lg border border-[#E45D5D]/40 bg-[#FFF5F5] px-3.5 py-2 text-xs text-[#E45D5D] flex items-center gap-2"
            >
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errorBanner}</span>
            </div>
          )}

          {/* Minimal Input Area */}
          <form
            onSubmit={handleSubmit}
            className="p-4 border-t border-[#E8EAE6] flex items-center gap-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => {
                setErrorBanner(null);
                setInput(e.target.value);
              }}
              placeholder={
                language === 'hi'
                  ? 'प्रश्न पूछें (पासवर्ड या OTP न लिखें)...'
                  : 'Ask a question about your recovery steps...'
              }
              className="flex-1 rounded-lg border border-[#E8EAE6] bg-[#F7F8F5] px-4 py-2.5 text-sm text-[#17191D] placeholder:text-[#777C84] focus:border-[#315EF7] focus:bg-[#FFFFFF] focus:outline-none"
            />
            <button
              type="submit"
              disabled={isTyping || !input.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-medium bg-[#315EF7] hover:bg-[#264ee0] disabled:opacity-40 text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{language === 'hi' ? 'भेजें' : 'Ask'}</span>
            </button>
          </form>
        </section>

        {/* Right Side: Suggested Question Chips & Contextual Recovery Plan Reference */}
        <aside className="lg:col-span-4 space-y-6">
          <section className="rounded-2xl border border-[#E8EAE6] bg-[#FFFFFF] p-5 space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#777C84]">
              {language === 'hi' ? 'सुझाए गए प्रश्न' : 'Suggested questions'}
            </p>
            <div className="flex flex-col gap-2">
              {COPILOT_QUICK_PROMPTS[language].map((promptText) => (
                <button
                  key={promptText}
                  type="button"
                  disabled={isTyping}
                  onClick={() => void sendQuestion(promptText)}
                  className="text-left rounded-xl border border-[#E8EAE6] bg-[#F7F8F5]/70 hover:bg-[#EAF0FF]/60 hover:border-[#315EF7]/40 px-3.5 py-2.5 text-xs font-medium text-[#17191D] transition-colors flex items-center justify-between gap-2 disabled:opacity-45"
                >
                  <span>{promptText}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#777C84] shrink-0" aria-hidden="true" />
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-[#E8EAE6] bg-[#FFFFFF] p-5 space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#777C84]">
              Active recovery plan reference
            </p>
            {tasks.length === 0 ? (
              <p className="text-xs text-[#777C84] leading-relaxed">
                No incident plan active yet. Complete Emergency Center triage or load the demo to
                ground Copilot responses in your steps.
              </p>
            ) : (
              <div className="divide-y divide-[#E8EAE6]">
                {tasks.slice(0, 4).map((t) => (
                  <div key={t.id} className="py-2.5 first:pt-0 last:pb-0 space-y-0.5">
                    <div className="text-[11px] text-[#777C84]">
                      {t.priority} · {t.status}
                    </div>
                    <div className="text-xs font-medium text-[#17191D]">{t.title}</div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
