// Add / edit / delete modal (M5 crud-modal).
import { useState } from 'react';

const EMPTY_TASK = {
  title: '',
  description: '',
  type: 'feature',
  status: 'todo',
  assignee: '',
  dueDate: '',
};

export default function TaskModal({ task, team, stages, onSave, onDelete, onClose }) {
  const isNew = !task.id;
  const [form, setForm] = useState({ ...EMPTY_TASK, assignee: team[0], ...task });

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    onSave({ ...form, dueDate: form.dueDate || null });
  }

  const label = 'mb-1 block text-xs font-semibold uppercase tracking-wide text-text-muted';
  const input =
    'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-text-primary focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[560px] rounded-2xl bg-surface-card p-6 shadow-xl"
      >
        <h2 className="mb-4 font-heading text-xl font-bold text-text-primary">
          {isNew ? 'New vibe task' : 'Edit task'}
        </h2>

        <div className="space-y-4">
          <div>
            <label className={label}>Title</label>
            <input
              className={input}
              value={form.title}
              onChange={(e) => update('title', e.target.value)}
              placeholder="What needs to happen?"
              autoFocus
              required
            />
          </div>

          <div>
            <label className={label}>Description</label>
            <textarea
              className={input}
              rows={3}
              value={form.description}
              onChange={(e) => update('description', e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={label}>Type</label>
              <select className={input} value={form.type} onChange={(e) => update('type', e.target.value)}>
                <option value="feature">Feature</option>
                <option value="bug">Bug</option>
              </select>
            </div>
            <div>
              <label className={label}>Status</label>
              <select className={input} value={form.status} onChange={(e) => update('status', e.target.value)}>
                {stages.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={label}>Assignee</label>
              <select className={input} value={form.assignee} onChange={(e) => update('assignee', e.target.value)}>
                {team.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={label}>Due date</label>
              <input
                type="date"
                className={input}
                value={form.dueDate || ''}
                onChange={(e) => update('dueDate', e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between">
          {isNew ? (
            <span />
          ) : (
            <button
              type="button"
              onClick={() => onDelete(task.id)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
            >
              Delete
            </button>
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-text-primary hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-brand-primary px-4 py-2 text-sm font-semibold text-white hover:bg-brand-accent"
            >
              Save
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}