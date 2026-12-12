import React, { useState } from 'react';
import { 
  X, 
  Bot, 
  Sparkles, 
  ShieldAlert, 
  Cpu, 
  Play, 
  Sliders,
  CheckSquare,
  Square
} from 'lucide-react';
import { api } from '../../services/api';

interface CreateTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTaskCreated: (taskId: string) => void;
}

const PRESET_PROMPTS = [
  'Research three recent AI development frameworks (Google ADK, LangGraph, CrewAI), evaluate metrics, and publish report to Google Drive.',
  'Connect to knowledge-mcp-server via JSON-RPC, discover registered tool schemas, and query benchmark records.',
  'Execute cloud operations with controlled HTTP 503 transient failure injection and verify autonomous recovery.',
  'Perform heterogeneous model routing: Gemini 2.5 Pro for planning, Gemini 2.5 Flash for execution.',
];

export const CreateTaskModal: React.FC<CreateTaskModalProps> = ({
  isOpen,
  onClose,
  onTaskCreated,
}) => {
  const [objective, setObjective] = useState<string>(PRESET_PROMPTS[0]);
  const [primaryModel, setPrimaryModel] = useState<string>('gemini-2.5-pro');
  const [secondaryModel, setSecondaryModel] = useState<string>('gemini-2.5-flash');
  const [executionMode, setExecutionMode] = useState<string>('automatic');
  const [injectFailure, setInjectFailure] = useState<boolean>(false);
  const [failureType, setFailureType] = useState<string>('http_503_transient');
  const [submitting, setSubmitting] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!objective.trim()) return;

    setSubmitting(true);
    try {
      const res = await api.createTask({
        objective,
        execution_mode: executionMode,
        model_preference: primaryModel,
        secondary_model: secondaryModel,
        inject_failure: injectFailure,
        failure_type: injectFailure ? failureType : undefined,
      });

      if (res.task_id) {
        onTaskCreated(res.task_id);
        onClose();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-[#111726] border border-slate-750 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-[#131A27]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100">
                Launch Autonomous ADK Workflow
              </h3>
              <p className="text-[11px] text-slate-400 font-mono">
                Powered by Google Agent Development Kit (ADK) & Gemini 2.5
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto max-h-[80vh]">
          {/* Objective */}
          <div>
            <label className="text-xs font-semibold text-slate-200 mb-1.5 block">
              Task Objective / Goal Prompt
            </label>
            <textarea
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
              rows={3}
              placeholder="Describe the operation, research, or integration task..."
              className="w-full p-3 bg-[#0B0F19] border border-slate-750 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-purple-500 leading-relaxed font-sans"
              required
            />

            {/* Quick chips */}
            <div className="mt-2 flex flex-wrap gap-1.5">
              <span className="text-[10px] text-slate-500 py-0.5">Quick chips:</span>
              {PRESET_PROMPTS.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setObjective(p)}
                  className="text-[10px] px-2 py-0.5 rounded-md bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700/60 truncate max-w-xs"
                >
                  Preset {idx + 1}
                </button>
              ))}
            </div>
          </div>

          {/* Model Selection */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-300 mb-1.5 block flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-purple-400" />
                Primary Model (Reasoning/Planner)
              </label>
              <select
                value={primaryModel}
                onChange={(e) => setPrimaryModel(e.target.value)}
                className="w-full p-2.5 bg-[#0B0F19] border border-slate-750 rounded-lg text-xs font-mono text-slate-200 focus:outline-none focus:border-purple-500"
              >
                <option value="gemini-2.5-pro">Gemini 2.5 Pro (Recommended)</option>
                <option value="gemini-2.5-flash">Gemini 2.5 Flash</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 mb-1.5 block flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                Secondary Model (Tool Latency)
              </label>
              <select
                value={secondaryModel}
                onChange={(e) => setSecondaryModel(e.target.value)}
                className="w-full p-2.5 bg-[#0B0F19] border border-slate-750 rounded-lg text-xs font-mono text-slate-200 focus:outline-none focus:border-purple-500"
              >
                <option value="gemini-2.5-flash">Gemini 2.5 Flash (High Throughput)</option>
                <option value="gemini-2.5-pro">Gemini 2.5 Pro</option>
              </select>
            </div>
          </div>

          {/* Execution Mode */}
          <div>
            <label className="text-xs font-semibold text-slate-300 mb-1.5 block">
              Workflow Supervision Mode
            </label>
            <div className="grid grid-cols-2 gap-3">
              {[
                {
                  id: 'automatic',
                  title: 'Autonomous Mode',
                  desc: 'End-to-end execution with self-healing recovery',
                },
                {
                  id: 'supervised',
                  title: 'Supervised (HITL)',
                  desc: 'Pauses for human authorization on high-risk actions',
                },
              ].map((m) => (
                <div
                  key={m.id}
                  onClick={() => setExecutionMode(m.id)}
                  className={`p-3 rounded-xl border cursor-pointer transition-all ${
                    executionMode === m.id
                      ? 'bg-purple-950/40 border-purple-500 text-white shadow-sm'
                      : 'bg-[#131A27] border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <p className="text-xs font-bold text-slate-200">{m.title}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">{m.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Self-Healing Fault Injection Option */}
          <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-900/60 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-400" />
                <span className="text-xs font-bold text-rose-200">
                  Self-Healing Fault Injection
                </span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={injectFailure}
                  onChange={(e) => setInjectFailure(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-rose-600" />
              </label>
            </div>
            <p className="text-[11px] text-rose-300/80 leading-relaxed">
              Demonstrates genuine fault resilience. Injects a controlled failure during tool calling, triggering the Recovery Agent, exponential backoff, and verified resumption.
            </p>

            {injectFailure && (
              <div className="pt-2">
                <label className="text-[11px] font-mono text-rose-300 block mb-1">
                  Fault Simulation Scenario:
                </label>
                <select
                  value={failureType}
                  onChange={(e) => setFailureType(e.target.value)}
                  className="w-full p-2 bg-[#0B0F19] border border-rose-800 rounded-lg text-xs font-mono text-rose-200 focus:outline-none"
                >
                  <option value="http_503_transient">HTTP 503 Service Unavailable (Transient Outage)</option>
                  <option value="rate_limit_429">HTTP 429 Model Rate Limit Exceeded</option>
                  <option value="invalid_arguments">HTTP 400 Invalid Schema Argument</option>
                </select>
              </div>
            )}
          </div>

          {/* Submit Button */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 px-5 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shadow-lg shadow-purple-900/30 transition-all disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              {submitting ? 'Initiating Workflow...' : 'Execute ADK Pipeline'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
