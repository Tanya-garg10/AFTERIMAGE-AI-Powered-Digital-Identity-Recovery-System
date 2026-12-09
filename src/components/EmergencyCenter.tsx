import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Ban,
  Check,
  ExternalLink,
  KeyRound,
  Landmark,
  Mail,
  Share2,
  ShieldAlert,
  Smartphone,
  UserX,
} from 'lucide-react';
import { containsSensitivePromptData } from '../data/fallbackGuidance.ts';
import {
  INCIDENT_DEFINITIONS,
  getDynamicQuestionsForIncident,
} from '../data/recoveryRules.ts';
import type {
  ActiveIncident,
  IncidentAssessmentAnswers,
  IncidentType,
  NavSection,
  RecoveryTask,
  TriStateAnswer,
} from '../types/recovery.ts';
import { IndiaSafetyResources } from './IndiaSafetyResources.tsx';

interface EmergencyCenterProps {
  incident: ActiveIncident | null;
  tasks: RecoveryTask[];
  onGeneratePlan: (type: IncidentType, answers: IncidentAssessmentAnswers) => void;
  onNavigate: (section: NavSection) => void;
}

const DEFAULT_ANSWERS: IncidentAssessmentAnswers = {
  canAccessAccount: 'unsure',
  passwordChanged: 'unsure',
  recoveryMethodChanged: 'unsure',
  primaryEmailAffected: 'unsure',
  financialAffected: 'no',
  suspiciousActivityElsewhere: 'unsure',
  notes: '',
};

const INCIDENT_ICONS: Record<IncidentType, typeof Mail> = {
  'primary-email': Mail,
  'social-takeover': Share2,
  'phone-stolen': Smartphone,
  'credentials-exposed': KeyRound,
  impersonation: UserX,
  'financial-risk': Landmark,
};

const TRI_OPTIONS: { value: TriStateAnswer; label: string; hint: string }[] = [
  { value: 'yes', label: 'Yes', hint: 'Observed or confirmed' },
  { value: 'no', label: 'No', hint: 'No indication so far' },
  { value: 'unsure', label: 'Not sure', hint: 'Uncertain right now' },
];

export function EmergencyCenter({
  incident,
  tasks,
  onGeneratePlan,
  onNavigate,
}: EmergencyCenterProps) {
  const [stage, setStage] = useState<'select' | 'questions' | 'report'>(
    incident ? 'report' : 'select'
  );
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedType, setSelectedType] = useState<IncidentType>(
    incident?.type ?? 'primary-email'
  );
  const [answers, setAnswers] = useState<IncidentAssessmentAnswers>(
    incident?.answers ?? DEFAULT_ANSWERS
  );
  const [secretWarning, setSecretWarning] = useState<string | null>(null);

  useEffect(() => {
    if (incident) {
      setSelectedType(incident.type);
      setAnswers(incident.answers);
      setStage('report');
    }
  }, [incident]);

  const selectedDef = INCIDENT_DEFINITIONS.find((d) => d.id === selectedType)!;
  const dynamicQuestions = getDynamicQuestionsForIncident(selectedType);
  const currentQuestion = dynamicQuestions[questionIndex];

  const handleSelectIncident = (type: IncidentType) => {
    setSelectedType(type);
    setAnswers((prev) => ({
      ...prev,
      primaryEmailAffected: type === 'primary-email' ? 'yes' : prev.primaryEmailAffected,
      financialAffected: type === 'financial-risk' ? 'yes' : prev.financialAffected,
    }));
  };

  const handleSelectAnswer = (
    key: Exclude<keyof IncidentAssessmentAnswers, 'notes'>,
    value: TriStateAnswer
  ) => {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  };

  const handleFinishQuestions = () => {
    if (containsSensitivePromptData(answers.notes)) {
      setSecretWarning(
        'Please remove passwords, OTPs, PINs, or backup codes from optional notes before continuing.'
      );
      return;
    }
    setSecretWarning(null);
    onGeneratePlan(selectedType, answers);
    setStage('report');
  };

  const totalSteps = dynamicQuestions.length + 1; // Incident select + 6 questions
  const currentProgressPct =
    stage === 'select'
      ? Math.round((1 / totalSteps) * 100)
      : stage === 'questions'
        ? Math.round(((questionIndex + 2) / totalSteps) * 100)
        : 100;

  return (
    <div className="space-y-8">
      {/* Header & Thin Progress Bar */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#777C84]">
              Emergency Center
            </p>
            <h1 className="font-display text-3xl font-semibold tracking-[-0.02em] text-[#17191D]">
              {stage === 'report' ? 'Your recovery priorities' : 'Guided incident assessment'}
            </h1>
          </div>

          <div className="flex items-center gap-3 text-xs text-[#777C84]">
            {incident?.isDemoData && (
              <span className="text-[#315EF7] font-medium">Synthetic demo assessment</span>
            )}
            <span className="font-mono tabular-nums">{currentProgressPct}%</span>
          </div>
        </div>

        {/* Thin Progress Line */}
        <div className="h-[2px] w-full bg-[#E8EAE6] overflow-hidden">
          <div
            className="h-full bg-[#315EF7] transition-all duration-300"
            style={{ width: `${currentProgressPct}%` }}
          />
        </div>
      </section>

      {/* Stage 1: Large Selectable Incident Options */}
      {stage === 'select' && (
        <motion.section
          key="stage-select"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <p className="text-sm text-[#777C84] max-w-2xl">
            Choose the situation that best matches your suspected exposure. AFTERIMAGE adapts its
            follow-up questions and priority order deterministically.
          </p>

          <div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
            role="radiogroup"
            aria-label="Incident type"
          >
            {INCIDENT_DEFINITIONS.map((def) => {
              const Icon = INCIDENT_ICONS[def.id];
              const active = selectedType === def.id;
              return (
                <button
                  key={def.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => handleSelectIncident(def.id)}
                  className={`text-left rounded-2xl border p-6 transition-all flex flex-col justify-between space-y-5 ${
                    active
                      ? 'border-[#315EF7] bg-[#EAF0FF]/45'
                      : 'border-[#E8EAE6] bg-[#FFFFFF] hover:border-[#777C84]/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <span
                      className={`h-10 w-10 rounded-xl flex items-center justify-center border ${
                        active
                          ? 'border-[#315EF7] bg-[#315EF7] text-white'
                          : 'border-[#E8EAE6] bg-[#F7F8F5] text-[#17191D]'
                      }`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    {active && (
                      <span className="h-5 w-5 rounded-full bg-[#315EF7] text-white flex items-center justify-center">
                        <Check className="h-3 w-3" aria-hidden="true" />
                      </span>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <h2 className="font-display text-base font-semibold text-[#17191D]">
                      {def.title}
                    </h2>
                    <p className="text-xs text-[#777C84] leading-relaxed">{def.summary}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2 border-t border-[#E8EAE6]">
            <p className="text-xs text-[#777C84] max-w-xl">{selectedDef.primaryRisk}</p>
            <button
              type="button"
              onClick={() => {
                setQuestionIndex(0);
                setStage('questions');
              }}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium bg-[#315EF7] hover:bg-[#264ee0] text-white transition-colors whitespace-nowrap shrink-0"
            >
              <span>Continue</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </motion.section>
      )}

      {/* Stage 2: One Focused Question Per Screen */}
      {stage === 'questions' && currentQuestion && (
        <motion.section
          key={`question-${currentQuestion.key}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="max-w-3xl mx-auto rounded-2xl border border-[#E8EAE6] bg-[#FFFFFF] p-6 sm:p-10 space-y-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8EAE6] pb-4">
            <div className="text-xs text-[#777C84]">
              <span className="font-semibold text-[#17191D]">{selectedDef.title}</span> · Question{' '}
              <span className="font-mono tabular-nums">
                {questionIndex + 1} / {dynamicQuestions.length}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {dynamicQuestions.map((q, idx) => (
                <button
                  key={q.key}
                  type="button"
                  onClick={() => setQuestionIndex(idx)}
                  aria-label={`Jump to question ${idx + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    idx === questionIndex
                      ? 'w-6 bg-[#315EF7]'
                      : 'w-2 bg-[#E8EAE6] hover:bg-[#777C84]/50'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#17191D] leading-snug text-balance">
              {currentQuestion.prompt}
            </h2>
            <p className="text-sm text-[#777C84] leading-relaxed">{currentQuestion.helper}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3" role="radiogroup">
            {TRI_OPTIONS.map((opt) => {
              const selected = answers[currentQuestion.key] === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => handleSelectAnswer(currentQuestion.key, opt.value)}
                  className={`rounded-xl border p-4 text-left transition-all ${
                    selected
                      ? 'border-[#315EF7] bg-[#EAF0FF]'
                      : 'border-[#E8EAE6] bg-[#F7F8F5]/60 hover:border-[#777C84]/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-sm font-semibold ${
                        selected ? 'text-[#315EF7]' : 'text-[#17191D]'
                      }`}
                    >
                      {opt.label}
                    </span>
                    {selected && <Check className="h-4 w-4 text-[#315EF7]" aria-hidden="true" />}
                  </div>
                  <div className="mt-1 text-xs text-[#777C84]">{opt.hint}</div>
                </button>
              );
            })}
          </div>

          {/* Optional context on final question */}
          {questionIndex === dynamicQuestions.length - 1 && (
            <div className="space-y-2 pt-2 border-t border-[#E8EAE6]">
              <label
                htmlFor="guided-notes"
                className="block text-xs font-medium text-[#777C84]"
              >
                Optional non-sensitive note (never include passwords, OTPs, PINs, or backup codes)
              </label>
              <textarea
                id="guided-notes"
                rows={2}
                value={answers.notes}
                onChange={(e) => {
                  setSecretWarning(null);
                  setAnswers((prev) => ({ ...prev, notes: e.target.value }));
                }}
                placeholder="Example: Received an unexpected login alert earlier today."
                className="w-full rounded-xl border border-[#E8EAE6] bg-[#F7F8F5] px-4 py-2.5 text-sm text-[#17191D] placeholder:text-[#777C84]/70 focus:border-[#315EF7] focus:bg-[#FFFFFF] focus:outline-none"
              />
              {secretWarning && (
                <p className="text-xs text-[#E45D5D] flex items-center gap-1.5" role="alert">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{secretWarning}</span>
                </p>
              )}
            </div>
          )}

          <div className="flex items-center justify-between pt-4 border-t border-[#E8EAE6]">
            <button
              type="button"
              onClick={() => {
                if (questionIndex === 0) setStage('select');
                else setQuestionIndex((i) => i - 1);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium border border-[#E8EAE6] bg-[#FFFFFF] hover:bg-[#F0F0EA] text-[#17191D]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Previous</span>
            </button>

            {questionIndex < dynamicQuestions.length - 1 ? (
              <button
                type="button"
                onClick={() => setQuestionIndex((i) => i + 1)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg text-xs font-medium bg-[#315EF7] hover:bg-[#264ee0] text-white"
              >
                <span>Next question</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinishQuestions}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg text-xs font-medium bg-[#315EF7] hover:bg-[#264ee0] text-white"
              >
                <span>Generate recovery priorities</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </motion.section>
      )}

      {/* Stage 3: Editorial Assessment Report */}
      {stage === 'report' && incident && (
        <div className="space-y-8">
          <section className="rounded-2xl border border-[#E8EAE6] bg-[#FFFFFF] p-6 sm:p-8 space-y-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between border-b border-[#E8EAE6] pb-6">
              <div className="space-y-2 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-semibold text-[#25866B]">
                    Deterministic assessment complete
                  </span>
                  <span className="text-[#E8EAE6]" aria-hidden="true">
                    ·
                  </span>
                  <span
                    className={`font-semibold ${
                      incident.overallPriority === 'Critical'
                        ? 'text-[#E45D5D]'
                        : incident.overallPriority === 'Elevated'
                          ? 'text-[#B7791F]'
                          : 'text-[#315EF7]'
                    }`}
                  >
                    {incident.overallPriority} priority
                  </span>
                  <span className="text-[#E8EAE6]" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[#777C84]">{selectedDef.title}</span>
                </div>
                <p className="text-sm text-[#777C84] leading-relaxed">
                  Potential exposure affects:{' '}
                  <span className="font-medium text-[#17191D]">
                    {incident.affectedCategories.join(' · ')}
                  </span>
                  . Actions below are ranked using deterministic rules to protect root dependencies
                  first.
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setQuestionIndex(0);
                    setStage('select');
                  }}
                  className="px-3.5 py-2 rounded-lg text-xs font-medium border border-[#E8EAE6] bg-[#FFFFFF] hover:bg-[#F0F0EA] text-[#17191D]"
                >
                  Re-assess
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('tracker')}
                  className="px-4 py-2 rounded-lg text-xs font-medium bg-[#315EF7] hover:bg-[#264ee0] text-white"
                >
                  Open Recovery Tracker
                </button>
              </div>
            </div>

            {/* Numbered Recovery Steps */}
            <div className="divide-y divide-[#E8EAE6]">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className="py-5 first:pt-1 last:pb-1 grid grid-cols-1 lg:grid-cols-12 gap-5"
                >
                  <div className="lg:col-span-1 font-mono text-sm font-semibold text-[#777C84] tabular-nums">
                    {String(task.stepOrder).padStart(2, '0')}
                  </div>

                  <div className="lg:col-span-7 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className={`font-semibold ${
                          task.priority === 'Critical'
                            ? 'text-[#E45D5D]'
                            : task.priority === 'High'
                              ? 'text-[#B7791F]'
                              : 'text-[#315EF7]'
                        }`}
                      >
                        {task.priority}
                      </span>
                      <span className="text-[#E8EAE6]" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-[#777C84]">{task.category}</span>
                      <span className="text-[#E8EAE6]" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-[#777C84] tabular-nums">
                        ~{task.estimatedMinutes} min
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-[#17191D]">{task.title}</h3>
                    <p className="text-sm text-[#777C84] leading-relaxed">{task.description}</p>
                  </div>

                  <div className="lg:col-span-4 rounded-xl bg-[#F7F8F5] border border-[#E8EAE6] p-4 flex flex-col justify-between gap-2.5">
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#777C84]">
                        Why this matters
                      </div>
                      <p className="mt-1 text-xs text-[#17191D] leading-relaxed">
                        {task.rationale}
                      </p>
                    </div>
                    {task.officialResource && (
                      <a
                        href={task.officialResource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#315EF7] hover:opacity-80 pt-2 border-t border-[#E8EAE6]"
                      >
                        <span>{task.officialResource.label}</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* What to avoid & When to seek official help */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="rounded-2xl border border-[#E8EAE6] bg-[#FFFFFF] p-6 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#E45D5D]">
                <Ban className="h-4 w-4" aria-hidden="true" />
                <span>What to avoid doing</span>
              </div>
              <ul className="space-y-2.5 text-xs sm:text-sm text-[#777C84] leading-relaxed">
                {incident.whatToAvoid.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="text-[#E45D5D]" aria-hidden="true">
                      ·
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-2xl border border-[#E8EAE6] bg-[#FFFFFF] p-6 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#17191D]">
                <ShieldAlert className="h-4 w-4 text-[#315EF7]" aria-hidden="true" />
                <span>When to seek official assistance</span>
              </div>
              <ul className="space-y-2.5 text-xs sm:text-sm text-[#777C84] leading-relaxed">
                {incident.whenToSeekAssistance.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="text-[#315EF7]" aria-hidden="true">
                      ·
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      )}

      {/* India Cyber Safety Resources */}
      <IndiaSafetyResources />
    </div>
  );
}
