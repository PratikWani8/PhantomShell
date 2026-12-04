export const API_BASE = '/api';
export const WS_URL = `${window.location.protocol === 'https:' ? 'wss:' : 'ws:'}//${window.location.host}/ws/events`;

export const PRESET_QUESTIONS = [
  "What happened in the latest events?",
  "Why was this incident flagged as suspicious?",
  "What evidence supports the alert?",
  "What should I investigate next?",
  "Are these events related?",
  "Which detection rule triggered?",
  "What information is missing?"
];

export const TERMINAL_SUGGESTIONS = [
  "help",
  "status",
  "ls",
  "ps",
  "rules",
  "whoami",
  "date",
  "scan .ssh/id_rsa",
  "scan ../../secret"
];
