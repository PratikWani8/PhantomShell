import React, { useState, useEffect } from 'react';
import { Shield, Cpu, Volume2, VolumeX, Monitor, Sparkles, Clock, Play, Square, Pause } from 'lucide-react';
import { MonitoringStatus } from '../../types/monitoring';
import { AIStatus } from '../../types/ai';

interface TopBarProps {
  monitoringStatus: MonitoringStatus | null;
  aiStatus: AIStatus | null;
  soundEnabled: boolean;
  crtEnabled: boolean;
  onToggleSound: () => void;
  onToggleCrt: () => void;
  onStartMonitoring: () => void;
  onStopMonitoring: () => void;
  onPauseMonitoring: () => void;
  onResumeMonitoring: () => void;
  onOpenDemo: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  monitoringStatus,
  aiStatus,
  soundEnabled,
  crtEnabled,
  onToggleSound,
  onToggleCrt,
  onStartMonitoring,
  onStopMonitoring,
  onPauseMonitoring,
  onResumeMonitoring,
  onOpenDemo
}) => {
  const [timeStr, setTimeStr] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString([], { hour12: false }) + '.' + String(Math.floor(now.getMilliseconds() / 100)));
    };
    updateTime();
    const timer = setInterval(updateTime, 100);
    return () => clearInterval(timer);
  }, []);

  const isMonitoringActive = monitoringStatus?.is_active ?? false;
  const isMonitoringPaused = monitoringStatus?.is_paused ?? false;
  const isAiConnected = aiStatus?.is_available ?? false;

  return (
    <header className="h-14 border-b border-[#1c2530] bg-[#080a0c]/90 backdrop-blur px-4 flex items-center justify-between select-none z-30">
      {/* Left: Monitoring status & controls */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 px-3 py-1 bg-[#0e1217] border border-[#1c2530] rounded">
          <Shield className={`w-4 h-4 ${isMonitoringActive ? 'text-[#00ff66]' : 'text-[#64748b]'}`} />
          <span className="text-xs uppercase font-mono text-[#64748b]">TELEMETRY:</span>
          <span className={`text-xs font-mono font-bold ${
            isMonitoringActive ? (isMonitoringPaused ? 'text-[#f59e0b]' : 'text-[#00ff66] text-glow-green') : 'text-[#64748b]'
          }`}>
            {isMonitoringActive ? (isMonitoringPaused ? 'PAUSED' : 'ONLINE') : 'STOPPED'}
          </span>
          <span className={`w-2 h-2 rounded-full ${
            isMonitoringActive ? (isMonitoringPaused ? 'bg-[#f59e0b]' : 'bg-[#00ff66] animate-pulse') : 'bg-[#64748b]'
          }`} />
        </div>

        {/* Monitoring control buttons */}
        <div className="flex items-center gap-1">
          {!isMonitoringActive ? (
            <button
              onClick={onStartMonitoring}
              title="Start System Telemetry Monitoring"
              className="px-2.5 py-1 text-xs bg-[#00ff66]/10 hover:bg-[#00ff66]/20 text-[#00ff66] border border-[#00ff66]/30 rounded flex items-center gap-1 transition-colors"
            >
              <Play className="w-3 h-3" />
              <span>START</span>
            </button>
          ) : (
            <>
              {isMonitoringPaused ? (
                <button
                  onClick={onResumeMonitoring}
                  title="Resume Telemetry Collection"
                  className="px-2 py-1 text-xs bg-[#f59e0b]/10 hover:bg-[#f59e0b]/20 text-[#f59e0b] border border-[#f59e0b]/30 rounded flex items-center gap-1 transition-colors"
                >
                  <Play className="w-3 h-3" />
                  <span>RESUME</span>
                </button>
              ) : (
                <button
                  onClick={onPauseMonitoring}
                  title="Pause Telemetry Collection"
                  className="px-2 py-1 text-xs bg-[#f59e0b]/10 hover:bg-[#f59e0b]/20 text-[#f59e0b] border border-[#f59e0b]/30 rounded flex items-center gap-1 transition-colors"
                >
                  <Pause className="w-3 h-3" />
                  <span>PAUSE</span>
                </button>
              )}
              <button
                onClick={onStopMonitoring}
                title="Stop Telemetry Collection"
                className="px-2 py-1 text-xs bg-[#ff2a4b]/10 hover:bg-[#ff2a4b]/20 text-[#ff2a4b] border border-[#ff2a4b]/30 rounded flex items-center gap-1 transition-colors"
              >
                <Square className="w-3 h-3" />
                <span>STOP</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Middle: AI Status */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 px-3 py-1 bg-[#0e1217] border border-[#1c2530] rounded">
          <Cpu className={`w-4 h-4 ${isAiConnected ? 'text-[#06b6d4]' : 'text-[#64748b]'}`} />
          <span className="text-xs uppercase font-mono text-[#64748b]">GHOST AI:</span>
          <span className={`text-xs font-mono font-medium ${isAiConnected ? 'text-[#06b6d4]' : 'text-[#64748b]'}`}>
            {isAiConnected ? `OLLAMA (${aiStatus?.model || 'phi4-mini'})` : 'OFFLINE (FALLBACK MODE)'}
          </span>
          <span className={`w-2 h-2 rounded-full ${isAiConnected ? 'bg-[#06b6d4]' : 'bg-[#64748b]'}`} />
        </div>

        {/* Demo Mode Trigger */}
        <button
          onClick={onOpenDemo}
          className="px-3 py-1 text-xs bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/30 rounded flex items-center gap-1.5 transition-colors"
        >
          <Sparkles className="w-3 h-3" />
          <span>DEMO MODE</span>
        </button>
      </div>

      {/* Right: UI toggles & Clock */}
      <div className="flex items-center gap-3">
        {/* Sound toggle */}
        <button
          onClick={onToggleSound}
          title={soundEnabled ? 'Mute Interface Sound' : 'Enable Interface Sound'}
          className={`p-1.5 rounded border transition-colors ${
            soundEnabled
              ? 'bg-[#00ff66]/10 text-[#00ff66] border-[#00ff66]/30'
              : 'bg-[#0e1217] text-[#64748b] border-[#1c2530]'
          }`}
        >
          {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>

        {/* CRT toggle */}
        <button
          onClick={onToggleCrt}
          title={crtEnabled ? 'Disable CRT Effects' : 'Enable CRT Scanlines'}
          className={`p-1.5 rounded border transition-colors ${
            crtEnabled
              ? 'bg-[#00ff66]/10 text-[#00ff66] border-[#00ff66]/30'
              : 'bg-[#0e1217] text-[#64748b] border-[#1c2530]'
          }`}
        >
          <Monitor className="w-4 h-4" />
        </button>

        {/* Clock */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-[#0e1217] border border-[#1c2530] rounded text-xs font-mono text-[#64748b]">
          <Clock className="w-3.5 h-3.5 text-[#00ff66]" />
          <span className="text-[#d1fae5] font-mono">{timeStr}</span>
        </div>
      </div>
    </header>
  );
};
