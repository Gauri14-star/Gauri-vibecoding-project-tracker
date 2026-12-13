// Prompt Timeline (M12 secret-sauce): log every prompt you tried for a task,
// which AI tool you used, and whether it worked.
import { mochi } from './mochiBus.js';
import { useState } from 'react';
import { timeAgo } from './timeAgo.js';

const TOOLS = ['Claude', 'ChatGPT', 'Cursor', 'Copilot', 'Lovable', 'Replit', 'Other'];

export function promptStats(prompts = []) {
  const worked = prompts.filter((p) => p.outcome === 'worked').length;
  return { total: prompts.length, worked };
}

export default function PromptTimeline({ prompts = [], onChange }) {
  const [text, setText] = useState('');
  const [tool, setTool] = useState('Claude');

  function addPrompt(outcome) {
    if (!text.trim()) return;
    const entry = {
      id: String(Date.now()),
      text: text.trim(),
      tool,
      outcome,
      at: new Date().toISOString(),
    };
    onChange([...prompts, entry]);
    mochi(outcome === 'worked' ? 'worked' : 'failed');
    setText('');
  }

  function removePrompt(id) {
    onChange(prompts.filter((p) => p.id !== id));
  }

  const { total, worked } = promptStats(prompts);

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-text-muted">
          Prompt timeline
        </span>
        <span className="font-mono text-[11px] text-text-muted">
          {total} {total === 1 ? 'prompt' : 'prompts'} / {worked} worked
        </span>
      </div>

      {prompts.length > 0 && (
        <ol className="mb-3 space-y-2 border-l-2 border-slate-300 pl-4">
          {prompts.map((p, i) => (
            <li key={p.id} className="relative">
              <span
                aria-hidden="true"
                className={`absolute -left-[23px] top-1.5 h-3 w-3 rounded-full ring-2 ring-white ${
                  p.outcome === 'worked' ? 'bg-emerald-600' : 'bg-rose-600'
                }`}
              />
              <div className="flex items-start justify-between gap-2 rounded-xl bg-white p-2 ring-1 ring-slate-200">
                <div className="min-w-0">
                  <p className="text-xs text-text-primary">
                    <span className="font-semibold">#{i + 1}</span> {p.text}
                  </p>
                  <p className="mt-1 font-mono text-[10px] text-text-muted">
                    {p.tool} / {timeAgo(p.at)} /{' '}
                    <span className={p.outcome === 'worked' ? 'font-semibold text-emerald-700' : 'font-semibold text-rose-700'}>
                      {p.outcome === 'worked' ? 'Worked' : 'Did not work'}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removePrompt(p.id)}
                  aria-label={`Remove prompt ${i + 1}`}
                  className="shrink-0 rounded-md px-1.5 text-sm text-text-muted hover:bg-slate-100 hover:text-text-primary"
                >
                  x
                </button>
              </div>
            </li>
          ))}
        </ol>
      )}

      <label htmlFor="f-prompt" className="sr-only">
        New prompt
      </label>
      <textarea
        id="f-prompt"
        rows={2}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Paste the prompt you just tried..."
        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-text-primary placeholder:text-slate-500 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
      />
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <label htmlFor="f-prompt-tool" className="sr-only">
          AI tool used
        </label>
        <select
          id="f-prompt-tool"
          value={tool}
          onChange={(e) => setTool(e.target.value)}
          className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs text-text-primary"
        >
          {TOOLS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => addPrompt('worked')}
          className="rounded-lg border border-emerald-600/40 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
        >
          + Worked
        </button>
        <button
          type="button"
          onClick={() => addPrompt('failed')}
          className="rounded-lg border border-rose-600/40 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-800 hover:bg-rose-100"
        >
          + Did not work
        </button>
      </div>
    </div>
  );
}
