// Team page: one card per teammate with their numbers.
import { Avatar } from './TeamStrip.jsx';
import { pastelFor } from './palette.js';

export default function TeamPage({ team, tasks }) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {team.map((name) => {
        const mine = tasks.filter((t) => t.assignee === name);
        const prompts = mine.flatMap((t) => t.prompts || []);
        const worked = prompts.filter((p) => p.outcome === 'worked').length;
        const stats = [
          ['Tasks', mine.length],
          ['Shipped', mine.filter((t) => t.status === 'done').length],
          ['Prompts', prompts.length],
          ['Worked', prompts.length ? `${Math.round((worked / prompts.length) * 100)}%` : '-'],
        ];
        return (
          <div key={name} className="rounded-2xl bg-white p-5 shadow-[0_6px_20px_-14px_rgba(80,80,160,0.35)]">
            <div className="flex items-center gap-3">
              <Avatar name={name} size="h-12 w-12 text-sm" ring="" />
              <div>
                <p className="text-[17px] font-semibold text-[#1F2937]">{name}</p>
                <p className="text-[13px] text-[#6B7280]">{name === 'Gauri' ? 'Human teammate' : 'AI teammate'}</p>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-4 gap-2">
              {stats.map(([k, v]) => (
                <div key={k} className="rounded-xl p-2 text-center" style={{ background: '#F4F7FE' }}>
                  <p className="text-[18px] font-semibold text-[#1F2937]">{v}</p>
                  <p className="text-[11px] text-[#6B7280]">{k}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 h-1.5 rounded-full" style={{ background: pastelFor(name).strip }} />
          </div>
        );
      })}
    </div>
  );
}
