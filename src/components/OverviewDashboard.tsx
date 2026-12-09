import { ArrowRight, Network, Play, RotateCcw, Siren } from 'lucide-react';
import { INCIDENT_DEFINITIONS } from '../data/recoveryRules.ts';
import type {
  ActiveIncident,
  ActivityEvent,
  IdentityAccountNode,
  IdentityDependencyEdge,
  NavSection,
  ReadinessItem,
  RecoveryTask,
  TaskStatus,
} from '../types/recovery.ts';
import { IndiaSafetyResources } from './IndiaSafetyResources.tsx';

interface OverviewDashboardProps {
  incident: ActiveIncident | null;
  tasks: RecoveryTask[];
  nodes: IdentityAccountNode[];
  edges: IdentityDependencyEdge[];
  readinessItems: ReadinessItem[];
  events: ActivityEvent[];
  isDemoMode: boolean;
  onNavigate: (section: NavSection) => void;
  onStartDemo: () => void;
  onResetDemo: () => void;
  onUpdateTaskStatus: (taskId: string, status: TaskStatus) => void;
}

export function OverviewDashboard({
  incident,
  tasks,
  nodes,
  edges,
  readinessItems,
  events,
  isDemoMode,
  onNavigate,
  onStartDemo,
  onResetDemo,
  onUpdateTaskStatus,
}: OverviewDashboardProps) {
  const incidentDef = incident
    ? INCIDENT_DEFINITIONS.find((d) => d.id === incident.type)
    : null;

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'completed').length;
  const progressPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const nextStep =
    tasks.find((t) => t.status === 'in-progress') ??
    tasks.find((t) => t.status === 'pending') ??
    tasks.find((t) => t.status === 'needs-assistance') ??
    null;

  const totalWeight = readinessItems.reduce((s, i) => s + i.weight, 0);
  const earnedWeight = readinessItems.reduce((s, i) => s + (i.checked ? i.weight : 0), 0);
  const readinessScore = totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100) : 0;

  const rootNodes = nodes.filter(
    (n) => n.isRoot || edges.some((e) => e.source === n.id)
  );
  const compromisedCount = nodes.filter((n) => n.compromised).length;
  const categories = Array.from(new Set(nodes.map((n) => n.category)));

  const minX = nodes.length ? Math.min(...nodes.map((n) => n.position.x)) : 0;
  const maxX = nodes.length ? Math.max(...nodes.map((n) => n.position.x)) : 800;
  const minY = nodes.length ? Math.min(...nodes.map((n) => n.position.y)) : 0;
  const maxY = nodes.length ? Math.max(...nodes.map((n) => n.position.y)) : 400;
  const spanX = Math.max(maxX - minX, 240);
  const spanY = Math.max(maxY - minY, 180);

  const projectNode = (n: IdentityAccountNode) => ({
    x: 16 + ((n.position.x - minX) / spanX) * 68,
    y: 18 + ((n.position.y - minY) / spanY) * 64,
  });

  return (
    <div className="space-y-10">
      {/* Editorial Main Heading */}
      <section className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between border-b border-[#E8EAE6] pb-6">
        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#777C84]">
            Overview
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.02em] text-[#17191D]">
            Your digital life, at a glance.
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {isDemoMode ? (
            <button
              type="button"
              onClick={onResetDemo}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium border border-[#E8EAE6] bg-[#FFFFFF] hover:bg-[#F0F0EA] text-[#17191D] transition-colors whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#777C84]" aria-hidden="true" />
              <span>Reset demo</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onStartDemo}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium border border-[#E8EAE6] bg-[#FFFFFF] hover:bg-[#F0F0EA] text-[#17191D] transition-colors whitespace-nowrap"
            >
              <Play className="h-3.5 w-3.5 text-[#315EF7]" aria-hidden="true" />
              <span>Explore demo</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('emergency')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-[#315EF7] hover:bg-[#264ee0] text-white transition-colors whitespace-nowrap"
          >
            <Siren className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{incident ? 'Review triage' : 'Start recovery'}</span>
          </button>
        </div>
      </section>

      {/* Asymmetric Editorial Split: Large Identity Map Preview (8) + Your Next Step (4) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Main Visual: Large Identity Map Preview */}
        <div className="lg:col-span-8 rounded-2xl border border-[#E8EAE6] bg-[#FFFFFF] p-6 flex flex-col justify-between space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#777C84]">
                Identity Map Preview
              </p>
              <p className="text-xs text-[#777C84] mt-1 tabular-nums">
                {nodes.length} accounts · {rootNodes.length} root · {compromisedCount} suspected
                compromised
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('identity-map')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#315EF7] hover:opacity-80 transition-opacity whitespace-nowrap"
            >
              <span>Open full map</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="relative h-[300px] sm:h-[340px] rounded-xl border border-[#E8EAE6] bg-[#F7F8F5]/75 overflow-hidden">
            {nodes.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center p-6 text-center space-y-3">
                <Network className="h-7 w-7 text-[#777C84]" aria-hidden="true" />
                <div className="max-w-sm space-y-1">
                  <div className="text-sm font-semibold text-[#17191D]">
                    No connections mapped yet
                  </div>
                  <p className="text-xs text-[#777C84] leading-relaxed">
                    Add your primary email, banking, cloud, and social accounts manually in Identity
                    Map, or load the sample student scenario.
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onNavigate('identity-map')}
                    className="px-3.5 py-2 rounded-lg text-xs font-medium bg-[#FFFFFF] hover:bg-[#F0F0EA] border border-[#E8EAE6] text-[#17191D]"
                  >
                    Build map
                  </button>
                  <button
                    type="button"
                    onClick={onStartDemo}
                    className="px-3.5 py-2 rounded-lg text-xs font-medium bg-[#315EF7] hover:bg-[#264ee0] text-white"
                  >
                    Explore demo
                  </button>
                </div>
              </div>
            ) : (
              <>
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="absolute inset-0 h-full w-full pointer-events-none"
                  aria-hidden="true"
                >
                  {edges.map((edge) => {
                    const src = nodes.find((n) => n.id === edge.source);
                    const tgt = nodes.find((n) => n.id === edge.target);
                    if (!src || !tgt) return null;
                    const p1 = projectNode(src);
                    const p2 = projectNode(tgt);
                    const isRisk = src.compromised;
                    return (
                      <line
                        key={edge.id}
                        x1={p1.x}
                        y1={p1.y}
                        x2={p2.x}
                        y2={p2.y}
                        stroke={isRisk ? '#E45D5D' : '#315EF7'}
                        strokeOpacity={isRisk ? 0.65 : 0.35}
                        strokeWidth="0.4"
                        strokeDasharray="1.8 1.4"
                      >
                        <animate
                          attributeName="stroke-dashoffset"
                          from="6.4"
                          to="0"
                          dur="2.4s"
                          repeatCount="indefinite"
                        />
                      </line>
                    );
                  })}
                </svg>

                {nodes.map((node) => {
                  const pos = projectNode(node);
                  const isRoot = rootNodes.some((r) => r.id === node.id);
                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => onNavigate('identity-map')}
                      style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                      className={`-translate-x-1/2 -translate-y-1/2 absolute rounded-xl border px-3 py-2 text-left transition-transform hover:-translate-y-[53%] max-w-[146px] bg-[#FFFFFF] ${
                        node.compromised
                          ? 'border-[#E45D5D]'
                          : isRoot
                            ? 'border-[#315EF7] bg-[#EAF0FF]'
                            : 'border-[#E8EAE6]'
                      }`}
                    >
                      <div className="text-[10px] text-[#777C84] truncate">{node.category}</div>
                      <div className="text-xs font-semibold text-[#17191D] truncate">
                        {node.label}
                      </div>
                      {node.compromised && (
                        <div className="text-[10px] font-semibold text-[#E45D5D] mt-0.5">
                          Suspected
                        </div>
                      )}
                    </button>
                  );
                })}
              </>
            )}
          </div>
        </div>

        {/* Side Area: Your Next Step */}
        <aside className="lg:col-span-4 rounded-2xl border border-[#E8EAE6] bg-[#FFFFFF] p-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#777C84]">
                Your next step
              </p>
              {nextStep && (
                <span
                  className={`text-xs font-semibold ${
                    nextStep.priority === 'Critical'
                      ? 'text-[#E45D5D]'
                      : nextStep.priority === 'High'
                        ? 'text-[#B7791F]'
                        : 'text-[#315EF7]'
                  }`}
                >
                  {nextStep.priority}
                </span>
              )}
            </div>

            {nextStep ? (
              <div className="space-y-3">
                <h2 className="font-display text-xl font-semibold text-[#17191D] leading-snug">
                  {nextStep.title}
                </h2>
                <p className="text-sm text-[#777C84] leading-relaxed">{nextStep.rationale}</p>
                <div className="rounded-xl bg-[#F7F8F5] border border-[#E8EAE6] px-3.5 py-2.5 text-xs text-[#17191D]">
                  <span className="font-semibold text-[#25866B]">Outcome: </span>
                  {nextStep.expectedBenefit}
                </div>
              </div>
            ) : (
              <div className="space-y-2.5">
                <h2 className="font-display text-xl font-semibold text-[#17191D] leading-snug">
                  {incident
                    ? 'All listed steps completed.'
                    : 'Begin with a quick incident triage.'}
                </h2>
                <p className="text-sm text-[#777C84] leading-relaxed">
                  {incident
                    ? 'Export your Emergency Kit summary and review your Readiness controls.'
                    : 'Answer six concise questions to generate deterministic recovery priorities.'}
                </p>
              </div>
            )}
          </div>

          <div className="space-y-2.5 pt-4 border-t border-[#E8EAE6]">
            {nextStep ? (
              <button
                type="button"
                onClick={() => {
                  if (nextStep.status === 'pending') {
                    onUpdateTaskStatus(nextStep.id, 'in-progress');
                  }
                  onNavigate('tracker');
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium bg-[#315EF7] hover:bg-[#264ee0] text-white transition-colors"
              >
                <span>Take this step</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate(incident ? 'emergency-kit' : 'emergency')}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium bg-[#315EF7] hover:bg-[#264ee0] text-white transition-colors"
              >
                <span>{incident ? 'Open Emergency Kit' : 'Start recovery'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}

            <button
              type="button"
              onClick={() => onNavigate('copilot')}
              className="w-full py-2 text-xs font-medium text-[#777C84] hover:text-[#17191D] transition-colors"
            >
              Ask Recovery Copilot why this comes first
            </button>
          </div>
        </aside>
      </section>

      {/* Editorial Summary Strip (Current Incident, Recovery Progress, Connected Categories) */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-b border-[#E8EAE6] py-7">
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#777C84]">
            Current incident
          </p>
          <div className="text-base font-semibold text-[#17191D]">
            {incidentDef ? incidentDef.title : 'No active incident'}
          </div>
          <p className="text-xs text-[#777C84]">
            {incident
              ? `${incident.overallPriority} priority · ${incident.declaredAt}`
              : 'Declare an incident in Emergency Center anytime.'}
          </p>
        </div>

        <div className="space-y-2 md:border-l md:border-[#E8EAE6] md:pl-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#777C84]">
            Recovery progress
          </p>
          <div className="flex items-baseline justify-between">
            <span className="font-mono text-xl font-semibold text-[#17191D] tabular-nums">
              {progressPct}%
            </span>
            <span className="text-xs text-[#777C84] tabular-nums">
              {completedTasks} of {totalTasks} done · Readiness {readinessScore}%
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-[#E8EAE6] overflow-hidden">
            <div
              className="h-full bg-[#315EF7] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="space-y-1.5 md:border-l md:border-[#E8EAE6] md:pl-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#777C84]">
            Connected categories
          </p>
          <div className="text-sm font-medium text-[#17191D]">
            {categories.length > 0 ? categories.join(' · ') : 'None mapped yet'}
          </div>
          <button
            type="button"
            onClick={() => onNavigate('emergency-kit')}
            className="text-xs font-medium text-[#315EF7] hover:opacity-80"
          >
            View Emergency Kit summary
          </button>
        </div>
      </section>

      {/* Recent Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#777C84]">
            Recent activity
          </p>
          <h2 className="font-display text-lg font-semibold text-[#17191D]">
            Session history
          </h2>
          <p className="text-xs text-[#777C84] leading-relaxed">
            Every triage, dependency edit, and task confirmation you record during this session
            appears here.
          </p>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-[#E8EAE6] bg-[#FFFFFF] px-6 py-4">
          {events.length === 0 ? (
            <div className="py-6 text-xs text-[#777C84]">
              No activity recorded yet. Start recovery or explore the interactive demo to see
              session milestones.
            </div>
          ) : (
            <div className="divide-y divide-[#E8EAE6]">
              {events.slice(0, 5).map((evt) => (
                <div key={evt.id} className="py-3 first:pt-1 last:pb-1 flex items-start gap-4">
                  <span className="font-mono text-[11px] text-[#777C84] tabular-nums shrink-0 mt-0.5">
                    {evt.timestamp}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#17191D]">{evt.title}</div>
                    <p className="text-xs text-[#777C84] mt-0.5">{evt.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* India Cyber Safety Resources */}
      <IndiaSafetyResources compact />
    </div>
  );
}
