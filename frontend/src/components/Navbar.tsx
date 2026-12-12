import React from 'react';
import { 
  Layers, 
  Terminal, 
  FileText, 
  Cpu, 
  ShieldCheck, 
  BarChart3, 
  Plus, 
  Bot,
  Activity,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import { TaskRecord } from '../types';

export type ActiveTab = 'graph' | 'stream' | 'deliverable' | 'mcp' | 'approvals' | 'analytics';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  activeTask: TaskRecord | null;
  wsStatus: 'connected' | 'connecting' | 'disconnected';
  onOpenCreateModal: () => void;
  pendingApprovalsCount?: number;
  eventsCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  activeTask,
  wsStatus,
  onOpenCreateModal,
  pendingApprovalsCount = 0,
  eventsCount = 0,
}) => {
  const tabs = [
    { 
      id: 'graph' as ActiveTab, 
      label: 'Agent DAG', 
      icon: <Layers className="w-3.5 h-3.5" /> 
    },
    {
      id: 'stream' as ActiveTab,
      label: 'Event Stream',
      icon: <Terminal className="w-3.5 h-3.5" />,
      badge: eventsCount > 0 ? `${eventsCount}` : undefined,
    },
    { 
      id: 'deliverable' as ActiveTab, 
      label: 'Deliverables', 
      icon: <FileText className="w-3.5 h-3.5" /> 
    },
    { 
      id: 'mcp' as ActiveTab, 
      label: 'MCP Tools', 
      icon: <Cpu className="w-3.5 h-3.5" /> 
    },
    {
      id: 'approvals' as ActiveTab,
      label: 'Approvals',
      icon: <ShieldCheck className="w-3.5 h-3.5" />,
      badge: pendingApprovalsCount > 0 ? `${pendingApprovalsCount}` : undefined,
      badgeColor: 'bg-amber-600',
    },
    { 
      id: 'analytics' as ActiveTab, 
      label: 'Analytics', 
      icon: <BarChart3 className="w-3.5 h-3.5" /> 
    },
  ];

  return (
    <header className="h-14 bg-[#0B0F19]/95 backdrop-blur-md border-b border-slate-800/80 px-4 flex items-center justify-between gap-3 z-40 select-none">
      {/* Left: Brand Identity & Framework Tag */}
      <div className="flex items-center gap-2.5 flex-shrink-0">
        <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-cyan-400 p-[1.5px] shadow-lg shadow-purple-900/30">
          <div className="w-full h-full bg-[#0E1422] rounded-[10px] flex items-center justify-center">
            <Bot className="w-4 h-4 text-purple-400" />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-extrabold text-sm tracking-tight text-white">
            AgentForge <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">AI</span>
          </span>
          <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-purple-950/80 text-purple-300 border border-purple-800/80">
            Google ADK
          </span>
        </div>

        {/* Live Status indicator */}
        <div className="hidden md:flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#131A27] border border-slate-800 text-[10px] font-mono ml-1">
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              wsStatus === 'connected'
                ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)] animate-pulse'
                : wsStatus === 'connecting'
                ? 'bg-amber-400 animate-ping'
                : 'bg-slate-500'
            }`}
          />
          <span className="text-slate-400">
            {wsStatus === 'connected' ? 'Live' : wsStatus === 'connecting' ? 'Connecting' : 'Offline'}
          </span>
        </div>
      </div>

      {/* Center: Segmented Navigation Pills */}
      <nav className="flex items-center gap-1 bg-[#111726]/90 p-1 rounded-xl border border-slate-800/80 shadow-inner overflow-hidden">
        {tabs.map((t) => {
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              id={`tab-${t.id}`}
              data-testid={`tab-${t.id}`}
              onClick={() => setActiveTab(t.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                isActive
                  ? 'bg-purple-600/25 text-purple-200 border border-purple-500/50 shadow-sm shadow-purple-900/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
              {t.badge && (
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[9px] font-mono text-white ${
                    t.badgeColor || 'bg-purple-600'
                  }`}
                >
                  {t.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Right: Active Task Telemetry & New Task CTA */}
      <div className="flex items-center gap-2 flex-shrink-0">
        {activeTask && (
          <div className="hidden lg:flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#131A27] border border-slate-800 text-xs font-mono">
            <span className="text-slate-400 text-[10px]">TASK</span>
            <span className="text-purple-300 text-[11px] font-semibold truncate max-w-[90px]">
              {activeTask.id}
            </span>
            <span
              className={`px-1.5 py-0.2 rounded text-[9px] font-bold uppercase tracking-wider ${
                activeTask.status === 'completed'
                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                  : 'bg-cyan-950 text-cyan-300 border border-cyan-800 animate-pulse'
              }`}
            >
              {activeTask.status}
            </span>
          </div>
        )}

        <button
          onClick={onOpenCreateModal}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-700 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold shadow-md shadow-purple-900/30 transition-all flex-shrink-0 active:scale-95"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Task</span>
        </button>
      </div>
    </header>
  );
};
