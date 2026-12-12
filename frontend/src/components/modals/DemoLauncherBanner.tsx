import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Play, 
  Cpu, 
  ShieldAlert, 
  Layers, 
  ArrowRight,
  ExternalLink
} from 'lucide-react';
import { DemoConfig } from '../../types';
import { api } from '../../services/api';

interface DemoLauncherBannerProps {
  onLaunchTask: (taskId: string) => void;
}

export const DemoLauncherBanner: React.FC<DemoLauncherBannerProps> = ({ onLaunchTask }) => {
  const [demos, setDemos] = useState<DemoConfig[]>([]);
  const [launchingId, setLaunchingId] = useState<string | null>(null);

  useEffect(() => {
    api.getDemos().then((res) => {
      setDemos(res.demos || []);
    }).catch(console.error);
  }, []);

  const handleLaunch = async (demoId: string) => {
    setLaunchingId(demoId);
    try {
      const res = await api.launchDemo(demoId);
      if (res.task_id) {
        onLaunchTask(res.task_id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLaunchingId(null);
    }
  };

  const getBadgeStyle = (id: string) => {
    if (id === 'demo_c') return 'bg-rose-950/90 text-rose-300 border-rose-700';
    if (id === 'demo_b') return 'bg-cyan-950/90 text-cyan-300 border-cyan-700';
    if (id === 'demo_d') return 'bg-purple-950/90 text-purple-300 border-purple-700';
    return 'bg-blue-950/90 text-blue-300 border-blue-700';
  };

  return (
    <div className="bg-[#111726]/90 border-b border-slate-800/80 px-4 py-2.5 backdrop-blur-md">
      <div className="flex items-center justify-between gap-4 overflow-x-auto pb-1">
        <div className="flex items-center gap-2 flex-shrink-0">
          <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Demonstration Scenarios</span>
          </div>
          <span className="text-[11px] text-slate-500 hidden xl:inline">
            One-click interactive workflows:
          </span>
        </div>

        <div className="flex items-center gap-2.5 flex-nowrap">
          {demos.map((d) => (
            <button
              key={d.id}
              onClick={() => handleLaunch(d.id)}
              disabled={launchingId !== null}
              className={`flex items-center gap-2.5 px-3 py-1.5 rounded-lg border text-xs text-left transition-all flex-shrink-0 ${
                d.id === 'demo_c'
                  ? 'bg-rose-950/30 border-rose-800/60 hover:bg-rose-900/40 hover:border-rose-600'
                  : 'bg-[#161F30] border-slate-800 hover:bg-slate-800 hover:border-slate-750'
              } disabled:opacity-50`}
            >
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="text-slate-200 font-semibold text-[11px]">
                    {d.title.split('—')[0].trim()}
                  </span>
                  <span
                    className={`px-1.5 py-0.2 rounded text-[9px] font-mono font-bold border ${getBadgeStyle(
                      d.id
                    )}`}
                  >
                    {d.badge}
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 line-clamp-1 max-w-[210px]">
                  {d.title.split('—')[1]?.trim() || d.description}
                </span>
              </div>

              <div className="p-1 rounded bg-purple-600/20 text-purple-400">
                <Play className={`w-3 h-3 fill-current ${launchingId === d.id ? 'animate-spin' : ''}`} />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
