import { useMemo, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Edit3,
  ExternalLink,
  HelpCircle,
  Play,
  Plus,
  Siren,
  Trash2,
} from 'lucide-react';
import { ACCOUNT_CATEGORIES } from '../data/recoveryRules.ts';
import type {
  AccountCategory,
  ActiveIncident,
  ActivityEvent,
  NavSection,
  RecoveryTask,
  TaskPriority,
  TaskStatus,
} from '../types/recovery.ts';

interface RecoveryTrackerProps {
  incident: ActiveIncident | null;
  tasks: RecoveryTask[];
  events: ActivityEvent[];
  onUpdateTaskStatus: (taskId: string, status: TaskStatus) => void;
  onAddCustomTask: (
    title: string,
    description: string,
    priority: TaskPriority,
    category: AccountCategory
  ) => void;
  onEditTask: (taskId: string, title: string, description: string) => void;
  onDeleteTask: (taskId: string) => void;
  onNavigate: (section: NavSection) => void;
  onStartDemo: () => void;
}

type TrackerView = 'all' | 'priority' | 'in-progress' | 'completed' | 'needs-assistance';

const PRIORITY_RANK: Record<TaskPriority, number> = {
  Critical: 0,
  High: 1,
  Medium: 2,
  Preventive: 3,
};

const PRIORITY_TEXT_CLASS: Record<TaskPriority, string> = {
  Critical: 'text-[#E45D5D]',
  High: 'text-[#B7791F]',
  Medium: 'text-[#315EF7]',
  Preventive: 'text-[#777C84]',
};

const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: 'pending', label: 'Pending' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'needs-assistance', label: 'Needs Assistance' },
];

export function RecoveryTracker({
  incident,
  tasks,
  events,
  onUpdateTaskStatus,
  onAddCustomTask,
  onEditTask,
  onDeleteTask,
  onNavigate,
  onStartDemo,
}: RecoveryTrackerProps) {
  const [view, setView] = useState<TrackerView>('all');
  const [sortBy, setSortBy] = useState<'step' | 'priority'>('step');
  const [showAddForm, setShowAddForm] = useState(false);
  const [showTimeline, setShowTimeline] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPriority, setNewPriority] = useState<TaskPriority>('High');
  const [newCategory, setNewCategory] = useState<AccountCategory>('Primary Email');

  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');

  const completedCount = tasks.filter((t) => t.status === 'completed').length;
  const inProgressCount = tasks.filter((t) => t.status === 'in-progress').length;
  const needsHelpCount = tasks.filter((t) => t.status === 'needs-assistance').length;
  const priorityCount = tasks.filter(
    (t) => (t.priority === 'Critical' || t.priority === 'High') && t.status !== 'completed'
  ).length;
  const progressPct = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  const nextRecommended =
    tasks.find((t) => t.status === 'in-progress') ??
    tasks.find((t) => t.status === 'pending') ??
    tasks.find((t) => t.status === 'needs-assistance') ??
    null;

  const visibleTasks = useMemo(() => {
    const filtered = tasks.filter((t) => {
      if (view === 'all') return true;
      if (view === 'priority') {
        return (t.priority === 'Critical' || t.priority === 'High') && t.status !== 'completed';
      }
      return t.status === view;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'priority') {
        const diff = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
        return diff !== 0 ? diff : a.stepOrder - b.stepOrder;
      }
      return a.stepOrder - b.stepOrder;
    });
  }, [tasks, view, sortBy]);

  const handleAddSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddCustomTask(
      newTitle.trim(),
      newDesc.trim() || 'Personal recovery action added manually.',
      newPriority,
      newCategory
    );
    setNewTitle('');
    setNewDesc('');
    setShowAddForm(false);
  };

  const beginEdit = (task: RecoveryTask) => {
    setEditingTaskId(task.id);
    setEditTitle(task.title);
    setEditDesc(task.description);
  };

  const saveEdit = (taskId: string) => {
    if (!editTitle.trim()) return;
    onEditTask(taskId, editTitle.trim(), editDesc.trim());
    setEditingTaskId(null);
  };

  if (!incident && tasks.length === 0) {
    return (
      <section className="rounded-2xl border border-[#E8EAE6] bg-[#FFFFFF] p-10 text-center space-y-4">
        <div className="mx-auto h-11 w-11 rounded-full bg-[#F7F8F5] border border-[#E8EAE6] flex items-center justify-center text-[#315EF7]">
          <Siren className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="max-w-md mx-auto space-y-1.5">
          <h1 className="font-display text-xl font-semibold text-[#17191D]">
            No recovery tasks active
          </h1>
          <p className="text-sm text-[#777C84]">
            Run an incident assessment in Emergency Center or explore the interactive demo to build
            your prioritized task timeline.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => onNavigate('emergency')}
            className="px-4 py-2.5 rounded-lg text-xs font-medium bg-[#315EF7] hover:bg-[#264ee0] text-white"
          >
            Start recovery
          </button>
          <button
            type="button"
            onClick={onStartDemo}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-medium border border-[#E8EAE6] bg-[#FFFFFF] hover:bg-[#F0F0EA] text-[#17191D]"
          >
            <Play className="h-3.5 w-3.5 text-[#315EF7]" aria-hidden="true" />
            <span>Explore demo</span>
          </button>
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-7">
      {/* Header & Minimal Progress */}
      <section className="space-y-4 border-b border-[#E8EAE6] pb-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#777C84]">
              Recovery Tracker
            </p>
            <h1 className="font-display text-3xl font-semibold tracking-[-0.02em] text-[#17191D]">
              Action plan & timeline
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowTimeline((s) => !s)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                showTimeline
                  ? 'border-[#315EF7] bg-[#EAF0FF] text-[#315EF7]'
                  : 'border-[#E8EAE6] bg-[#FFFFFF] text-[#17191D] hover:bg-[#F0F0EA]'
              }`}
            >
              {showTimeline ? 'Task list' : `Activity timeline (${events.length})`}
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm((s) => !s)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-[#315EF7] hover:bg-[#264ee0] text-white whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add task</span>
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-[#777C84]">
          <span>Manual completion tracking · Never marked done automatically</span>
          <span className="font-mono font-semibold text-[#17191D] tabular-nums">
            {completedCount}/{tasks.length} completed ({progressPct}%)
          </span>
        </div>
        <div className="h-[2px] w-full bg-[#E8EAE6] overflow-hidden">
          <div
            className="h-full bg-[#25866B] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </section>

      {/* Add Personal Task */}
      {showAddForm && (
        <form
          onSubmit={handleAddSubmit}
          className="rounded-2xl border border-[#315EF7]/40 bg-[#FFFFFF] p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#17191D]">Add personal recovery task</h2>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-xs text-[#777C84] hover:text-[#17191D]"
            >
              Cancel
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Action title"
              className="md:col-span-2 rounded-lg border border-[#E8EAE6] bg-[#F7F8F5] px-3.5 py-2 text-xs text-[#17191D]"
            />
            <select
              aria-label="Priority"
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value as TaskPriority)}
              className="rounded-lg border border-[#E8EAE6] bg-[#F7F8F5] px-3 py-2 text-xs text-[#17191D]"
            >
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Preventive">Preventive</option>
            </select>
            <select
              aria-label="Account Category"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as AccountCategory)}
              className="rounded-lg border border-[#E8EAE6] bg-[#F7F8F5] px-3 py-2 text-xs text-[#17191D]"
            >
              {ACCOUNT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Reason or note (never include passwords or OTPs)"
              className="flex-1 rounded-lg border border-[#E8EAE6] bg-[#F7F8F5] px-3.5 py-2 text-xs text-[#17191D]"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-xs font-medium bg-[#315EF7] hover:bg-[#264ee0] text-white whitespace-nowrap"
            >
              Save task
            </button>
          </div>
        </form>
      )}

      {/* Next Recommended Step Callout */}
      {nextRecommended && !showTimeline && (
        <section className="rounded-2xl border border-[#E8EAE6] bg-[#FFFFFF] p-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1 max-w-2xl">
            <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#777C84]">
              Next recommended ·{' '}
              <span className={PRIORITY_TEXT_CLASS[nextRecommended.priority]}>
                {nextRecommended.priority}
              </span>
            </div>
            <h2 className="font-display text-base font-semibold text-[#17191D]">
              {nextRecommended.title}
            </h2>
            <p className="text-xs text-[#777C84] leading-relaxed">{nextRecommended.rationale}</p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            {nextRecommended.status !== 'in-progress' && (
              <button
                type="button"
                onClick={() => onUpdateTaskStatus(nextRecommended.id, 'in-progress')}
                className="px-3.5 py-2 rounded-lg text-xs font-medium border border-[#E8EAE6] bg-[#FFFFFF] hover:bg-[#F0F0EA] text-[#17191D]"
              >
                Mark in progress
              </button>
            )}
            <button
              type="button"
              onClick={() => onUpdateTaskStatus(nextRecommended.id, 'completed')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-[#25866B] hover:opacity-90 text-white"
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Confirm completed</span>
            </button>
          </div>
        </section>
      )}

      {/* Vertical Activity Timeline OR Compact Task List */}
      {showTimeline ? (
        <section className="rounded-2xl border border-[#E8EAE6] bg-[#FFFFFF] p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-[#E8EAE6] pb-3">
            <h2 className="font-display text-base font-semibold text-[#17191D]">
              Recovery activity timeline
            </h2>
            <span className="font-mono text-xs text-[#777C84] tabular-nums">
              {events.length} entries
            </span>
          </div>
          {events.length === 0 ? (
            <p className="text-xs text-[#777C84] py-6 text-center">
              No recovery activity recorded yet.
            </p>
          ) : (
            <div className="border-l border-[#E8EAE6] ml-2 pl-6 space-y-5">
              {events.map((evt) => (
                <div key={evt.id} className="relative space-y-0.5">
                  <span
                    className="absolute -left-[29px] top-1.5 h-2 w-2 rounded-full bg-[#315EF7]"
                    aria-hidden="true"
                  />
                  <div className="font-mono text-[11px] text-[#777C84] tabular-nums">
                    {evt.timestamp}
                  </div>
                  <div className="text-sm font-semibold text-[#17191D]">{evt.title}</div>
                  <p className="text-xs text-[#777C84]">{evt.detail}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      ) : (
        <section className="rounded-2xl border border-[#E8EAE6] bg-[#FFFFFF] p-6 space-y-5">
          {/* Filters + Sort */}
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between border-b border-[#E8EAE6] pb-4">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Task views">
              {(
                [
                  { id: 'all', label: `All Tasks (${tasks.length})` },
                  { id: 'priority', label: `Priority (${priorityCount})` },
                  { id: 'in-progress', label: `In Progress (${inProgressCount})` },
                  { id: 'completed', label: `Completed (${completedCount})` },
                  { id: 'needs-assistance', label: `Needs Assistance (${needsHelpCount})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setView(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap tabular-nums ${
                    view === tab.id
                      ? 'bg-[#EAF0FF] text-[#315EF7]'
                      : 'text-[#777C84] hover:text-[#17191D] hover:bg-[#F7F8F5]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <label htmlFor="tracker-sort" className="text-xs text-[#777C84]">
                Sort:
              </label>
              <select
                id="tracker-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'step' | 'priority')}
                className="rounded-lg border border-[#E8EAE6] bg-[#F7F8F5] px-2.5 py-1.5 text-xs text-[#17191D]"
              >
                <option value="step">Step Order</option>
                <option value="priority">Priority</option>
              </select>
              <button
                type="button"
                onClick={() => onNavigate('emergency-kit')}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#315EF7] hover:opacity-80 whitespace-nowrap"
              >
                <span>Emergency Kit</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {visibleTasks.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#777C84]">
              No tasks match this view.
            </div>
          ) : (
            <div className="divide-y divide-[#E8EAE6]">
              {visibleTasks.map((task) => {
                const isEditing = editingTaskId === task.id;
                return (
                  <div
                    key={task.id}
                    className="py-5 first:pt-2 last:pb-2 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start"
                  >
                    <div className="lg:col-span-1 font-mono text-xs text-[#777C84] tabular-nums pt-1">
                      {String(task.stepOrder).padStart(2, '0')}
                    </div>

                    <div className="lg:col-span-8 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className={`font-semibold ${PRIORITY_TEXT_CLASS[task.priority]}`}>
                          {task.priority}
                        </span>
                        <span className="text-[#E8EAE6]" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-[#777C84]">{task.category}</span>
                      </div>

                      {isEditing ? (
                        <div className="space-y-2 pt-1">
                          <input
                            type="text"
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            className="w-full rounded-lg border border-[#315EF7] bg-[#F7F8F5] px-3 py-1.5 text-sm text-[#17191D]"
                          />
                          <textarea
                            rows={2}
                            value={editDesc}
                            onChange={(e) => setEditDesc(e.target.value)}
                            className="w-full rounded-lg border border-[#E8EAE6] bg-[#F7F8F5] px-3 py-1.5 text-xs text-[#17191D]"
                          />
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => saveEdit(task.id)}
                              className="px-3 py-1 rounded-lg text-xs font-medium bg-[#315EF7] text-white"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingTaskId(null)}
                              className="px-3 py-1 rounded-lg text-xs border border-[#E8EAE6] text-[#777C84]"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <h3
                            className={`text-sm sm:text-base font-semibold ${
                              task.status === 'completed'
                                ? 'text-[#777C84] line-through'
                                : 'text-[#17191D]'
                            }`}
                          >
                            {task.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-[#777C84] leading-relaxed">
                            <span className="font-medium text-[#17191D]">Reason: </span>
                            {task.rationale}
                          </p>
                        </>
                      )}

                      {task.officialResource && (
                        <div className="pt-1">
                          <a
                            href={task.officialResource.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#315EF7] hover:opacity-80"
                          >
                            <span>{task.officialResource.label}</span>
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        </div>
                      )}
                    </div>

                    <div className="lg:col-span-3 flex flex-row lg:flex-col items-center lg:items-end justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => beginEdit(task)}
                          aria-label={`Edit task ${task.title}`}
                          className="p-1.5 rounded-lg text-[#777C84] hover:text-[#17191D] hover:bg-[#F7F8F5]"
                        >
                          <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteTask(task.id)}
                          aria-label={`Delete task ${task.title}`}
                          className="p-1.5 rounded-lg text-[#777C84] hover:text-[#E45D5D] hover:bg-[#F7F8F5]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <select
                          aria-label={`Status for ${task.title}`}
                          value={task.status}
                          onChange={(e) =>
                            onUpdateTaskStatus(task.id, e.target.value as TaskStatus)
                          }
                          className="rounded-lg border border-[#E8EAE6] bg-[#F7F8F5] px-2.5 py-1.5 text-xs font-medium text-[#17191D] focus:border-[#315EF7] focus:outline-none"
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      {task.status === 'needs-assistance' && (
                        <button
                          type="button"
                          onClick={() => onNavigate('copilot')}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#315EF7] hover:opacity-80"
                        >
                          <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Ask Copilot</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
