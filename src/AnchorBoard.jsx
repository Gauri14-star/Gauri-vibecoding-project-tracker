// Deliverable Anchor Board (M11 project-deliverables), restyled in the FetchPup pastel look.
// Four pinned slots; each saves one URL to localStorage.
import { PASTELS } from './palette.js';
import { CheckCircle } from './Icons.jsx';

export const DEFAULT_ANCHORS = [
  { id: 'presentation', label: 'Presentation', url: null },
  { id: 'demo', label: 'Demo', url: null },
  { id: 'report', label: 'Report', url: null },
  { id: 'documentation', label: 'Documentation', url: null },
];

const META = {
  presentation: { pastel: 'purple', hint: 'Slides for the pitch', icon: 'M3 4h18v12H3z M8 20h8 M12 16v4' },
  demo: { pastel: 'blue', hint: 'Live app or video', icon: 'M6 4l13 8-13 8z' },
  report: { pastel: 'yellow', hint: 'Written write-up', icon: 'M6 2h9l5 5v15H6z M14 2v6h6 M9 13h6 M9 17h6' },
  documentation: { pastel: 'pink', hint: 'Repo, README, PRD', icon: 'M4 4h7a3 3 0 013 3v13a2 2 0 00-2-2H4z M20 4h-7a3 3 0 00-3 3v13a2 2 0 012-2h8z' },
};

function AnchorIcon({ d }) {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export default function AnchorBoard({ anchors, onChange }) {
  const filled = anchors.filter((a) => a.url).length;
  const pct = Math.round((filled / anchors.length) * 100);

  return (
    <section aria-label="Final deliverables">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4 rounded-3xl bg-white p-6 shadow-[0_6px_20px_-14px_rgba(80,80,160,0.35)]">
        <div>
          <h2 className="text-[20px] font-semibold text-[#1F2937]">Final deliverables</h2>
          <p className="mt-1 text-[14px] text-[#6B7280]">Pin the four links the jury needs. They stay saved in this browser.</p>
        </div>
        <div className="flex min-w-[240px] items-center gap-3">
          <div className="h-3 flex-1 overflow-hidden rounded-full bg-[#EEF1FF]">
            <div className="neon-button h-full rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
          </div>
          <span className="text-[15px] font-semibold text-[#1F2937]">
            {filled}/{anchors.length}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {anchors.map((anchor) => {
          const meta = META[anchor.id];
          const p = PASTELS[meta.pastel];
          const isFilled = Boolean(anchor.url);
          return (
            <div
              key={anchor.id}
              className="flex flex-col overflow-hidden rounded-3xl text-white shadow-[0_14px_28px_-16px_rgba(80,80,160,0.7)] transition hover:-translate-y-0.5"
              style={{ background: p.card }}
            >
              <div className="flex-1 p-5">
                <div className="flex items-start justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/90" style={{ color: meta.pastel === 'yellow' ? '#C26A10' : '#5B5DC1' }}>
                    <AnchorIcon d={meta.icon} />
                  </span>
                  <span
                    className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-semibold ${isFilled ? 'bg-white text-[#15803D]' : 'bg-white/30 text-white'}`}
                  >
                    {isFilled ? (
                      <>
                        <CheckCircle className="h-4 w-4" /> Added
                      </>
                    ) : (
                      'Empty'
                    )}
                  </span>
                </div>
                <h3 className="mt-4 text-[18px] font-semibold">{anchor.label}</h3>
                <p className="text-[13px] text-white/90">{meta.hint}</p>

                <label htmlFor={`anchor-${anchor.id}`} className="sr-only">
                  {anchor.label} link
                </label>
                <div className="mt-4 flex items-center gap-2 rounded-2xl bg-white p-1.5 pl-3 shadow-sm">
                  <input
                    id={`anchor-${anchor.id}`}
                    type="url"
                    value={anchor.url || ''}
                    onChange={(e) => onChange(anchor.id, e.target.value || null)}
                    placeholder="Paste a link"
                    className="min-w-0 flex-1 bg-transparent py-1.5 text-[14px] text-[#1F2937] placeholder:text-[#9CA3AF] focus:outline-none"
                  />
                  {isFilled && (
                    <a
                      href={anchor.url}
                      target="_blank"
                      rel="noreferrer"
                      className="shrink-0 rounded-xl px-3 py-1.5 text-[13px] font-semibold text-white"
                      style={{ background: p.circle }}
                    >
                      Open
                    </a>
                  )}
                </div>
              </div>
              <div className="flex h-3 w-full" style={{ background: p.track }}>
                <div className="transition-all duration-500" style={{ width: isFilled ? '100%' : '12%', background: p.strip }} />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
