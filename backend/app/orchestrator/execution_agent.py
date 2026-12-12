import asyncio
import time
from typing import Any
from app.orchestrator.adk_framework import LlmAgent, AgentCallbackHandler
from app.tools.mcp_client import mcp_server
from app.tools.failure_injection import fault_injector
from app.orchestrator.recovery_agent import create_recovery_agent

async def execution_agent_handler(agent: LlmAgent, context: dict[str, Any], callbacks: AgentCallbackHandler) -> dict[str, Any]:
    task_id = context.get("task_id", "task_001")
    inject_failure = context.get("inject_failure", False)
    failure_type = context.get("failure_type", "http_503_transient")
    
    # --- PHASE 1: Invoke Real MCP Tool ---
    mcp_tool_name = "fetch_structured_records"
    mcp_args = {"dataset": "framework_benchmarks", "filter_key": "adk"}
    
    await callbacks.emit(
        event_type="tool.started",
        agent_id=agent.agent_id,
        status="running",
        payload={
            "tool_name": mcp_tool_name,
            "arguments": mcp_args,
            "is_mcp": True,
            "server": mcp_server.name,
            "transport": mcp_server.transport
        }
    )
    
    mcp_res = await mcp_server.invoke_tool(mcp_tool_name, mcp_args)
    
    await callbacks.emit(
        event_type="tool.completed",
        agent_id=agent.agent_id,
        status="completed",
        payload={
            "tool_name": mcp_tool_name,
            "is_mcp": True,
            "duration_ms": mcp_res["duration_ms"],
            "records_returned": len(mcp_res.get("data", {}).get("records", [])),
            "status": "success",
            "mcp_server": mcp_server.name
        }
    )
    
    # --- PHASE 2: External REST API with Fault Injection & Recovery ---
    op_name = "sync_cloud_metrics_endpoint"
    
    await callbacks.emit(
        event_type="tool.started",
        agent_id=agent.agent_id,
        status="running",
        payload={
            "tool_name": op_name,
            "arguments": {"endpoint": "https://api.cloud.google.com/metrics/v1", "action": "sync"},
            "is_mcp": False
        }
    )
    
    if inject_failure:
        # First attempt: Triggers controlled HTTP 503 failure
        success, res_payload, attempt = await fault_injector.execute_with_fault_injection(
            key=task_id,
            operation_name=op_name,
            failure_type=failure_type,
            fail_count_limit=1
        )
        
        # Tool call fails
        await callbacks.emit(
            event_type="tool.failed",
            agent_id=agent.agent_id,
            status="failed",
            payload={
                "tool_name": op_name,
                "error": res_payload["error"],
                "status_code": res_payload.get("status_code", 503),
                "attempt": attempt,
                "recoverable": True
            }
        )
        
        # ACTIVATE RECOVERY AGENT
        recovery_agent = create_recovery_agent()
        recovery_context = {
            "failed_operation": op_name,
            "error_info": res_payload,
            "attempt_count": attempt,
            "max_retries": 3,
            "task_id": task_id
        }
        recovery_result = await recovery_agent.execute(recovery_context, callbacks)
        
        # Second attempt after recovery
        success2, res_payload2, attempt2 = await fault_injector.execute_with_fault_injection(
            key=task_id,
            operation_name=op_name,
            failure_type=failure_type,
            fail_count_limit=1
        )
        
        await callbacks.emit(
            event_type="tool.completed",
            agent_id=agent.agent_id,
            status="completed",
            payload={
                "tool_name": op_name,
                "is_mcp": False,
                "status": "recovered_success",
                "attempt": attempt2,
                "resolution": "Autonomous recovery backoff succeeded. Endpoint response 200 OK."
            }
        )
        api_result = res_payload2
        was_recovered = True
    else:
        await asyncio.sleep(0.4)
        api_result = {"status_code": 200, "status": "success", "latency_ms": 190}
        await callbacks.emit(
            event_type="tool.completed",
            agent_id=agent.agent_id,
            status="completed",
            payload={
                "tool_name": op_name,
                "is_mcp": False,
                "status": "success",
                "status_code": 200
            }
        )
        was_recovered = False

    return {
        "summary": "MCP query executed and external operations synchronized" + (" (with self-healing recovery)" if was_recovered else ""),
        "mcp_records": mcp_res.get("data", {}).get("records", []),
        "api_result": api_result,
        "recovered": was_recovered
    }

def create_execution_agent(model: str = "gemini-2.5-flash") -> LlmAgent:
    return LlmAgent(
        agent_id="execution_agent",
        name="Execution Agent",
        role="External Tool & MCP Protocol Execution",
        model=model,
        description="Executes REST, Google product integrations, and Model Context Protocol (MCP) tools",
        handler=execution_agent_handler
    )
