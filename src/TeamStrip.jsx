// "Who is driving what" strip + handoff toast (M7 task-owner).

export function initials(name) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

// One gradient per teammate so owners are recognizable at a glance.
const AVATAR_COLORS = [
  'from-cyan-600 to-sky-700',
  'from-emerald-600 to-teal-700',
  'from-orange-600 to-rose-700',
  'from-sky-700 to-indigo-700',
];

function colorFor(name) {
  let sum = 0;
  for (let i = 0; i < name.length; i += 1) sum += name.charCodeAt(i);
  return AVATAR_COLORS[sum % AVATAR_COLORS.length];
}

export function Avatar({ name, size = 'h-7 w-7 text-xs' }) {
  return (
    <span
      title={name}
      className={`flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br font-heading font-bold text-white shadow-md ring-2 ring-white ${colorFor(name)} ${size}`}
    >
      {initials(name)}
    </span>
  );
}

export default function TeamStrip({ team, tasks }) {
  return (
    <div className="mb-6 flex flex-wrap gap-3">
      {team.map((name) => {
        const active = tasks.filter((t) => t.assignee === name && t.status !== 'done');
        return (
          <div key={name} className="glass flex items-center gap-3 rounded-2xl px-4 py-2.5">
            <Avatar name={name} size="h-9 w-9 text-xs" />
            <div>
              <p className="text-sm font-semibold text-text-primary">{name}</p>
              <p className="max-w-[220px] truncate font-mono text-[11px] text-text-muted">
                {active.length === 0 ? 'idle' : `driving ${active.length} / ${active[0].title}`}
              </p>
            </div>
            <span aria-hidden="true" className="relative ml-1 flex h-2 w-2">
              {active.length > 0 && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              )}
              <span className={`relative inline-flex h-2 w-2 rounded-full ${active.length ? 'bg-emerald-500' : 'bg-slate-400'}`} />
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function Toast({ message }) {
  if (!message) return null;
  return (
    <div role="status" aria-live="polite" className="glass-strong animate-toast fixed bottom-6 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-2 rounded-2xl px-5 py-3 text-sm font-medium text-text-primary">
      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-accent text-white">
        <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
          <path d="M5 13l4 4L19 7" />
        </svg>
      </span>
      {message}
    </div>
  );
}
