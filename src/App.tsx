/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { CommandPalette } from './components/CommandPalette.tsx';
import { EmergencyCenter } from './components/EmergencyCenter.tsx';
import { EmergencyKit } from './components/EmergencyKit.tsx';
import { IdentityMap } from './components/IdentityMap.tsx';
import { LandingExperience } from './components/LandingExperience.tsx';
import { LayoutShell } from './components/LayoutShell.tsx';
import { OverviewDashboard } from './components/OverviewDashboard.tsx';
import { PrivacyCenter } from './components/PrivacyCenter.tsx';
import { ReadinessAssessment } from './components/ReadinessAssessment.tsx';
import { RecoveryCopilot } from './components/RecoveryCopilot.tsx';
import { RecoveryTracker } from './components/RecoveryTracker.tsx';
import { buildDemoBundle, buildDemoReadiness } from './data/demoScenario.ts';
import {
  DEFAULT_READINESS_ITEMS,
  DEFAULT_SAMPLE_EDGES,
  DEFAULT_SAMPLE_NODES,
  evaluateIncidentAssessment,
} from './data/recoveryRules.ts';
import type {
  AccountCategory,
  ActiveIncident,
  ActivityEvent,
  AppLanguage,
  CopilotMessage,
  IdentityAccountNode,
  IdentityDependencyEdge,
  IncidentAssessmentAnswers,
  IncidentType,
  NavSection,
  ReadinessItem,
  RecoveryTask,
  TaskPriority,
  TaskStatus,
} from './types/recovery.ts';

const LANG_PREF_KEY = 'afterimage_lang_pref';

function nowTime(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function App() {
  const [showLanding, setShowLanding] = useState(true);
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [commandOpen, setCommandOpen] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);

  const [language, setLanguage] = useState<AppLanguage>(() => {
    try {
      const saved = window.localStorage.getItem(LANG_PREF_KEY);
      return saved === 'hi' ? 'hi' : 'en';
    } catch {
      return 'en';
    }
  });

  const [incident, setIncident] = useState<ActiveIncident | null>(null);
  const [tasks, setTasks] = useState<RecoveryTask[]>([]);
  const [nodes, setNodes] = useState<IdentityAccountNode[]>([]);
  const [edges, setEdges] = useState<IdentityDependencyEdge[]>([]);
  const [readinessItems, setReadinessItems] = useState<ReadinessItem[]>(DEFAULT_READINESS_ITEMS);
  const [copilotMessages, setCopilotMessages] = useState<CopilotMessage[]>([]);
  const [events, setEvents] = useState<ActivityEvent[]>([]);

  const handleLanguageChange = useCallback((lang: AppLanguage) => {
    setLanguage(lang);
    try {
      window.localStorage.setItem(LANG_PREF_KEY, lang);
    } catch {
      // Ignore storage failures
    }
  }, []);

  const pushEvent = useCallback(
    (title: string, detail: string, category: ActivityEvent['category']) => {
      setEvents((prev) => [
        {
          id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: nowTime(),
          title,
          detail,
          category,
        },
        ...prev,
      ]);
    },
    []
  );

  // Global Ctrl+K / Cmd+K shortcut for Command Palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowLanding(false);
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleStartDemo = useCallback(() => {
    const demo = buildDemoBundle();
    setShowLanding(false);
    setIsDemoMode(true);
    setIncident(demo.incident);
    setTasks(demo.tasks);
    setNodes(demo.nodes);
    setEdges(demo.edges);
    setEvents(demo.events);
    setCopilotMessages(demo.copilotMessages);
    setReadinessItems(buildDemoReadiness(DEFAULT_READINESS_ITEMS));
    setActiveSection('overview');
  }, []);

  const handleClearAll = useCallback(() => {
    setIsDemoMode(false);
    setIncident(null);
    setTasks([]);
    setNodes([]);
    setEdges([]);
    setEvents([]);
    setReadinessItems(DEFAULT_READINESS_ITEMS);
    setCopilotMessages([]);
  }, []);

  const handleResetDemo = useCallback(() => {
    handleClearAll();
    setActiveSection('overview');
  }, [handleClearAll]);

  const handleGeneratePlan = (
    type: IncidentType,
    answers: IncidentAssessmentAnswers
  ) => {
    const evaluated = evaluateIncidentAssessment(type, answers);
    setIsDemoMode(false);
    setIncident({
      type: evaluated.type,
      answers: evaluated.answers,
      overallPriority: evaluated.overallPriority,
      affectedCategories: evaluated.affectedCategories,
      whatToAvoid: evaluated.whatToAvoid,
      whenToSeekAssistance: evaluated.whenToSeekAssistance,
      declaredAt: `Assessed at ${nowTime()}`,
      isDemoData: false,
    });
    setTasks(evaluated.tasks);
    pushEvent(
      'Incident Triage Completed',
      `Generated ${evaluated.tasks.length} prioritized actions (${evaluated.overallPriority} priority).`,
      'incident'
    );
  };

  const handleUpdateTaskStatus = (taskId: string, status: TaskStatus) => {
    const target = tasks.find((t) => t.id === taskId);
    setTasks((prev) =>
      prev.map((task) => (task.id === taskId ? { ...task, status } : task))
    );
    if (target) {
      pushEvent(
        `Task Updated (${status})`,
        `"${target.title}" marked as ${status}.`,
        'tracker'
      );
    }
  };

  const handleAddCustomTask = (
    title: string,
    description: string,
    priority: TaskPriority,
    category: AccountCategory
  ) => {
    const nextOrder = tasks.length + 1;
    const newTask: RecoveryTask = {
      id: `custom-task-${Date.now()}`,
      title,
      description,
      rationale: 'Added manually to your personal recovery checklist.',
      expectedBenefit: 'Tracks a specific personal follow-up action.',
      priority,
      status: 'pending',
      category,
      estimatedMinutes: 10,
      stepOrder: nextOrder,
      isCustom: true,
    };
    setTasks((prev) => [...prev, newTask]);
    pushEvent('Custom Task Added', `Added "${title}" (${priority}).`, 'tracker');
  };

  const handleEditTask = (taskId: string, title: string, description: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, title, description } : t))
    );
    pushEvent('Task Edited', `Updated task "${title}".`, 'tracker');
  };

  const handleDeleteTask = (taskId: string) => {
    const target = tasks.find((t) => t.id === taskId);
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    if (target) {
      pushEvent('Task Removed', `Removed "${target.title}" from tracker.`, 'tracker');
    }
  };

  const handleResetSampleGraph = () => {
    setNodes(DEFAULT_SAMPLE_NODES);
    setEdges(DEFAULT_SAMPLE_EDGES);
    pushEvent(
      'Sample Identity Map Loaded',
      'Loaded default Primary Email, Banking, Cloud Storage, and Work/Education dependency sample.',
      'map'
    );
  };

  const handleToggleReadinessItem = (id: string) => {
    const target = readinessItems.find((i) => i.id === id);
    setReadinessItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item))
    );
    if (target) {
      pushEvent(
        'Readiness Control Updated',
        `${target.title} marked ${target.checked ? 'remaining' : 'completed'}.`,
        'readiness'
      );
    }
  };

  const handleResetChecklist = () => {
    setReadinessItems(DEFAULT_READINESS_ITEMS);
    pushEvent('Readiness Checklist Reset', 'Cleared all readiness checkboxes.', 'readiness');
  };

  const handleAppendMessage = (msg: CopilotMessage) => {
    setCopilotMessages((prev) => [...prev, msg]);
  };

  const hasSessionData =
    Boolean(incident) ||
    tasks.length > 0 ||
    nodes.length > 0 ||
    edges.length > 0 ||
    events.length > 0 ||
    readinessItems.some((i) => i.checked) ||
    copilotMessages.length > 0;

  if (showLanding) {
    return (
      <LandingExperience
        onStartAssessment={() => {
          setShowLanding(false);
          setActiveSection('emergency');
        }}
        onExploreDemo={handleStartDemo}
        onEnterWorkspace={() => {
          setShowLanding(false);
          setActiveSection('overview');
        }}
      />
    );
  }

  return (
    <>
      <LayoutShell
        activeSection={activeSection}
        onNavigate={setActiveSection}
        onReturnLanding={() => setShowLanding(true)}
        isDemoMode={isDemoMode}
        hasActiveIncident={Boolean(incident)}
        tasks={tasks}
        onStartDemo={handleStartDemo}
        onResetDemo={handleResetDemo}
        language={language}
        onChangeLanguage={handleLanguageChange}
        onOpenCommandPalette={() => setCommandOpen(true)}
      >
        {activeSection === 'overview' && (
          <OverviewDashboard
            incident={incident}
            tasks={tasks}
            nodes={nodes}
            edges={edges}
            readinessItems={readinessItems}
            events={events}
            isDemoMode={isDemoMode}
            onNavigate={setActiveSection}
            onStartDemo={handleStartDemo}
            onResetDemo={handleResetDemo}
            onUpdateTaskStatus={handleUpdateTaskStatus}
          />
        )}

        {activeSection === 'emergency' && (
          <EmergencyCenter
            incident={incident}
            tasks={tasks}
            onGeneratePlan={handleGeneratePlan}
            onNavigate={setActiveSection}
          />
        )}

        {activeSection === 'identity-map' && (
          <IdentityMap
            nodes={nodes}
            edges={edges}
            isDemoMode={isDemoMode}
            onChangeNodes={setNodes}
            onChangeEdges={setEdges}
            onResetSampleGraph={handleResetSampleGraph}
          />
        )}

        {activeSection === 'copilot' && (
          <RecoveryCopilot
            incident={incident}
            tasks={tasks}
            nodes={nodes}
            readinessItems={readinessItems}
            messages={copilotMessages}
            language={language}
            onChangeLanguage={handleLanguageChange}
            onAppendMessage={handleAppendMessage}
            onClearMessages={() => setCopilotMessages([])}
          />
        )}

        {activeSection === 'tracker' && (
          <RecoveryTracker
            incident={incident}
            tasks={tasks}
            events={events}
            onUpdateTaskStatus={handleUpdateTaskStatus}
            onAddCustomTask={handleAddCustomTask}
            onEditTask={handleEditTask}
            onDeleteTask={handleDeleteTask}
            onNavigate={setActiveSection}
            onStartDemo={handleStartDemo}
          />
        )}

        {activeSection === 'emergency-kit' && (
          <EmergencyKit
            incident={incident}
            tasks={tasks}
            nodes={nodes}
            edges={edges}
            readinessItems={readinessItems}
          />
        )}

        {activeSection === 'readiness' && (
          <ReadinessAssessment
            items={readinessItems}
            onToggleItem={handleToggleReadinessItem}
            onResetChecklist={handleResetChecklist}
            onNavigate={setActiveSection}
          />
        )}

        {activeSection === 'privacy' && (
          <PrivacyCenter
            hasSessionData={hasSessionData}
            onClearSessionData={handleClearAll}
          />
        )}
      </LayoutShell>

      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        onNavigate={setActiveSection}
        onStartDemo={handleStartDemo}
        onExitDemo={handleResetDemo}
        isDemoMode={isDemoMode}
        language={language}
        onToggleLanguage={() => handleLanguageChange(language === 'en' ? 'hi' : 'en')}
      />
    </>
  );
}
