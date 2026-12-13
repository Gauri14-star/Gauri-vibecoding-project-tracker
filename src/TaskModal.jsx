// Add / edit / delete modal (M5 crud-modal) + Context field (M9) + Copy Context (M10) + Prompt Timeline (M12).
import { useState, useEffect } from 'react';
import TypeBadge, { TYPE_STYLES } from './TypeBadge.jsx';
import { timeAgo } from './timeAgo.js';
import PromptTimeline from './PromptTimeline.jsx';

const AI_TOOLS = ['Claude', 'ChatGPT', 'Cursor', 'Lovable', 'Replit', 'Other'];

const CONTEXT_TEMPLATE = `## Background\n\n## Constraints\n\n## Tried so far\n\n## Pick up\n`;

const EMPTY_TASK = {
  title: '',
  description: '',
  type: 'feature',
  status: 'todo',
  assignee: '',
  dueDate: '',
  context: CONTEXT_TEMPLATE,
  contextTool: null,
  contextUpdatedAt: null,
  prompts: [],
};

export default function TaskModal({ task, team, stages, onSave, onDelete, onClose, onCopy }) {
  const isNew = !task.id;
  const [form, setForm] = useState({ ...EMPTY_TASK, assignee: team[0], ...task });

  // Close with the Escape key.
  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function updateContext(field, value) {
    setForm((prev) => ({ ...prev, [field]: value, contextUpdatedAt: new Date().toISOString() }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    onSave({ ...form, dueDate: form.dueDate || null });
  }

  const label = 'mb-1 block text-[12px] font-medium text-text-muted';
  const input =
    'w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-text-primary placeholder:text-slate-500 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/30 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-modal-title"
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="glass-strong animate-pop max-h-[90vh] w-full max-w-[560px] overflow-y-auto rounded-3xl p-6"
      >
        <div className={`-mx-6 -mt-6 mb-5 h-1 rounded-t-3xl ${(TYPE_STYLES[form.type] || TYPE_STYLES.feature).topBar}`} />
        <div className="mb-4 flex items-center justify-between">
          <h2 id="task-modal-title" className="font-heading text-xl font-bold text-text-primary">
            {isNew ? 'New vibe task' : 'Edit task'}
          </h2>
          <TypeBadge type={form.type} />
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="f-title" className={label}>Title</label>
            <input
              id="f-title"
              className={input}
              value={form.title}
              onChange={(e) => update('title', e.target.value)}
              placeholder="What needs to happen?"
              autoFocus
              required
            />
          </div>

          <div>
            <label htmlFor="f-desc" className={label}>Description</label>
            <textarea
              id="f-desc"
              className={input}
              rows={3}
              value={form.description}
              onChange={(e) => update('description', e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="f-type" className={label}>Type</label>
              <select id="f-type" className={input} value={form.type} onChange={(e) => update('type', e.target.value)}>
                <option value="feature">Feature</option>
                <option value="bug">Bug</option>
              </select>
            </div>
            <div>
              <label htmlFor="f-status" className={label}>Status</label>
              <select id="f-status" className={input} value={form.status} onChange={(e) => update('status', e.target.value)}>
                {stages.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="f-assignee" className={label}>Assignee</label>
              <select id="f-assignee" className={input} value={form.assignee} onChange={(e) => update('assignee', e.target.value)}>
                {team.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="f-due" className={label}>Due date</label>
              <input
                id="f-due"
                type="date"
                className={input}
                value={form.dueDate || ''}
                onChange={(e) => update('dueDate', e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="f-time" className={label}>Time (calendar)</label>
              <input
                id="f-time"
                type="time"
                step="1800"
                className={input}
                value={form.time || ''}
                onChange={(e) => update('time', e.target.value)}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
            <div className="mb-1 flex items-center justify-between">
              <label htmlFor="f-context" className={label}>Context (Markdown)</label>
              <span className="text-[11px] text-text-muted">
                Last updated {timeAgo(form.contextUpdatedAt)}
              </span>
            </div>
            <textarea
              id="f-context"
              className={`${input} font-mono text-xs`}
              rows={8}
              value={form.context || ''}
              onChange={(e) => updateContext('context', e.target.value)}
              placeholder="Background / Constraints / Tried so far / Pick up"
            />
            <div className="mt-2 flex items-center gap-2">
              <label htmlFor="f-tool" className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-text-muted">AI tool</label>
              <select
                id="f-tool"
                className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs text-text-primary"
                value={form.contextTool || ''}
                onChange={(e) => updateContext('contextTool', e.target.value || null)}
              >
                <option value="">Choose...</option>
                {AI_TOOLS.map((tool) => (
                  <option key={tool} value={tool}>
                    {tool}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <PromptTimeline prompts={form.prompts || []} taskType={form.type} onChange={(list) => update('prompts', list)} />
        </div>

        <div className="mt-6 flex items-center justify-between">
          {isNew ? (
            <span />
          ) : (
            <button
              type="button"
              onClick={() => onDelete(task.id)}
              className="rounded-xl px-3 py-2 text-sm font-medium text-type-bug hover:bg-rose-50"
            >
              Delete
            </button>
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onCopy(form)}
              className="rounded-xl border border-brand-primary/30 bg-[#EEF0FF] px-4 py-2 text-sm font-semibold text-brand-primary hover:bg-brand-primary hover:text-white"
            >
              Copy Context
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-text-primary hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="neon-button rounded-xl px-5 py-2 text-sm font-bold"
            >
              Save
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
