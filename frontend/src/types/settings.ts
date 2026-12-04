export interface AppSettings {
  monitored_dir: string;
  process_collector_enabled: boolean;
  file_collector_enabled: boolean;
  command_collector_enabled: boolean;
  file_burst_threshold: number;
  file_burst_window_seconds: number;
  failed_op_threshold: number;
  failed_op_window_seconds: number;
  ai_model: string;
  ai_timeout: number;
  sound_enabled: boolean;
  crt_effects_enabled: boolean;
  reduced_motion: boolean;
}
