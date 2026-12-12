import React, { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { 
  Bot, 
  Sparkles, 
  Compass, 
  Terminal, 
  CheckCircle2, 
  ShieldAlert, 
  FileText, 
  Layers, 
  Activity,
  Cpu,
  Clock
} from 'lucide-react';

export interface AgentNodeData {
  id: string;
  label: string;
  role: string;
  model: string;
  status: 'idle' | 'running' | 'recovering' | 'completed' | 'failed';
  currentTool?: string;
  durationMs?: number;
  outputSummary?: string;
  isSelfHealingTarget?: boolean;
}

const roleIcons: Record<string, React.ReactNode> = {
  orchestrator_agent: <Layers className="w-4 h-4 text-purple-400" />,
  planner_agent: <Compass className="w-4 h-4 text-cyan-400" />,
  research_agent: <Sparkles className="w-4 h-4 text-blue-400" />,
  execution_agent: <Terminal className="w-4 h-4 text-amber-400" />,
  recovery_agent: <ShieldAlert className="w-4 h-4 text-rose-400" />,
  validation_agent: <CheckCircle2 className="w-4 h-4 text-emerald-400" />,
  reporter_agent: <FileText className="w-4 h-4 text-indigo-400" />,
};

export const AgentNode = memo(({ data, selected }: NodeProps) => {
  const nodeData = data as unknown as AgentNodeData;
  const { id, label, role, model, status, currentTool, durationMs, outputSummary, isSelfHealingTarget } = nodeData;

  const getStatusColor = () => {
    switch (status) {
      case 'running':
        return 'border-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.4)] animate-pulse';
      case 'recovering':
        return 'border-rose-400 shadow-[0_0_25px_rgba(244,63,94,0.5)] animate-bounce';
      case 'completed':
        return 'border-emerald-500/80 shadow-[0_0_15px_rgba(16,185,129,0.2)]';
      case 'failed':
        return 'border-red-500 shadow-[0_0_20px_rgba(239,68,68,0.4)]';
      default:
        return 'border-slate-800 hover:border-slate-700';
    }
  };

  const getStatusBadge = () => {
    switch (status) {
      case 'running':
        return (
          <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wider bg-cyan-950/80 text-cyan-300 border border-cyan-800">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
            EXECUTING
          </span>
        );
      case 'recovering':
        return (
          <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wider bg-rose-950/90 text-rose-300 border border-rose-700 animate-pulse">
            <ShieldAlert className="w-2.5 h-2.5 text-rose-400" />
            SELF-HEALING
          </span>
        );
      case 'completed':
        return (
          <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wider bg-emerald-950/80 text-emerald-300 border border-emerald-800">
            <CheckCircle2 className="w-2.5 h-2.5 text-emerald-400" />
            VERIFIED
          </span>
        );
      case 'failed':
        return (
          <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wider bg-red-950/80 text-red-300 border border-red-800">
            FAILED
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-medium tracking-wider bg-slate-900 text-slate-400 border border-slate-800">
            STANDBY
          </span>
        );
    }
  };

  return (
    <div
      className={`relative w-72 rounded-xl bg-[#111726]/95 border-2 backdrop-blur-md transition-all duration-300 p-3.5 ${getStatusColor()} ${
        selected ? 'ring-2 ring-purple-500 ring-offset-2 ring-offset-[#0B0F19]' : ''
      }`}
    >
      {/* Handles */}
      <Handle
        type="target"
        position={Position.Top}
        className="!w-3 !h-3 !bg-purple-500 !border-2 !border-[#0B0F19] transition-transform hover:scale-125"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        className="!w-3 !h-3 !bg-cyan-500 !border-2 !border-[#0B0F19] transition-transform hover:scale-125"
      />

      {/* Side Handles for Recovery Loop */}
      <Handle
        type="source"
        position={Position.Right}
        id="right"
        className="!w-2.5 !h-2.5 !bg-rose-500 !border-2 !border-[#0B0F19]"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="left"
        className="!w-2.5 !h-2.5 !bg-amber-500 !border-2 !border-[#0B0F19]"
      />

      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-slate-800/80 border border-slate-700/60">
            {roleIcons[id] || <Bot className="w-4 h-4 text-purple-400" />}
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-100 tracking-tight leading-none">
              {label}
            </h4>
            <span className="text-[10px] text-slate-400 font-mono">
              ADK Agent
            </span>
          </div>
        </div>
        {getStatusBadge()}
      </div>

      {/* Role description */}
      <p className="text-[11px] text-slate-300 mb-2.5 leading-snug line-clamp-1">
        {role}
      </p>

      {/* Model & Latency Telemetry */}
      <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 py-1.5 px-2 rounded-md bg-slate-900/80 border border-slate-800/80 mb-2">
        <div className="flex items-center gap-1.5">
          <Cpu className="w-3 h-3 text-purple-400" />
          <span className="text-purple-300 font-semibold">{model}</span>
        </div>
        {durationMs ? (
          <div className="flex items-center gap-1 text-slate-400">
            <Clock className="w-2.5 h-2.5" />
            <span>{durationMs}ms</span>
          </div>
        ) : (
          <span className="text-slate-500">Google ADK</span>
        )}
      </div>

      {/* Dynamic Active Tool or Output Summary */}
      {status === 'running' && currentTool && (
        <div className="mt-1 flex items-center gap-1.5 px-2 py-1 rounded bg-cyan-950/60 border border-cyan-800/60 text-[10px] font-mono text-cyan-300 animate-pulse">
          <Terminal className="w-3 h-3 text-cyan-400" />
          <span className="truncate">Tool: {currentTool}</span>
        </div>
      )}

      {status === 'recovering' && (
        <div className="mt-1 flex items-center gap-1.5 px-2 py-1 rounded bg-rose-950/70 border border-rose-800/60 text-[10px] font-mono text-rose-300">
          <Activity className="w-3 h-3 text-rose-400 animate-spin" />
          <span className="truncate">Mitigating HTTP 503 Backoff...</span>
        </div>
      )}

      {status === 'completed' && outputSummary && (
        <div className="mt-1 px-2 py-1 rounded bg-emerald-950/40 border border-emerald-900/50 text-[10px] text-emerald-300 line-clamp-1">
          ✓ {outputSummary}
        </div>
      )}

      {isSelfHealingTarget && (
        <div className="absolute -top-2 -right-2 px-1.5 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider bg-rose-600 text-white shadow-lg border border-rose-400">
          Fault Ready
        </div>
      )}
    </div>
  );
});

AgentNode.displayName = 'AgentNode';
