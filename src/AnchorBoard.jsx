// Deliverable Anchor Board (M11 project-deliverables).
// Four pinned slots above the Kanban. Each saves one URL to localStorage.

export const DEFAULT_ANCHORS = [
  { id: 'presentation', label: 'Presentation', url: null },
  { id: 'demo', label: 'Demo', url: null },
  { id: 'report', label: 'Report', url: null },
  { id: 'documentation', label: 'Documentation', url: null },
];

const ICONS = {
  presentation: 'M3 4h18v12H3z M8 20h8 M12 16v4',
  demo: 'M5 3l14 9-14 9z',
  report: 'M6 2h9l5 5v15H6z M14 2v6h6 M9 13h6 M9 17h6',
  documentation: 'M4 4h7a3 3 0 013 3v13a2 2 0 00-2-2H4z M20 4h-7a3 3 0 00-3 3v13a2 2 0 012-2h8z',
};

function AnchorIcon({ id }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[id]} />
    </svg>
  );
}

export default function AnchorBoard({ anchors, onChange }) {
  const filled = anchors.filter((a) => a.url).length;

  return (
    <section className="glass mb-6 rounded-3xl p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.25em] text-text-muted">
          // Final deliverables
        </h2>
        <div className="flex items-center gap-3">
          <div className="h-1.5 w-32 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand-primary to-brand-accent transition-all duration-500"
              style={{ width: `${(filled / anchors.length) * 100}%` }}
            />
          </div>
          <span className="font-mono text-xs font-semibold text-text-muted">
            {filled}/{anchors.length}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3">
        {anchors.map((anchor) => {
          const isFilled = Boolean(anchor.url);
          return (
            <div
              key={anchor.id}
              className={`group rounded-2xl p-3 ring-1 transition ${
                isFilled ? 'bg-emerald-50/80 ring-brand-accent/40' : 'bg-white/70 ring-slate-200 hover:bg-white'
              }`}
            >
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-xl ${
                      isFilled ? 'bg-emerald-100 text-brand-accent' : 'bg-cyan-50 text-brand-primary'
                    }`}
                  >
                    <AnchorIcon id={anchor.id} />
                  </span>
                  <span className="text-sm font-semibold text-text-primary">{anchor.label}</span>
                </div>
                <span
                  role="img"
                  aria-label={isFilled ? 'Link added' : 'No link yet'}
                  title={isFilled ? 'Link added' : 'Empty'}
                  className={`h-2.5 w-2.5 rounded-full ${
                    isFilled ? 'bg-emerald-500 shadow-[0_0_0_4px_rgba(16,185,129,0.2)]' : 'border-2 border-slate-400'
                  }`}
                />
              </div>
              <div className="flex items-center gap-1">
                <input
                  type="url"
                  value={anchor.url || ''}
                  onChange={(e) => onChange(anchor.id, e.target.value || null)}
                  placeholder="Paste a link..."
                  aria-label={`${anchor.label} link`}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 font-mono text-[11px] text-text-primary placeholder:text-slate-500 focus:border-brand-primary/50 focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                />
                {isFilled && (
                  <a
                    href={anchor.url}
                    target="_blank"
                    rel="noreferrer"
                    className="shrink-0 rounded-lg px-2 py-1.5 text-xs font-semibold text-brand-primary hover:bg-brand-primary/10"
                  >
                    Open
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
