import React, { useMemo } from 'react';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  BackgroundVariant,
  Node,
  Edge,
  MarkerType
} from '@xyflow/react';
import { AgentNode, AgentNodeData } from './AgentNode';
import { ExecutionEvent } from '../../types';

interface WorkflowGraphProps {
  events: ExecutionEvent[];
  activeAgentId?: string;
  onSelectAgent?: (agentId: string) => void;
}

const nodeTypes = {
  agentNode: AgentNode,
};

export const WorkflowGraph: React.FC<WorkflowGraphProps> = ({ events, onSelectAgent }) => {
  // Compute real-time state for each node from the event history
  const agentStates = useMemo(() => {
    const states: Record<string, Partial<AgentNodeData>> = {
      orchestrator_agent: { status: 'idle' },
      planner_agent: { status: 'idle' },
      research_agent: { status: 'idle' },
      execution_agent: { status: 'idle' },
      recovery_agent: { status: 'idle' },
      validation_agent: { status: 'idle' },
      reporter_agent: { status: 'idle' },
    };

    let activeAgent: string | null = null;

    for (const evt of events) {
      const aid = evt.agent_id;
      if (!aid || !states[aid]) continue;

      if (evt.event_type === 'agent.started') {
        states[aid].status = 'running';
        activeAgent = aid;
      } else if (evt.event_type === 'tool.started') {
        states[aid].currentTool = evt.payload.tool_name;
      } else if (evt.event_type === 'tool.completed') {
        states[aid].currentTool = undefined;
      } else if (evt.event_type === 'tool.failed') {
        states[aid].status = 'recovering';
      } else if (evt.event_type === 'recovery.started') {
        states['recovery_agent'].status = 'recovering';
        states['recovery_agent'].currentTool = 'exponential_backoff';
      } else if (evt.event_type === 'recovery.completed') {
        states['recovery_agent'].status = 'completed';
        states['recovery_agent'].durationMs = evt.payload.duration_ms;
        states['recovery_agent'].outputSummary = evt.payload.resolution_summary;
        states['execution_agent'].status = 'running';
      } else if (evt.event_type === 'agent.completed') {
        states[aid].status = 'completed';
        states[aid].durationMs = evt.payload.duration_ms;
        states[aid].outputSummary = evt.payload.output_summary;
        if (activeAgent === aid) activeAgent = null;
      } else if (evt.event_type === 'validation.completed') {
        states['validation_agent'].status = 'completed';
        states['validation_agent'].outputSummary = `Score: ${(evt.payload.overall_score * 100).toFixed(0)}% (6/6 dimensions verified)`;
      } else if (evt.event_type === 'task.completed') {
        // Mark all active ones as completed
        Object.keys(states).forEach((key) => {
          if (states[key].status === 'running') {
            states[key].status = 'completed';
          }
        });
      }
    }

    return states;
  }, [events]);

  // Construct Flow Nodes
  const nodes: Node[] = useMemo(() => {
    return [
      {
        id: 'orchestrator_agent',
        type: 'agentNode',
        position: { x: 340, y: 30 },
        data: {
          id: 'orchestrator_agent',
          label: 'Orchestrator Agent',
          role: 'Master ADK Workflow Orchestrator',
          model: 'Gemini 2.5 Pro',
          status: agentStates.orchestrator_agent?.status || 'idle',
          currentTool: agentStates.orchestrator_agent?.currentTool,
          durationMs: agentStates.orchestrator_agent?.durationMs,
          outputSummary: agentStates.orchestrator_agent?.outputSummary,
        },
      },
      {
        id: 'planner_agent',
        type: 'agentNode',
        position: { x: 340, y: 190 },
        data: {
          id: 'planner_agent',
          label: 'Planner Agent',
          role: 'Task Decomposition & Step Ordering',
          model: 'Gemini 2.5 Pro',
          status: agentStates.planner_agent?.status || 'idle',
          currentTool: agentStates.planner_agent?.currentTool,
          durationMs: agentStates.planner_agent?.durationMs,
          outputSummary: agentStates.planner_agent?.outputSummary,
        },
      },
      {
        id: 'research_agent',
        type: 'agentNode',
        position: { x: 340, y: 350 },
        data: {
          id: 'research_agent',
          label: 'Research Agent',
          role: 'Evidence Extraction & Web Search',
          model: 'Gemini 2.5 Pro',
          status: agentStates.research_agent?.status || 'idle',
          currentTool: agentStates.research_agent?.currentTool,
          durationMs: agentStates.research_agent?.durationMs,
          outputSummary: agentStates.research_agent?.outputSummary,
        },
      },
      {
        id: 'execution_agent',
        type: 'agentNode',
        position: { x: 340, y: 510 },
        data: {
          id: 'execution_agent',
          label: 'Execution Agent',
          role: 'MCP Protocol & Cloud API Sync',
          model: 'Gemini 2.5 Flash',
          status: agentStates.execution_agent?.status || 'idle',
          currentTool: agentStates.execution_agent?.currentTool,
          durationMs: agentStates.execution_agent?.durationMs,
          outputSummary: agentStates.execution_agent?.outputSummary,
          isSelfHealingTarget: true,
        },
      },
      {
        id: 'recovery_agent',
        type: 'agentNode',
        position: { x: 740, y: 510 },
        data: {
          id: 'recovery_agent',
          label: 'Recovery Agent (Self-Healing)',
          role: 'Fault Diagnosis & Exponential Backoff',
          model: 'Gemini 2.5 Flash',
          status: agentStates.recovery_agent?.status || 'idle',
          currentTool: agentStates.recovery_agent?.currentTool,
          durationMs: agentStates.recovery_agent?.durationMs,
          outputSummary: agentStates.recovery_agent?.outputSummary,
        },
      },
      {
        id: 'validation_agent',
        type: 'agentNode',
        position: { x: 340, y: 670 },
        data: {
          id: 'validation_agent',
          label: 'Validation Agent',
          role: '6-Dimension Acceptance Verification',
          model: 'Gemini 2.5 Pro',
          status: agentStates.validation_agent?.status || 'idle',
          currentTool: agentStates.validation_agent?.currentTool,
          durationMs: agentStates.validation_agent?.durationMs,
          outputSummary: agentStates.validation_agent?.outputSummary,
        },
      },
      {
        id: 'reporter_agent',
        type: 'agentNode',
        position: { x: 340, y: 830 },
        data: {
          id: 'reporter_agent',
          label: 'Reporter Agent',
          role: 'Synthesis & Google Drive Deliverable Sync',
          model: 'Gemini 2.5 Pro',
          status: agentStates.reporter_agent?.status || 'idle',
          currentTool: agentStates.reporter_agent?.currentTool,
          durationMs: agentStates.reporter_agent?.durationMs,
          outputSummary: agentStates.reporter_agent?.outputSummary,
        },
      },
    ];
  }, [agentStates]);

  // Construct Flow Edges
  const edges: Edge[] = useMemo(() => {
    const isExecutionActive = agentStates.execution_agent?.status === 'running';
    const isRecoveryActive = agentStates.recovery_agent?.status === 'recovering';
    const isRecoveryDone = agentStates.recovery_agent?.status === 'completed';

    return [
      {
        id: 'e-orch-plan',
        source: 'orchestrator_agent',
        target: 'planner_agent',
        animated: agentStates.planner_agent?.status === 'running',
        style: {
          stroke: agentStates.planner_agent?.status === 'running' ? '#22D3EE' : '#64748B',
          strokeWidth: 2,
        },
        markerEnd: { type: MarkerType.ArrowClosed, color: '#64748B' },
      },
      {
        id: 'e-plan-res',
        source: 'planner_agent',
        target: 'research_agent',
        animated: agentStates.research_agent?.status === 'running',
        style: {
          stroke: agentStates.research_agent?.status === 'running' ? '#22D3EE' : '#64748B',
          strokeWidth: 2,
        },
        markerEnd: { type: MarkerType.ArrowClosed, color: '#64748B' },
      },
      {
        id: 'e-res-exec',
        source: 'research_agent',
        target: 'execution_agent',
        animated: isExecutionActive,
        style: {
          stroke: isExecutionActive ? '#22D3EE' : '#64748B',
          strokeWidth: 2,
        },
        markerEnd: { type: MarkerType.ArrowClosed, color: '#64748B' },
      },
      // Self-Healing Fault Loop Out
      {
        id: 'e-exec-rec',
        source: 'execution_agent',
        sourceHandle: 'right',
        target: 'recovery_agent',
        targetHandle: 'left',
        animated: isRecoveryActive,
        label: isRecoveryActive ? '⚡ 503 Fault Injected' : 'Fault Recovery Route',
        labelStyle: { fill: '#F43F5E', fontSize: 10, fontWeight: 700 },
        labelBgStyle: { fill: '#1E1B4B', fillOpacity: 0.8 },
        style: {
          stroke: isRecoveryActive ? '#F43F5E' : '#475569',
          strokeWidth: isRecoveryActive ? 3 : 1.5,
          strokeDasharray: '4 4',
        },
        markerEnd: { type: MarkerType.ArrowClosed, color: isRecoveryActive ? '#F43F5E' : '#475569' },
      },
      // Self-Healing Fault Loop In
      {
        id: 'e-rec-exec',
        source: 'recovery_agent',
        sourceHandle: 'left',
        target: 'execution_agent',
        targetHandle: 'right',
        animated: isRecoveryDone && isExecutionActive,
        label: isRecoveryDone ? '✅ Backoff Succeeded' : undefined,
        labelStyle: { fill: '#10B981', fontSize: 10, fontWeight: 700 },
        labelBgStyle: { fill: '#064E3B', fillOpacity: 0.8 },
        style: {
          stroke: isRecoveryDone ? '#10B981' : '#334155',
          strokeWidth: 2,
          strokeDasharray: '4 4',
        },
        markerEnd: { type: MarkerType.ArrowClosed, color: isRecoveryDone ? '#10B981' : '#334155' },
      },
      {
        id: 'e-exec-val',
        source: 'execution_agent',
        target: 'validation_agent',
        animated: agentStates.validation_agent?.status === 'running',
        style: {
          stroke: agentStates.validation_agent?.status === 'running' ? '#22D3EE' : '#64748B',
          strokeWidth: 2,
        },
        markerEnd: { type: MarkerType.ArrowClosed, color: '#64748B' },
      },
      {
        id: 'e-val-rep',
        source: 'validation_agent',
        target: 'reporter_agent',
        animated: agentStates.reporter_agent?.status === 'running',
        style: {
          stroke: agentStates.reporter_agent?.status === 'running' ? '#22D3EE' : '#64748B',
          strokeWidth: 2,
        },
        markerEnd: { type: MarkerType.ArrowClosed, color: '#64748B' },
      },
    ];
  }, [agentStates]);

  return (
    <div className="w-full h-full relative bg-[#0B0F19]">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        onNodeClick={(_, node) => onSelectAgent && onSelectAgent(node.id)}
        minZoom={0.4}
        maxZoom={1.5}
      >
        <Background variant={BackgroundVariant.Dots} gap={24} size={1.5} color="#1E293B" />
        <Controls position="bottom-right" showInteractive={false} />
        <MiniMap
          nodeColor={(n) => {
            const data = n.data as unknown as AgentNodeData;
            if (data?.status === 'running') return '#22D3EE';
            if (data?.status === 'recovering') return '#F43F5E';
            if (data?.status === 'completed') return '#10B981';
            return '#334155';
          }}
          maskColor="rgba(11, 15, 25, 0.75)"
          position="bottom-left"
          className="!w-32 !h-24 !m-4"
        />
      </ReactFlow>

      {/* Legend Badge */}
      <div className="absolute top-4 left-4 z-10 flex items-center gap-3 px-3 py-1.5 rounded-lg bg-[#131A27]/90 border border-slate-800 text-[11px] backdrop-blur-md">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
          <span className="text-slate-300 font-medium">Executing</span>
        </div>
        <div className="w-px h-3 bg-slate-700" />
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
          <span className="text-rose-300 font-medium">Self-Healing Loop</span>
        </div>
        <div className="w-px h-3 bg-slate-700" />
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span className="text-emerald-300 font-medium">Verified PASS</span>
        </div>
      </div>
    </div>
  );
};
