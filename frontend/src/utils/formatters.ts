export function formatDate(isoString: string): string {
  if (!isoString) return 'never';
  try {
    const d = new Date(isoString);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + 
           ' ' + d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  } catch {
    return isoString;
  }
}

export function formatTime(isoString: string): string {
  if (!isoString) return '';
  try {
    const d = new Date(isoString);
    return d.toLocaleTimeString([], { hour12: false });
  } catch {
    return isoString;
  }
}

export function getSeverityColor(sev: string): { text: string; bg: string; border: string } {
  switch (sev?.toLowerCase()) {
    case 'critical':
    case 'high':
      return { text: 'text-[#ff2a4b]', bg: 'bg-[#ff2a4b]/10', border: 'border-[#ff2a4b]/30' };
    case 'medium':
      return { text: 'text-[#f59e0b]', bg: 'bg-[#f59e0b]/10', border: 'border-[#f59e0b]/30' };
    case 'low':
      return { text: 'text-[#06b6d4]', bg: 'bg-[#06b6d4]/10', border: 'border-[#06b6d4]/30' };
    case 'info':
    default:
      return { text: 'text-[#00ff66]', bg: 'bg-[#00ff66]/10', border: 'border-[#00ff66]/30' };
  }
}
