import uuid
import asyncio
from datetime import datetime
from typing import Any, Callable
from fastapi import APIRouter, HTTPException, BackgroundTasks
from app.models.schemas import TaskCreateRequest, TaskFeedbackRequest
from app.database import (
    insert_task,
    get_recent_tasks,
    get_connection,
    get_task_events,
    save_execution_event
)
from app.orchestrator.orchestrator_agent import OrchestratorWorkflow

router = APIRouter(prefix="/api/tasks", tags=["Tasks"])

# In-memory active task orchestrators and websocket subscribers
active_workflows: dict[str, OrchestratorWorkflow] = {}
ws_connections: dict[str, list[Any]] = {}

async def broadcast_to_task_subscribers(task_id: str, event_data: dict):
    # Send to any connected WebSocket or SSE listeners
    listeners = ws_connections.get(task_id, [])
    for listener in listeners:
        try:
            await listener(event_data)
        except Exception:
            pass

@router.post("")
async def create_task(req: TaskCreateRequest, background_tasks: BackgroundTasks):
    task_id = f"task_{uuid.uuid4().hex[:8]}"
    insert_task(
        task_id=task_id,
        objective=req.objective,
        mode=req.execution_mode,
        primary_model=req.model_preference,
        secondary_model=req.secondary_model,
        inject_failure=req.inject_failure,
        failure_type=req.failure_type or "http_503_transient",
        session_id=req.session_id
    )

    # Initialize orchestrator workflow
    workflow = OrchestratorWorkflow(
        task_id=task_id,
        objective=req.objective,
        primary_model=req.model_preference,
        secondary_model=req.secondary_model,
        inject_failure=req.inject_failure,
        failure_type=req.failure_type or "http_503_transient",
        broadcaster=lambda evt: broadcast_to_task_subscribers(task_id, evt)
    )
    active_workflows[task_id] = workflow

    # Execute workflow in background
    background_tasks.add_task(workflow.run)

    return {
        "task_id": task_id,
        "status": "queued",
        "objective": req.objective,
        "mode": req.execution_mode,
        "inject_failure": req.inject_failure,
        "created_at": datetime.utcnow().isoformat() + "Z"
    }

@router.get("")
async def list_tasks(limit: int = 30):
    tasks = get_recent_tasks(limit)
    return {"tasks": tasks, "total": len(tasks)}

@router.get("/{task_id}")
async def get_task_details(task_id: str):
    conn = get_connection()
    task = conn.execute("SELECT * FROM tasks WHERE id = ?", (task_id,)).fetchone()
    if not task:
        conn.close()
        raise HTTPException(status_code=404, detail="Task not found")
    
    events = get_task_events(task_id)
    artifact = None
    if task["final_artifact_id"]:
        art_row = conn.execute("SELECT * FROM artifacts WHERE id = ?", (task["final_artifact_id"],)).fetchone()
        if art_row:
            artifact = dict(art_row)
            
    conn.close()
    return {
        "task": dict(task),
        "events_count": len(events),
        "events": events,
        "artifact": artifact
    }

@router.get("/{task_id}/events")
async def get_task_events_endpoint(task_id: str):
    events = get_task_events(task_id)
    return {"task_id": task_id, "events": events, "count": len(events)}

@router.get("/{task_id}/artifacts")
async def get_task_artifacts(task_id: str):
    conn = get_connection()
    rows = conn.execute("SELECT * FROM artifacts WHERE task_id = ?", (task_id,)).fetchall()
    conn.close()
    return {"artifacts": [dict(r) for r in rows]}

@router.post("/{task_id}/feedback")
async def submit_feedback(task_id: str, feedback: TaskFeedbackRequest, background_tasks: BackgroundTasks):
    conn = get_connection()
    now = datetime.utcnow().isoformat() + "Z"
    conn.execute(
        "INSERT INTO feedback (task_id, rating, feedback_text, correction_prompt, action, created_at) VALUES (?, ?, ?, ?, ?, ?)",
        (task_id, feedback.rating, feedback.feedback_text, feedback.correction_prompt, feedback.action, now)
    )
    conn.commit()
    conn.close()

    # If action is 'revise' with correction prompt, trigger follow-up execution
    if feedback.action == "revise" and feedback.correction_prompt:
        new_task_req = TaskCreateRequest(
            objective=f"Revision for task {task_id}: {feedback.correction_prompt}",
            session_id=task_id
        )
        return await create_task(new_task_req, background_tasks)

    return {"status": "success", "message": "Feedback recorded"}
