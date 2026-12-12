import React, { useState, useEffect } from 'react';
import { 
  Cpu, 
  Play, 
  CheckCircle, 
  AlertCircle, 
  Layers, 
  Terminal, 
  Clock, 
  Sparkles,
  RefreshCw,
  Copy
} from 'lucide-react';
import { MCPServerInfo } from '../../types';
import { api } from '../../services/api';

export const MCPExplorer: React.FC = () => {
  const [servers, setServers] = useState<MCPServerInfo[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedTool, setSelectedTool] = useState<string>('fetch_structured_records');
  const [toolArgs, setToolArgs] = useState<string>(
    JSON.stringify({ dataset: 'framework_benchmarks', filter_key: 'adk' }, null, 2)
  );
  const [executionResult, setExecutionResult] = useState<any>(null);
  const [executing, setExecuting] = useState<boolean>(false);

  const fetchServers = async () => {
    setLoading(true);
    try {
      const res = await api.getMCPServers();
      setServers(res.servers || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServers();
  }, []);

  const handleSelectTool = (toolName: string, schema: any) => {
    setSelectedTool(toolName);
    if (toolName === 'fetch_structured_records') {
      setToolArgs(JSON.stringify({ dataset: 'framework_benchmarks', filter_key: 'adk' }, null, 2));
    } else if (toolName === 'search_documentation') {
      setToolArgs(JSON.stringify({ query: 'Google Agent Development Kit', topic: 'adk' }, null, 2));
    } else if (toolName === 'inspect_system_telemetry') {
      setToolArgs(JSON.stringify({ node_id: 'orchestrator' }, null, 2));
    } else {
      setToolArgs(JSON.stringify({}, null, 2));
    }
    setExecutionResult(null);
  };

  const handleRunTool = async () => {
    setExecuting(true);
    try {
      const parsedArgs = JSON.parse(toolArgs);
      const res = await api.testMCPTool(selectedTool, parsedArgs);
      setExecutionResult(res);
    } catch (err: any) {
      setExecutionResult({ success: false, error: err.message });
    } finally {
      setExecuting(false);
    }
  };

  const server = servers[0];

  return (
    <div className="flex flex-col h-full bg-[#0D131F] border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
      {/* Top Header */}
      <div className="p-4 border-b border-slate-800 bg-[#111726] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-100">
                Model Context Protocol (MCP) Tool Registry
              </h3>
              <span className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold tracking-wider bg-cyan-950/80 text-cyan-300 border border-cyan-800">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                ACTIVE SERVER
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-mono mt-0.5">
              Protocol: JSON-RPC over stdio / HTTP • Tool Discovery & Type Inspection
            </p>
          </div>
        </div>

        <button
          onClick={fetchServers}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Registry
        </button>
      </div>

      {/* Main Grid: Server Metadata + Tool Playground */}
      <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Server Status & Tool List */}
        <div className="lg:col-span-5 space-y-4">
          {/* Server Info Card */}
          {server && (
            <div className="p-4 rounded-xl bg-[#131A27] border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-200 font-mono">
                  {server.name}
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                  {server.status}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px] font-mono text-slate-400">
                <div className="p-2 rounded bg-slate-900/60 border border-slate-800">
                  <span className="text-slate-500 block text-[10px]">Transport</span>
                  <span className="text-slate-200">{server.transport}</span>
                </div>
                <div className="p-2 rounded bg-slate-900/60 border border-slate-800">
                  <span className="text-slate-500 block text-[10px]">Auth Status</span>
                  <span className="text-emerald-300">{server.auth_status}</span>
                </div>
              </div>
            </div>
          )}

          {/* Registered Tools */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider px-1">
              Registered Tools ({server?.tools?.length || 0})
            </h4>

            {server?.tools?.map((tool) => {
              const isSelected = selectedTool === tool.name;
              return (
                <div
                  key={tool.name}
                  onClick={() => handleSelectTool(tool.name, tool.input_schema)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-cyan-950/40 border-cyan-500/80 shadow-[0_0_15px_rgba(34,211,238,0.2)]'
                      : 'bg-[#131A27] border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-mono font-bold text-cyan-300">
                      {tool.name}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded">
                      {tool.permissions}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300 line-clamp-2">
                    {tool.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Interactive Invocation Tester */}
        <div className="lg:col-span-7 flex flex-col space-y-4">
          <div className="p-4 rounded-xl bg-[#131A27] border border-slate-800 flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-cyan-400" />
                <h4 className="text-xs font-bold text-slate-100 uppercase tracking-wider">
                  Test Tool Invocation
                </h4>
              </div>
              <span className="text-xs font-mono text-cyan-400">
                tool: {selectedTool}
              </span>
            </div>

            {/* Arguments Editor */}
            <div className="mb-4">
              <label className="text-[11px] font-mono text-slate-400 mb-1.5 block">
                JSON-RPC Invocation Arguments:
              </label>
              <textarea
                value={toolArgs}
                onChange={(e) => setToolArgs(e.target.value)}
                rows={4}
                className="w-full p-3 bg-[#0B0F19] border border-slate-750 rounded-lg text-xs font-mono text-cyan-200 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <button
              onClick={handleRunTool}
              disabled={executing}
              className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-900/30 transition-all disabled:opacity-50 mb-4"
            >
              <Play className="w-3.5 h-3.5 fill-slate-950" />
              {executing ? 'Executing via MCP...' : 'Invoke Tool via MCP Protocol'}
            </button>

            {/* Result Display */}
            {executionResult && (
              <div className="flex-1 flex flex-col">
                <div className="flex items-center justify-between text-xs font-mono mb-1.5">
                  <span className="text-slate-400">Response Payload:</span>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {executionResult.duration_ms}ms
                    </span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                        executionResult.success
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                          : 'bg-red-950 text-red-300 border border-red-800'
                      }`}
                    >
                      {executionResult.success ? 'SUCCESS' : 'FAILED'}
                    </span>
                  </div>
                </div>

                <pre className="flex-1 p-3 rounded-lg bg-[#080C14] border border-slate-800 text-xs font-mono text-slate-200 overflow-x-auto max-h-72">
                  {JSON.stringify(executionResult, null, 2)}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
