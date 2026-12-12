from fastapi import APIRouter, HTTPException
from datetime import datetime
from app.models.schemas import ApprovalDecisionRequest
from app.database import get_connection

router = APIRouter(prefix="/api/approvals", tags=["Approvals"])

@router.get("")
async def list_approvals(status: str = "ALL"):
    conn = get_connection()
    if status == "ALL":
        rows = conn.execute("SELECT * FROM approvals ORDER BY created_at DESC").fetchall()
    else:
        rows = conn.execute("SELECT * FROM approvals WHERE status = ? ORDER BY created_at DESC", (status,)).fetchall()
    conn.close()
    return {"approvals": [dict(r) for r in rows]}

@router.post("/{approval_id}/decision")
async def handle_approval_decision(approval_id: str, req: ApprovalDecisionRequest):
    conn = get_connection()
    row = conn.execute("SELECT * FROM approvals WHERE id = ?", (approval_id,)).fetchone()
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="Approval request not found")
        
    now = datetime.utcnow().isoformat() + "Z"
    new_status = req.decision.upper()
    conn.execute(
        "UPDATE approvals SET status = ?, notes = ?, resolved_at = ? WHERE id = ?",
        (new_status, req.notes or "Decision recorded by user", now, approval_id)
    )
    conn.commit()
    conn.close()
    return {
        "approval_id": approval_id,
        "decision": new_status,
        "resolved_at": now
    }
