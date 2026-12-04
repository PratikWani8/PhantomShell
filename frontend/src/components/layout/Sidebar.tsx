import React from 'react';
import { 
  LayoutDashboard, 
  Terminal, 
  Activity, 
  AlertTriangle, 
  ShieldAlert, 
  Ghost, 
  Settings as SettingsIcon,
  FolderCheck
} from 'lucide-react';

export type ActiveTab = 'overview' | 'terminal' | 'timeline' | 'incidents' | 'rules' | 'ai' | 'settings';

interface SidebarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  eventCount: number;
  openIncidentCount: number;
  monitoredDirectory?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  eventCount,
  openIncidentCount,
  monitoredDirectory = './demo/sandbox'
}) => {
  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'terminal', label: 'Haunted Terminal', icon: Terminal },
    { id: 'timeline', label: 'Event Timeline', icon: Activity, badge: eventCount },
    { id: 'incidents', label: 'Incidents', icon: AlertTriangle, badge: openIncidentCount, badgeAlert: openIncidentCount > 0 },
    { id: 'rules', label: 'Rules & Detection', icon: ShieldAlert },
    { id: 'ai', label: 'AI Investigator', icon: Ghost },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
  ];

  return (
    <aside className="w-64 border-r border-[#1c2530] bg-[#080a0c] flex flex-col justify-between select-none z-30">
      {/* Brand Header */}
      <div>
        <div className="p-4 border-b border-[#1c2530]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-[#00ff66]/10 border border-[#00ff66]/30 flex items-center justify-center">
              <Ghost className="w-5 h-5 text-[#00ff66] animate-pulse-subtle" />
            </div>
            <div>
              <div className="font-bold text-sm tracking-wider text-[#d1fae5] flex items-center gap-1.5">
                <span>PHANTOMSHELL</span>
                <span className="text-[10px] px-1 py-0.2 bg-[#00ff66]/10 text-[#00ff66] border border-[#00ff66]/30 rounded">v1.0</span>
              </div>
              <div className="text-[10px] text-[#64748b] tracking-tight">GHOST IN THE MACHINE</div>
            </div>
          </div>
        </div>

        {/* Navigation list */}
        <nav className="p-2 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id as ActiveTab)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded text-xs font-mono transition-all ${
                  isActive
                    ? 'bg-[#00ff66]/10 text-[#00ff66] border border-[#00ff66]/30 shadow-[0_0_10px_rgba(0,255,102,0.1)]'
                    : 'text-[#94a3b8] hover:text-[#d1fae5] hover:bg-[#0e1217] border border-transparent'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[#00ff66]' : 'text-[#64748b]'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                    item.badgeAlert
                      ? 'bg-[#ff2a4b]/20 text-[#ff2a4b] border border-[#ff2a4b]/40'
                      : 'bg-[#1c2530] text-[#94a3b8]'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer / Monitored directory pill */}
      <div className="p-3 border-t border-[#1c2530] bg-[#0e1217]/50">
        <div className="flex items-center gap-2 text-xs text-[#64748b] mb-1">
          <FolderCheck className="w-3.5 h-3.5 text-[#00ff66]" />
          <span className="text-[10px] uppercase font-mono">WORKSPACE BOUNDARY:</span>
        </div>
        <div 
          className="text-[11px] font-mono text-[#94a3b8] truncate bg-[#080a0c] px-2 py-1 rounded border border-[#1c2530]"
          title={monitoredDirectory}
        >
          {monitoredDirectory}
        </div>
        <div className="mt-2 text-[10px] text-[#64748b] text-center">
          Local-First • Zero Cloud Telemetry
        </div>
      </div>
    </aside>
  );
};
