import asyncio
import time
import uuid
from typing import Any, Callable, Optional
from datetime import datetime
from app.orchestrator.adk_framework import (
    SequentialAgent,
    AgentCallbackHandler,
    ADKRunner
)
from app.orchestrator.planner_agent import create_planner_agent
from app.orchestrator.research_agent import create_research_agent
from app.orchestrator.execution_agent import create_execution_agent
from app.orchestrator.validation_agent import create_validation_agent
from app.orchestrator.reporter_agent import create_reporter_agent
from app.database import get_connection

class OrchestratorWorkflow:
    """
    Primary Google ADK Multi-Agent Orchestrator.
    Composes Planner, Research, Execution, Validation, and Reporter agents
    into a sequential ADK workflow with live event callbacks and handoff signals.
    """
    def __init__(self, task_id: str, objective: str, primary_model: str, secondary_model: str, inject_failure: bool, failure_type: str, broadcaster: Optional[Callable] = None):
        self.task_id = task_id
        self.objective = objective
        self.primary_model = primary_model
        self.secondary_model = secondary_model
        self.inject_failure = inject_failure
        self.failure_type = failure_type
        self.broadcaster = broadcaster
        self.execution_id = f"exec_{uuid.uuid4().hex[:8]}"

    async def run(self) -> dict[str, Any]:
        callbacks = AgentCallbackHandler(
            task_id=self.task_id,
            execution_id=self.execution_id,
            event_broadcaster=self.broadcaster
        )
        
        # 1. Emit task.created
        await callbacks.emit(
            event_type="task.created",
            agent_id="orchestrator_agent",
            status="running",
            payload={
                "task_id": self.task_id,
                "execution_id": self.execution_id,
                "objective": self.objective,
                "primary_model": self.primary_model,
                "secondary_model": self.secondary_model,
                "inject_failure": self.inject_failure,
                "failure_type": self.failure_type
            }
        )

        # 2. Record execution attempt in DB
        conn = get_connection()
        conn.execute(
            "INSERT INTO executions (id, task_id, attempt, status, started_at) VALUES (?, ?, ?, ?, ?)",
            (self.execution_id, self.task_id, 1, "running", datetime.utcnow().isoformat() + "Z")
        )
        conn.commit()
        conn.close()

        # 3. Instantiate specialized ADK agents
        planner = create_planner_agent(model=self.primary_model)
        researcher = create_research_agent(model=self.primary_model)
        executor = create_execution_agent(model=self.secondary_model)
        validator = create_validation_agent(model=self.primary_model)
        reporter = create_reporter_agent(model=self.primary_model)

        # 4. Compose agents using ADK SequentialAgent
        orchestrator_pipeline = SequentialAgent(
            agent_id="orchestrator_agent",
            name="ADK Orchestrator Workflow",
            sub_agents=[planner, researcher, executor, validator, reporter]
        )

        initial_context = {
            "task_id": self.task_id,
            "objective": self.objective,
            "inject_failure": self.inject_failure,
            "failure_type": self.failure_type,
            "primary_model": self.primary_model,
            "secondary_model": self.secondary_model
        }

        # 5. Execute ADK workflow
        start_time = time.time()
        final_context = await orchestrator_pipeline.execute(initial_context, callbacks)
        total_duration_ms = int((time.time() - start_time) * 1000)

        # 6. Update execution record in DB
        conn = get_connection()
        conn.execute(
            "UPDATE executions SET status = 'completed', completed_at = ?, duration_ms = ? WHERE id = ?",
            (datetime.utcnow().isoformat() + "Z", total_duration_ms, self.execution_id)
        )
        conn.commit()
        conn.close()

        return {
            "execution_id": self.execution_id,
            "task_id": self.task_id,
            "status": "completed",
            "duration_ms": total_duration_ms,
            "final_context": final_context
        }
