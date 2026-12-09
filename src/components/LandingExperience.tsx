import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Cloud, Landmark, Mail, MessageSquare, Share2 } from 'lucide-react';
import { BrandMark } from './BrandMark.tsx';

interface LandingExperienceProps {
  onStartAssessment: () => void;
  onExploreDemo: () => void;
  onEnterWorkspace: () => void;
}

interface ConnectionNode {
  id: string;
  label: string;
  sublabel: string;
  x: number;
  y: number;
  icon: typeof Mail;
  detail: string;
}

const DEPENDENT_NODES: ConnectionNode[] = [
  {
    id: 'banking',
    label: 'Banking',
    sublabel: 'Alerts & resets',
    x: 78,
    y: 22,
    icon: Landmark,
    detail: 'Receives debit alerts, statement links, and netbanking recovery emails.',
  },
  {
    id: 'cloud',
    label: 'Cloud',
    sublabel: 'Drive & backups',
    x: 82,
    y: 44,
    icon: Cloud,
    detail: 'Holds scanned IDs, recovery codes, and synced browser sessions.',
  },
  {
    id: 'messaging',
    label: 'Messaging',
    sublabel: 'Contacts & backup',
    x: 78,
    y: 66,
    icon: MessageSquare,
    detail: 'Chat backups and linked devices often depend on inbox verification.',
  },
  {
    id: 'social',
    label: 'Social',
    sublabel: 'Public profile',
    x: 68,
    y: 84,
    icon: Share2,
    detail: 'Password resets route directly to your primary email address.',
  },
];

export function LandingExperience({
  onStartAssessment,
  onExploreDemo,
  onEnterWorkspace,
}: LandingExperienceProps) {
  const [selectedId, setSelectedId] = useState<string>('central');

  const isCentralSelected = selectedId === 'central';
  const activeDependent = DEPENDENT_NODES.find((n) => n.id === selectedId);

  return (
    <div className="min-h-screen bg-[#F7F8F5] text-[#17191D] flex flex-col">
      {/* Minimal 3-Zone Editorial Header */}
      <header className="w-full border-b border-[#E8EAE6] bg-[#F7F8F5]/90 backdrop-blur-sm sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#315EF7] rounded-md"
          >
            <BrandMark className="h-7 w-7" />
            <span className="font-display text-sm font-bold tracking-[0.06em] text-[#17191D]">
              AFTERIMAGE
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-8 text-sm text-[#777C84]">
            <a
              href="#identity-map-preview"
              className="hover:text-[#17191D] transition-colors whitespace-nowrap shrink-0"
            >
              Connections
            </a>
            <a
              href="#principles"
              className="hover:text-[#17191D] transition-colors whitespace-nowrap shrink-0"
            >
              Approach
            </a>
            <button
              type="button"
              onClick={onExploreDemo}
              className="hover:text-[#17191D] transition-colors whitespace-nowrap shrink-0"
            >
              Demo
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={onEnterWorkspace}
              className="px-4 py-2 rounded-lg text-xs font-medium bg-[#FFFFFF] hover:bg-[#F0F0EA] border border-[#E8EAE6] text-[#17191D] transition-colors whitespace-nowrap shrink-0"
            >
              Open Workspace
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero */}
        <section className="max-w-6xl mx-auto px-6 pt-16 pb-16 lg:pt-24 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 space-y-6"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#777C84]">
                Digital Identity Recovery
              </p>

              <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-[-0.025em] text-[#17191D] leading-[1.08] text-balance">
                One account compromised.
                <br />
                Your whole digital life connected.
              </h1>

              <p className="text-base sm:text-[17px] text-[#777C84] leading-relaxed max-w-lg">
                Understand what may be at risk, find your critical dependencies, and take the next
                right step.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <button
                  type="button"
                  onClick={onStartAssessment}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm font-medium bg-[#315EF7] hover:bg-[#264ee0] text-white transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Start recovery</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={onExploreDemo}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm font-medium bg-[#FFFFFF] hover:bg-[#F0F0EA] border border-[#E8EAE6] text-[#17191D] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Explore the experience</span>
                </button>
              </div>

              <p className="pt-2 text-xs text-[#777C84]">
                See what connects. Know what to recover.
              </p>
            </motion.div>

            {/* Custom Interactive Identity Connection Illustration */}
            <motion.div
              id="identity-map-preview"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6"
            >
              <div className="rounded-2xl border border-[#E8EAE6] bg-[#FFFFFF] p-6 space-y-5">
                <div className="flex items-center justify-between gap-4 border-b border-[#E8EAE6] pb-3.5">
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#777C84]">
                      Dependency Trace
                    </div>
                    <div className="text-xs text-[#777C84] mt-0.5">
                      Select the central email node or any connected account
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedId('central')}
                    className={`px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                      isCentralSelected
                        ? 'bg-[#EAF0FF] text-[#315EF7]'
                        : 'text-[#777C84] hover:text-[#17191D]'
                    }`}
                  >
                    Focus Root
                  </button>
                </div>

                {/* Minimal Architectural SVG + Node Canvas */}
                <div className="relative h-[300px] sm:h-[320px] rounded-xl border border-[#E8EAE6] bg-[#F7F8F5]/65 overflow-hidden">
                  <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    className="absolute inset-0 h-full w-full pointer-events-none"
                    aria-hidden="true"
                  >
                    {DEPENDENT_NODES.map((node) => {
                      const highlighted = isCentralSelected || selectedId === node.id;
                      return (
                        <path
                          key={node.id}
                          d={`M 23 50 C 48 50, 50 ${node.y}, ${node.x - 10} ${node.y}`}
                          fill="none"
                          stroke={highlighted ? '#315EF7' : '#D4D7D0'}
                          strokeWidth={highlighted ? '0.45' : '0.3'}
                          strokeDasharray={highlighted ? '1.6 1.2' : 'none'}
                        >
                          {highlighted && (
                            <animate
                              attributeName="stroke-dashoffset"
                              from="5.6"
                              to="0"
                              dur="2.2s"
                              repeatCount="indefinite"
                            />
                          )}
                        </path>
                      );
                    })}
                  </svg>

                  {/* Central Root Email Node */}
                  <button
                    type="button"
                    onClick={() => setSelectedId('central')}
                    style={{ left: '22%', top: '50%' }}
                    className={`-translate-x-1/2 -translate-y-1/2 absolute w-[156px] rounded-xl border px-3.5 py-3 text-left transition-all ${
                      isCentralSelected
                        ? 'border-[#315EF7] bg-[#FFFFFF] shadow-[0_6px_20px_rgba(49,94,247,0.12)]'
                        : 'border-[#E8EAE6] bg-[#FFFFFF] hover:border-[#777C84]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.1em]">
                      <span className="text-[#777C84]">Root</span>
                      <span className="font-semibold text-[#E45D5D]">Suspected</span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-2 text-xs font-semibold text-[#17191D]">
                      <Mail className="h-3.5 w-3.5 text-[#315EF7] shrink-0" aria-hidden="true" />
                      <span>Primary Email</span>
                    </div>
                  </button>

                  {/* Dependent Nodes */}
                  {DEPENDENT_NODES.map((node) => {
                    const Icon = node.icon;
                    const highlighted = isCentralSelected || selectedId === node.id;
                    const isFocused = selectedId === node.id;
                    return (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() => setSelectedId(node.id)}
                        style={{ left: `${node.x}%`, top: `${node.y}%` }}
                        className={`-translate-x-1/2 -translate-y-1/2 absolute w-[136px] rounded-xl border px-3 py-2.5 text-left transition-all ${
                          isFocused
                            ? 'border-[#315EF7] bg-[#EAF0FF]'
                            : highlighted
                              ? 'border-[#315EF7]/45 bg-[#FFFFFF]'
                              : 'border-[#E8EAE6] bg-[#FFFFFF] opacity-65'
                        }`}
                      >
                        <div className="flex items-center gap-2 text-xs font-semibold text-[#17191D]">
                          <Icon
                            className={`h-3.5 w-3.5 shrink-0 ${
                              highlighted ? 'text-[#315EF7]' : 'text-[#777C84]'
                            }`}
                            aria-hidden="true"
                          />
                          <span>{node.label}</span>
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#777C84] truncate">
                          {node.sublabel}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Editorial Detail Footnote */}
                <div className="rounded-xl bg-[#F0F0EA]/70 px-4 py-3 text-xs text-[#777C84] leading-relaxed">
                  <span className="font-semibold text-[#17191D]">
                    {activeDependent ? `${activeDependent.label} dependency` : 'Primary Email (Root Anchor)'}:{' '}
                  </span>
                  {activeDependent
                    ? activeDependent.detail
                    : 'When the central inbox is selected, all 4 dependent categories highlight—showing why securing your email first protects downstream accounts.'}
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Three Editorial Columns Below Hero */}
        <section id="principles" className="max-w-6xl mx-auto px-6 py-14 border-t border-[#E8EAE6]">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <div className="space-y-2.5">
              <div className="font-mono text-xs text-[#777C84] tabular-nums">01</div>
              <h2 className="font-display text-lg font-semibold text-[#17191D]">
                Understand the exposure
              </h2>
              <p className="text-sm text-[#777C84] leading-relaxed">
                Map how your inbox, banking, cloud storage, and messaging accounts rely on one
                another—without granting external account access.
              </p>
            </div>

            <div className="space-y-2.5">
              <div className="font-mono text-xs text-[#777C84] tabular-nums">02</div>
              <h2 className="font-display text-lg font-semibold text-[#17191D]">
                Prioritize recovery
              </h2>
              <p className="text-sm text-[#777C84] leading-relaxed">
                Follow deterministic triage rules that stabilize payment rails and root accounts
                before rotating downstream credentials.
              </p>
            </div>

            <div className="space-y-2.5">
              <div className="font-mono text-xs text-[#777C84] tabular-nums">03</div>
              <h2 className="font-display text-lg font-semibold text-[#17191D]">
                Rebuild with confidence
              </h2>
              <p className="text-sm text-[#777C84] leading-relaxed">
                Track every action manually, ask the bilingual AI guide for plain-language clarity,
                and export a clean Emergency Kit.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
