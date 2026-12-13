// Prompt Timeline (M12 secret-sauce): log every prompt you tried for a task,
// which AI tool you used, and whether it worked.
// Prompt Doctor scores the new prompt 0-100 while you type and shows what is missing.
import { useRef, useState } from 'react';
import { mochi } from './mochiBus.js';
import { timeAgo } from './timeAgo.js';
import { diagnose, LEVELS } from './promptDoctor.js';

const TOOLS = ['Claude', 'ChatGPT', 'Cursor', 'Copilot', 'Lovable', 'Replit', 'Other'];

export function promptStats(prompts = []) {
  const worked = prompts.filter((p) => p.outcome === 'worked').length;
  return { total: prompts.length, worked };
}

function ScoreRing({ score, color, size = 64 }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className="shrink-0" role="img" aria-label={`Prompt score ${score} out of 100`}>
      <circle cx="32" cy="32" r={r} fill="none" stroke="#EEF0F6" strokeWidth="7" />
      <circle
        cx="32"
        cy="32"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="7"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - score / 100)}
        transform="rotate(-90 32 32)"
        style={{ transition: 'stroke-dashoffset 0.4s ease, stroke 0.3s' }}
      />
      <text x="32" y="37" textAnchor="middle" fontSize="17" fontWeight="700" fill="#1F2937" fontFamily="Inter, sans-serif">
        {score}
      </text>
    </svg>
  );
}

function Doctor({ text, taskType, onAdd }) {
  const d = diagnose(text, taskType);
  const lvl = LEVELS[d.level];
  const empty = !text.trim();
  return (
    <div className="mt-2 rounded-2xl border border-[#EEF0F6] bg-white p-3" aria-live="polite">
      <div className="flex items-center gap-3">
        <ScoreRing score={d.score} color={empty ? '#C4C8D8' : lvl.color} />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 text-[13px] font-semibold text-[#1F2937]">
            Prompt Doctor
            {!empty && (
              <span className="rounded-full px-2 py-0.5 text-[11px] font-semibold" style={{ background: lvl.soft, color: lvl.color }}>
                {lvl.label}
              </span>
            )}
          </p>
          <p className="mt-0.5 text-[12.5px] leading-snug text-[#4B5563]">{empty ? 'Start typing and I will score your prompt from 0 to 100.' : d.tip}</p>
        </div>
      </div>
      {!empty && (
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {d.checks.map((c) => (
            <li key={c.id}>
              {c.ok ? (
                <span className="flex items-center gap-1 rounded-full bg-[#E6F8EE] px-2.5 py-1 text-[11.5px] font-medium text-[#15803D]">
                  <svg viewBox="0 0 16 16" className="h-3 w-3" aria-hidden="true">
                    <path d="M3 8.5l3 3 7-7" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {c.label}
                </span>
              ) : c.add ? (
                <button
                  type="button"
                  onClick={() => onAdd(c.add)}
                  title={`${c.tip} Click to add a starter line.`}
                  className="flex items-center gap-1 rounded-full border border-dashed border-[#C7CCF5] bg-[#F8F9FF] px-2.5 py-1 text-[11.5px] font-medium text-[#4F6AF0] hover:border-[#94A5FD] hover:bg-[#EEF1FF]"
                >
                  + {c.label}
                </button>
              ) : (
                <span title={c.tip} className="rounded-full border border-dashed border-[#E5E7EB] px-2.5 py-1 text-[11.5px] font-medium text-[#6B7280]">
                  {c.label}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function PromptTimeline({ prompts = [], onChange, taskType = 'feature' }) {
  const [text, setText] = useState('');
  const [tool, setTool] = useState('Claude');
  const boneGiven = useRef(false);
  const area = useRef(null);

  function changeText(next) {
    setText(next);
    const { score } = diagnose(next, taskType);
    // Mochi brings a bone the first time a draft reaches 80+.
    if (score >= 80 && !boneGiven.current) {
      boneGiven.current = true;
      mochi('bone', { title: String(score) });
    }
    if (!next.trim()) boneGiven.current = false;
  }

  function addLine(line) {
    const next = text.trim() ? text.replace(/\s+$/, '') + line : line.replace(/^\n/, '');
    changeText(next);
    requestAnimationFrame(() => {
      if (!area.current) return;
      area.current.focus();
      area.current.setSelectionRange(next.length, next.length);
    });
  }

  function addPrompt(outcome) {
    if (!text.trim()) return;
    const entry = {
      id: String(Date.now()),
      text: text.trim(),
      tool,
      outcome,
      score: diagnose(text, taskType).score,
      at: new Date().toISOString(),
    };
    onChange([...prompts, entry]);
    mochi(outcome === 'worked' ? 'worked' : 'failed');
    setText('');
    boneGiven.current = false;
  }

  function removePrompt(id) {
    onChange(prompts.filter((p) => p.id !== id));
  }

  const { total, worked } = promptStats(prompts);

  return (
    <div className="rounded-2xl border border-[#EEF0F6] bg-[#F8F9FD] p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-[14px] font-semibold text-[#1F2937]">Prompt timeline</span>
        <span className="text-[12px] text-[#6B7280]">
          {total} {total === 1 ? 'prompt' : 'prompts'} · {worked} worked
        </span>
      </div>

      {prompts.length > 0 && (
        <ol className="mb-3 space-y-2 border-l-2 border-[#DDE1F0] pl-4">
          {prompts.map((p, i) => {
            const s = p.score ?? diagnose(p.text, taskType).score;
            const lvl = LEVELS[s >= 80 ? 'healthy' : s >= 50 ? 'okay' : 'weak'];
            return (
              <li key={p.id} className="relative">
                <span aria-hidden="true" className={`absolute -left-[23px] top-3 h-3 w-3 rounded-full ring-2 ring-white ${p.outcome === 'worked' ? 'bg-[#22A55B]' : 'bg-[#E5484D]'}`} />
                <div className="flex items-start justify-between gap-2 rounded-xl bg-white p-2.5 ring-1 ring-[#EEF0F6]">
                  <div className="min-w-0">
                    <p className="text-[13px] text-[#1F2937]">
                      <span className="font-semibold">#{i + 1}</span> {p.text}
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-1.5 text-[11.5px] text-[#6B7280]">
                      {p.tool} · {timeAgo(p.at)}
                      <span className={`rounded-full px-2 font-semibold ${p.outcome === 'worked' ? 'bg-[#E6F8EE] text-[#15803D]' : 'bg-[#FDECEC] text-[#C92A2A]'}`}>
                        {p.outcome === 'worked' ? 'Worked' : 'Did not work'}
                      </span>
                      <span className="rounded-full px-2 font-semibold" style={{ background: lvl.soft, color: lvl.color }} title="Prompt Doctor score">
                        Score {s}
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removePrompt(p.id)}
                    aria-label={`Remove prompt ${i + 1}`}
                    className="shrink-0 rounded-md px-1.5 text-[14px] text-[#9CA3AF] hover:bg-[#F3F4F6] hover:text-[#1F2937]"
                  >
                    &times;
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      <label htmlFor="f-prompt" className="mb-1 block text-[12px] font-medium text-[#6B7280]">
        New prompt
      </label>
      <textarea
        id="f-prompt"
        ref={area}
        rows={3}
        value={text}
        onChange={(e) => changeText(e.target.value)}
        placeholder="Paste the prompt you just tried..."
        className="w-full rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-[13px] text-[#1F2937] placeholder:text-[#9CA3AF] focus:border-[#94A5FD] focus:outline-none focus:ring-2 focus:ring-[#94A5FD]/25"
      />

      <Doctor text={text} taskType={taskType} onAdd={addLine} />

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <label htmlFor="f-prompt-tool" className="sr-only">
          AI tool used
        </label>
        <select
          id="f-prompt-tool"
          value={tool}
          onChange={(e) => setTool(e.target.value)}
          className="rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-[13px] text-[#1F2937]"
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
          disabled={!text.trim()}
          className="rounded-lg border border-[#22A55B]/40 bg-[#E6F8EE] px-3 py-1.5 text-[13px] font-semibold text-[#15803D] hover:bg-[#D3F2E0] disabled:opacity-40"
        >
          + Worked
        </button>
        <button
          type="button"
          onClick={() => addPrompt('failed')}
          disabled={!text.trim()}
          className="rounded-lg border border-[#E5484D]/40 bg-[#FDECEC] px-3 py-1.5 text-[13px] font-semibold text-[#C92A2A] hover:bg-[#FAD9D9] disabled:opacity-40"
        >
          + Did not work
        </button>
      </div>
    </div>
  );
}
