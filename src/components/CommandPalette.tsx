import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BotMessageSquare,
  CheckSquare,
  FileText,
  Languages,
  LayoutDashboard,
  Lock,
  Network,
  Play,
  RotateCcw,
  Search,
  Siren,
} from 'lucide-react';
import type { AppLanguage, NavSection } from '../types/recovery.ts';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (section: NavSection) => void;
  onStartDemo: () => void;
  onExitDemo: () => void;
  isDemoMode: boolean;
  language: AppLanguage;
  onToggleLanguage: () => void;
}

interface PaletteCommand {
  id: string;
  label: string;
  hint: string;
  icon: typeof Siren;
  run: () => void;
}

export function CommandPalette({
  open,
  onClose,
  onNavigate,
  onStartDemo,
  onExitDemo,
  isDemoMode,
  language,
  onToggleLanguage,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  const commands: PaletteCommand[] = useMemo(
    () => [
      {
        id: 'start-assessment',
        label: 'Start emergency assessment',
        hint: 'Emergency Center · Guided triage',
        icon: Siren,
        run: () => onNavigate('emergency'),
      },
      {
        id: 'open-map',
        label: 'Open identity map',
        hint: 'Identity Map · Dependency graph',
        icon: Network,
        run: () => onNavigate('identity-map'),
      },
      {
        id: 'view-tasks',
        label: 'View recovery tasks',
        hint: 'Recovery Tracker · Prioritized list',
        icon: Activity,
        run: () => onNavigate('tracker'),
      },
      {
        id: 'open-copilot',
        label: 'Open AI copilot',
        hint: 'Recovery Copilot · EN / HI guidance',
        icon: BotMessageSquare,
        run: () => onNavigate('copilot'),
      },
      {
        id: 'generate-kit',
        label: 'Generate emergency kit',
        hint: 'Emergency Kit · Typeset report & PDF',
        icon: FileText,
        run: () => onNavigate('emergency-kit'),
      },
      {
        id: 'open-overview',
        label: 'Go to overview',
        hint: 'Overview · Your digital life, at a glance',
        icon: LayoutDashboard,
        run: () => onNavigate('overview'),
      },
      {
        id: 'open-readiness',
        label: 'Open readiness checklist',
        hint: 'Readiness · Preparedness score',
        icon: CheckSquare,
        run: () => onNavigate('readiness'),
      },
      {
        id: 'open-privacy',
        label: 'Open privacy controls',
        hint: 'Privacy · Session data & clear',
        icon: Lock,
        run: () => onNavigate('privacy'),
      },
      {
        id: 'demo-toggle',
        label: isDemoMode ? 'Reset demo' : 'Explore live demo',
        hint: 'Synthetic college student primary email scenario',
        icon: isDemoMode ? RotateCcw : Play,
        run: () => (isDemoMode ? onExitDemo() : onStartDemo()),
      },
      {
        id: 'lang-toggle',
        label: `Switch language (${language === 'en' ? 'EN → HI' : 'HI → EN'})`,
        hint: 'English / Hindi preference',
        icon: Languages,
        run: () => onToggleLanguage(),
      },
    ],
    [onNavigate, onStartDemo, onExitDemo, isDemoMode, language, onToggleLanguage]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (cmd) =>
        cmd.label.toLowerCase().includes(q) || cmd.hint.toLowerCase().includes(q)
    );
  }, [commands, query]);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setSelectedIndex(0);
    }
  }, [open]);

  useEffect(() => {
    if (selectedIndex >= filtered.length) {
      setSelectedIndex(0);
    }
  }, [filtered.length, selectedIndex]);

  if (!open) return null;

  const execute = (cmd: PaletteCommand) => {
    cmd.run();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#17191D]/25 backdrop-blur-xs px-4 pt-20 sm:pt-28"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl border border-[#E8EAE6] bg-[#FFFFFF] shadow-[0_24px_60px_rgba(23,25,29,0.14)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#E8EAE6]">
          <Search className="h-4 w-4 text-[#777C84] shrink-0" aria-hidden="true" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.preventDefault();
                onClose();
              } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIndex((prev) =>
                  filtered.length > 0 ? (prev + 1) % filtered.length : 0
                );
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIndex((prev) =>
                  filtered.length > 0
                    ? (prev - 1 + filtered.length) % filtered.length
                    : 0
                );
              } else if (e.key === 'Enter' && filtered[selectedIndex]) {
                e.preventDefault();
                execute(filtered[selectedIndex]);
              }
            }}
            placeholder="Search actions or navigate..."
            className="flex-1 bg-transparent text-sm text-[#17191D] placeholder:text-[#777C84] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="font-mono text-[11px] text-[#777C84] hover:text-[#17191D] border border-[#E8EAE6] rounded px-1.5 py-0.5"
          >
            ESC
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#777C84]">
              No matching commands found.
            </div>
          ) : (
            filtered.map((cmd, idx) => {
              const Icon = cmd.icon;
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={cmd.id}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => execute(cmd)}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition-colors ${
                    isSelected ? 'bg-[#EAF0FF]' : 'hover:bg-[#F7F8F5]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isSelected ? 'text-[#315EF7]' : 'text-[#777C84]'
                      }`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[#17191D] truncate">
                        {cmd.label}
                      </div>
                      <div className="text-xs text-[#777C84] truncate">{cmd.hint}</div>
                    </div>
                  </div>
                  <span className="text-[11px] font-mono text-[#777C84] shrink-0">Enter</span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
