import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  AlertTriangle, 
  Check, 
  X, 
  Clock, 
  Edit3, 
  RefreshCw,
  FileCheck
} from 'lucide-react';
import { ApprovalRecord } from '../../types';
import { api } from '../../services/api';

export const ApprovalCenter: React.FC = () => {
  const [approvals, setApprovals] = useState<ApprovalRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [filter, setFilter] = useState<string>('ALL');
  const [processingId, setProcessingId] = useState<string | null>(null);

  const fetchApprovals = async () => {
    setLoading(true);
    try {
      const res = await api.getApprovals(filter);
      setApprovals(res.approvals || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApprovals();
  }, [filter]);

  const handleDecision = async (id: string, decision: 'approved' | 'rejected') => {
    setProcessingId(id);
    try {
      await api.handleApprovalDecision(id, decision, `Decision marked as ${decision} by operator`);
      await fetchApprovals();
    } catch (err) {
      console.error(err);
    } finally {
      setProcessingId(null);
    }
  };

  const getRiskBadge = (risk: string) => {
    switch (risk) {
      case 'CRITICAL':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-950 text-rose-300 border border-rose-800">
            CRITICAL RISK
          </span>
        );
      case 'HIGH':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-950 text-amber-300 border border-amber-800">
            HIGH RISK
          </span>
        );
      case 'MEDIUM':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-yellow-950/80 text-yellow-300 border border-yellow-800">
            MEDIUM
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-800 text-slate-300 border border-slate-700">
            LOW RISK
          </span>
        );
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#0D131F] border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
      {/* Top Header */}
      <div className="p-4 border-b border-slate-800 bg-[#111726] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-100">
                Human-in-the-Loop (HITL) Authorization Center
              </h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-amber-950 text-amber-300 border border-amber-800">
                Supervised Mode
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-mono mt-0.5">
              Review and approve high-impact agent actions prior to external execution
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {['ALL', 'PENDING', 'APPROVED', 'REJECTED'].map((st) => (
            <button
              key={st}
              onClick={() => setFilter(st)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                filter === st
                  ? 'bg-amber-600 text-slate-950 font-bold'
                  : 'bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
          <button
            onClick={fetchApprovals}
            className="p-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main List */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {approvals.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-500 text-center p-8">
            <FileCheck className="w-10 h-10 mb-2 stroke-1 opacity-50 text-emerald-400" />
            <p className="text-xs text-slate-300 font-semibold">No Pending Approvals</p>
            <p className="text-[11px] text-slate-500 mt-1 max-w-xs">
              All agent actions have either completed autonomously or been pre-authorized.
            </p>
          </div>
        ) : (
          approvals.map((appr) => (
            <div
              key={appr.id}
              className="p-4 rounded-xl bg-[#131A27] border border-slate-800 space-y-3"
            >
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-slate-100">
                      {appr.action}
                    </span>
                    {getRiskBadge(appr.risk_level)}
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                        appr.status === 'APPROVED'
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                          : appr.status === 'REJECTED'
                          ? 'bg-red-950 text-red-300 border border-red-800'
                          : 'bg-amber-950 text-amber-300 border border-amber-800 animate-pulse'
                      }`}
                    >
                      {appr.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 font-mono">
                    Target: <code className="text-purple-300">{appr.target}</code> • Agent:{' '}
                    <span className="text-cyan-300">{appr.requesting_agent}</span>
                  </p>
                </div>

                <span className="text-[10px] text-slate-400 font-mono">
                  {new Date(appr.created_at).toLocaleTimeString()}
                </span>
              </div>

              {/* Expected Effect */}
              <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 text-xs">
                <span className="text-slate-500 font-mono text-[10px] block mb-0.5">
                  Expected Impact:
                </span>
                <p className="text-slate-300">{appr.expected_effect}</p>
              </div>

              {/* Action Buttons if Pending */}
              {appr.status === 'PENDING' && (
                <div className="flex items-center justify-end gap-2 pt-1 border-t border-slate-800/60">
                  <button
                    onClick={() => handleDecision(appr.id, 'rejected')}
                    disabled={processingId === appr.id}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-950/80 hover:bg-red-900 text-red-300 text-xs font-semibold border border-red-800 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                    Reject Action
                  </button>
                  <button
                    onClick={() => handleDecision(appr.id, 'approved')}
                    disabled={processingId === appr.id}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md transition-colors"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Approve Execution
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
