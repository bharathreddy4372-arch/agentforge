from pydantic import BaseModel, Field
from typing import Optional, Any, Literal
from datetime import datetime
import uuid

class TaskCreateRequest(BaseModel):
    objective: str
    execution_mode: Literal["automatic", "supervised", "manual"] = "automatic"
    model_preference: str = "gemini-2.5-pro"
    secondary_model: str = "gemini-2.5-flash"
    inject_failure: bool = False
    failure_type: Optional[str] = "http_503_transient"
    allowed_tools: list[str] = Field(default_factory=lambda: ["mcp_knowledge", "google_drive", "web_search", "rest_client"])
    session_id: Optional[str] = None

class TaskFeedbackRequest(BaseModel):
    rating: Optional[int] = None
    feedback_text: Optional[str] = None
    correction_prompt: Optional[str] = None
    action: Literal["approve", "revise", "reject"] = "approve"

class ApprovalDecisionRequest(BaseModel):
    decision: Literal["approved", "rejected", "edited"]
    edited_parameters: Optional[dict[str, Any]] = None
    notes: Optional[str] = None

class PlanStep(BaseModel):
    task_id: str
    description: str
    assigned_agent: str
    required_tools: list[str] = Field(default_factory=list)
    dependencies: list[str] = Field(default_factory=list)
    expected_output: str
    success_criteria: str
    risk_classification: Literal["LOW", "MEDIUM", "HIGH", "CRITICAL"] = "LOW"
    status: Literal["pending", "running", "completed", "failed", "skipped"] = "pending"

class ExecutionPlan(BaseModel):
    plan_id: str
    objective: str
    steps: list[PlanStep] = Field(default_factory=list)
    created_at: str
    approved: bool = True

class AgentState(BaseModel):
    id: str
    name: str
    role: str
    model: str
    status: Literal[
        "idle", "queued", "running", "waiting_for_tool",
        "waiting_for_approval", "completed", "failed", "recovering", "cancelled"
    ] = "idle"
    current_task: Optional[str] = None
    active_tool: Optional[str] = None
    start_time: Optional[str] = None
    duration_ms: int = 0
    input_summary: Optional[str] = None
    output_summary: Optional[str] = None
    validation_result: Optional[Literal["PASS", "FAIL", "NEEDS_REVIEW"]] = None
    error_details: Optional[dict[str, Any]] = None
    history_events: list[str] = Field(default_factory=list)
    position: dict[str, int] = Field(default_factory=dict)

class ExecutionEvent(BaseModel):
    event_id: str = Field(default_factory=lambda: f"evt_{uuid.uuid4().hex[:8]}")
    execution_id: str
    task_id: str
    sequence: int
    timestamp: str = Field(default_factory=lambda: datetime.utcnow().isoformat() + "Z")
    event_type: Literal[
        "task.created", "plan.generated", "agent.started", "agent.completed",
        "agent.failed", "agent.handoff", "tool.started", "tool.completed",
        "tool.failed", "approval.requested", "approval.resolved",
        "recovery.started", "recovery.completed", "validation.completed",
        "task.completed", "task.cancelled", "session.message"
    ]
    agent_id: Optional[str] = None
    status: str = "running"
    parent_event_id: Optional[str] = None
    payload: dict[str, Any] = Field(default_factory=dict)

class ToolInvocationRecord(BaseModel):
    id: str = Field(default_factory=lambda: f"tool_{uuid.uuid4().hex[:8]}")
    agent_id: str
    tool_name: str
    arguments: dict[str, Any]
    status: Literal["running", "success", "error", "recovered"]
    duration_ms: int
    response: Optional[Any] = None
    error: Optional[str] = None
    is_mcp: bool = False
    timestamp: str = Field(default_factory=lambda: datetime.utcnow().isoformat() + "Z")

class RecoveryAttemptRecord(BaseModel):
    attempt_id: str = Field(default_factory=lambda: f"rec_{uuid.uuid4().hex[:8]}")
    execution_id: str
    agent_id: str
    error_type: str
    failed_operation: str
    original_attempt: int
    strategy: str
    retry_count: int
    max_retries: int
    backoff_seconds: float
    time_spent_ms: int
    outcome: Literal["IN_PROGRESS", "RECOVERED", "ESCALATED_TO_HUMAN", "FAILED"]
    details: str
    timestamp: str = Field(default_factory=lambda: datetime.utcnow().isoformat() + "Z")

class ApprovalRecord(BaseModel):
    id: str = Field(default_factory=lambda: f"appr_{uuid.uuid4().hex[:8]}")
    task_id: str
    execution_id: str
    requesting_agent: str
    action: str
    target: str
    parameters: dict[str, Any]
    expected_effect: str
    risk_level: Literal["LOW", "MEDIUM", "HIGH", "CRITICAL"]
    status: Literal["PENDING", "APPROVED", "REJECTED", "EDITED"] = "PENDING"
    notes: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.utcnow().isoformat() + "Z")
    resolved_at: Optional[str] = None

class ArtifactRecord(BaseModel):
    id: str = Field(default_factory=lambda: f"art_{uuid.uuid4().hex[:8]}")
    task_id: str
    execution_id: str
    title: str
    artifact_type: Literal["report_markdown", "report_json", "google_drive_doc", "code", "table"]
    content: str
    metadata: dict[str, Any] = Field(default_factory=dict)
    drive_link: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.utcnow().isoformat() + "Z")
