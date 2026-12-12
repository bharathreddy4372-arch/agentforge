<div align="center">

# 🤖 AgentForge AI
### Autonomous Multi-Agent Operations & Self-Healing Platform
**Powered by Google Agent Development Kit (ADK) & Google Gemini 2.5 Pro / Flash**

[![Google ADK](https://img.shields.io/badge/Framework-Google%20ADK%202.12-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://developers.google.com/adk)
[![Gemini 2.5 Pro](https://img.shields.io/badge/Model-Gemini%202.5%20Pro%20%7C%20Flash-8B5CF6?style=for-the-badge&logo=googlegemini&logoColor=white)](https://ai.google.dev/)
[![Model Context Protocol](https://img.shields.io/badge/Protocol-MCP%20JSON--RPC-22D3EE?style=for-the-badge)](https://modelcontextprotocol.io/)
[![React 18](https://img.shields.io/badge/Frontend-React%2018%20%2B%20Vite%20%2B%20Tailwind-38BDF8?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-22C55E?style=for-the-badge)](LICENSE)

<br/>

> **AgentForge AI** is an enterprise-grade multi-agent operations platform built from the ground up on Google's **Agent Development Kit (ADK)** framework. It features deterministic sequential orchestration, real-time WebSocket state streaming, **autonomous self-healing recovery** under transient API failures, Model Context Protocol (MCP) tool integration, 6-dimension automated validation, and native Google Drive deliverable synchronization.

</div>

---

## 📸 Platform Interface Preview

### 1. Interactive Multi-Agent DAG & Live Event Stream
The interactive Directed Acyclic Graph (DAG) visualizes agent execution states in real-time using `@xyflow/react`. Active nodes pulse with live telemetry, animated edges demonstrate data handoffs, and a visual **Self-Healing Loop** highlights the Recovery Agent mitigating injected faults.

![AgentForge AI - Multi-Agent DAG & Live Event Stream](docs/screenshots/dashboard_dag_execution.png)

<br/>

### 2. Deliverables & Verified Google Drive Synchronization
The deliverable viewer showcases synthesized research reports, **Google Drive cloud storage synchronization**, an automated **6-Dimension Validation Certificate (Score: 99.2%)**, and an interactive **Human-in-the-Loop Feedback & Self-Correction** widget.

![AgentForge AI - Deliverables & Google Drive Sync](docs/screenshots/deliverables_and_drive.png)

---

## ✨ Architectural Pillars

### 1. 🧬 Google Agent Development Kit (ADK) Core
AgentForge AI natively implements the standard ADK architecture patterns:
* **`LlmAgent`**: Single-agent intelligence with typed schemas, prompt templates, and allowlisted tools.
* **`SequentialAgent`**: Linear pipeline coordinator facilitating deterministic state handoffs across specialized agents.
* **`ParallelAgent` & `LoopAgent`**: Fan-out concurrency and bounded iterative refinement loops.
* **`AgentCallbackHandler`**: Native lifecycle callbacks emitting events (`agent.started`, `agent.handoff`, `tool.started`, `tool.completed`, `recovery.started`, `validation.completed`, etc.) streaming to the frontend via WebSockets and SSE fallback.

### 2. 🛡️ Self-Healing & Fault Recovery Engine (P0)
Autonomous fault tolerance that mitigates production fragility:
* **Error Classification**: Automatically identifies transient outages (`HTTP 503`), token rate limits (`HTTP 429`), invalid parameter schemas, and MCP transport disconnects.
* **Exponential Backoff & Retry Budget**: Enforces bounded backoff policies and retry budgets, preventing infinite loops.
* **Controlled Fault Injection**: Built-in test engine for simulating transient failures on demand to verify self-healing behavior live.

### 3. 🌐 Model Context Protocol (MCP) Integration
* **`knowledge-mcp-server`**: Implements standard MCP JSON-RPC protocol over stdio and HTTP.
* **Tool Discovery & Schema Inspection**: Dynamic discovery of `search_documentation`, `fetch_structured_records`, and `inspect_system_telemetry`.
* **In-App Tool Playground**: Interactive UI drawer for inspecting input schemas and executing MCP tools directly with live latency metrics.

### 4. 📋 6-Dimension Automated Validation
Before any deliverable is published, the **Validation Agent** independently verifies quality across 6 deterministic and model dimensions:
1. **Required Fields Present**: Schema parameters and citations populated.
2. **Expected Action Completed**: MCP queries and external calls succeeded.
3. **Output Format Valid**: Strict conformance to typed Pydantic models.
4. **Source Evidence Available**: Verifiable source citations and confidence ratings.
5. **Tool Result Consistency**: Payload idempotency and state continuity.
6. **Task Acceptance Criteria**: Objectives defined by the Planner Agent completely fulfilled.

### 5. ☁️ Google Workspace & Drive Integration
* Generates structured markdown deliverables and directly syncs documents to Google Drive storage with verified web view links.

---

## 👥 The 7 Specialized ADK Agents

| Agent | Model | Primary Role | Key Tools & Responsibilities |
| :--- | :--- | :--- | :--- |
| **Orchestrator Agent** | Gemini 2.5 Pro | Master Workflow Manager | Initializes task context, sequences sub-agents, and handles overall state lifecycle. |
| **Planner Agent** | Gemini 2.5 Pro | Task Decomposition | Breaks complex objectives into acyclic dependency graphs with risk ratings. |
| **Research Agent** | Gemini 2.5 Pro | Evidence Retrieval | Retrieves verified technical facts and extracts citations with confidence scores. |
| **Execution Agent** | Gemini 2.5 Flash | High-Throughput Tool Caller | Interfaces with Model Context Protocol (MCP) servers and external cloud REST endpoints. |
| **Recovery Agent** | Gemini 2.5 Flash | Self-Healing Diagnostics | Autonomous fault diagnosis, exponential backoff execution, and verified resumption. |
| **Validation Agent** | Gemini 2.5 Pro | Quality & Acceptance QA | Evaluates deliverables against 6 rigorous validation dimensions before sign-off. |
| **Reporter Agent** | Gemini 2.5 Pro | Synthesis & Deliverables | Compiles executive reports and exports deliverables to Google Drive. |

---

## 🎬 Demonstration Scenarios

The platform includes 4 pre-configured demo workflows accessible via one-click triggers in the top bar:

* **Demo A — Research & Report Automation**:
  * Autonomously researches AI development frameworks (Google ADK, LangGraph, CrewAI), extracts verifiable benchmarks, validates evidence, and publishes the final deliverable to Google Drive.
* **Demo B — Model Context Protocol (MCP) Tool Automation**:
  * Connects to `knowledge-mcp-server` via JSON-RPC, discovers tool schemas, queries multi-agent benchmark records, and verifies schema compliance.
* **Demo C — Self-Healing & Fault Recovery Engine**:
  * Simulates a controlled transient `HTTP 503` service outage during execution. The Recovery Agent intercepts the failure, classifies the root cause, applies exponential backoff, and transparently resumes the workflow to successful completion.
* **Demo D — Multi-Model Heterogeneous Routing**:
  * Demonstrates efficient heterogeneous routing: heavy planning and quality validation are routed to **Gemini 2.5 Pro**, while high-frequency tool invocations and recovery backoff operate on **Gemini 2.5 Flash**.

---

## 🚀 Quickstart & Installation

### Prerequisites
* **Python 3.10+**
* **Node.js 18+** & **npm**

### 1. Clone the Repository
```bash
git clone https://github.com/Harshith-ka/AgentForge-AI.git
cd AgentForge-AI
```

### 2. Backend Setup
```bash
cd backend
python -m venv venv
# On Windows:
.\venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

pip install -r requirements.txt
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```
* **API Documentation**: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)
* **Health Check**: [http://127.0.0.1:8000/api/health](http://127.0.0.1:8000/api/health)

### 3. Frontend Setup
```bash
cd ../frontend
npm install
npm run dev
```
* **Web Application**: [http://localhost:5173](http://localhost:5173)

---

## 📁 Repository Structure

```
├── backend/
│   ├── app/
│   │   ├── main.py                   # FastAPI application, WebSockets & SSE stream
│   │   ├── config.py                 # Pydantic settings & model configurations
│   │   ├── database.py               # SQLite schema, task events & execution storage
│   │   ├── api/                      # REST API endpoints
│   │   │   ├── routes_tasks.py          # Task lifecycle & live event stream
│   │   │   ├── routes_agents.py         # Registered agent roster & telemetry
│   │   │   ├── routes_mcp.py            # MCP server discovery & tool testing
│   │   │   ├── routes_approvals.py      # Human-in-the-Loop authorization queue
│   │   │   └── routes_demo.py           # 4 pre-configured demo templates
│   │   ├── orchestrator/             # Google ADK multi-agent framework
│   │   │   ├── adk_framework.py         # ADK base classes, sequential runner & callbacks
│   │   │   ├── orchestrator_agent.py    # Master workflow orchestrator
│   │   │   ├── planner_agent.py         # Task decomposition & dependency resolver
│   │   │   ├── research_agent.py        # Web search & evidence collector
│   │   │   ├── execution_agent.py       # MCP & cloud integration caller
│   │   │   ├── recovery_agent.py        # Self-healing engine & backoff calculator
│   │   │   ├── validation_agent.py      # 6-dimension validation engine
│   │   │   └── reporter_agent.py        # Synthesis & Google Drive synchronization
│   │   └── tools/                    # Tool integrations
│   │       ├── mcp_client.py            # JSON-RPC MCP server implementation
│   │       ├── failure_injection.py     # Fault simulation engine (503, 429, args)
│   │       ├── google_drive.py          # Google Drive sync & link generator
│   │       └── search_tool.py           # Research search tool
│   └── requirements.txt              # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── graph/                # Interactive React Flow DAG (nodes, edges)
│   │   │   ├── events/               # Live WebSocket event terminal & JSON inspector
│   │   │   ├── deliverables/         # Report viewer, Drive sync, validation cert & HITL
│   │   │   ├── mcp/                  # MCP server registry & interactive tester
│   │   │   ├── approvals/            # Human-in-the-Loop review queue
│   │   │   ├── analytics/            # Telemetry, MTTR & agent workload dashboard
│   │   │   ├── modals/               # Task creation modal & scenario launcher
│   │   │   └── Navbar.tsx            # Redesigned sleek segmented navigation bar
│   │   ├── services/api.ts           # REST API client & WebSocket Stream Manager
│   │   ├── types/index.ts            # TypeScript interfaces & event definitions
│   │   ├── App.tsx                   # Main platform coordinator
│   │   ├── main.tsx                  # DOM entrypoint
│   │   └── index.css                 # Custom glassmorphism, animations & Tailwind
│   ├── tailwind.config.js            # Custom dark mode forge theme
│   ├── vite.config.ts                # Vite config & API reverse proxy
│   └── package.json
├── docs/
│   └── screenshots/                  # High-resolution dashboard screenshots
└── README.md                         # Project documentation
```

---

## 🔒 Security & Reliability Guarantee
* **Bounded Retries**: Self-healing loops enforce strict retry limits to prevent runaway compute or token exhaustion.
* **Allowlisted Tools**: Agents only have access to explicitly registered tools and MCP schemas.
* **Human Oversight**: Supervised mode enforces human authorization on high-risk actions before execution.

---

<div align="center">
Developed with ❤️ for Advanced Multi-Agent Intelligence using the <b>Google Agent Development Kit (ADK)</b>.
</div>
