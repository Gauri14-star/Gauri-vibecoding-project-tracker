// Kanban board with four columns (M4 data-model, M5 crud-modal).

function initials(name) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function TaskCard({ task, onOpen }) {
  return (
    <div
      onClick={() => onOpen(task)}
      className="cursor-pointer rounded-xl bg-surface-card p-4 shadow-sm ring-1 ring-black/5 transition hover:shadow-md"
    >
      <p className="text-sm font-medium text-text-primary">{task.title}</p>
      <div className="mt-3 flex items-center justify-between">
        <span className="text-xs text-text-muted">{task.assignee}</span>
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-primary text-xs font-semibold text-white">
          {initials(task.assignee)}
        </span>
      </div>
    </div>
  );
}

export default function Board({ tasks, stages, onOpen }) {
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
                columnTasks.map((task) => <TaskCard key={task.id} task={task} onOpen={onOpen} />)
              )}
            </div>
          </section>
        );
      })}
    </main>
  );
}