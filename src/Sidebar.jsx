// Left navigation, styled after the inspo dashboard.
import Icon from './Icons.jsx';

export const PAGES = [
  { id: 'board', label: 'Board', icon: 'board', group: 'Main' },
  { id: 'insights', label: 'AI Insights', icon: 'insights', group: 'Main' },
  { id: 'deliverables', label: 'Deliverables', icon: 'deliverables', group: 'Main' },
  { id: 'team', label: 'Team', icon: 'team', group: 'Communication' },
];

export default function Sidebar({ page, onNavigate, badges = {}, children }) {
  const groups = ['Main', 'Communication'];
  return (
    <aside className="flex w-[220px] shrink-0 flex-col bg-white pb-6 pt-8">
      <div className="mb-10 flex items-center gap-2 px-7">
        <span aria-hidden="true" className="h-7 w-7 rounded-full" style={{ background: 'radial-gradient(circle at 40% 40%, #7C7CFA 0%, #5B5DF0 45%, rgba(91,93,240,0.15) 75%)' }} />
        <span className="text-[22px] font-medium tracking-tight text-[#1F2937]">FetchPup</span>
      </div>

      {groups.map((g) => (
        <div key={g} className="mb-3">
          <p className="mb-2 px-7 text-[12px] text-[#9CA3AF]">{g}</p>
          <nav aria-label={g} className="flex flex-col">
            {PAGES.filter((p) => p.group === g).map((p) => {
              const active = p.id === page;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onNavigate(p.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative flex items-center gap-3 px-7 py-3 text-[15px] transition ${
                    active ? 'text-[#1F2937]' : 'text-[#6B7280] hover:text-[#1F2937]'
                  }`}
                >
                  {active && <span aria-hidden="true" className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r bg-[#5B5DC1]" />}
                  <span className="relative">
                    <Icon name={p.icon} className="h-[22px] w-[22px]" strokeWidth={1.6} />
                    {p.id === 'team' && badges.live > 0 && (
                      <span aria-hidden="true" className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[#F05A4A]" />
                    )}
                  </span>
                  <span className="flex-1 text-left">{p.label}</span>
                  {badges[p.id] != null && (
                    <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#5B5DC1] px-1.5 text-[11px] font-semibold text-white">
                      {badges[p.id]}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      ))}

      {/* Slot for live viewers and Mochi (added in later steps) */}
      <div className="mt-auto px-5">{children}</div>

      <div className="mt-4 flex items-center gap-3 px-7">
        <span className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold text-white" style={{ background: 'linear-gradient(135deg,#1F2937,#4B5563)' }}>
          GK
        </span>
        <p className="text-[15px] font-semibold text-[#1F2937]">Gauri Kakad</p>
      </div>
    </aside>
  );
}
