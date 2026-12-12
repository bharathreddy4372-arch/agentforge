import asyncio
import time
from typing import Any
from app.orchestrator.adk_framework import LlmAgent, AgentCallbackHandler
from app.models.schemas import ExecutionPlan, PlanStep

async def planner_agent_handler(agent: LlmAgent, context: dict[str, Any], callbacks: AgentCallbackHandler) -> dict[str, Any]:
    objective = context.get("objective", "Research AI frameworks, execute MCP query, validate, and report")
    task_id = context.get("task_id", "task_001")
    inject_failure = context.get("inject_failure", False)
    
    await asyncio.sleep(0.8) # Simulate ADK reasoning and dependency resolution
    
    steps = [
        PlanStep(
            task_id="step_1_plan",
            description="Analyze objective and decompose into deterministic multi-agent workflow",
            assigned_agent="planner_agent",
            required_tools=["adk_plan_generator"],
            dependencies=[],
            expected_output="Structured Execution Plan with risk ratings",
            success_criteria="All dependencies acyclic, tools allowlisted",
            risk_classification="LOW",
            status="completed"
        ),
        PlanStep(
            task_id="step_2_research",
            description="Collect verifiable evidence and benchmark citations on AI frameworks",
            assigned_agent="research_agent",
            required_tools=["research_search_tool"],
            dependencies=["step_1_plan"],
            expected_output="Curated technical evidence items with confidence scores",
            success_criteria="Confidence >= 0.90, sources attributed",
            risk_classification="LOW",
            status="pending"
        ),
        PlanStep(
            task_id="step_3_execute",
            description="Query MCP knowledge server and test API operational endpoint",
            assigned_agent="execution_agent",
            required_tools=["mcp_fetch_structured_records", "rest_client"],
            dependencies=["step_2_research"],
            expected_output="Validated operational records from MCP and external endpoints",
            success_criteria="HTTP 200 or successful bounded self-healing recovery",
            risk_classification="HIGH" if inject_failure else "MEDIUM",
            status="pending"
        ),
        PlanStep(
            task_id="step_4_validate",
            description="Perform 6-dimension deterministic and model validation against acceptance criteria",
            assigned_agent="validation_agent",
            required_tools=["validation_rule_engine"],
            dependencies=["step_3_execute"],
            expected_output="Structured PASS / FAIL evaluation certificate",
            success_criteria="All 6 validation dimensions satisfy thresholds",
            risk_classification="LOW",
            status="pending"
        ),
        PlanStep(
            task_id="step_5_report",
            description="Generate executive synthesis report, save to connected Google Drive, and export artifacts",
            assigned_agent="reporter_agent",
            required_tools=["google_drive_uploader", "markdown_generator"],
            dependencies=["step_4_validate"],
            expected_output="Production Markdown report and Google Drive document link",
            success_criteria="Artifact created with human-in-the-loop authorization",
            risk_classification="MEDIUM",
            status="pending"
        )
    ]
    
    plan = ExecutionPlan(
        plan_id=f"plan_{task_id}",
        objective=objective,
        steps=steps,
        created_at=time.strftime("%Y-%m-%dT%H:%M:%SZ"),
        approved=True
    )
    
    # Emit plan.generated event
    await callbacks.emit(
        event_type="plan.generated",
        agent_id=agent.agent_id,
        status="completed",
        payload={
            "plan_id": plan.plan_id,
            "total_steps": len(steps),
            "estimated_duration_sec": 8.5,
            "steps": [s.dict() for s in steps],
            "risk_profile": "Standard Multi-Agent Workflow"
        }
    )
    
    return {
        "summary": f"Generated 5-step execution plan for '{objective[:50]}...'",
        "plan": plan.dict(),
        "total_steps": len(steps)
    }

def create_planner_agent(model: str = "gemini-2.5-pro") -> LlmAgent:
    return LlmAgent(
        agent_id="planner_agent",
        name="Planner Agent",
        role="Task Decomposition & Workflow Sequencing",
        model=model,
        description="Converts user objectives into structured, dependency-aware plans",
        handler=planner_agent_handler
    )
