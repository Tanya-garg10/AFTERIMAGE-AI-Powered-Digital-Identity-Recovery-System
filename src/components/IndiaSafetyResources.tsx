import { ExternalLink, PhoneCall } from 'lucide-react';
import { INDIA_CYBER_SAFETY_RESOURCES } from '../data/recoveryRules.ts';

interface IndiaSafetyResourcesProps {
  compact?: boolean;
}

export function IndiaSafetyResources({ compact = false }: IndiaSafetyResourcesProps) {
  return (
    <section
      aria-label="India Cyber Safety Resource Center"
      className="rounded-xl border border-[#E8EAE6] bg-[#FFFFFF] p-6 md:p-7 print-surface"
    >
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between border-b border-[#E8EAE6] pb-4">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#777C84]">
            Official Assistance · India
          </p>
          <h2 className="font-display text-lg font-semibold tracking-[-0.01em] text-[#17191D]">
            India Cyber Safety Resource Center
          </h2>
        </div>
        <p className="text-xs text-[#777C84]">
          Verified portals & helplines · Direct user action required
        </p>
      </div>

      <p className="mt-4 text-xs sm:text-sm text-[#777C84] leading-relaxed max-w-3xl">
        AFTERIMAGE does not automatically file complaints or contact authorities. If you suspect
        financial fraud, impersonation, extortion, or device theft, use these verified resources
        directly:
      </p>

      <div className="mt-5 grid grid-cols-1 lg:grid-cols-3 gap-4">
        {INDIA_CYBER_SAFETY_RESOURCES.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between rounded-lg border border-[#E8EAE6] bg-[#F7F8F5] p-4"
          >
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#777C84]">
                {item.type}
              </div>
              <h3 className="mt-1.5 text-sm font-semibold text-[#17191D]">{item.title}</h3>
              <p className="mt-1.5 font-mono text-base font-semibold text-[#315EF7] tabular-nums break-all">
                {item.value}
              </p>
              {!compact && (
                <p className="mt-2 text-xs text-[#777C84] leading-relaxed">{item.whenToUse}</p>
              )}
            </div>
            <div className="mt-4 pt-3 border-t border-[#E8EAE6]">
              <a
                href={item.href}
                target={item.href.startsWith('http') ? '_blank' : undefined}
                rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#315EF7] hover:underline"
              >
                {item.href.startsWith('http') ? (
                  <>
                    <span>Open official portal</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </>
                ) : (
                  <>
                    <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Call {item.value}</span>
                  </>
                )}
              </a>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
