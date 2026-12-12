from fastapi import APIRouter
from typing import Any

router = APIRouter(prefix="/api/agents", tags=["Agents"])

REGISTERED_AGENTS = [
    {
        "id": "orchestrator_agent",
        "name": "Orchestrator Agent",
        "role": "Master Workflow Orchestrator",
        "model": "gemini-2.5-pro",
        "description": "Interprets user requests, manages sub-agent delegation, handles state transitions and deliveries.",
        "tools": ["adk_sequential_runner", "adk_event_callback"],
        "status": "idle",
        "success_rate": 0.99,
        "total_executions": 142
    },
    {
        "id": "planner_agent",
        "name": "Planner Agent",
        "role": "Task Decomposition & Dependency Mapping",
        "model": "gemini-2.5-pro",
        "description": "Decomposes complex objectives into acyclic step plans with tool requirements and risk classifications.",
        "tools": ["adk_plan_generator", "dependency_graph_analyzer"],
        "status": "idle",
        "success_rate": 0.98,
        "total_executions": 139
    },
    {
        "id": "research_agent",
        "name": "Research Agent",
        "role": "Information Retrieval & Evidence Extraction",
        "model": "gemini-2.5-pro",
        "description": "Retrieves verified external sources, synthesizes evidence, and provides confidence scoring.",
        "tools": ["research_search_tool", "citation_extractor"],
        "status": "idle",
        "success_rate": 0.97,
        "total_executions": 154
    },
    {
        "id": "execution_agent",
        "name": "Execution Agent",
        "role": "External Tool & Protocol Execution",
        "model": "gemini-2.5-flash",
        "description": "Executes REST APIs, queries Model Context Protocol (MCP) servers, and interfaces with Google services.",
        "tools": ["mcp_fetch_structured_records", "rest_client", "cloud_metrics_sync"],
        "status": "idle",
        "success_rate": 0.96,
        "total_executions": 210
    },
    {
        "id": "validation_agent",
        "name": "Validation Agent",
        "role": "Quality Assurance & Acceptance Criteria Verification",
        "model": "gemini-2.5-pro",
        "description": "Performs 6-dimensional validation checks ensuring accuracy, consistency, and completeness before delivery.",
        "tools": ["validation_rule_engine", "schema_validator"],
        "status": "idle",
        "success_rate": 1.0,
        "total_executions": 138
    },
    {
        "id": "recovery_agent",
        "name": "Recovery Agent (Self-Healing)",
        "role": "Autonomous Fault Diagnosis & Bounded Recovery",
        "model": "gemini-2.5-flash",
        "description": "Diagnoses transient failures (HTTP 503, rate limits, timeouts), applies exponential backoff and tool rerouting.",
        "tools": ["exponential_backoff_engine", "model_fallback_router"],
        "status": "idle",
        "success_rate": 0.94,
        "total_executions": 46
    },
    {
        "id": "reporter_agent",
        "name": "Reporter Agent",
        "role": "Synthesis & Google Product Export",
        "model": "gemini-2.5-pro",
        "description": "Consolidates verified outputs into production Markdown reports and uploads deliverables to Google Drive.",
        "tools": ["google_drive_uploader", "markdown_generator"],
        "status": "idle",
        "success_rate": 0.99,
        "total_executions": 135
    }
]

@router.get("")
async def list_agents():
    return {"agents": REGISTERED_AGENTS, "total": len(REGISTERED_AGENTS)}

@router.get("/{agent_id}")
async def get_agent(agent_id: str):
    for agent in REGISTERED_AGENTS:
        if agent["id"] == agent_id:
            return agent
    return {"error": "Agent not found"}
