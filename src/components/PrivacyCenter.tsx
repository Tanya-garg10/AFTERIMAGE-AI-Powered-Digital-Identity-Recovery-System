import { useState } from 'react';
import {
  Ban,
  CheckCircle2,
  Cpu,
  Database,
  EyeOff,
  Trash2,
} from 'lucide-react';
import { IndiaSafetyResources } from './IndiaSafetyResources.tsx';

interface PrivacyCenterProps {
  hasSessionData: boolean;
  onClearSessionData: () => void;
}

export function PrivacyCenter({
  hasSessionData,
  onClearSessionData,
}: PrivacyCenterProps) {
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearedNotice, setClearedNotice] = useState(false);

  const handleConfirmClear = () => {
    onClearSessionData();
    setConfirmClear(false);
    setClearedNotice(true);
  };

  return (
    <div className="space-y-8">
      {/* Editorial Header */}
      <section className="border-b border-[#E8EAE6] pb-6 space-y-2 max-w-3xl">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#777C84]">
          Privacy · Visible Boundaries
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.02em] text-[#17191D]">
          Privacy Center
        </h1>
        <p className="text-sm text-[#777C84] leading-relaxed">
          Trust starts with explicit boundaries. Review what information is entered, what stays
          inside your browser session, what may be sent to Gemini, and what AFTERIMAGE never
          collects or accesses.
        </p>
      </section>

      {/* Disclosures Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <section className="rounded-xl border border-[#E8EAE6] bg-[#FFFFFF] p-6 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#17191D]">
            <EyeOff className="h-4 w-4 text-[#315EF7]" aria-hidden="true" />
            <span>What Information Is Entered</span>
          </div>
          <p className="text-xs sm:text-sm text-[#777C84] leading-relaxed">
            You enter only non-sensitive triage selections (incident type, six yes/no/not-sure
            questions), manual account category labels and dependency edges in the Identity Map,
            task status updates, readiness toggles, and questions for the Recovery Copilot.
          </p>
        </section>

        <section className="rounded-xl border border-[#E8EAE6] bg-[#FFFFFF] p-6 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#17191D]">
            <Database className="h-4 w-4 text-[#25866B]" aria-hidden="true" />
            <span>What Stays in Local Session State</span>
          </div>
          <p className="text-xs sm:text-sm text-[#777C84] leading-relaxed">
            Your incident assessment, Identity Map graph, Recovery Tracker tasks, timeline events,
            and Copilot conversation live strictly in ephemeral browser memory during your session.
            No database permanently stores sensitive incident details. Only your non-sensitive EN/HI
            language preference is remembered locally.
          </p>
        </section>

        <section className="rounded-xl border border-[#E8EAE6] bg-[#FFFFFF] p-6 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#17191D]">
            <Cpu className="h-4 w-4 text-[#315EF7]" aria-hidden="true" />
            <span>What May Be Transmitted to Gemini</span>
          </div>
          <p className="text-xs sm:text-sm text-[#777C84] leading-relaxed">
            Only when you send a message inside AFTERIMAGE Copilot, your question and a
            non-sensitive recovery plan summary are forwarded through our server-side API route to
            the Gemini API for explanation or translation. Deterministic priority rules never rely
            on Gemini.
          </p>
        </section>

        <section className="rounded-xl border border-[#E8EAE6] bg-[#FFFFFF] p-6 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#17191D]">
            <Ban className="h-4 w-4 text-[#E45D5D]" aria-hidden="true" />
            <span>What AFTERIMAGE Never Collects or Accesses</span>
          </div>
          <p className="text-xs sm:text-sm text-[#777C84] leading-relaxed">
            AFTERIMAGE cannot access external email, banking, social, or device accounts, and never
            collects passwords, OTPs, authentication tokens, backup codes, or private credentials.
            Built-in filters block prompts containing secret patterns.
          </p>
        </section>
      </div>

      {/* Clear Session Data Panel */}
      <section className="rounded-xl border border-[#E8EAE6] bg-[#FFFFFF] p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1 max-w-2xl">
          <h2 className="font-display text-base font-semibold text-[#17191D]">
            Clear Session Data
          </h2>
          <p className="text-xs sm:text-sm text-[#777C84]">
            Immediately erase your active incident, Identity Map, task workflow, activity timeline,
            readiness ticks, and Copilot chat history from this browser session.
          </p>
          {clearedNotice && (
            <div className="pt-1 text-xs text-[#25866B] flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>All session data has been cleared.</span>
            </div>
          )}
        </div>

        <div className="shrink-0">
          {!confirmClear ? (
            <button
              type="button"
              disabled={!hasSessionData}
              onClick={() => {
                setClearedNotice(false);
                setConfirmClear(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium border border-[#E45D5D]/40 bg-[#FFFFFF] hover:bg-[#E45D5D]/5 disabled:opacity-45 disabled:cursor-not-allowed text-[#E45D5D] transition-colors whitespace-nowrap"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{hasSessionData ? 'Clear My Session Data' : 'Session Is Empty'}</span>
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleConfirmClear}
                className="px-4 py-2 rounded-lg text-xs font-medium bg-[#E45D5D] hover:opacity-90 text-white transition-opacity"
              >
                Confirm clear data
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="px-4 py-2 rounded-lg text-xs font-medium border border-[#E8EAE6] bg-[#FFFFFF] hover:bg-[#F0F0EA] text-[#17191D] transition-colors"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>

      {/* India Cyber Safety Resources */}
      <IndiaSafetyResources />
    </div>
  );
}
