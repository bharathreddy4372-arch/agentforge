import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { Navbar, ActiveTab } from './components/Navbar';
import { DemoLauncherBanner } from './components/modals/DemoLauncherBanner';
import { WorkflowGraph } from './components/graph/WorkflowGraph';
import { LiveEventStream } from './components/events/LiveEventStream';
import { DeliverableViewer } from './components/deliverables/DeliverableViewer';
import { MCPExplorer } from './components/mcp/MCPExplorer';
import { ApprovalCenter } from './components/approvals/ApprovalCenter';
import { AnalyticsDashboard } from './components/analytics/AnalyticsDashboard';
import { CreateTaskModal } from './components/modals/CreateTaskModal';
import { TaskRecord, ExecutionEvent, ArtifactRecord } from './types';
import { api, TaskStreamManager } from './services/api';
import { 
  Bot, 
  Terminal, 
  Layers, 
  Sparkles, 
  ShieldAlert, 
  Activity, 
  CheckCircle2,
  Maximize2,
  Minimize2,
  ExternalLink
} from 'lucide-react';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('graph');
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [activeTask, setActiveTask] = useState<TaskRecord | null>(null);
  const [events, setEvents] = useState<ExecutionEvent[]>([]);
  const [artifact, setArtifact] = useState<ArtifactRecord | null>(null);
  const [wsStatus, setWsStatus] = useState<'connected' | 'connecting' | 'disconnected'>('disconnected');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
  const [selfHealingAlert, setSelfHealingAlert] = useState<string | null>(null);
  const [splitTerminal, setSplitTerminal] = useState<boolean>(true);

  const streamManagerRef = useRef<TaskStreamManager | null>(null);

  // Initialize stream manager
  useEffect(() => {
    streamManagerRef.current = new TaskStreamManager(
      (event: ExecutionEvent) => {
        setEvents((prev) => {
          // Avoid duplicate event ids
          if (prev.some((e) => e.event_id === event.event_id)) return prev;
          return [...prev, event];
        });

        // Trigger Self-Healing Notification
        if (event.event_type === 'recovery.started') {
          setSelfHealingAlert(
            `Autonomous Recovery Triggered: Diagnosed ${event.payload.error_type}. Applying ${event.payload.strategy}.`
          );
          setTimeout(() => setSelfHealingAlert(null), 8000);
        }

        // Trigger Confetti on completion
        if (event.event_type === 'task.completed') {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#8B5CF6', '#22D3EE', '#22C55E'],
          });
          // Refresh task details to load final artifact
          const targetTaskId = event.task_id || event.payload?.task_id;
          if (targetTaskId) {
            loadTaskDetails(targetTaskId);
          }
        }
      },
      (status) => {
        setWsStatus(status);
      }
    );

    // Initial check: load most recent task or demo
    loadRecentTask();

    return () => {
      if (streamManagerRef.current) {
        streamManagerRef.current.disconnect();
      }
    };
  }, []);

  // When switching to deliverables, ensure latest artifact is fetched
  useEffect(() => {
    if (activeTab === 'deliverable' && activeTaskId) {
      loadTaskDetails(activeTaskId);
    }
  }, [activeTab, activeTaskId]);

  const loadRecentTask = async () => {
    try {
      const res = await api.getTasks(1);
      if (res.tasks && res.tasks.length > 0) {
        handleSelectTask(res.tasks[0].id);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const loadTaskDetails = async (taskId: string) => {
    try {
      const data = await api.getTaskDetails(taskId);
      setActiveTask(data.task);
      setEvents(data.events || []);
      if (data.artifact) {
        setArtifact(data.artifact);
      } else {
        const artRes = await api.getTaskArtifacts(taskId);
        if (artRes.artifacts && artRes.artifacts.length > 0) {
          setArtifact(artRes.artifacts[0]);
        } else {
          setArtifact(null);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSelectTask = (taskId: string) => {
    setActiveTaskId(taskId);
    setEvents([]);
    setArtifact(null);
    setSelectedAgentId(null);
    loadTaskDetails(taskId);

    if (streamManagerRef.current) {
      streamManagerRef.current.connect(taskId);
    }
  };

  const handleLaunchTask = (taskId: string) => {
    handleSelectTask(taskId);
    setActiveTab('graph');
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-[#0B0F19] text-[#F8FAFC] overflow-hidden">
      {/* Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        activeTask={activeTask}
        wsStatus={wsStatus}
        onOpenCreateModal={() => setIsCreateModalOpen(true)}
        eventsCount={events.length}
      />

      {/* One-Click Demo Scenarios Banner */}
      <DemoLauncherBanner onLaunchTask={handleLaunchTask} />

      {/* Self-Healing Toast Alert */}
      {selfHealingAlert && (
        <div className="bg-rose-950/90 border-b border-rose-700/80 px-4 py-2 flex items-center justify-between text-xs text-rose-200 animate-in slide-in-from-top duration-300">
          <div className="flex items-center gap-2">
            <span className="p-1 rounded bg-rose-600 text-white animate-pulse">
              <ShieldAlert className="w-3.5 h-3.5" />
            </span>
            <span className="font-semibold">{selfHealingAlert}</span>
          </div>
          <button
            onClick={() => setSelfHealingAlert(null)}
            className="text-rose-400 hover:text-white font-mono text-[10px]"
          >
            DISMISS
          </button>
        </div>
      )}

      {/* Main View Area */}
      <main className="flex-1 relative overflow-hidden">
        {/* TAB 1: Multi-Agent DAG Graph View */}
        {activeTab === 'graph' && (
          <div className="w-full h-full flex flex-col lg:flex-row overflow-hidden relative">
            {/* React Flow Graph Canvas */}
            <div
              className={`h-full transition-all duration-300 relative ${
                splitTerminal ? 'w-full lg:w-3/5 xl:w-2/3' : 'w-full'
              }`}
            >
              <WorkflowGraph
                events={events}
                activeAgentId={selectedAgentId || undefined}
                onSelectAgent={(aid) => setSelectedAgentId(aid)}
              />

              {/* Toggle Split Terminal Button */}
              <button
                onClick={() => setSplitTerminal(!splitTerminal)}
                className="absolute top-4 right-4 z-10 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#131A27]/90 border border-slate-800 text-slate-300 hover:text-white text-xs backdrop-blur-md transition-colors"
                title="Toggle Event Stream Panel"
              >
                {splitTerminal ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">
                  {splitTerminal ? 'Collapse Stream' : 'Live Stream'}
                </span>
              </button>
            </div>

            {/* Split Right Panel: Live Event Stream */}
            {splitTerminal && (
              <div className="hidden lg:block w-full lg:w-2/5 xl:w-1/3 h-full border-l border-slate-800/80 bg-[#0D131F]">
                <LiveEventStream events={events} />
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Full Live Event Stream */}
        {activeTab === 'stream' && (
          <div className="w-full h-full p-4">
            <LiveEventStream events={events} />
          </div>
        )}

        {/* TAB 3: Deliverables & Google Drive Doc */}
        {activeTab === 'deliverable' && (
          <div className="w-full h-full p-4">
            <DeliverableViewer
              artifact={artifact}
              task={activeTask}
              onRevisionRequested={handleLaunchTask}
            />
          </div>
        )}

        {/* TAB 4: MCP Tool Registry */}
        {activeTab === 'mcp' && (
          <div className="w-full h-full p-4">
            <MCPExplorer />
          </div>
        )}

        {/* TAB 5: Approvals Center */}
        {activeTab === 'approvals' && (
          <div className="w-full h-full p-4">
            <ApprovalCenter />
          </div>
        )}

        {/* TAB 6: Analytics Dashboard */}
        {activeTab === 'analytics' && (
          <div className="w-full h-full p-4">
            <AnalyticsDashboard />
          </div>
        )}
      </main>

      {/* Task Creation Modal */}
      <CreateTaskModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onTaskCreated={handleLaunchTask}
      />
    </div>
  );
};

export default App;
