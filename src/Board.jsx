// Kanban board (M4 data-model, M5 crud-modal, M6 tag-style, M7 task-owner, M8 due-tint, M10 copy-context).
import TypeBadge, { TYPE_STYLES } from './TypeBadge.jsx';
import { Avatar } from './TeamStrip.jsx';
import { getDueState, DUE_STYLES } from './dueTint.js';

function TaskCard({ task, team, onOpen, onHandoff, onCopy, highlighted }) {
  const style = TYPE_STYLES[task.type] || TYPE_STYLES.feature;
  const due = getDueState(task);
  const dueStyle = DUE_STYLES[due.state];
  return (
    <div
      onClick={() => onOpen(task)}
      className={`cursor-pointer rounded-xl border-l-4 p-4 ${dueStyle.card} shadow-sm ring-1 transition hover:shadow-md ${style.stripe} ${
        highlighted ? 'ring-2 ring-brand-accent' : 'ring-black/5'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium text-text-primary">{task.title}</p>
        <TypeBadge type={task.type} />
      </div>
      <div className="mt-2 flex items-center justify-between">
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${dueStyle.pill}`}>
          {due.label}
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onCopy(task);
          }}
          className="rounded-md bg-brand-primary/10 px-2 py-1 text-[11px] font-semibold text-brand-primary hover:bg-brand-primary hover:text-white"
        >
          Copy Context
        </button>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Avatar name={task.assignee} size="h-8 w-8 text-sm" />
          <span className="text-xs font-medium text-text-primary">{task.assignee}</span>
        </div>
        <select
          value=""
          onClick={(e) => e.stopPropagation()}
          onChange={(e) => onHandoff(task.id, e.target.value)}
          className="rounded-md border border-gray-300 bg-white px-1 py-1 text-xs text-text-muted"
        >
          <option value="" disabled>
            Hand off to...
          </option>
          {team
            .filter((name) => name !== task.assignee)
            .map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
        </select>
      </div>
    </div>
  );
}

export default function Board({ tasks, stages, team, onOpen, onHandoff, onCopy, highlightId }) {
  return (
    <main className="grid grid-cols-4 gap-4">
      {stages.map((stage) => {
        const columnTasks = tasks.filter((t) => t.status === stage.id);
        return (
          <section key={stage.id} className="rounded-xl bg-white/60 p-3 ring-1 ring-black/5">
            <h2 className="mb-3 flex items-center justify-between font-heading text-sm font-semibold uppercase tracking-wide text-text-primary">
              {stage.label}
              <span className="rounded-full bg-brand-primary/10 px-2 py-0.5 text-xs text-brand-primary">
                {columnTasks.length}
              </span>
            </h2>
            <div className="flex flex-col gap-3">
              {columnTasks.length === 0 ? (
                <p className="rounded-xl border-2 border-dashed border-gray-300 p-4 text-center text-xs text-text-muted">
                  Nothing here yet. Your next idea goes here.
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
