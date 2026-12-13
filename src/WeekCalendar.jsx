// "Task Management" calendar, styled after the inspo (Month / Day / Week).
// Tasks sit on their due date at their time (task.time, or a stable default).
import { useEffect, useRef, useState } from 'react';
import Icon from './Icons.jsx';
import { Avatar } from './TeamStrip.jsx';
import { PASTELS, OWNER_PASTEL, STATUS_PROGRESS } from './palette.js';

const START_HOUR = 6;
const END_HOUR = 24;
const SLOT = 30; // minutes per row
const ROW = 56; // px per 30-min row
const BLOCK = 2; // block height in rows (1 hour)
const SLOTS = ((END_HOUR - START_HOUR) * 60) / SLOT;

function iso(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function startOfWeek(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
}

// Stable default time for tasks that have none (09:00 - 15:30).
export function timeFor(task) {
  if (task.time) return task.time;
  let sum = 0;
  for (let i = 0; i < task.id.length; i += 1) sum += task.id.charCodeAt(i);
  const slot = 2 + (sum % 14);
  const mins = 8 * 60 + slot * SLOT; // defaults stay between 09:00 and 15:30
  return `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;
}

function slotOf(time) {
  const [h, m] = time.split(':').map(Number);
  return Math.max(0, Math.min(SLOTS - 2, Math.round(((h - START_HOUR) * 60 + m) / SLOT)));
}

function colorOf(task) {
  return PASTELS[task.type === 'bug' ? 'pink' : OWNER_PASTEL[task.assignee] || 'pink'];
}

function EventBlock({ task, onOpen, style }) {
  const p = colorOf(task);
  const pct = STATUS_PROGRESS[task.status] ?? 0.2;
  return (
    <button
      type="button"
      onClick={() => onOpen(task)}
      style={{ ...style, background: p.card }}
      aria-label={`${task.title}, ${task.assignee}, ${timeFor(task)}, ${task.status}`}
      className={`absolute flex flex-col overflow-hidden rounded-xl text-left text-white shadow-[0_8px_18px_-10px_rgba(80,80,160,0.6)] transition hover:-translate-y-0.5 ${
        task.status === 'done' ? 'opacity-75' : ''
      }`}
    >
      <div className="flex-1 px-2.5 pt-2">
        <div className="flex items-center gap-1.5">
          <Icon name={task.type === 'bug' ? 'bug' : 'building'} className="h-4 w-4 shrink-0" strokeWidth={1.8} />
          <Avatar name={task.assignee} size="h-5 w-5 text-[8px]" ring="ring-1 ring-white/90" />
          {task.prompts?.length > 0 && (
            <span className="-ml-1 flex h-5 w-5 items-center justify-center rounded-full bg-white text-[9px] font-semibold text-[#6B7280]">
              {task.prompts.length}
            </span>
          )}
          <span className="ml-auto text-[11px] font-semibold">{timeFor(task)}</span>
        </div>
        <p className="mt-1.5 line-clamp-2 text-[12px] font-medium leading-[1.3]">{task.title}</p>
      </div>
      <div className="flex h-2.5 w-full" style={{ background: p.track }}>
        <div style={{ width: `${pct * 100}%`, background: p.strip }} />
      </div>
    </button>
  );
}

export default function WeekCalendar({ tasks, onOpen, onReplay }) {
  const [view, setView] = useState('week');
  const [offset, setOffset] = useState(0);
  const [now, setNow] = useState(new Date());
  const scroller = useRef(null);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!scroller.current) return;
    // Start just above the earliest task this week (or 08:30).
    const keys = new Set(days.map(iso));
    const slots = tasks.filter((t) => keys.has(t.dueDate)).map((t) => slotOf(timeFor(t)));
    scroller.current.scrollTop = slots.length ? Math.max(0, Math.min(...slots) - 1) * ROW : ROW;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, offset]);

  const todayIso = iso(now);
  const base = new Date(now);
  let days = [];
  if (view === 'day') {
    base.setDate(base.getDate() + offset);
    days = [base];
  } else {
    const monday = startOfWeek(now);
    monday.setDate(monday.getDate() + offset * 7);
    days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      return d;
    });
  }

  const minsNow = now.getHours() * 60 + now.getMinutes();
  const nowTop = ((minsNow - START_HOUR * 60) / SLOT) * ROW;
  const showNow = nowTop >= 0 && nowTop <= SLOTS * ROW && days.some((d) => iso(d) === todayIso);

  const tabs = ['month', 'day', 'week'];

  return (
    <section aria-label="Task Management calendar">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h2 className="text-[22px] font-semibold text-[#1F2937]">Task Management</h2>
          {onReplay && (
            <button type="button" onClick={onReplay} title="Watch your board's history as a time-lapse" className="neon-button flex items-center gap-1.5 rounded-full py-1.5 pl-2.5 pr-3.5 text-[13px] font-semibold shadow-[0_6px_14px_-8px_rgba(87,108,235,0.9)]">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                <path d="M8 5l11 7-11 7z" />
              </svg>
              Vibe Replay
            </button>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button type="button" aria-label="Previous" onClick={() => setOffset((o) => o - 1)} className="rounded-full bg-white p-2 text-[#6B7280] shadow-sm hover:text-[#1F2937]">
            <Icon name="chevronLeft" className="h-4 w-4" />
          </button>
          <button type="button" aria-label="Next" onClick={() => setOffset((o) => o + 1)} className="rounded-full bg-white p-2 text-[#6B7280] shadow-sm hover:text-[#1F2937]">
            <Icon name="chevronRight" className="h-4 w-4" />
          </button>
          {tabs.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={view === t}
              onClick={() => {
                setView(t);
                setOffset(0);
              }}
              className={`w-[88px] rounded-full py-2 text-[13px] capitalize transition ${
                view === t ? 'neon-button font-medium' : 'bg-white text-[#374151] hover:bg-[#F9FAFB]'
              }`}
            >
              {t}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setOffset(0)}
            disabled={offset === 0}
            title={offset === 0 ? 'You are on today' : 'Jump back to today'}
            className="w-[88px] rounded-full bg-white py-2 text-[13px] font-medium text-[#374151] transition hover:bg-[#F9FAFB] disabled:cursor-default disabled:text-[#9CA3AF]"
          >
            Today
          </button>
        </div>
      </div>

      {view === 'month' ? (
        <MonthGrid tasks={tasks} onOpen={onOpen} now={now} offset={offset} />
      ) : (
        <div className="rounded-2xl bg-white p-4 shadow-[0_6px_20px_-14px_rgba(80,80,160,0.35)]">
          <div className="flex pl-16">
            {days.map((d) => {
              const today = iso(d) === todayIso;
              return (
                <div key={iso(d)} className={`flex-1 px-1.5 pb-2 pt-1 text-center`}>
                  <div className={`rounded-xl py-1 ${today ? 'today-head text-white shadow-[0_6px_14px_-8px_rgba(87,108,235,0.8)]' : ''}`}>
                    <p className={`text-[13px] ${today ? 'font-semibold' : 'text-[#6B7280]'}`}>
                      {d.toLocaleDateString('en-GB', { weekday: 'long' })}
                    </p>
                    <p className={`text-[11px] ${today ? 'font-medium text-white/90' : 'text-[#9CA3AF]'}`}>
                      {d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div ref={scroller} className="scroll-thin relative max-h-[460px] overflow-y-auto">
            <div className="relative flex" style={{ height: SLOTS * ROW }}>
              <div className="w-16 shrink-0">
                {Array.from({ length: SLOTS }, (_, i) => {
                  const mins = START_HOUR * 60 + i * SLOT;
                  return (
                    <p key={i} className="text-[13px] text-[#374151]" style={{ height: ROW }}>
                      {String(Math.floor(mins / 60)).padStart(2, '0')}:{String(mins % 60).padStart(2, '0')}
                    </p>
                  );
                })}
              </div>

              {days.map((d, dayIdx) => {
                const key = iso(d);
                const today = key === todayIso;
                const dayTasks = tasks.filter((t) => t.dueDate === key);
                // No overlaps: a card that would clash with the one above is moved down
                // just below it. Each card shows its real time, so nothing is misleading.
                const GAP = 6;
                let bottom = -Infinity;
                const placed = dayTasks
                  .map((t) => ({ t, s: slotOf(timeFor(t)) }))
                  .sort((a, b) => a.s - b.s || a.t.id.localeCompare(b.t.id))
                  .map((p) => {
                    const top = Math.max(p.s * ROW + 4, bottom + GAP);
                    bottom = top + ROW * BLOCK - 8;
                    return { ...p, top };
                  });
                return (
                  <div key={key} className={`relative flex-1 ${today ? 'today-stripes rounded-xl' : ''}`}>
                    {placed.map(({ t, top }) => (
                      <EventBlock
                        key={t.id}
                        task={t}
                        onOpen={onOpen}
                        style={{
                          top,
                          height: ROW * BLOCK - 8,
                          left: 6,
                          right: 6,
                        }}
                      />
                    ))}
                  </div>
                );
              })}

              {showNow && (
                <div aria-hidden="true" className="pointer-events-none absolute left-0 right-0 z-[100] flex items-center" style={{ top: nowTop, transform: 'translateY(-50%)' }}>
                  <span className="w-14 shrink-0">
                    <span className="rounded-full bg-[#5B6BE8] px-1.5 py-0.5 text-[11px] font-semibold text-white shadow-sm">
                      {String(now.getHours()).padStart(2, '0')}:{String(now.getMinutes()).padStart(2, '0')}
                    </span>
                  </span>
                  <span className="h-3 w-3 shrink-0 rounded-full border-2 border-white bg-[#5B6BE8] shadow" />
                  <span className="h-[2px] flex-1 bg-[#5B6BE8]" />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function MonthGrid({ tasks, onOpen, now, offset }) {
  const first = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const start = startOfWeek(first);
  const cells = Array.from({ length: 42 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });
  const todayIso = iso(now);
  return (
    <div className="rounded-2xl bg-white p-4 shadow-[0_6px_20px_-14px_rgba(80,80,160,0.35)]">
      <p className="mb-3 text-[15px] font-semibold text-[#1F2937]">
        {first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
      </p>
      <div className="grid grid-cols-7 gap-2">
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
          <p key={d} className="text-center text-[12px] text-[#6B7280]">{d}</p>
        ))}
        {cells.map((d) => {
          const key = iso(d);
          const inMonth = d.getMonth() === first.getMonth();
          const list = tasks.filter((t) => t.dueDate === key);
          return (
            <div key={key} className={`min-h-[86px] rounded-xl p-1.5 ${key === todayIso ? 'today-stripes ring-2 ring-[#94A5FD]' : 'bg-[#F8F9FD]'} ${inMonth ? '' : 'opacity-40'}`}>
              <p className="mb-1 text-right text-[11px] text-[#6B7280]">{d.getDate()}</p>
              {list.slice(0, 2).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onOpen(t)}
                  className="mb-1 block w-full truncate rounded-md px-1.5 py-0.5 text-left text-[10px] font-medium text-white"
                  style={{ background: colorOf(t).card }}
                >
                  {t.title}
                </button>
              ))}
              {list.length > 2 && <p className="text-[10px] text-[#6B7280]">+{list.length - 2} more</p>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
