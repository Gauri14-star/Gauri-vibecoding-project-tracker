import AvatarArt from './Avatars.jsx';
// "Who is driving what" strip + handoff toast (M7 task-owner).

export function initials(name) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function Avatar({ name, size = 'h-7 w-7 text-xs', ring = 'ring-2 ring-white' }) {
  return (
    <span
      title={name}
      role="img"
      aria-label={name}
      className={`flex shrink-0 overflow-hidden rounded-full ${ring} ${size}`}
    >
      <AvatarArt name={name} />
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
