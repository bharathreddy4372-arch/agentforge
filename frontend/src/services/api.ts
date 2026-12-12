import { TaskRecord, ExecutionEvent, DemoConfig, MCPServerInfo, ApprovalRecord, AnalyticsData, AgentInfo } from '../types';

const API_BASE = '/api';

export const api = {
  // Tasks
  async createTask(data: {
    objective: string;
    execution_mode?: string;
    model_preference?: string;
    secondary_model?: string;
    inject_failure?: boolean;
    failure_type?: string;
    allowed_tools?: string[];
  }): Promise<{ task_id: string; status: string; objective: string }> {
    const res = await fetch(`${API_BASE}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(`Failed to create task: ${res.statusText}`);
    return res.json();
  },

  async getTasks(limit = 30): Promise<{ tasks: TaskRecord[]; total: number }> {
    const res = await fetch(`${API_BASE}/tasks?limit=${limit}`);
    if (!res.ok) throw new Error(`Failed to fetch tasks: ${res.statusText}`);
    return res.json();
  },

  async getTaskDetails(taskId: string): Promise<{
    task: TaskRecord;
    events_count: number;
    events: ExecutionEvent[];
    artifact?: any;
  }> {
    const res = await fetch(`${API_BASE}/tasks/${taskId}`);
    if (!res.ok) throw new Error(`Failed to fetch task ${taskId}`);
    return res.json();
  },

  async getTaskEvents(taskId: string): Promise<{ task_id: string; events: ExecutionEvent[]; count: number }> {
    const res = await fetch(`${API_BASE}/tasks/${taskId}/events`);
    if (!res.ok) throw new Error(`Failed to fetch events for ${taskId}`);
    return res.json();
  },

  async getTaskArtifacts(taskId: string): Promise<{ artifacts: any[] }> {
    const res = await fetch(`${API_BASE}/tasks/${taskId}/artifacts`);
    if (!res.ok) throw new Error(`Failed to fetch artifacts for ${taskId}`);
    return res.json();
  },

  async submitFeedback(taskId: string, feedback: {
    rating?: number;
    feedback_text?: string;
    correction_prompt?: string;
    action: 'approve' | 'revise' | 'reject';
  }): Promise<any> {
    const res = await fetch(`${API_BASE}/tasks/${taskId}/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(feedback),
    });
    if (!res.ok) throw new Error(`Failed to submit feedback`);
    return res.json();
  },

  // Agents
  async getAgents(): Promise<{ agents: AgentInfo[]; total: number }> {
    const res = await fetch(`${API_BASE}/agents`);
    if (!res.ok) throw new Error('Failed to fetch agents');
    return res.json();
  },

  // Demos
  async getDemos(): Promise<{ demos: DemoConfig[] }> {
    const res = await fetch(`${API_BASE}/demos`);
    if (!res.ok) throw new Error('Failed to fetch demo templates');
    return res.json();
  },

  async launchDemo(demoId: string): Promise<{ task_id: string; status: string }> {
    const res = await fetch(`${API_BASE}/demos/launch/${demoId}`, {
      method: 'POST',
    });
    if (!res.ok) throw new Error(`Failed to launch demo ${demoId}`);
    return res.json();
  },

  // MCP Integrations
  async getMCPServers(): Promise<{ servers: MCPServerInfo[] }> {
    const res = await fetch(`${API_BASE}/integrations/mcp`);
    if (!res.ok) throw new Error('Failed to fetch MCP servers');
    return res.json();
  },

  async testMCPTool(tool_name: string, args: Record<string, any>): Promise<any> {
    const res = await fetch(`${API_BASE}/integrations/mcp/test-tool`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tool_name, arguments: args }),
    });
    if (!res.ok) throw new Error(`Failed to test tool ${tool_name}`);
    return res.json();
  },

  // Approvals
  async getApprovals(status = 'ALL'): Promise<{ approvals: ApprovalRecord[] }> {
    const res = await fetch(`${API_BASE}/approvals?status=${status}`);
    if (!res.ok) throw new Error('Failed to fetch approvals');
    return res.json();
  },

  async handleApprovalDecision(approvalId: string, decision: 'approved' | 'rejected' | 'edited', notes?: string, editedParams?: any): Promise<any> {
    const res = await fetch(`${API_BASE}/approvals/${approvalId}/decision`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ decision, notes, edited_parameters: editedParams }),
    });
    if (!res.ok) throw new Error('Failed to resolve approval');
    return res.json();
  },

  // Analytics
  async getAnalytics(): Promise<AnalyticsData> {
    const res = await fetch(`${API_BASE}/analytics`);
    if (!res.ok) throw new Error('Failed to fetch analytics');
    return res.json();
  },

  // Health
  async getHealth(): Promise<any> {
    const res = await fetch(`${API_BASE}/health`);
    if (!res.ok) throw new Error('Failed to fetch health');
    return res.json();
  },
};

/**
 * Real-time Task WebSocket / SSE Connection Manager
 */
export class TaskStreamManager {
  private ws: WebSocket | null = null;
  private sse: EventSource | null = null;
  private taskId: string | null = null;
  private onEventCallback: (event: ExecutionEvent) => void;
  private onStatusCallback: (status: 'connected' | 'connecting' | 'disconnected') => void;
  private pingInterval: any = null;

  constructor(
    onEvent: (event: ExecutionEvent) => void,
    onStatus: (status: 'connected' | 'connecting' | 'disconnected') => void
  ) {
    this.onEventCallback = onEvent;
    this.onStatusCallback = onStatus;
  }

  connect(taskId: string) {
    this.disconnect();
    this.taskId = taskId;
    this.onStatusCallback('connecting');

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws/tasks/${taskId}`;

    try {
      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        this.onStatusCallback('connected');
        // Keep alive ping
        this.pingInterval = setInterval(() => {
          if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify({ type: 'ping' }));
          }
        }, 15000);
      };

      this.ws.onmessage = (msgEvent) => {
        try {
          const parsed = JSON.parse(msgEvent.data);
          if (parsed.event_id && parsed.event_type) {
            this.onEventCallback(parsed as ExecutionEvent);
          }
        } catch (e) {
          // ignore non-json pongs
        }
      };

      this.ws.onerror = () => {
        // Fallback to SSE
        this.startSSEFallback(taskId);
      };

      this.ws.onclose = () => {
        this.onStatusCallback('disconnected');
        if (this.pingInterval) clearInterval(this.pingInterval);
      };
    } catch (e) {
      this.startSSEFallback(taskId);
    }
  }

  private startSSEFallback(taskId: string) {
    if (this.sse) this.sse.close();
    try {
      this.sse = new EventSource(`${API_BASE}/tasks/${taskId}/stream`);
      this.onStatusCallback('connected');

      this.sse.onmessage = (e) => {
        try {
          const parsed = JSON.parse(e.data);
          this.onEventCallback(parsed as ExecutionEvent);
        } catch (err) {
          // ignore
        }
      };

      this.sse.onerror = () => {
        this.onStatusCallback('disconnected');
      };
    } catch (err) {
      this.onStatusCallback('disconnected');
    }
  }

  disconnect() {
    if (this.pingInterval) clearInterval(this.pingInterval);
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    if (this.sse) {
      this.sse.close();
      this.sse = null;
    }
    this.taskId = null;
    this.onStatusCallback('disconnected');
  }
}
