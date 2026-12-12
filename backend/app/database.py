import sqlite3
import json
from datetime import datetime
from typing import Optional, Any
from app.config import settings

DB_PATH = "agentforge.db"

def get_connection():
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_connection()
    cursor = conn.cursor()
    
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS tasks (
        id TEXT PRIMARY KEY,
        objective TEXT NOT NULL,
        execution_mode TEXT NOT NULL,
        primary_model TEXT NOT NULL,
        secondary_model TEXT NOT NULL,
        status TEXT NOT NULL,
        inject_failure INTEGER DEFAULT 0,
        failure_type TEXT,
        session_id TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        plan_json TEXT,
        final_artifact_id TEXT
    );
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS executions (
        id TEXT PRIMARY KEY,
        task_id TEXT NOT NULL,
        attempt INTEGER DEFAULT 1,
        status TEXT NOT NULL,
        started_at TEXT NOT NULL,
        completed_at TEXT,
        duration_ms INTEGER DEFAULT 0,
        FOREIGN KEY (task_id) REFERENCES tasks (id)
    );
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS execution_events (
        event_id TEXT PRIMARY KEY,
        execution_id TEXT NOT NULL,
        task_id TEXT NOT NULL,
        sequence INTEGER NOT NULL,
        timestamp TEXT NOT NULL,
        event_type TEXT NOT NULL,
        agent_id TEXT,
        status TEXT NOT NULL,
        parent_event_id TEXT,
        payload_json TEXT NOT NULL
    );
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS tool_invocations (
        id TEXT PRIMARY KEY,
        task_id TEXT NOT NULL,
        execution_id TEXT NOT NULL,
        agent_id TEXT NOT NULL,
        tool_name TEXT NOT NULL,
        arguments_json TEXT NOT NULL,
        status TEXT NOT NULL,
        duration_ms INTEGER NOT NULL,
        response_json TEXT,
        error TEXT,
        is_mcp INTEGER DEFAULT 0,
        timestamp TEXT NOT NULL
    );
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS recovery_attempts (
        attempt_id TEXT PRIMARY KEY,
        execution_id TEXT NOT NULL,
        task_id TEXT NOT NULL,
        agent_id TEXT NOT NULL,
        error_type TEXT NOT NULL,
        failed_operation TEXT NOT NULL,
        original_attempt INTEGER NOT NULL,
        strategy TEXT NOT NULL,
        retry_count INTEGER NOT NULL,
        max_retries INTEGER NOT NULL,
        backoff_seconds REAL NOT NULL,
        time_spent_ms INTEGER NOT NULL,
        outcome TEXT NOT NULL,
        details TEXT NOT NULL,
        timestamp TEXT NOT NULL
    );
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS approvals (
        id TEXT PRIMARY KEY,
        task_id TEXT NOT NULL,
        execution_id TEXT NOT NULL,
        requesting_agent TEXT NOT NULL,
        action TEXT NOT NULL,
        target TEXT NOT NULL,
        parameters_json TEXT NOT NULL,
        expected_effect TEXT NOT NULL,
        risk_level TEXT NOT NULL,
        status TEXT NOT NULL,
        notes TEXT,
        created_at TEXT NOT NULL,
        resolved_at TEXT
    );
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS artifacts (
        id TEXT PRIMARY KEY,
        task_id TEXT NOT NULL,
        execution_id TEXT NOT NULL,
        title TEXT NOT NULL,
        artifact_type TEXT NOT NULL,
        content TEXT NOT NULL,
        metadata_json TEXT,
        drive_link TEXT,
        created_at TEXT NOT NULL
    );
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS integrations (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        integration_type TEXT NOT NULL,
        status TEXT NOT NULL,
        transport TEXT,
        tools_json TEXT,
        auth_status TEXT NOT NULL,
        last_check TEXT,
        metadata_json TEXT
    );
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS feedback (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        task_id TEXT NOT NULL,
        rating INTEGER,
        feedback_text TEXT,
        correction_prompt TEXT,
        action TEXT NOT NULL,
        created_at TEXT NOT NULL
    );
    """)

    conn.commit()
    conn.close()

# Helper queries
def insert_task(task_id: str, objective: str, mode: str, primary_model: str, secondary_model: str, inject_failure: bool, failure_type: str, session_id: Optional[str] = None):
    conn = get_connection()
    now = datetime.utcnow().isoformat() + "Z"
    conn.execute(
        "INSERT INTO tasks (id, objective, execution_mode, primary_model, secondary_model, status, inject_failure, failure_type, session_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        (task_id, objective, mode, primary_model, secondary_model, "queued", 1 if inject_failure else 0, failure_type, session_id, now, now)
    )
    conn.commit()
    conn.close()

def save_execution_event(event_dict: dict):
    conn = get_connection()
    conn.execute(
        """INSERT OR REPLACE INTO execution_events 
           (event_id, execution_id, task_id, sequence, timestamp, event_type, agent_id, status, parent_event_id, payload_json) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        (
            event_dict["event_id"],
            event_dict["execution_id"],
            event_dict["task_id"],
            event_dict["sequence"],
            event_dict["timestamp"],
            event_dict["event_type"],
            event_dict.get("agent_id"),
            event_dict["status"],
            event_dict.get("parent_event_id"),
            json.dumps(event_dict.get("payload", {}))
        )
    )
    conn.commit()
    conn.close()

def get_task_events(task_id: str):
    conn = get_connection()
    rows = conn.execute("SELECT * FROM execution_events WHERE task_id = ? ORDER BY sequence ASC", (task_id,)).fetchall()
    conn.close()
    result = []
    for r in rows:
        result.append({
            "event_id": r["event_id"],
            "execution_id": r["execution_id"],
            "task_id": r["task_id"],
            "sequence": r["sequence"],
            "timestamp": r["timestamp"],
            "event_type": r["event_type"],
            "agent_id": r["agent_id"],
            "status": r["status"],
            "parent_event_id": r["parent_event_id"],
            "payload": json.loads(r["payload_json"])
        })
    return result

def get_recent_tasks(limit: int = 20):
    conn = get_connection()
    rows = conn.execute("SELECT * FROM tasks ORDER BY created_at DESC LIMIT ?", (limit,)).fetchall()
    conn.close()
    return [dict(r) for r in rows]

init_db()
