import React, { useState, useEffect, useCallback } from 'react';
import { TopBar } from './components/layout/TopBar';
import { Sidebar, ActiveTab } from './components/layout/Sidebar';
import { OverviewView } from './components/overview/OverviewView';
import { HauntedTerminal } from './components/terminal/HauntedTerminal';
import { EventTimeline } from './components/timeline/EventTimeline';
import { IncidentList } from './components/incidents/IncidentList';
import { RulesView } from './components/rules/RulesView';
import { AIAssistant } from './components/ai/AIAssistant';
import { SettingsView } from './components/settings/SettingsView';
import { DemoBanner } from './components/demo/DemoBanner';
import { DemoControlsModal } from './components/demo/DemoControlsModal';
import { CrtEffects } from './components/common/CrtEffects';

import { api } from './services/api';
import { useWebSocket } from './hooks/useWebSocket';
import { useAudio } from './hooks/useAudio';

import { NormalizedEvent } from './types/events';
import { Incident } from './types/incidents';
import { MonitoringStatus } from './types/monitoring';
import { AIStatus, SystemSummary } from './types/ai';
import { AppSettings } from './types/settings';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [summary, setSummary] = useState<SystemSummary | null>(null);
  const [monitoringStatus, setMonitoringStatus] = useState<MonitoringStatus | null>(null);
  const [aiStatus, setAiStatus] = useState<AIStatus | null>(null);
  const [settings, setSettings] = useState<AppSettings>({
    monitored_dir: './demo/sandbox',
    process_collector_enabled: false,
    file_collector_enabled: false,
    command_collector_enabled: true,
    file_burst_threshold: 10,
    file_burst_window_seconds: 5,
    failed_op_threshold: 3,
    failed_op_window_seconds: 15,
    ai_model: 'phi4-mini',
    ai_timeout: 30,
    sound_enabled: true,
    crt_effects_enabled: true,
    reduced_motion: false
  });

  const [events, setEvents] = useState<NormalizedEvent[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);

  // Audio synthesizer
  const { playKeypress, playAlert, playSuccess, playGhostWhisper } = useAudio(settings.sound_enabled);

  // WebSocket hook
  const { subscribe } = useWebSocket();

  // Load baseline state
  const loadInitialData = useCallback(async () => {
    try {
      const [sum, mon, ai, set, evRes, incRes] = await Promise.all([
        api.getSummary().catch(() => null),
        api.getMonitoringStatus().catch(() => null),
        api.getAIStatus().catch(() => null),
        api.getSettings().catch(() => null),
        api.getEvents({ limit: 100 }).catch(() => ({ events: [], total: 0 })),
        api.getIncidents({ limit: 50 }).catch(() => ({ incidents: [], total: 0 }))
      ]);

      if (sum) setSummary(sum);
      if (mon) setMonitoringStatus(mon);
      if (ai) setAiStatus(ai);
      if (set) setSettings(set);
      if (evRes?.events) setEvents(evRes.events);
      if (incRes?.incidents) setIncidents(incRes.incidents);
    } catch (e) {
      console.error("Initialization error:", e);
    }
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  // Handle incoming real-time WebSocket messages
  useEffect(() => {
    const unsubEvent = subscribe('event', (newEvent: NormalizedEvent) => {
      setEvents((prev) => [newEvent, ...prev.slice(0, 199)]);
      setSummary((prev) => prev ? { ...prev, total_events: prev.total_events + 1 } : null);
    });

    const unsubIncident = subscribe('incident', (newInc: Incident) => {
      setIncidents((prev) => [newInc, ...prev]);
      playAlert();
      setSummary((prev) => prev ? {
        ...prev,
        total_incidents: prev.total_incidents + 1,
        open_incidents: prev.open_incidents + 1,
        highest_risk_score: Math.max(prev.highest_risk_score, newInc.risk_score),
        highest_risk_label: newInc.risk_score > prev.highest_risk_score ? newInc.risk_label : prev.highest_risk_label
      } : null);
    });

    const unsubExplained = subscribe('incident_explained', (updatedInc: Incident) => {
      setIncidents((prev) => prev.map((inc) => inc.id === updatedInc.id ? updatedInc : inc));
      if (updatedInc.ai_narration) {
        setSummary((prev) => prev ? { ...prev, latest_ghost_narration: updatedInc.ai_narration! } : null);
      }
    });

    const unsubStatusChange = subscribe('incident_status_change', (updatedInc: Incident) => {
      setIncidents((prev) => prev.map((inc) => inc.id === updatedInc.id ? updatedInc : inc));
    });

    const unsubMonStatus = subscribe('monitoring_status', (status: MonitoringStatus) => {
      setMonitoringStatus(status);
    });

    const unsubDemoReset = subscribe('demo_reset', () => {
      loadInitialData();
    });

    return () => {
      unsubEvent();
      unsubIncident();
      unsubExplained();
      unsubStatusChange();
      unsubMonStatus();
      unsubDemoReset();
    };
  }, [subscribe, playAlert, loadInitialData]);

  // Actions
  const handleStartMonitoring = async () => {
    try {
      const res = await api.startMonitoring();
      setMonitoringStatus(res.status);
      playSuccess();
    } catch (e) {
      console.error(e);
    }
  };

  const handleStopMonitoring = async () => {
    try {
      const res = await api.stopMonitoring();
      setMonitoringStatus(res.status);
    } catch (e) {
      console.error(e);
    }
  };

  const handlePauseMonitoring = async () => {
    try {
      const res = await api.pauseMonitoring();
      setMonitoringStatus(res.status);
    } catch (e) {
      console.error(e);
    }
  };

  const handleResumeMonitoring = async () => {
    try {
      const res = await api.resumeMonitoring();
      setMonitoringStatus(res.status);
      playSuccess();
    } catch (e) {
      console.error(e);
    }
  };

  const handleIncidentStatusChange = async (id: string, newStatus: 'open' | 'acknowledged' | 'dismissed') => {
    try {
      await api.updateIncidentStatus(id, newStatus);
      setIncidents((prev) =>
        prev.map((inc) => (inc.id === id ? { ...inc, status: newStatus } : inc))
      );
      playSuccess();
    } catch (e) {
      console.error(e);
    }
  };

  const handleClearEvents = async () => {
    if (window.confirm("Confirm deletion of all observed event history?")) {
      await api.clearEvents();
      setEvents([]);
      playSuccess();
    }
  };

  const handleClearIncidents = async () => {
    if (window.confirm("Confirm deletion of all security incidents?")) {
      await api.clearIncidents();
      setIncidents([]);
      playSuccess();
    }
  };

  const hasSimulatedActivity = events.some((e) => e.is_simulated) || incidents.some((i) => i.is_simulated);

  return (
    <div className="flex flex-col h-screen w-screen bg-[#080a0c] text-[#d1fae5] font-mono overflow-hidden">
      {/* CRT Visual Scanlines Overlay */}
      <CrtEffects enabled={settings.crt_effects_enabled} />

      {/* Top Bar Navigation */}
      <TopBar
        monitoringStatus={monitoringStatus}
        aiStatus={aiStatus}
        soundEnabled={settings.sound_enabled}
        crtEnabled={settings.crt_effects_enabled}
        onToggleSound={() => setSettings((s) => ({ ...s, sound_enabled: !s.sound_enabled }))}
        onToggleCrt={() => setSettings((s) => ({ ...s, crt_effects_enabled: !s.crt_effects_enabled }))}
        onStartMonitoring={handleStartMonitoring}
        onStopMonitoring={handleStopMonitoring}
        onPauseMonitoring={handlePauseMonitoring}
        onResumeMonitoring={handleResumeMonitoring}
        onOpenDemo={() => setIsDemoModalOpen(true)}
      />

      {/* Demo Active Notice Banner */}
      {hasSimulatedActivity && (
        <DemoBanner
          onReset={async () => {
            await api.resetDemoData();
            loadInitialData();
            playSuccess();
          }}
        />
      )}

      {/* Main Workspace Frame */}
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          eventCount={events.length}
          openIncidentCount={incidents.filter((i) => i.status === 'open').length}
          monitoredDirectory={monitoringStatus?.monitored_directory || settings.monitored_dir}
        />

        {/* Tab View Container */}
        <main className="flex-1 overflow-hidden relative bg-[#080a0c]">
          {activeTab === 'overview' && (
            <OverviewView
              summary={summary}
              recentIncidents={incidents}
              recentEvents={events}
              onNavigateTab={(tab) => setActiveTab(tab)}
              onOpenDemo={() => setIsDemoModalOpen(true)}
            />
          )}

          {activeTab === 'terminal' && (
            <HauntedTerminal
              recentEvents={events}
              onPlayKeypress={playKeypress}
              onPlaySuccess={playSuccess}
              onPlayAlert={playAlert}
            />
          )}

          {activeTab === 'timeline' && (
            <EventTimeline
              events={events}
              onRefresh={loadInitialData}
              onClear={handleClearEvents}
            />
          )}

          {activeTab === 'incidents' && (
            <IncidentList
              incidents={incidents}
              onRefresh={loadInitialData}
              onClear={handleClearIncidents}
              onStatusChange={handleIncidentStatusChange}
            />
          )}

          {activeTab === 'rules' && <RulesView />}

          {activeTab === 'ai' && (
            <AIAssistant
              incidents={incidents}
              onPlayGhostWhisper={playGhostWhisper}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              settings={settings}
              onUpdateSettings={(newSet) => setSettings((s) => ({ ...s, ...newSet }))}
              onClearEvents={handleClearEvents}
              onClearIncidents={handleClearIncidents}
            />
          )}
        </main>
      </div>

      {/* Demo Controls Modal */}
      <DemoControlsModal
        isOpen={isDemoModalOpen}
        onClose={() => setIsDemoModalOpen(false)}
        onDemoExecuted={() => {
          loadInitialData();
          playSuccess();
        }}
      />
    </div>
  );
};

export default App;
