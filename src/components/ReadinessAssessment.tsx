import { ArrowRight, Check, Info, Network, RotateCcw } from 'lucide-react';
import type { NavSection, ReadinessItem } from '../types/recovery.ts';

interface ReadinessAssessmentProps {
  items: ReadinessItem[];
  onToggleItem: (id: string) => void;
  onResetChecklist: () => void;
  onNavigate: (section: NavSection) => void;
}

export function ReadinessAssessment({
  items,
  onToggleItem,
  onResetChecklist,
  onNavigate,
}: ReadinessAssessmentProps) {
  const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);
  const completedWeight = items.reduce(
    (sum, item) => sum + (item.checked ? item.weight : 0),
    0
  );
  const score = totalWeight > 0 ? Math.round((completedWeight / totalWeight) * 100) : 0;
  const completedItems = items.filter((item) => item.checked);
  const remainingItems = items.filter((item) => !item.checked);

  return (
    <div className="space-y-8">
      {/* Editorial Header & Weighted Score */}
      <section className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between border-b border-[#E8EAE6] pb-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#777C84]">
            Readiness · Preventive Posture
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.02em] text-[#17191D]">
            Prepare before the next alert.
          </h1>
          <p className="text-sm text-[#777C84] leading-relaxed">
            Audit your account recovery resilience across eight core controls. Check off verified
            safeguards and review remaining improvement steps.
          </p>
        </div>

        <div className="w-full lg:w-80 rounded-xl border border-[#E8EAE6] bg-[#FFFFFF] p-5 space-y-3 shrink-0">
          <div className="flex items-baseline justify-between text-xs text-[#777C84]">
            <span>Readiness completion</span>
            <span className="font-mono tabular-nums">
              {completedItems.length}/{items.length} checked
            </span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="font-mono text-3xl font-semibold text-[#17191D] tabular-nums">
              {score}%
            </span>
            <span className="font-mono text-xs text-[#777C84] tabular-nums">
              {completedWeight}/{totalWeight} pts
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-[#F0F0EA] overflow-hidden">
            <div
              className="h-full bg-[#315EF7] transition-all duration-300"
              style={{ width: `${score}%` }}
            />
          </div>
        </div>
      </section>

      {/* Mandatory Disclaimer */}
      <section
        role="note"
        className="rounded-lg border border-[#E8EAE6] bg-[#F0F0EA] px-4 py-3 flex items-start gap-2.5 text-xs sm:text-sm text-[#17191D]"
      >
        <Info className="h-4 w-4 text-[#777C84] shrink-0 mt-0.5" aria-hidden="true" />
        <span>This is a checklist completion score, not a guarantee of security.</span>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 8-Item Checklist */}
        <section className="lg:col-span-8 rounded-xl border border-[#E8EAE6] bg-[#FFFFFF] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8EAE6] pb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-[#17191D]">
                Readiness Checklist
              </h2>
              <p className="text-xs text-[#777C84] mt-0.5 tabular-nums">
                {completedItems.length} of {items.length} controls verified
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('identity-map')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#315EF7] hover:underline"
              >
                <Network className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Open Identity Map</span>
              </button>
              <button
                type="button"
                onClick={onResetChecklist}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#E8EAE6] bg-[#FFFFFF] hover:bg-[#F0F0EA] text-[#17191D] transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5 text-[#777C84]" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          <div className="divide-y divide-[#E8EAE6]">
            {items.map((item) => (
              <label
                key={item.id}
                className="py-4 first:pt-2 last:pb-2 flex items-start justify-between gap-4 cursor-pointer group"
              >
                <div className="flex items-start gap-3.5">
                  <span className="relative mt-0.5 flex items-center justify-center">
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={() => onToggleItem(item.id)}
                      className="peer sr-only"
                    />
                    <span
                      className={`h-4 w-4 rounded flex items-center justify-center border transition-colors ${
                        item.checked
                          ? 'bg-[#315EF7] border-[#315EF7] text-white'
                          : 'bg-[#FFFFFF] border-[#D3D6CF] group-hover:border-[#315EF7]'
                      }`}
                    >
                      {item.checked && <Check className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />}
                    </span>
                  </span>
                  <div className="space-y-1">
                    <div
                      className={`text-sm font-medium transition-colors ${
                        item.checked
                          ? 'text-[#17191D]'
                          : 'text-[#17191D] group-hover:text-[#315EF7]'
                      }`}
                    >
                      {item.title}
                    </div>
                    <p className="text-xs text-[#777C84] leading-relaxed">{item.description}</p>
                  </div>
                </div>
                <div className="text-right shrink-0 space-y-1">
                  <div className="font-mono text-xs text-[#777C84] tabular-nums">
                    +{item.weight} pts
                  </div>
                  <div
                    className={`text-[11px] font-medium ${
                      item.checked ? 'text-[#25866B]' : 'text-[#777C84]'
                    }`}
                  >
                    {item.checked ? 'Completed' : 'Remaining'}
                  </div>
                </div>
              </label>
            ))}
          </div>
        </section>

        {/* Remaining Recommendations & Next Improvement */}
        <aside className="lg:col-span-4 space-y-5">
          <section className="rounded-xl border border-[#E8EAE6] bg-[#FFFFFF] p-5 space-y-3">
            <h2 className="font-display text-sm font-semibold text-[#17191D] border-b border-[#E8EAE6] pb-3">
              Remaining Recommendations ({remainingItems.length})
            </h2>
            {remainingItems.length === 0 ? (
              <p className="text-xs text-[#25866B] leading-relaxed">
                All eight preparedness controls are checked. Keep reviewing recovery methods
                periodically.
              </p>
            ) : (
              <ul className="space-y-2.5 text-xs">
                {remainingItems.map((item) => (
                  <li
                    key={item.id}
                    className="rounded-lg border border-[#E8EAE6] bg-[#F7F8F5] p-3 space-y-1"
                  >
                    <div className="font-medium text-[#17191D] flex items-center justify-between gap-2">
                      <span>{item.title}</span>
                      <span className="font-mono text-[#315EF7] tabular-nums shrink-0">
                        +{item.weight} pts
                      </span>
                    </div>
                    <p className="text-[#777C84] leading-relaxed">{item.recommendation}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-xl border border-[#E8EAE6] bg-[#FFFFFF] p-5 space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#777C84]">
              Next Improvement
            </p>
            <p className="text-xs text-[#17191D] leading-relaxed">
              {remainingItems[0]
                ? `Prioritize "${remainingItems[0].title}" next (+${remainingItems[0].weight} pts): ${remainingItems[0].recommendation}`
                : 'Review your Identity Map dependencies and Emergency Kit so you remain prepared if an account alert arrives.'}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('emergency-kit')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#315EF7] hover:underline"
            >
              <span>View prevention checklist in kit</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </section>
        </aside>
      </div>
    </div>
  );
}
