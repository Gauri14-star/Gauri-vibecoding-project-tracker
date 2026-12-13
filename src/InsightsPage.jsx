// AI Insights page: the AI Scoreboard.
// Ranks every AI tool by how often its prompts worked (from all Prompt Timelines),
// crowns a champion, lists Mochi's takeaways and a feed of recent prompts.
import { useEffect, useState } from 'react';
import { PASTELS } from './palette.js';
import AvatarArt from './Avatars.jsx';
import { Puppy } from './Mochi.jsx';
import { mochi } from './mochiBus.js';
import { timeAgo } from './timeAgo.js';
import { allPrompts, buildScoreboard, insights } from './scoreboard.js';

const TOOL_LOOK = {
  Claude: { pastel: 'yellow', avatar: 'Claude' },
  Copilot: { pastel: 'blue', avatar: 'GitHub Copilot' },
  ChatGPT: { pastel: 'purple' },
  Cursor: { pastel: 'pink' },
  Lovable: { pastel: 'pink' },
  Replit: { pastel: 'blue' },
  Other: { pastel: 'purple' },
};
const look = (tool) => TOOL_LOOK[tool] || TOOL_LOOK.Other;
const pct = (x) => `${Math.round(x * 100)}%`;

function ToolAvatar({ tool, size = 40 }) {
  const l = look(tool);
  const p = PASTELS[l.pastel];
  return (
    <span className="flex shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold text-white ring-2 ring-white" style={{ width: size, height: size, background: p.circle, fontSize: size * 0.4 }} title={tool}>
      {l.avatar ? <AvatarArt name={l.avatar} /> : tool.slice(0, 1)}
    </span>
  );
}

function Crown({ className = 'h-6 w-6' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z" fill="#F7C54C" stroke="#E0A526" strokeWidth="1.2" strokeLinejoin="round" />
      <circle cx="12" cy="15" r="1.6" fill="#fff" />
    </svg>
  );
}

const RANK_STYLE = [
  { bg: '#FFF4D6', fg: '#B35C00' },
  { bg: '#EEF1FF', fg: '#4F6AF0' },
  { bg: '#FDEBF9', fg: '#C2255C' },
];

export default function InsightsPage({ tasks, onOpenTask }) {
  const rows = buildScoreboard(tasks);
  const notes = insights(rows, tasks);
  const prompts = allPrompts(tasks);
  const worked = prompts.filter((p) => p.outcome === 'worked').length;
  const rescues = rows.reduce((n, r) => n + r.rescues, 0);
  const top = rows[0];
  const [selected, setSelected] = useState(null);

  // Mochi announces the champion when the page opens.
  useEffect(() => {
    if (top) mochi('scoreboard', { label: top.tool, title: pct(top.rate) });
    // only on open
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stats = [
    { label: 'Prompts logged', value: prompts.length },
    { label: 'Prompts that worked', value: prompts.length ? pct(worked / prompts.length) : '-' },
    { label: 'AI tools used', value: rows.length },
    { label: 'Tasks rescued', value: rescues, hint: 'Solved by one AI after another got stuck' },
  ];

  const feed = prompts
    .filter((p) => !selected || p.tool === selected)
    .sort((a, b) => new Date(b.at) - new Date(a.at))
    .slice(0, 8);

  if (!prompts.length) {
    return (
      <div className="rounded-3xl bg-white p-10 text-center shadow-[0_6px_20px_-14px_rgba(80,80,160,0.35)]">
        <div className="mx-auto h-20 w-20">
          <Puppy mood="idle" />
        </div>
        <h2 className="mt-4 text-[20px] font-semibold text-[#1F2937]">No prompts logged yet</h2>
        <p className="mt-1 text-[14px] text-[#6B7280]">Open a task, paste a prompt you tried in its Prompt Timeline and mark if it worked. The scoreboard fills up from there.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-5 xl:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} title={s.hint} className="rounded-3xl bg-white p-5 shadow-[0_6px_20px_-14px_rgba(80,80,160,0.35)]">
            <p className="text-[30px] font-semibold leading-none text-[#1F2937]">{s.value}</p>
            <p className="mt-2 text-[14px] text-[#6B7280]">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Leaderboard */}
        <section aria-label="AI Scoreboard" className="rounded-3xl bg-white p-6 shadow-[0_6px_20px_-14px_rgba(80,80,160,0.35)] xl:col-span-2">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-[20px] font-semibold text-[#1F2937]">AI Scoreboard</h2>
              <p className="text-[14px] text-[#6B7280]">Which AI gets your prompts right. Click a row to see its prompts.</p>
            </div>
            {selected && (
              <button type="button" onClick={() => setSelected(null)} className="rounded-full bg-[#EEF1FF] px-3 py-1 text-[13px] font-medium text-[#4F6AF0]">
                Show all tools
              </button>
            )}
          </div>

          <ol className="flex flex-col gap-3">
            {rows.map((r, i) => {
              const p = PASTELS[look(r.tool).pastel];
              const rank = RANK_STYLE[i];
              const active = selected === r.tool;
              return (
                <li key={r.tool}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelected(active ? null : r.tool)}
                    className={`flex w-full items-center gap-4 rounded-2xl border-2 p-3 text-left transition hover:-translate-y-0.5 hover:shadow-[0_10px_20px_-14px_rgba(80,80,160,0.6)] ${
                      active ? 'border-[#94A5FD] bg-[#F5F7FF]' : 'border-[#EEF0F6] bg-white'
                    }`}
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[15px] font-bold" style={{ background: rank ? rank.bg : '#F4F5F9', color: rank ? rank.fg : '#6B7280' }}>
                      {i === 0 ? <Crown className="h-5 w-5" /> : i + 1}
                    </span>
                    <ToolAvatar tool={r.tool} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="text-[16px] font-semibold text-[#1F2937]">{r.tool}</span>
                        {r.lowData && <span className="rounded-full bg-[#F4F5F9] px-2 text-[11px] font-medium text-[#6B7280]">few prompts</span>}
                      </span>
                      <span className="mt-0.5 block text-[12.5px] text-[#6B7280]">
                        {r.worked} of {r.total} worked · {r.firstTry} first-try {r.firstTry === 1 ? 'win' : 'wins'}
                        {r.rescues > 0 && ` · ${r.rescues} ${r.rescues === 1 ? 'rescue' : 'rescues'}`}
                        {` · avg prompt score ${r.avgPromptScore}`}
                      </span>
                      <span className="mt-2 flex h-2.5 overflow-hidden rounded-full" style={{ background: p.track }}>
                        <span className="rounded-full transition-all duration-700" style={{ width: `${Math.max(r.rate * 100, 3)}%`, background: p.strip }} />
                      </span>
                    </span>
                    <span className="w-16 shrink-0 text-right text-[24px] font-semibold text-[#1F2937]">{pct(r.rate)}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </section>

        <div className="flex flex-col gap-6">
          {/* Champion */}
          {top && (
            <section aria-label="Top AI" className="relative overflow-hidden rounded-3xl p-6 text-white shadow-[0_14px_28px_-16px_rgba(80,80,160,0.7)]" style={{ background: PASTELS[look(top.tool).pastel].card }}>
              <p className="flex items-center gap-2 text-[13px] font-semibold uppercase tracking-wide">
                <Crown className="h-5 w-5" /> Top dog
              </p>
              <div className="mt-4 flex items-center gap-3">
                <ToolAvatar tool={top.tool} size={56} />
                <div>
                  <p className="text-[26px] font-semibold leading-tight">{top.tool}</p>
                  <p className="text-[14px]">{pct(top.rate)} of prompts worked</p>
                </div>
              </div>
              <div className="absolute -bottom-2 right-3 h-20 w-20" aria-hidden="true">
                <div className="mochi mochi-happy h-full w-full">
                  <Puppy mood="happy" />
                </div>
              </div>
              <p className="mt-5 inline-block rounded-full bg-white/30 px-3 py-1 text-[12px] font-semibold">Mochi's pick</p>
            </section>
          )}

          {/* Mochi's notes */}
          <section aria-label="Mochi's notes" className="rounded-3xl bg-white p-6 shadow-[0_6px_20px_-14px_rgba(80,80,160,0.35)]">
            <h2 className="text-[18px] font-semibold text-[#1F2937]">Mochi's notes</h2>
            <ul className="mt-3 flex flex-col gap-3">
              {notes.map((n) => (
                <li key={n} className="flex gap-2.5 text-[14px] leading-snug text-[#374151]">
                  <svg viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 shrink-0 text-[#B28FF5]" fill="currentColor" aria-hidden="true">
                    <ellipse cx="12" cy="16" rx="5" ry="4" />
                    <ellipse cx="6" cy="10" rx="2" ry="2.6" />
                    <ellipse cx="10" cy="6.5" rx="2" ry="2.6" />
                    <ellipse cx="14" cy="6.5" rx="2" ry="2.6" />
                    <ellipse cx="18" cy="10" rx="2" ry="2.6" />
                  </svg>
                  {n}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      {/* Recent prompts */}
      <section aria-label="Recent prompts" className="rounded-3xl bg-white p-6 shadow-[0_6px_20px_-14px_rgba(80,80,160,0.35)]">
        <h2 className="text-[20px] font-semibold text-[#1F2937]">{selected ? `${selected}'s prompts` : 'Recent prompts'}</h2>
        <p className="mb-4 text-[14px] text-[#6B7280]">Click a prompt to open its task.</p>
        <ul className="flex flex-col gap-2">
          {feed.map((p) => (
            <li key={`${p.taskId}-${p.id}`}>
              <button type="button" onClick={() => onOpenTask(p.taskId)} className="flex w-full items-center gap-3 rounded-2xl border border-[#EEF0F6] px-3 py-2.5 text-left transition hover:border-[#C7CCF5] hover:bg-[#F8F9FF]">
                <ToolAvatar tool={p.tool} size={32} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-medium text-[#1F2937]">{p.text}</span>
                  <span className="block truncate text-[12px] text-[#6B7280]">
                    {p.tool} · {p.taskTitle} · {timeAgo(p.at)}
                  </span>
                </span>
                <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${p.outcome === 'worked' ? 'bg-[#E6F8EE] text-[#15803D]' : 'bg-[#FDECEC] text-[#C92A2A]'}`}>
                  {p.outcome === 'worked' ? 'Worked' : 'Did not work'}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
