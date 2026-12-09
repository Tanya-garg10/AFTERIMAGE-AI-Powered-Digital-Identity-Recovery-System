import { useState } from 'react';
import { Download, ExternalLink, Printer, RefreshCw } from 'lucide-react';
import {
  INCIDENT_DEFINITIONS,
  INDIA_CYBER_SAFETY_RESOURCES,
  OFFICIAL_RESOURCES,
} from '../data/recoveryRules.ts';
import type {
  ActiveIncident,
  IdentityAccountNode,
  IdentityDependencyEdge,
  ReadinessItem,
  RecoveryTask,
} from '../types/recovery.ts';

interface EmergencyKitProps {
  incident: ActiveIncident | null;
  tasks: RecoveryTask[];
  nodes: IdentityAccountNode[];
  edges: IdentityDependencyEdge[];
  readinessItems: ReadinessItem[];
}

export function EmergencyKit({
  incident,
  tasks,
  nodes,
  edges,
  readinessItems,
}: EmergencyKitProps) {
  const [generatedAt, setGeneratedAt] = useState<string>(() =>
    new Date().toLocaleString()
  );

  const incidentDef = incident
    ? INCIDENT_DEFINITIONS.find((d) => d.id === incident.type)
    : null;

  const affectedCategories = Array.from(
    new Set([
      ...(incident?.affectedCategories ?? []),
      ...nodes.filter((n) => n.compromised).map((n) => n.category),
    ])
  );

  const rootNodes = nodes.filter(
    (n) => n.isRoot || edges.some((e) => e.source === n.id)
  );

  const completedTasks = tasks.filter((t) => t.status === 'completed');
  const pendingTasks = tasks.filter((t) => t.status !== 'completed');

  const uniqueResources = Array.from(
    new Map(
      [
        ...tasks.filter((t) => t.officialResource).map((t) => t.officialResource!),
        OFFICIAL_RESOURCES.googleRecovery,
        OFFICIAL_RESOURCES.cybercrimeIndia,
      ].map((r) => [r.url, r])
    ).values()
  );

  const handleRefreshSummary = () => {
    setGeneratedAt(new Date().toLocaleString());
  };

  const handlePrintOrPdf = () => {
    setGeneratedAt(new Date().toLocaleString());
    window.print();
  };

  const handleDownloadTxt = () => {
    const lines = [
      'AFTERIMAGE — DIGITAL IDENTITY EMERGENCY KIT',
      'See what connects. Know what to recover.',
      `Prepared: ${generatedAt}`,
      'Notice: Zero passwords, OTPs, PINs, tokens, or backup codes are included.',
      '',
      '01. INCIDENT CATEGORY & ASSESSMENT SUMMARY',
      incidentDef
        ? `${incidentDef.title} (${incident?.overallPriority ?? 'Standard'} priority)${incident?.isDemoData ? ' [Synthetic Demo]' : ''}`
        : 'No active incident declared.',
      incidentDef ? incidentDef.primaryRisk : '',
      '',
      '02. POTENTIALLY AFFECTED CATEGORIES & ACCOUNT DEPENDENCIES',
      `Categories: ${affectedCategories.length > 0 ? affectedCategories.join(', ') : 'None specified'}`,
      `Mapped accounts: ${nodes.length} · Connections: ${edges.length} · Root accounts: ${
        rootNodes.map((r) => r.label).join(', ') || 'None marked'
      }`,
      '',
      '03. PRIORITIZED RECOVERY CHECKLIST',
      ...(tasks.length > 0
        ? tasks.map(
            (t) =>
              `${String(t.stepOrder).padStart(2, '0')}. [${t.status.toUpperCase()}] (${t.priority}) ${t.title} — ${t.rationale}`
          )
        : ['No recovery steps generated yet.']),
      '',
      '04. OFFICIAL RESOURCES & INDIA CYBER SAFETY HELPLINES',
      ...INDIA_CYBER_SAFETY_RESOURCES.map((r) => `- ${r.title}: ${r.value}`),
      ...uniqueResources.map((r) => `- ${r.label}: ${r.url}`),
      'Note: AFTERIMAGE does not automatically file complaints or contact authorities.',
      '',
      '05. FUTURE PREVENTION CHECKLIST',
      ...readinessItems.map(
        (item) => `- [${item.checked ? 'x' : ' '}] ${item.title}`
      ),
    ];

    const blob = new Blob([lines.filter(Boolean).join('\n')], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'afterimage-emergency-kit.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-7">
      {/* Editorial Document Controls */}
      <section className="no-print flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between border-b border-[#E8EAE6] pb-6">
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#777C84]">
            Emergency Kit
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-[-0.02em] text-[#17191D]">
            Personal recovery document
          </h1>
          <p className="text-sm text-[#777C84]">
            A typeset, zero-secret summary for bank disputes, official reporting, or calm offline
            follow-up.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleRefreshSummary}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-[#E8EAE6] bg-[#FFFFFF] hover:bg-[#F0F0EA] text-[#17191D] whitespace-nowrap"
          >
            <RefreshCw className="h-3.5 w-3.5 text-[#777C84]" aria-hidden="true" />
            <span>Fresh summary</span>
          </button>

          <button
            type="button"
            onClick={handlePrintOrPdf}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-[#E8EAE6] bg-[#FFFFFF] hover:bg-[#F0F0EA] text-[#17191D] whitespace-nowrap"
          >
            <Printer className="h-3.5 w-3.5 text-[#777C84]" aria-hidden="true" />
            <span>Print</span>
          </button>

          <button
            type="button"
            onClick={handlePrintOrPdf}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-[#315EF7] hover:bg-[#264ee0] text-white whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download PDF</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadTxt}
            className="px-3 py-2 rounded-lg text-xs font-medium text-[#777C84] hover:text-[#17191D] whitespace-nowrap"
          >
            Save .TXT
          </button>
        </div>
      </section>

      {/* Typeset Swiss Document Sheet */}
      <article className="max-w-4xl mx-auto rounded-2xl border border-[#E8EAE6] bg-[#FFFFFF] p-8 sm:p-12 space-y-10 print-surface">
        <header className="border-b border-[#E8EAE6] pb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#315EF7]">
              AFTERIMAGE Recovery Brief
            </p>
            <h2 className="font-display text-2xl font-semibold text-[#17191D]">
              {incidentDef ? incidentDef.title : 'Digital Identity Preparedness Summary'}
            </h2>
            {incident?.isDemoData && (
              <p className="text-xs text-[#315EF7]">Synthetic Demo Scenario · Sample Data</p>
            )}
          </div>

          <div className="text-right font-mono text-[11px] text-[#777C84] tabular-nums space-y-0.5">
            <div>Generated {generatedAt}</div>
            <div>Zero credentials or secrets stored</div>
          </div>
        </header>

        {/* 01. Assessment & Dependency Summary */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8 border-b border-[#E8EAE6] pb-8">
          <div className="space-y-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#777C84]">
              01 · Incident & Assessment Summary
            </h3>
            <p className="text-sm text-[#17191D] leading-relaxed">
              {incidentDef
                ? `${incidentDef.title} (${incident?.overallPriority ?? 'Standard'} priority). ${incidentDef.primaryRisk}`
                : 'No incident triage submitted yet. Complete Emergency Center to tailor this document.'}
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#777C84]">
              02 · Account Dependency Summary
            </h3>
            <p className="text-sm text-[#17191D] leading-relaxed">
              Potentially affected categories:{' '}
              <span className="font-semibold">
                {affectedCategories.length > 0 ? affectedCategories.join(' · ') : 'None flagged'}
              </span>
              . Identity Map tracks {nodes.length} account(s) and {edges.length} link(s); root
              anchor(s): {rootNodes.map((r) => r.label).join(', ') || 'None marked'}.
            </p>
          </div>
        </section>

        {/* 03. Numbered Prioritized Recovery Actions */}
        <section className="space-y-4 border-b border-[#E8EAE6] pb-8">
          <div className="flex items-center justify-between">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#777C84]">
              03 · Prioritized Recovery Checklist
            </h3>
            <span className="font-mono text-xs text-[#777C84] tabular-nums">
              {completedTasks.length} completed · {pendingTasks.length} remaining
            </span>
          </div>

          {tasks.length === 0 ? (
            <p className="text-sm text-[#777C84]">No recovery steps generated yet.</p>
          ) : (
            <ol className="divide-y divide-[#E8EAE6]">
              {tasks.map((task) => (
                <li
                  key={task.id}
                  className="py-3.5 first:pt-1 last:pb-1 grid grid-cols-1 sm:grid-cols-12 gap-3 items-baseline"
                >
                  <span className="sm:col-span-1 font-mono text-xs text-[#777C84] tabular-nums">
                    {String(task.stepOrder).padStart(2, '0')}
                  </span>
                  <div className="sm:col-span-8 space-y-0.5">
                    <div className="text-sm font-semibold text-[#17191D]">{task.title}</div>
                    <p className="text-xs text-[#777C84] leading-relaxed">{task.rationale}</p>
                  </div>
                  <div className="sm:col-span-3 sm:text-right text-xs font-medium">
                    <span
                      className={
                        task.status === 'completed'
                          ? 'text-[#25866B]'
                          : task.priority === 'Critical'
                            ? 'text-[#E45D5D]'
                            : 'text-[#777C84]'
                      }
                    >
                      {task.status === 'completed'
                        ? 'Completed'
                        : `${task.priority} · ${task.status}`}
                    </span>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>

        {/* 04. Official Resources */}
        <section className="space-y-4 border-b border-[#E8EAE6] pb-8">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#777C84]">
            04 · Official Support & India Cyber Safety Resources
          </h3>
          <p className="text-xs text-[#777C84]">
            AFTERIMAGE does not submit complaints or contact authorities automatically. Contact
            official services directly:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {INDIA_CYBER_SAFETY_RESOURCES.map((res) => (
              <div
                key={res.id}
                className="rounded-xl border border-[#E8EAE6] bg-[#F7F8F5] px-4 py-3 flex items-center justify-between gap-2 print-surface"
              >
                <div>
                  <div className="font-semibold text-[#17191D]">{res.title}</div>
                  <div className="font-mono text-[#315EF7] mt-0.5">{res.value}</div>
                </div>
                <a
                  href={res.href}
                  target={res.href.startsWith('http') ? '_blank' : undefined}
                  rel={res.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                  className="no-print text-[#315EF7]"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-label={`Open ${res.title}`} />
                </a>
              </div>
            ))}

            {uniqueResources.slice(0, 3).map((res) => (
              <div
                key={res.url}
                className="rounded-xl border border-[#E8EAE6] bg-[#F7F8F5] px-4 py-3 flex items-center justify-between gap-2 print-surface"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-[#17191D] truncate">{res.label}</div>
                  <div className="text-[#777C84] truncate mt-0.5">{res.url}</div>
                </div>
                <a
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="no-print text-[#315EF7] shrink-0"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-label={`Open ${res.label}`} />
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* 05. Future Prevention Checklist */}
        <section className="space-y-3">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#777C84]">
            05 · Future Prevention Checklist
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 text-xs">
            {readinessItems.map((item) => (
              <div
                key={item.id}
                className="py-1.5 border-b border-[#E8EAE6] flex items-center justify-between gap-3"
              >
                <span className="text-[#17191D]">{item.title}</span>
                <span
                  className={`font-mono shrink-0 ${
                    item.checked ? 'text-[#25866B]' : 'text-[#777C84]'
                  }`}
                >
                  {item.checked ? 'Verified' : 'Remaining'}
                </span>
              </div>
            ))}
          </div>
        </section>
      </article>
    </div>
  );
}
