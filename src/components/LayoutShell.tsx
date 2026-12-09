import { useState, type ReactNode } from 'react';
import { motion } from 'motion/react';
import {
  Activity,
  BotMessageSquare,
  CheckSquare,
  Command,
  FileText,
  LayoutDashboard,
  Lock,
  Menu,
  Network,
  PanelLeftClose,
  PanelLeftOpen,
  Play,
  RotateCcw,
  Siren,
  User,
  X,
} from 'lucide-react';
import { DEMO_WALKTHROUGH_STEPS } from '../data/demoScenario.ts';
import type { AppLanguage, NavSection, RecoveryTask } from '../types/recovery.ts';
import { BrandMark } from './BrandMark.tsx';

interface LayoutShellProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  onReturnLanding: () => void;
  isDemoMode: boolean;
  hasActiveIncident: boolean;
  tasks: RecoveryTask[];
  onStartDemo: () => void;
  onResetDemo: () => void;
  language: AppLanguage;
  onChangeLanguage: (lang: AppLanguage) => void;
  onOpenCommandPalette: () => void;
  children: ReactNode;
}

const NAV_ITEMS: { id: NavSection; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'emergency', label: 'Emergency Center', icon: Siren },
  { id: 'identity-map', label: 'Identity Map', icon: Network },
  { id: 'copilot', label: 'Recovery Copilot', icon: BotMessageSquare },
  { id: 'tracker', label: 'Recovery Tracker', icon: Activity },
  { id: 'emergency-kit', label: 'Emergency Kit', icon: FileText },
  { id: 'readiness', label: 'Readiness', icon: CheckSquare },
  { id: 'privacy', label: 'Privacy', icon: Lock },
];

export function LayoutShell({
  activeSection,
  onNavigate,
  onReturnLanding,
  isDemoMode,
  hasActiveIncident,
  tasks,
  onStartDemo,
  onResetDemo,
  language,
  onChangeLanguage,
  onOpenCommandPalette,
  children,
}: LayoutShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [railCollapsed, setRailCollapsed] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const criticalOpenCount = tasks.filter(
    (t) => t.priority === 'Critical' && t.status !== 'completed'
  ).length;

  const handleSelectNav = (section: NavSection) => {
    onNavigate(section);
    setMobileMenuOpen(false);
  };

  const sessionStatusText = isDemoMode
    ? 'Synthetic demo'
    : hasActiveIncident
      ? criticalOpenCount > 0
        ? `Active triage · ${criticalOpenCount} critical`
        : 'Active triage'
      : 'Local session';

  return (
    <div className="min-h-screen bg-[#F7F8F5] text-[#17191D] flex flex-col lg:flex-row">
      {/* Mobile Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#17191D]/20 backdrop-blur-xs lg:hidden no-print"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Slim Minimal Left Navigation Rail */}
      <aside
        aria-label="Primary Navigation"
        className={`no-print fixed inset-y-0 left-0 z-50 border-r border-[#E8EAE6] bg-[#FFFFFF] flex flex-col justify-between transition-all duration-200 ease-out lg:static lg:translate-x-0 shrink-0 ${
          mobileMenuOpen ? 'translate-x-0 w-60' : '-translate-x-full'
        } ${railCollapsed ? 'lg:w-[68px]' : 'lg:w-56'}`}
      >
        <div>
          <div className="h-16 px-4 border-b border-[#E8EAE6] flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onReturnLanding}
              title="Return to AFTERIMAGE landing"
              className="flex items-center gap-2.5 min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#315EF7] rounded-md"
            >
              <BrandMark className="h-6 w-6 shrink-0" />
              {!railCollapsed && (
                <span className="font-display text-xs font-bold tracking-[0.08em] text-[#17191D] whitespace-nowrap truncate">
                  AFTERIMAGE
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setRailCollapsed((c) => !c)}
              aria-label={railCollapsed ? 'Expand navigation' : 'Collapse navigation'}
              className="hidden lg:inline-flex p-1.5 rounded-md text-[#777C84] hover:text-[#17191D] hover:bg-[#F7F8F5] transition-colors"
            >
              {railCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
              ) : (
                <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-1.5 text-[#777C84] hover:text-[#17191D] rounded-md"
              aria-label="Close navigation menu"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="p-2.5 space-y-0.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  title={railCollapsed ? item.label : undefined}
                  onClick={() => handleSelectNav(item.id)}
                  className={`w-full flex items-center ${
                    railCollapsed ? 'lg:justify-center px-2.5' : 'px-3'
                  } gap-3 py-2 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#315EF7] ${
                    isActive
                      ? 'bg-[#EAF0FF] text-[#315EF7]'
                      : 'text-[#777C84] hover:text-[#17191D] hover:bg-[#F7F8F5]'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-[#315EF7]' : 'text-[#777C84]'
                    }`}
                    aria-hidden="true"
                  />
                  <span className={railCollapsed ? 'lg:hidden truncate' : 'truncate'}>
                    {item.label}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-3.5 border-t border-[#E8EAE6]">
          {!railCollapsed ? (
            <div className="text-[11px] text-[#777C84] leading-relaxed">
              <span className="font-medium text-[#17191D]">Private session.</span> No external
              scanning or permanent storage.
            </div>
          ) : (
            <div className="flex justify-center py-1" title="Private local session">
              <Lock className="h-3.5 w-3.5 text-[#777C84]" aria-hidden="true" />
            </div>
          )}
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean Minimal Top Bar */}
        <header className="no-print sticky top-0 z-30 h-16 border-b border-[#E8EAE6] bg-[#F7F8F5]/90 backdrop-blur-sm px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-[#777C84] hover:text-[#17191D] rounded-lg"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2.5 text-xs min-w-0">
              <button
                type="button"
                onClick={onReturnLanding}
                className="font-display font-bold tracking-[0.06em] text-[#17191D] hover:text-[#315EF7] transition-colors whitespace-nowrap lg:hidden"
              >
                AFTERIMAGE
              </button>
              <span className="text-[#777C84] hidden sm:inline">Session status:</span>
              <span
                className={`font-medium whitespace-nowrap truncate ${
                  isDemoMode
                    ? 'text-[#315EF7]'
                    : criticalOpenCount > 0
                      ? 'text-[#E45D5D]'
                      : 'text-[#17191D]'
                }`}
              >
                {sessionStatusText}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0 relative">
            {/* Command Palette Shortcut */}
            <button
              type="button"
              onClick={onOpenCommandPalette}
              className="hidden sm:inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-[#E8EAE6] bg-[#FFFFFF] hover:bg-[#F0F0EA] text-xs text-[#777C84] hover:text-[#17191D] transition-colors whitespace-nowrap shrink-0"
              aria-label="Open command palette (Ctrl+K)"
            >
              <Command className="h-3.5 w-3.5" aria-hidden="true" />
              <kbd className="font-mono text-[10px] text-[#777C84]">Ctrl+K</kbd>
            </button>

            {/* EN / HI Language Toggle */}
            <div
              className="inline-flex items-center rounded-lg border border-[#E8EAE6] bg-[#FFFFFF] p-0.5 shrink-0"
              role="group"
              aria-label="Language toggle"
            >
              <button
                type="button"
                onClick={() => onChangeLanguage('en')}
                className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap ${
                  language === 'en'
                    ? 'bg-[#EAF0FF] text-[#315EF7]'
                    : 'text-[#777C84] hover:text-[#17191D]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onChangeLanguage('hi')}
                className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap ${
                  language === 'hi'
                    ? 'bg-[#EAF0FF] text-[#315EF7]'
                    : 'text-[#777C84] hover:text-[#17191D]'
                }`}
              >
                HI
              </button>
            </div>

            {/* Demo Control */}
            {isDemoMode ? (
              <button
                type="button"
                onClick={onResetDemo}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#E8EAE6] bg-[#FFFFFF] hover:bg-[#F0F0EA] text-[#17191D] transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5 text-[#777C84]" aria-hidden="true" />
                <span className="hidden sm:inline">Reset demo</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onStartDemo}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#315EF7] hover:bg-[#264ee0] text-white transition-colors whitespace-nowrap shrink-0"
              >
                <Play className="h-3 w-3" aria-hidden="true" />
                <span className="hidden sm:inline">Explore demo</span>
              </button>
            )}

            {/* Profile Icon */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((o) => !o)}
                aria-label="Session profile and privacy"
                className="h-8 w-8 rounded-full border border-[#E8EAE6] bg-[#FFFFFF] hover:border-[#777C84]/50 flex items-center justify-center text-[#777C84] hover:text-[#17191D] transition-colors"
              >
                <User className="h-4 w-4" aria-hidden="true" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-xl border border-[#E8EAE6] bg-[#FFFFFF] p-4 shadow-[0_14px_40px_rgba(23,25,29,0.1)] z-50 space-y-3">
                  <div>
                    <div className="text-xs font-semibold text-[#17191D]">Local Session</div>
                    <div className="text-[11px] text-[#777C84]">
                      Anonymous · No account stored
                    </div>
                  </div>
                  <div className="space-y-1 pt-2 border-t border-[#E8EAE6]">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onNavigate('privacy');
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-[#17191D] hover:bg-[#F7F8F5]"
                    >
                      Privacy & clear data
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onReturnLanding();
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-[#777C84] hover:text-[#17191D] hover:bg-[#F7F8F5]"
                    >
                      Return to landing page
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Quiet Synthetic Demo Strip */}
        {isDemoMode && (
          <div className="no-print border-b border-[#E8EAE6] bg-[#FFFFFF] px-4 sm:px-8 py-2.5">
            <div className="max-w-6xl mx-auto flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
              <div className="text-xs text-[#777C84]">
                <span className="font-semibold text-[#315EF7]">Synthetic Demo</span> · College
                student suspected primary email compromise (sample data only)
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {DEMO_WALKTHROUGH_STEPS.map((step) => {
                  const active = activeSection === step.targetSection;
                  return (
                    <button
                      key={step.stepNumber}
                      type="button"
                      onClick={() => onNavigate(step.targetSection)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                        active
                          ? 'bg-[#EAF0FF] text-[#315EF7] font-semibold'
                          : 'text-[#777C84] hover:text-[#17191D] hover:bg-[#F7F8F5]'
                      }`}
                    >
                      {step.stepNumber}. {step.title}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Viewport Content */}
        <main className="flex-1 px-4 sm:px-8 py-8">
          <motion.div
            key={activeSection}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-6xl mx-auto"
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
