export type ExecutionMode = 'automatic' | 'supervised' | 'manual';

export interface PlanStep {
  task_id: string;
  description: string;
  assigned_agent: string;
  required_tools: string[];
  dependencies: string[];
  expected_output: string;
  success_criteria: string;
  risk_classification: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: 'pending' | 'running' | 'completed' | 'failed' | 'skipped';
}

export interface ExecutionPlan {
  plan_id: string;
  objective: string;
  steps: PlanStep[];
  created_at: string;
  approved: boolean;
}

export interface AgentInfo {
  id: string;
  name: string;
  role: string;
  model: string;
  description: string;
  tools: string[];
  status: 'idle' | 'running' | 'waiting_for_tool' | 'recovering' | 'completed' | 'failed';
  success_rate: number;
  total_executions: number;
  current_action?: string;
  active_tool?: string;
  duration_ms?: number;
}

export type EventType =
  | 'task.created'
  | 'plan.generated'
  | 'agent.started'
  | 'agent.completed'
  | 'agent.failed'
  | 'agent.handoff'
  | 'tool.started'
  | 'tool.completed'
  | 'tool.failed'
  | 'approval.requested'
  | 'approval.resolved'
  | 'recovery.started'
  | 'recovery.completed'
  | 'validation.completed'
  | 'task.completed'
  | 'task.cancelled'
  | 'session.message';

export interface ExecutionEvent {
  event_id: string;
  execution_id: string;
  task_id: string;
  sequence: number;
  timestamp: string;
  event_type: EventType;
  agent_id?: string;
  status: string;
  parent_event_id?: string;
  payload: Record<string, any>;
}

export interface TaskRecord {
  id: string;
  objective: string;
  execution_mode: string;
  primary_model: string;
  secondary_model: string;
  status: 'queued' | 'running' | 'completed' | 'failed';
  inject_failure: number;
  failure_type?: string;
  session_id?: string;
  created_at: string;
  updated_at: string;
  plan_json?: string;
  final_artifact_id?: string;
}

export interface ArtifactRecord {
  id: string;
  task_id: string;
  execution_id: string;
  title: string;
  artifact_type: string;
  content: string;
  metadata_json?: string;
  drive_link?: string;
  created_at: string;
}

export interface ApprovalRecord {
  id: string;
  task_id: string;
  execution_id: string;
  requesting_agent: string;
  action: string;
  target: string;
  parameters_json: string;
  expected_effect: string;
  risk_level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'EDITED';
  notes?: string;
  created_at: string;
  resolved_at?: string;
}

export interface DemoConfig {
  id: string;
  title: string;
  description: string;
  badge: string;
  objective: string;
  execution_mode: 'automatic' | 'supervised';
  model_preference: string;
  secondary_model: string;
  inject_failure: boolean;
  failure_type: string;
}

export interface MCPServerInfo {
  name: string;
  status: string;
  transport: string;
  auth_status: string;
  tool_count: number;
  last_check: string;
  last_invocation?: any;
  tools: {
    name: string;
    description: string;
    input_schema: any;
    permissions: string;
  }[];
}

export interface AnalyticsData {
  summary: {
    total_executions: number;
    successful_executions: number;
    failed_executions: number;
    recovered_executions: number;
    success_rate: number;
    average_duration_sec: number;
    total_tool_calls: number;
    mcp_invocations: number;
    google_drive_uploads: number;
    estimated_cost_usd: number;
  };
  agent_workload: {
    agent: string;
    tasks: number;
    avg_latency_ms: number;
  }[];
  recovery_distribution: {
    category: string;
    count: number;
    success_rate: number;
  }[];
}
