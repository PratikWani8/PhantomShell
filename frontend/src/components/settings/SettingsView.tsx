import React, { useState } from 'react';
import { Settings as SettingsIcon, Save, Folder, Cpu, Sliders, Monitor, Trash2, CheckCircle2 } from 'lucide-react';
import { AppSettings } from '../../types/settings';
import { api } from '../../services/api';

interface SettingsViewProps {
  settings: AppSettings | null;
  onUpdateSettings: (newSettings: Partial<AppSettings>) => void;
  onClearEvents: () => void;
  onClearIncidents: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  onClearEvents,
  onClearIncidents
}) => {
  const [formData, setFormData] = useState<Partial<AppSettings>>(settings || {});
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await api.updateSettings(formData);
      onUpdateSettings(formData);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6 font-mono text-xs select-none">
      <div className="pb-4 border-b border-[#1c2530] flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-[#d1fae5] flex items-center gap-2">
            <SettingsIcon className="w-5 h-5 text-[#00ff66]" />
            <span>SYSTEM CONFIGURATION & PREFERENCES</span>
          </h2>
          <p className="text-xs text-[#64748b] mt-0.5">
            Configure telemetry sensors, detection thresholds, local AI model, and CRT interface.
          </p>
        </div>

        {saveSuccess && (
          <div className="flex items-center gap-1.5 text-[#00ff66] bg-[#00ff66]/10 px-3 py-1 rounded border border-[#00ff66]/30 animate-pulse">
            <CheckCircle2 className="w-4 h-4" />
            <span>Settings Saved</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Workspace Boundary Configuration */}
        <div className="p-4 bg-[#0e1217] border border-[#1c2530] rounded-lg space-y-3">
          <div className="flex items-center gap-2 text-[#00ff66] font-bold">
            <Folder className="w-4 h-4" />
            <span>MONITORED WORKSPACE DIRECTORY</span>
          </div>
          <p className="text-[#94a3b8] text-[11px]">
            Watchdog recursively inspects this folder. Out-of-bounds attempts outside this path trigger boundary violations.
          </p>
          <input
            type="text"
            value={formData.monitored_dir || ''}
            onChange={(e) => setFormData({ ...formData, monitored_dir: e.target.value })}
            className="w-full bg-[#080a0c] border border-[#1c2530] focus:border-[#00ff66]/50 rounded px-3 py-2 text-[#d1fae5] outline-none"
          />
        </div>

        {/* Real Collectors Toggles */}
        <div className="p-4 bg-[#0e1217] border border-[#1c2530] rounded-lg space-y-3">
          <div className="flex items-center gap-2 text-[#06b6d4] font-bold">
            <Sliders className="w-4 h-4" />
            <span>EXPLICIT COLLECTOR SENSORS</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            <label className="flex items-center gap-2.5 p-3 bg-[#080a0c] border border-[#1c2530] rounded cursor-pointer">
              <input
                type="checkbox"
                checked={formData.process_collector_enabled ?? false}
                onChange={(e) => setFormData({ ...formData, process_collector_enabled: e.target.checked })}
                className="accent-[#00ff66]"
              />
              <div>
                <span className="font-bold text-[#d1fae5] block">Process Sensor (psutil)</span>
                <span className="text-[10px] text-[#64748b]">Enumerate new spawned processes</span>
              </div>
            </label>

            <label className="flex items-center gap-2.5 p-3 bg-[#080a0c] border border-[#1c2530] rounded cursor-pointer">
              <input
                type="checkbox"
                checked={formData.file_collector_enabled ?? false}
                onChange={(e) => setFormData({ ...formData, file_collector_enabled: e.target.checked })}
                className="accent-[#00ff66]"
              />
              <div>
                <span className="font-bold text-[#d1fae5] block">Filesystem Sensor (watchdog)</span>
                <span className="text-[10px] text-[#64748b]">Observe create/modify/delete in workspace</span>
              </div>
            </label>
          </div>
        </div>

        {/* Detection Engine Thresholds */}
        <div className="p-4 bg-[#0e1217] border border-[#1c2530] rounded-lg space-y-3">
          <div className="flex items-center gap-2 text-[#f59e0b] font-bold">
            <Sliders className="w-4 h-4" />
            <span>DETECTION THRESHOLDS</span>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[11px] text-[#64748b] block mb-1">
                File Burst Threshold (Modifications Count):
              </label>
              <input
                type="number"
                min={2}
                max={100}
                value={formData.file_burst_threshold || 10}
                onChange={(e) => setFormData({ ...formData, file_burst_threshold: parseInt(e.target.value) || 10 })}
                className="w-full bg-[#080a0c] border border-[#1c2530] rounded px-3 py-1.5 text-[#d1fae5] outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] text-[#64748b] block mb-1">
                File Burst Window (Seconds):
              </label>
              <input
                type="number"
                min={1}
                max={60}
                value={formData.file_burst_window_seconds || 5}
                onChange={(e) => setFormData({ ...formData, file_burst_window_seconds: parseInt(e.target.value) || 5 })}
                className="w-full bg-[#080a0c] border border-[#1c2530] rounded px-3 py-1.5 text-[#d1fae5] outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] text-[#64748b] block mb-1">
                Failed Operations Threshold (Failures Count):
              </label>
              <input
                type="number"
                min={1}
                max={20}
                value={formData.failed_op_threshold || 3}
                onChange={(e) => setFormData({ ...formData, failed_op_threshold: parseInt(e.target.value) || 3 })}
                className="w-full bg-[#080a0c] border border-[#1c2530] rounded px-3 py-1.5 text-[#d1fae5] outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] text-[#64748b] block mb-1">
                Failed Operations Window (Seconds):
              </label>
              <input
                type="number"
                min={1}
                max={60}
                value={formData.failed_op_window_seconds || 15}
                onChange={(e) => setFormData({ ...formData, failed_op_window_seconds: parseInt(e.target.value) || 15 })}
                className="w-full bg-[#080a0c] border border-[#1c2530] rounded px-3 py-1.5 text-[#d1fae5] outline-none"
              />
            </div>
          </div>
        </div>

        {/* Local AI Model */}
        <div className="p-4 bg-[#0e1217] border border-[#1c2530] rounded-lg space-y-3">
          <div className="flex items-center gap-2 text-purple-400 font-bold">
            <Cpu className="w-4 h-4" />
            <span>LOCAL OPEN-WEIGHT AI (OLLAMA)</span>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[11px] text-[#64748b] block mb-1">
                Target Model Name:
              </label>
              <input
                type="text"
                value={formData.ai_model || 'phi4-mini'}
                onChange={(e) => setFormData({ ...formData, ai_model: e.target.value })}
                className="w-full bg-[#080a0c] border border-[#1c2530] rounded px-3 py-1.5 text-[#d1fae5] outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] text-[#64748b] block mb-1">
                Inference Timeout (Seconds):
              </label>
              <input
                type="number"
                min={3}
                max={120}
                value={formData.ai_timeout || 30}
                onChange={(e) => setFormData({ ...formData, ai_timeout: parseFloat(e.target.value) || 30 })}
                className="w-full bg-[#080a0c] border border-[#1c2530] rounded px-3 py-1.5 text-[#d1fae5] outline-none"
              />
            </div>
          </div>
        </div>

        {/* UX & Retro Toggles */}
        <div className="p-4 bg-[#0e1217] border border-[#1c2530] rounded-lg space-y-3">
          <div className="flex items-center gap-2 text-[#d1fae5] font-bold">
            <Monitor className="w-4 h-4 text-[#00ff66]" />
            <span>RETRO CRT & ACCESSIBILITY CONTROLS</span>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <label className="flex items-center gap-2 p-2 bg-[#080a0c] border border-[#1c2530] rounded cursor-pointer">
              <input
                type="checkbox"
                checked={formData.sound_enabled ?? true}
                onChange={(e) => setFormData({ ...formData, sound_enabled: e.target.checked })}
                className="accent-[#00ff66]"
              />
              <span className="text-[#d1fae5]">Interface Audio</span>
            </label>

            <label className="flex items-center gap-2 p-2 bg-[#080a0c] border border-[#1c2530] rounded cursor-pointer">
              <input
                type="checkbox"
                checked={formData.crt_effects_enabled ?? true}
                onChange={(e) => setFormData({ ...formData, crt_effects_enabled: e.target.checked })}
                className="accent-[#00ff66]"
              />
              <span className="text-[#d1fae5]">CRT Scanlines</span>
            </label>

            <label className="flex items-center gap-2 p-2 bg-[#080a0c] border border-[#1c2530] rounded cursor-pointer">
              <input
                type="checkbox"
                checked={formData.reduced_motion ?? false}
                onChange={(e) => setFormData({ ...formData, reduced_motion: e.target.checked })}
                className="accent-[#00ff66]"
              />
              <span className="text-[#d1fae5]">Reduced Motion</span>
            </label>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="px-6 py-2.5 bg-[#00ff66]/10 hover:bg-[#00ff66]/20 text-[#00ff66] border border-[#00ff66]/30 rounded font-bold flex items-center gap-2 transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Saving...' : 'Save Configuration'}</span>
          </button>
        </div>
      </form>

      {/* History Deletion Section */}
      <div className="p-4 bg-[#ff2a4b]/5 border border-[#ff2a4b]/30 rounded-lg space-y-3 pt-4">
        <div className="flex items-center gap-2 text-[#ff2a4b] font-bold">
          <Trash2 className="w-4 h-4" />
          <span>DATA RETENTION & HISTORY PURGE</span>
        </div>
        <p className="text-[#94a3b8] text-[11px]">
          Purge stored telemetry records and incident detections from the local SQLite database. This action is irreversible.
        </p>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClearEvents}
            className="px-3 py-1.5 bg-[#ff2a4b]/10 hover:bg-[#ff2a4b]/20 text-[#ff2a4b] border border-[#ff2a4b]/30 rounded text-xs transition-colors"
          >
            Clear Event Logs
          </button>
          <button
            type="button"
            onClick={onClearIncidents}
            className="px-3 py-1.5 bg-[#ff2a4b]/10 hover:bg-[#ff2a4b]/20 text-[#ff2a4b] border border-[#ff2a4b]/30 rounded text-xs transition-colors"
          >
            Clear Incident History
          </button>
        </div>
      </div>
    </div>
  );
};
