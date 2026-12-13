// The four status columns as white cards (inspo "Draft / In Progress / Editing / Done").
// Each task is a draggable chip with a grip handle; drop it on another card to move it.
// Keyboard: arrow keys move a task between cards, Enter opens it.
import { useState } from 'react';
import Icon, { Star, CheckCircle } from './Icons.jsx';
import { Avatar } from './TeamStrip.jsx';
import { getDueState } from './dueTint.js';

const URGENT = {
  warning: 'bg-[#FFF4E0] text-[#B35C00]',
  overdue: 'bg-[#FDECEC] text-[#C92A2A]',
};

// Accent per column, taken from the pastel palette.
const ACCENT = {
  todo: { soft: '#F3EEFF', line: '#B28FF5', dot: '#9D5CF4' },
  'in-progress': { soft: '#FFF6E2', line: '#F7C54C', dot: '#FCAE28' },
  review: { soft: '#EEF1FF', line: '#94A5FD', dot: '#576CEB' },
  done: { soft: '#FFEFFB', line: '#FF89ED', dot: '#EC5DAD' },
};

// Footer chip that filters its column: "prompts" = tasks with logged AI prompts,
// "briefs" = tasks with a context briefing ready to copy into an AI tool.
function FilterChip({ icon, label, n, active, accent, onClick }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      title={active ? 'Show all tasks again' : `Show only tasks with ${label}`}
      style={active ? { background: accent.soft, borderColor: accent.line, color: '#1F2937' } : undefined}
      className="flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#E5E7EB] px-2.5 py-1 text-[12px] font-medium text-[#4B5563] transition hover:border-[#C7CCF5]"
    >
      <Icon name={icon} className="h-4 w-4" />
      <span className="font-semibold text-[#1F2937]">{n}</span> {label}
      {active && <span aria-hidden="true" className="ml-0.5 text-[14px] leading-none text-[#6B7280]">&times;</span>}
    </button>
  );
}

function Grip() {
  return (
    <svg viewBox="0 0 12 20" className="h-5 w-3 shrink-0" aria-hidden="true">
      {[3, 10, 17].map((y) => (
        <g key={y} fill="currentColor">
          <circle cx="3" cy={y} r="1.6" />
          <circle cx="9" cy={y} r="1.6" />
        </g>
      ))}
    </svg>
  );
}

function Item({ task, stageId, onOpen, onMove, dragging, setDragging }) {
  const due = getDueState(task);
  const urgent = URGENT[due.state];
  const accent = ACCENT[stageId];
  const isDone = stageId === 'done';
  return (
    <li
      role="button"
      tabIndex={0}
      draggable
      aria-label={`${task.title}, ${task.type}, ${task.assignee}, ${due.label}. Drag to another card, or use the left and right arrow keys.`}
      title="Drag me to another card"
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', task.id);
        e.dataTransfer.effectAllowed = 'move';
        setDragging(task.id);
      }}
      onDragEnd={() => setDragging(null)}
      onClick={() => onOpen(task)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(task);
        } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          onMove(task.id, e.key === 'ArrowRight' ? 1 : -1);
        }
      }}
      style={{ '--accent': accent.line, '--soft': accent.soft }}
      className={`group relative flex cursor-grab select-none items-center gap-2.5 rounded-2xl border border-[#EEF0F6] bg-white py-3 pl-2 pr-3 shadow-[0_2px_6px_-3px_rgba(80,80,160,0.25)] transition duration-150 hover:-translate-y-0.5 hover:border-[var(--accent)] hover:bg-[var(--soft)] hover:shadow-[0_10px_20px_-12px_rgba(80,80,160,0.55)] focus-visible:border-[var(--accent)] active:cursor-grabbing ${
        dragging === task.id ? 'rotate-[-2deg] opacity-50' : ''
      }`}
    >
      <span className="self-center text-[#C4C8D8] transition group-hover:text-[var(--accent)]">
        <Grip />
      </span>
      <span className="min-w-0 flex-1">
        <span className={`line-clamp-2 text-[15px] font-medium leading-snug ${isDone ? 'text-[#6B7280]' : 'text-[#1F2937]'}`}>{task.title}</span>
        <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
          <span className="flex items-center gap-1.5 text-[12px] text-[#6B7280]">
            <Avatar name={task.assignee} size="h-5 w-5" ring="" />
            {task.assignee === 'GitHub Copilot' ? 'Copilot' : task.assignee}
          </span>
          {task.type === 'bug' && <span className="rounded-full bg-[#FDE7EF] px-2 text-[11px] font-semibold text-[#C2255C]">Bug</span>}
          {urgent && !isDone && <span className={`rounded-full px-2 text-[11px] font-semibold ${urgent}`}>{due.label}</span>}
        </span>
      </span>
      {isDone && <CheckCircle className="h-6 w-6 shrink-0" />}
    </li>
  );
}

export default function StatusCards({ tasks, stages, onOpen, onDropTask }) {
  const [over, setOver] = useState(null);
  const [dragging, setDragging] = useState(null);
  const [filters, setFilters] = useState({});
  const draggedFrom = dragging ? tasks.find((t) => t.id === dragging)?.status : null;

  function moveBy(id, step) {
    const task = tasks.find((t) => t.id === id);
    const i = stages.findIndex((s) => s.id === task.status);
    const next = stages[i + step];
    if (next) onDropTask(id, next.id);
  }

  return (
    <div>
      <p className="mb-3 flex items-center gap-2 text-[13px] text-[#6B7280]">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#5B5DC1] shadow-sm">
          <Grip />
        </span>
        Drag a task by its handle to another card to change its status. Keyboard: left and right arrows.
      </p>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stages.map((stage) => {
          const all = tasks.filter((t) => t.status === stage.id);
          const filter = filters[stage.id];
          const hasPrompts = (t) => (t.prompts || []).length > 0;
          const hasBrief = (t) => (t.context || '').trim().length > 0;
          const list = filter === 'prompts' ? all.filter(hasPrompts) : filter === 'briefs' ? all.filter(hasBrief) : all;
          const toggle = (f) => setFilters((prev) => ({ ...prev, [stage.id]: prev[stage.id] === f ? null : f }));
          const accent = ACCENT[stage.id];
          const isTarget = dragging && draggedFrom !== stage.id;
          const prompts = all.reduce((n, t) => n + (t.prompts?.length || 0), 0);
          const contexts = all.filter(hasBrief).length;
          const worked = all.filter((t) => (t.prompts || []).some((p) => p.outcome === 'worked')).length;
          return (
            <section
              key={stage.id}
              aria-label={`${stage.label}, ${all.length} tasks`}
              onDragOver={(e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                setOver(stage.id);
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) setOver(null);
              }}
              onDrop={(e) => {
                e.preventDefault();
                setOver(null);
                setDragging(null);
                const id = e.dataTransfer.getData('text/plain');
                if (id) onDropTask(id, stage.id);
              }}
              style={over === stage.id ? { background: accent.soft, borderColor: accent.line } : undefined}
              className={`flex min-h-[420px] flex-col rounded-3xl border-2 bg-white p-5 shadow-[0_6px_20px_-14px_rgba(80,80,160,0.35)] transition ${
                over === stage.id ? 'scale-[1.01] border-dashed' : isTarget ? 'border-dashed border-[#D9DDF0]' : 'border-transparent'
              }`}
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-[18px] font-semibold text-[#1F2937]">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: accent.dot }} />
                  {stage.label} <span className="text-[14px] font-normal text-[#9CA3AF]">({all.length})</span>
                </h2>
                <button type="button" aria-label={`More options for ${stage.label}`} className="rounded-full p-1 text-[#6B7280] hover:bg-[#F3F4F6]">
                  <Icon name="dots" className="h-5 w-5" strokeWidth={3} />
                </button>
              </div>

              {filter && (
                <div className="-mt-1 mb-3 flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-[12.5px]" style={{ background: accent.soft }}>
                  <span className="text-[#374151]">
                    Showing <b>{list.length}</b> of {all.length} with {filter === 'prompts' ? 'prompts' : 'a brief'}
                  </span>
                  <button type="button" onClick={() => toggle(filter)} className="shrink-0 rounded-full bg-white px-2.5 py-0.5 font-semibold text-[#5B5DC1] shadow-sm hover:bg-[#F5F7FF]">
                    Show all
                  </button>
                </div>
              )}
              <ul className="scroll-thin -mx-1 flex max-h-[320px] flex-1 flex-col gap-2.5 overflow-y-auto px-1 py-1">
                {list.map((t) => (
                  <Item key={t.id} task={t} stageId={stage.id} onOpen={onOpen} onMove={moveBy} dragging={dragging} setDragging={setDragging} />
                ))}
                {filter && list.length === 0 && !isTarget && (
                  <li className="py-6 text-center text-[13px] text-[#9CA3AF]">No tasks match this filter</li>
                )}
                {((all.length === 0 && !filter) || isTarget) && (
                  <li
                    aria-hidden={list.length > 0}
                    className="flex min-h-[64px] items-center justify-center rounded-2xl border-2 border-dashed text-[13px] font-medium"
                    style={{ borderColor: accent.line, color: accent.dot, background: over === stage.id ? '#fff' : accent.soft }}
                  >
                    {isTarget ? `Drop here to move to ${stage.label}` : 'Nothing here yet, drag a task in'}
                  </li>
                )}
              </ul>

              <div className="mt-auto flex items-center justify-between pt-4">
                {stage.id === 'review' ? (
                  <div className="flex items-center gap-2">
                    <span className="text-[15px] text-[#374151]">Success</span>
                    <span className="flex -space-x-1">
                      {list.slice(0, 3).map((t, i) => (
                        <CheckCircle key={t.id} className="h-5 w-5" color={i < worked ? '#4ADE80' : '#93A5F5'} />
                      ))}
                    </span>
                  </div>
                ) : stage.id === 'done' ? (
                  <span className="text-[14px] text-[#6B7280]">{list.length} shipped</span>
                ) : (
                  <div className="flex items-center gap-2">
                    <FilterChip icon="spark" label={prompts === 1 ? 'prompt' : 'prompts'} n={prompts} active={filter === 'prompts'} accent={accent} onClick={() => toggle('prompts')} />
                    <FilterChip icon="note" label={contexts === 1 ? 'brief' : 'briefs'} n={contexts} active={filter === 'briefs'} accent={accent} onClick={() => toggle('briefs')} />
                  </div>
                )}
                {(stage.id === 'review' || stage.id === 'done') && <Star className="h-6 w-6" />}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
