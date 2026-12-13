// Kanban board (M4 data-model, M5 crud-modal, M6 tag-style, M7 task-owner, M8 due-tint, M10 copy-context).
import TypeBadge, { TYPE_STYLES } from './TypeBadge.jsx';
import { Avatar } from './TeamStrip.jsx';
import { useState } from 'react';
import { getDueState, DUE_STYLES } from './dueTint.js';
import { promptStats } from './PromptTimeline.jsx';

const STAGE_DOTS = {
  todo: 'bg-slate-500',
  'in-progress': 'bg-brand-primary',
  review: 'bg-amber-500',
  done: 'bg-emerald-600',
};

function CopyIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V5a2 2 0 012-2h10" />
    </svg>
  );
}

function TaskCard({ task, team, onOpen, onHandoff, onCopy, onMove, highlighted, dragging, setDragging }) {
  const style = TYPE_STYLES[task.type] || TYPE_STYLES.feature;
  const due = getDueState(task);
  const dueStyle = DUE_STYLES[due.state];
  const done = task.status === 'done';
  const stats = promptStats(task.prompts);

  return (
    <div
      role="button"
      tabIndex={0}
      draggable
      aria-label={`Open task: ${task.title}. Use left and right arrow keys to move between columns.`}
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', task.id);
        e.dataTransfer.effectAllowed = 'move';
        setDragging(task.id);
      }}
      onDragEnd={() => setDragging(null)}
      onClick={() => onOpen(task)}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(task);
        } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          onMove(task.id, e.key === 'ArrowRight' ? 1 : -1);
        }
      }}
      className={`glass group relative select-none cursor-grab active:cursor-grabbing ${dragging === task.id ? 'scale-[0.98] opacity-50' : ''} overflow-hidden rounded-2xl p-4 pl-5 transition duration-200 before:absolute before:bottom-3 before:left-0 before:top-3 before:w-[3px] before:rounded-full hover:-translate-y-1 hover:shadow-[0_20px_40px_-15px_rgba(91,91,214,0.35)] ${dueStyle.card} ${style.stripe} ${
        highlighted ? 'ring-2 ring-brand-accent' : ''
      }`}
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <TypeBadge type={task.type} />
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${dueStyle.pill}`}>{due.label}</span>
      </div>

      <p className={`text-[15px] font-semibold leading-snug text-text-primary ${done ? 'text-text-muted line-through decoration-slate-400 decoration-2' : ''}`}>
        {task.title}
      </p>
      {task.description && (
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-text-muted">{task.description}</p>
      )}
      {stats.total > 0 && (
        <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-text-primary ring-1 ring-slate-200">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
          {stats.total} {stats.total === 1 ? 'prompt' : 'prompts'} / {stats.worked} worked
        </p>
      )}

      <div className="mt-4 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <Avatar name={task.assignee} size="h-8 w-8 text-xs" />
          <select
            value=""
            title="Hand off to..."
            aria-label={`Owner: ${task.assignee}. Hand off to another teammate`}
            onKeyDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => onHandoff(task.id, e.target.value)}
            className="min-w-[92px] max-w-[130px] cursor-pointer truncate rounded-lg border-0 bg-transparent py-1 pl-1 pr-6 text-xs font-medium text-text-primary hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
          >
            <option value="" disabled>
              {task.assignee}
            </option>
            {team
              .filter((name) => name !== task.assignee)
              .map((name) => (
                <option key={name} value={name}>
                  Hand off to {name}
                </option>
              ))}
          </select>
        </div>
        <button
          type="button"
          title="Copy Context"
          aria-label={`Copy context for ${task.title}`}
          onClick={(e) => {
            e.stopPropagation();
            onCopy(task);
          }}
          className="flex shrink-0 items-center gap-1 rounded-lg border border-brand-primary/30 bg-[#EEF0FF] px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-brand-primary transition hover:bg-brand-primary hover:text-white"
        >
          <CopyIcon />
          Copy
        </button>
      </div>
    </div>
  );
}

export default function Board({ tasks, stages, team, onOpen, onHandoff, onCopy, onDropTask, highlightId }) {
  const [dragging, setDragging] = useState(null);
  const [overStage, setOverStage] = useState(null);

  // Keyboard move: one column left or right.
  function moveBy(id, step) {
    const task = tasks.find((t) => t.id === id);
    const index = stages.findIndex((s) => s.id === task.status);
    const next = stages[index + step];
    if (next) onDropTask(id, next.id);
  }

  return (
    <main className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      {stages.map((stage) => {
        const columnTasks = tasks.filter((t) => t.status === stage.id);
        return (
          <section
            key={stage.id}
            aria-label={`${stage.label} column, ${columnTasks.length} tasks`}
            onDragOver={(e) => {
              e.preventDefault();
              setOverStage(stage.id);
            }}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setOverStage(null);
            }}
            onDrop={(e) => {
              e.preventDefault();
              const id = e.dataTransfer.getData('text/plain');
              setOverStage(null);
              setDragging(null);
              if (id) onDropTask(id, stage.id);
            }}
            className={`flex flex-col rounded-3xl border p-3 backdrop-blur-sm transition ${
              overStage === stage.id
                ? 'border-brand-primary bg-[#EEF0FF] ring-4 ring-brand-primary/20'
                : 'border-[#ECEEFB] bg-[#F8F9FF]'
            }`}
          >
            <h2 className="mb-3 flex items-center justify-between px-2 pt-1">
              <span className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-text-primary">
                <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${STAGE_DOTS[stage.id]}`} />
                {stage.label}
              </span>
              <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-xs font-semibold text-text-primary ring-1 ring-slate-200">
                {columnTasks.length}
              </span>
            </h2>
            <div className="flex min-h-[120px] flex-col gap-3">
              {columnTasks.length === 0 ? (
                <p className="flex flex-1 items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 p-6 text-center font-mono text-[11px] text-text-muted">
                  {overStage === stage.id ? 'Drop it here' : 'Nothing here yet. Your next idea goes here.'}
                </p>
              ) : (
                columnTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    team={team}
                    onOpen={onOpen}
                    onHandoff={onHandoff}
                    onCopy={onCopy}
                    onMove={moveBy}
                    dragging={dragging}
                    setDragging={setDragging}
                    highlighted={task.id === highlightId}
                  />
                ))
              )}
            </div>
          </section>
        );
      })}
    </main>
  );
}
