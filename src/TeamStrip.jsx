// "Who is driving what" strip + handoff toast (M7 task-owner).

export function initials(name) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function Avatar({ name, size = 'h-7 w-7 text-xs' }) {
  return (
    <span
      title={name}
      className={`flex shrink-0 items-center justify-center rounded-full bg-brand-primary font-semibold text-white ${size}`}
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
          <div key={name} className="flex items-center gap-2 rounded-xl bg-surface-card px-3 py-2 shadow-sm ring-1 ring-black/5">
            <Avatar name={name} />
            <div>
              <p className="text-sm font-semibold text-text-primary">{name}</p>
              <p className="text-xs text-text-muted">
                {active.length === 0 ? 'Free right now' : `Driving ${active.length}: ${active[0].title}`}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function Toast({ message }) {
  if (!message) return null;
  return (
    <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-text-primary px-4 py-3 text-sm font-medium text-white shadow-lg">
      {message}
    </div>
  );
}