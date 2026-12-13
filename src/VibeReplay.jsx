// Vibe Replay: a time-lapse of the board. Tasks appear and slide between columns
// in the order things really happened, with prompts and ships along the way.
import { useEffect, useMemo, useRef, useState } from 'react';
import { buildEvents, stateAt } from './history.js';
import { Avatar } from './TeamStrip.jsx';
import { mochi } from './mochiBus.js';
import { launchConfetti } from './confetti.js';

const ROW = 44;
const HEAD = 52;
const SPEEDS = [1, 2, 4];

function when(ts) {
  return new Date(ts).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

export default function VibeReplay({ tasks, stages, onClose }) {
  const events = useMemo(() => buildEvents(tasks), [tasks]);
  const byId = useMemo(() => Object.fromEntries(tasks.map((t) => [t.id, t])), [tasks]);
  const [n, setN] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(2);
  const closeRef = useRef(null);
  const total = events.length;

  useEffect(() => {
    mochi('replay-start');
    closeRef.current?.focus();
    return () => mochi('replay-close');
  }, []);

  // Advance one event per tick while playing.
  useEffect(() => {
    if (!playing) return undefined;
    if (n >= total) {
      setPlaying(false);
      launchConfetti();
      mochi('replay-end');
      return undefined;
    }
    const t = setTimeout(() => setN((x) => x + 1), 900 / speed);
    return () => clearTimeout(t);
  }, [playing, n, total, speed]);

  // Mochi cheers on every ship during the replay.
  useEffect(() => {
    const e = events[n - 1];
    if (e && e.kind === 'move' && e.to === 'done') mochi('replay-ship', { title: byId[e.taskId]?.title });
  }, [n, events, byId]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === ' ' && e.target.tagName !== 'BUTTON' && e.target.tagName !== 'INPUT') {
        e.preventDefault();
        setPlaying((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const { state, prompts, worked } = stateAt(events, n);
  const current = events[n - 1];
  const shipped = Object.values(state).filter((s) => s.status === 'done').length;

  // Position of every task chip: column + row (ordered by when it entered that column).
  const pos = {};
  const counts = {};
  stages.forEach((st, col) => {
    const here = Object.entries(state)
      .filter(([, s]) => s.status === st.id)
      .sort((a, b) => a[1].since - b[1].since);
    counts[st.id] = here.length;
    here.forEach(([id], row) => {
      pos[id] = { col, row };
    });
  });
  const maxRows = Math.max(4, ...Object.values(counts));

  let caption = 'Press play to rewind your project.';
  if (current) {
    const t = byId[current.taskId];
    const title = t ? `"${t.title}"` : 'A task';
    const label = stages.find((s) => s.id === current.to)?.label;
    caption =
      current.kind === 'created'
        ? `New task: ${title}`
        : current.kind === 'prompt'
          ? `${current.tool} prompt on ${title}: ${current.outcome === 'worked' ? 'worked' : 'did not work'}`
          : current.to === 'done'
            ? `Shipped! ${title}`
            : `${title} moved to ${label}`;
  }

  const restart = () => {
    setN(0);
    setPlaying(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F2937]/40 p-4 backdrop-blur-sm" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label="Vibe Replay" className="w-[min(1100px,96vw)] rounded-[32px] bg-[#F4F7FE] p-6 shadow-[0_40px_80px_-30px_rgba(40,40,120,0.6)]">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-[22px] font-semibold text-[#1F2937]">Vibe Replay</h2>
            <p className="text-[14px] text-[#6B7280]">{current ? when(current.at) : 'The story of your board, from the first task.'}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-white px-3 py-1.5 text-[13px] font-medium text-[#374151] shadow-sm">
              Shipped <b className="text-[#1F2937]">{shipped}</b>/{tasks.length}
            </span>
            <span className="rounded-full bg-white px-3 py-1.5 text-[13px] font-medium text-[#374151] shadow-sm">
              Prompts <b className="text-[#1F2937]">{prompts}</b> · {worked} worked
            </span>
            <button ref={closeRef} type="button" onClick={onClose} aria-label="Close Vibe Replay" className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[18px] text-[#6B7280] shadow-sm hover:text-[#1F2937]">
              &times;
            </button>
          </div>
        </div>

        {/* Board */}
        <div className="relative" style={{ height: HEAD + maxRows * ROW + 12 }}>
          <div className="absolute inset-0 grid grid-cols-4 gap-3">
            {stages.map((st) => (
              <div key={st.id} className="rounded-2xl bg-white px-3 pt-3 shadow-[0_6px_20px_-14px_rgba(80,80,160,0.35)]">
                <p className="text-[14px] font-semibold text-[#1F2937]">
                  {st.label} <span className="font-normal text-[#9CA3AF]">({counts[st.id] || 0})</span>
                </p>
              </div>
            ))}
          </div>
          {tasks.map((t) => {
            const p = pos[t.id];
            const isCurrent = current && current.taskId === t.id;
            const col = p ? p.col : 0;
            const row = p ? p.row : 0;
            return (
              <div
                key={t.id}
                aria-hidden={!p}
                className={`absolute flex items-center gap-2 rounded-xl bg-white px-2 py-1.5 text-[12.5px] text-[#1F2937] ring-1 transition-all duration-700 ease-[cubic-bezier(.34,1.3,.64,1)] ${
                  isCurrent ? 'z-10 ring-2 ring-[#7C8CF8] shadow-[0_10px_20px_-10px_rgba(87,108,235,0.7)]' : 'ring-[#EEF0F6] shadow-sm'
                }`}
                style={{
                  left: `calc(${col} * (25% + 3px) + 8px)`,
                  width: 'calc(25% - 25px)',
                  top: HEAD + row * ROW,
                  opacity: p ? 1 : 0,
                  transform: p ? (isCurrent ? 'scale(1.04)' : 'scale(1)') : 'scale(0.6)',
                }}
              >
                <Avatar name={t.assignee} size="h-5 w-5" ring="" />
                <span className="min-w-0 flex-1 truncate">{t.title}</span>
                {p && p.col === 3 && <span className="text-[#22A55B]" aria-hidden="true">&#10003;</span>}
              </div>
            );
          })}
        </div>

        {/* Caption + controls */}
        <p className="mt-4 min-h-[22px] text-center text-[15px] font-medium text-[#1F2937]" aria-live="polite">
          {caption}
        </p>
        <div className="mt-3 flex items-center gap-3">
          <button
            type="button"
            onClick={() => (n >= total ? restart() : setPlaying((p) => !p))}
            aria-label={playing ? 'Pause' : n >= total ? 'Replay again' : 'Play'}
            className="neon-button flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
          >
            {playing ? (
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
                <rect x="6" y="5" width="4" height="14" rx="1" />
                <rect x="14" y="5" width="4" height="14" rx="1" />
              </svg>
            ) : n >= total ? (
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                <path d="M4 12a8 8 0 1 0 2.5-5.8 M4 4v4h4" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
                <path d="M8 5l11 7-11 7z" />
              </svg>
            )}
          </button>
          <label htmlFor="replay-scrub" className="sr-only">
            Replay position
          </label>
          <input
            id="replay-scrub"
            type="range"
            min={0}
            max={total}
            value={n}
            onChange={(e) => {
              setPlaying(false);
              setN(Number(e.target.value));
            }}
            className="h-2 flex-1 cursor-pointer accent-[#5B6BE8]"
          />
          <span className="w-20 shrink-0 text-right text-[12px] text-[#6B7280]">
            {n} / {total}
          </span>
          <div className="flex shrink-0 rounded-full bg-white p-1 shadow-sm" role="group" aria-label="Speed">
            {SPEEDS.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={speed === s}
                onClick={() => setSpeed(s)}
                className={`rounded-full px-3 py-1 text-[12px] font-semibold ${speed === s ? 'neon-button' : 'text-[#6B7280] hover:text-[#1F2937]'}`}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
