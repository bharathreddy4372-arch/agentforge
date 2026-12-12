import asyncio
import time
import uuid
import json
from datetime import datetime
from typing import Callable, Any, Optional
from app.database import save_execution_event
from app.models.schemas import ExecutionEvent

class AgentCallbackHandler:
    """
    Standard ADK Event Callback Handler.
    Emits granular lifecycle events for every agent state transition and tool operation.
    """
    def __init__(self, task_id: str, execution_id: str, event_broadcaster: Optional[Callable] = None):
        self.task_id = task_id
        self.execution_id = execution_id
        self.broadcaster = event_broadcaster
        self.sequence = 0

    async def emit(self, event_type: str, agent_id: Optional[str], status: str, payload: dict[str, Any], parent_event_id: Optional[str] = None) -> ExecutionEvent:
        self.sequence += 1
        event = ExecutionEvent(
            event_id=f"evt_{uuid.uuid4().hex[:8]}",
            execution_id=self.execution_id,
            task_id=self.task_id,
            sequence=self.sequence,
            timestamp=datetime.utcnow().isoformat() + "Z",
            event_type=event_type,
            agent_id=agent_id,
            status=status,
            parent_event_id=parent_event_id,
            payload=payload
        )
        
        # Save to SQLite database
        save_execution_event(event.dict())
        
        # Broadcast via WebSocket / SSE to connected frontend
        if self.broadcaster:
            await self.broadcaster(event.dict())
            
        return event

class BaseADKAgent:
    """
    Base Google ADK Agent representation.
    """
    def __init__(self, agent_id: str, name: str, role: str, model: str, description: str):
        self.agent_id = agent_id
        self.name = name
        self.role = role
        self.model = model
        self.description = description
        self.tools: list[Any] = []

    def add_tool(self, tool: Any):
        self.tools.append(tool)

    async def execute(self, context: dict[str, Any], callbacks: AgentCallbackHandler) -> dict[str, Any]:
        raise NotImplementedError

class LlmAgent(BaseADKAgent):
    """
    Google ADK LlmAgent
    Specialized agent using specified LLM model with tool support and structured outputs.
    """
    def __init__(self, agent_id: str, name: str, role: str, model: str, description: str, handler: Callable):
        super().__init__(agent_id, name, role, model, description)
        self.handler = handler

    async def execute(self, context: dict[str, Any], callbacks: AgentCallbackHandler) -> dict[str, Any]:
        start_time = time.time()
        await callbacks.emit(
            event_type="agent.started",
            agent_id=self.agent_id,
            status="running",
            payload={
                "task": context.get("current_task", self.description),
                "model": self.model,
                "role": self.role,
                "inputs": context
            }
        )
        
        try:
            result = await self.handler(self, context, callbacks)
            duration_ms = int((time.time() - start_time) * 1000)
            await callbacks.emit(
                event_type="agent.completed",
                agent_id=self.agent_id,
                status="completed",
                payload={
                    "duration_ms": duration_ms,
                    "output_summary": result.get("summary", "Task successfully completed"),
                    "output": result
                }
            )
            return result
        except Exception as e:
            duration_ms = int((time.time() - start_time) * 1000)
            await callbacks.emit(
                event_type="agent.failed",
                agent_id=self.agent_id,
                status="failed",
                payload={
                    "duration_ms": duration_ms,
                    "error": str(e),
                    "model": self.model
                }
            )
            raise e

class SequentialAgent(BaseADKAgent):
    """
    Google ADK SequentialAgent
    Executes a linear sequence of ADK sub-agents, orchestrating data handoffs between them.
    """
    def __init__(self, agent_id: str, name: str, sub_agents: list[BaseADKAgent]):
        super().__init__(agent_id, name, "Sequential Orchestrator", "gemini-2.5-pro", "Executes subagents sequentially")
        self.sub_agents = sub_agents

    async def execute(self, context: dict[str, Any], callbacks: AgentCallbackHandler) -> dict[str, Any]:
        current_context = context.copy()
        
        for i, agent in enumerate(self.sub_agents):
            # Record handoff if there is a previous agent
            if i > 0:
                prev_agent = self.sub_agents[i - 1]
                await callbacks.emit(
                    event_type="agent.handoff",
                    agent_id=agent.agent_id,
                    status="running",
                    payload={
                        "source_agent": prev_agent.agent_id,
                        "destination_agent": agent.agent_id,
                        "task_identifier": current_context.get("task_id", "task_001"),
                        "handoff_summary": f"Transferring {prev_agent.name} outputs to {agent.name}",
                        "data_schema": "application/json",
                        "timestamp": datetime.utcnow().isoformat() + "Z"
                    }
                )
                await asyncio.sleep(0.3)
            
            output = await agent.execute(current_context, callbacks)
            current_context[f"{agent.agent_id}_output"] = output
            current_context["last_output"] = output

        return current_context

class ParallelAgent(BaseADKAgent):
    """
    Google ADK ParallelAgent
    Executes independent subtasks concurrently across multiple agents.
    """
    def __init__(self, agent_id: str, name: str, sub_agents: list[BaseADKAgent]):
        super().__init__(agent_id, name, "Parallel Coordinator", "gemini-2.5-flash", "Executes subagents in parallel")
        self.sub_agents = sub_agents

    async def execute(self, context: dict[str, Any], callbacks: AgentCallbackHandler) -> dict[str, Any]:
        tasks = [agent.execute(context, callbacks) for agent in self.sub_agents]
        results = await asyncio.gather(*tasks, return_exceptions=False)
        merged = {}
        for agent, res in zip(self.sub_agents, results):
            merged[f"{agent.agent_id}_output"] = res
        return merged

class LoopAgent(BaseADKAgent):
    """
    Google ADK LoopAgent
    Runs bounded iterative refinement until exit condition or max iterations reached.
    """
    def __init__(self, agent_id: str, name: str, agent: BaseADKAgent, max_iterations: int = 3, exit_condition: Optional[Callable] = None):
        super().__init__(agent_id, name, "Iterative Loop Agent", "gemini-2.5-pro", "Runs iterative refinement")
        self.agent = agent
        self.max_iterations = max_iterations
        self.exit_condition = exit_condition

    async def execute(self, context: dict[str, Any], callbacks: AgentCallbackHandler) -> dict[str, Any]:
        iteration = 0
        current_context = context.copy()
        
        while iteration < self.max_iterations:
            iteration += 1
            current_context["loop_iteration"] = iteration
            res = await self.agent.execute(current_context, callbacks)
            current_context["last_loop_result"] = res
            
            if self.exit_condition and self.exit_condition(res):
                break
                
        return current_context

class ADKRunner:
    """
    Google ADK Runner
    Manages session lifecycle, active agent executions, and callback dispatches.
    """
    def __init__(self):
        self.sessions: dict[str, dict[str, Any]] = {}

    def get_or_create_session(self, session_id: str) -> dict[str, Any]:
        if session_id not in self.sessions:
            self.sessions[session_id] = {
                "created_at": datetime.utcnow().isoformat() + "Z",
                "history": [],
                "active_context": {}
            }
        return self.sessions[session_id]
