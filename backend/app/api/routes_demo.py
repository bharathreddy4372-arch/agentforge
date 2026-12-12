from fastapi import APIRouter, BackgroundTasks
from app.models.schemas import TaskCreateRequest
from app.api.routes_tasks import create_task

router = APIRouter(prefix="/api/demos", tags=["Demo Templates"])

DEMO_CONFIGS = {
    "demo_a": {
        "id": "demo_a",
        "title": "Demo A — Research & Report Automation",
        "description": "Autonomous research on modern AI frameworks, evidence synthesis, 6-dimension validation, and Google Drive deliverable sync.",
        "badge": "Multi-Agent & Drive",
        "objective": "Research three recent AI development frameworks (Google ADK, LangGraph, CrewAI), compare capabilities, validate evidence, and publish report to Google Drive.",
        "execution_mode": "automatic",
        "model_preference": "gemini-2.5-pro",
        "secondary_model": "gemini-2.5-flash",
        "inject_failure": False,
        "failure_type": "none"
    },
    "demo_b": {
        "id": "demo_b",
        "title": "Demo B — Model Context Protocol (MCP) Tool Automation",
        "description": "Real MCP tool discovery, JSON-RPC communication, structured schema inspection, and verified records extraction.",
        "badge": "MCP Protocol",
        "objective": "Connect to knowledge-mcp-server via JSON-RPC, discover registered tool schemas, query multi-agent benchmark records, and validate data integrity.",
        "execution_mode": "automatic",
        "model_preference": "gemini-2.5-pro",
        "secondary_model": "gemini-2.5-flash",
        "inject_failure": False,
        "failure_type": "none"
    },
    "demo_c": {
        "id": "demo_c",
        "title": "Demo C — Self-Healing & Fault Recovery Engine",
        "description": "Simulates transient HTTP 503 service outage. Triggers Recovery Agent, autonomous exponential backoff, retry budget, and verified resolution.",
        "badge": "Self-Healing P0",
        "objective": "Execute external cloud synchronization with controlled HTTP 503 transient failure injection. Verify autonomous error classification, exponential backoff, and recovery.",
        "execution_mode": "automatic",
        "model_preference": "gemini-2.5-pro",
        "secondary_model": "gemini-2.5-flash",
        "inject_failure": True,
        "failure_type": "http_503_transient"
    },
    "demo_d": {
        "id": "demo_d",
        "title": "Demo D — Multi-Model Heterogeneous Routing",
        "description": "Demonstrates heterogeneous multi-model delegation. Heavy reasoning on Gemini 2.5 Pro; high-throughput tool calling on Gemini 2.5 Flash.",
        "badge": "Multi-Model",
        "objective": "Execute heterogeneous agent routing: Planner & Validation use Gemini 2.5 Pro for deep reasoning; Execution & Recovery use Gemini 2.5 Flash for rapid tool latency.",
        "execution_mode": "automatic",
        "model_preference": "gemini-2.5-pro",
        "secondary_model": "gemini-2.5-flash",
        "inject_failure": False,
        "failure_type": "none"
    }
}

@router.get("")
async def get_demo_templates():
    return {"demos": list(DEMO_CONFIGS.values())}

@router.post("/launch/{demo_id}")
async def launch_demo_template(demo_id: str, background_tasks: BackgroundTasks):
    if demo_id not in DEMO_CONFIGS:
        return {"error": "Demo not found"}
        
    cfg = DEMO_CONFIGS[demo_id]
    req = TaskCreateRequest(
        objective=cfg["objective"],
        execution_mode=cfg["execution_mode"],
        model_preference=cfg["model_preference"],
        secondary_model=cfg["secondary_model"],
        inject_failure=cfg["inject_failure"],
        failure_type=cfg["failure_type"]
    )
    return await create_task(req, background_tasks)
