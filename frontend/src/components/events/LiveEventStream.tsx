import React, { useState, useRef, useEffect } from 'react';
import { 
  Terminal, 
  Search, 
  ChevronDown, 
  ChevronRight, 
  Copy, 
  Check, 
  Bot, 
  Wrench, 
  ShieldAlert, 
  CheckCircle,
  FileText
} from 'lucide-react';
import { ExecutionEvent } from '../../types';

interface LiveEventStreamProps {
  events: ExecutionEvent[];
}

export const LiveEventStream: React.FC<LiveEventStreamProps> = ({ events }) => {
  const [filter, setFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expandedEvents, setExpandedEvents] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [autoScroll, setAutoScroll] = useState<boolean>(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (autoScroll && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [events, autoScroll]);

  const toggleExpand = (id: string) => {
    setExpandedEvents((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const copyToClipboard = (id: string, obj: any) => {
    navigator.clipboard.writeText(JSON.stringify(obj, null, 2));
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredEvents = events.filter((evt) => {
    if (filter === 'agents' && !evt.event_type.startsWith('agent.')) return false;
    if (filter === 'tools' && !evt.event_type.startsWith('tool.')) return false;
    if (filter === 'recovery' && !evt.event_type.startsWith('recovery.')) return false;
    if (filter === 'validation' && !evt.event_type.startsWith('validation.')) return false;

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const str = `${evt.event_type} ${evt.agent_id || ''} ${JSON.stringify(evt.payload)}`.toLowerCase();
      if (!str.includes(q)) return false;
    }

    return true;
  });

  const getEventBadge = (type: string) => {
    if (type.startsWith('recovery.')) {
      return (
        <span className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-rose-950/80 text-rose-300 border border-rose-800">
          <ShieldAlert className="w-3 h-3 text-rose-400" />
          {type}
        </span>
      );
    }
    if (type.startsWith('tool.')) {
      return (
        <span className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono tracking-wider bg-cyan-950/80 text-cyan-300 border border-cyan-800">
          <Wrench className="w-3 h-3 text-cyan-400" />
          {type}
        </span>
      );
    }
    if (type.startsWith('agent.')) {
      return (
        <span className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium tracking-wider bg-purple-950/80 text-purple-300 border border-purple-800">
          <Bot className="w-3 h-3 text-purple-400" />
          {type}
        </span>
      );
    }
    if (type.startsWith('validation.')) {
      return (
        <span className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold tracking-wider bg-emerald-950/80 text-emerald-300 border border-emerald-800">
          <CheckCircle className="w-3 h-3 text-emerald-400" />
          {type}
        </span>
      );
    }
    return (
      <span className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono tracking-wider bg-slate-800 text-slate-300 border border-slate-700">
        <FileText className="w-3 h-3 text-slate-400" />
        {type}
      </span>
    );
  };

  return (
    <div className="flex flex-col h-full bg-[#0D131F] border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
      {/* Top Header / Filter Bar */}
      <div className="p-3 border-b border-slate-800/80 bg-[#111726] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-md bg-purple-500/10 border border-purple-500/20 text-purple-400">
            <Terminal className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-100 flex items-center gap-2">
              ADK Execution Event Stream
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-purple-900/60 text-purple-300 border border-purple-700">
                {events.length} events
              </span>
            </h3>
            <p className="text-[10px] text-slate-400 font-mono">
              Live WebSocket sequence & callback telemetry
            </p>
          </div>
        </div>

        {/* Filter Chips */}
        <div className="flex items-center gap-1.5 text-xs">
          {['all', 'agents', 'tools', 'recovery', 'validation'].map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium capitalize transition-colors ${
                filter === cat
                  ? 'bg-purple-600 text-white font-semibold shadow-sm'
                  : 'bg-slate-800/70 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search & Auto-scroll */}
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2 text-slate-400" />
            <input
              type="text"
              placeholder="Filter payload or agent..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1 bg-slate-900 border border-slate-700 rounded-md text-[11px] text-slate-200 placeholder-slate-500 focus:outline-none focus:border-purple-500 w-44"
            />
          </div>

          <label className="flex items-center gap-1.5 text-[11px] text-slate-400 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={autoScroll}
              onChange={(e) => setAutoScroll(e.target.checked)}
              className="rounded bg-slate-800 border-slate-700 text-purple-600 focus:ring-0"
            />
            Auto-scroll
          </label>
        </div>
      </div>

      {/* Events List Body */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-2 font-mono">
        {filteredEvents.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-500 p-8 text-center">
            <Terminal className="w-8 h-8 mb-2 stroke-1 opacity-60" />
            <p className="text-xs">No events recorded yet for this session.</p>
            <p className="text-[11px] text-slate-600 mt-1">
              Select or launch a demo task above to initiate the ADK workflow.
            </p>
          </div>
        ) : (
          filteredEvents.map((evt) => {
            const isExpanded = expandedEvents[evt.event_id] || false;
            const timeStr = new Date(evt.timestamp).toLocaleTimeString();

            return (
              <div
                key={evt.event_id}
                className={`rounded-lg border transition-all duration-150 ${
                  evt.event_type.startsWith('recovery.')
                    ? 'border-rose-800/80 bg-rose-950/20'
                    : evt.event_type === 'tool.failed'
                    ? 'border-red-800 bg-red-950/30'
                    : evt.event_type === 'validation.completed'
                    ? 'border-emerald-800/80 bg-emerald-950/20'
                    : 'border-slate-800/80 bg-[#131A27]/70 hover:border-slate-700'
                }`}
              >
                {/* Event Summary Bar */}
                <div
                  onClick={() => toggleExpand(evt.event_id)}
                  className="flex items-center justify-between p-2.5 cursor-pointer select-none text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-[11px] text-slate-500 w-6 text-right font-semibold">
                      #{evt.sequence}
                    </span>
                    <button className="text-slate-400 hover:text-slate-200">
                      {isExpanded ? (
                        <ChevronDown className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5" />
                      )}
                    </button>
                    {getEventBadge(evt.event_type)}
                    {evt.agent_id && (
                      <span className="text-[11px] text-purple-300 font-semibold bg-purple-950/40 px-1.5 py-0.5 rounded border border-purple-900/60">
                        {evt.agent_id}
                      </span>
                    )}
                    <span className="text-[11px] text-slate-300 truncate max-w-md font-sans">
                      {evt.payload.task ||
                        evt.payload.tool_name ||
                        evt.payload.output_summary ||
                        evt.payload.resolution_summary ||
                        evt.payload.error ||
                        evt.payload.title ||
                        'Operational update'}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-[10px] text-slate-400">
                    {evt.payload.duration_ms && (
                      <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                        {evt.payload.duration_ms}ms
                      </span>
                    )}
                    <span>{timeStr}</span>
                  </div>
                </div>

                {/* Collapsible JSON Payload Inspector */}
                {isExpanded && (
                  <div className="border-t border-slate-800/80 p-3 bg-[#0B0F19]/90 text-[11px]">
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800 text-[10px] text-slate-400">
                      <span>Event ID: {evt.event_id}</span>
                      <button
                        onClick={() => copyToClipboard(evt.event_id, evt.payload)}
                        className="flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                      >
                        {copiedId === evt.event_id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy JSON</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="text-slate-300 overflow-x-auto p-2 bg-[#080C14] rounded border border-slate-800/80 leading-relaxed max-h-64">
                      {JSON.stringify(evt.payload, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
