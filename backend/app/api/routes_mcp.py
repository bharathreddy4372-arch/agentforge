from fastapi import APIRouter
from pydantic import BaseModel
from typing import Any, Optional
from app.tools.mcp_client import mcp_server

router = APIRouter(prefix="/api/integrations/mcp", tags=["MCP Integrations"])

class ToolTestRequest(BaseModel):
    tool_name: str
    arguments: dict[str, Any]

@router.get("")
async def get_mcp_servers():
    return {
        "servers": [
            {
                "name": mcp_server.name,
                "status": mcp_server.status,
                "transport": mcp_server.transport,
                "auth_status": mcp_server.auth_status,
                "tool_count": len(mcp_server.tools),
                "last_check": mcp_server.last_check,
                "last_invocation": mcp_server.last_invocation,
                "tools": mcp_server.list_tools()
            }
        ]
    }

@router.post("/test-tool")
async def test_tool_invocation(req: ToolTestRequest):
    result = await mcp_server.invoke_tool(req.tool_name, req.arguments)
    return result
