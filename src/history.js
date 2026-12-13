// Board history for Vibe Replay.
// Real moves are logged from now on (localStorage). For older tasks (and the demo data)
// the story is rebuilt from what each task already knows: created date, prompt times, status.
const KEY = 'fetchpup.history';
const ORDER = ['todo', 'in-progress', 'review', 'done'];

export function readHistory() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
}

export function logMove(taskId, from, to) {
  if (from === to) return;
  try {
    const list = readHistory();
    list.push({ taskId, from, to, at: new Date().toISOString() });
    localStorage.setItem(KEY, JSON.stringify(list.slice(-500)));
  } catch {
    /* storage full or blocked: replay falls back to rebuilt history */
  }
}

const ms = (iso) => new Date(iso).getTime();

// Every event in time order: created, moved, prompt.
export function buildEvents(tasks, history = readHistory()) {
  const now = Date.now();
  const events = [];

  for (const t of tasks) {
    const prompts = [...(t.prompts || [])].sort((a, b) => ms(a.at) - ms(b.at));
    const real = history.filter((h) => h.taskId === t.id).sort((a, b) => ms(a.at) - ms(b.at));
    const firstPrompt = prompts[0] ? ms(prompts[0].at) : null;
    const lastPrompt = prompts.length ? ms(prompts[prompts.length - 1].at) : null;

    let created = t.createdDate ? new Date(`${t.createdDate}T09:00:00`).getTime() : now - 3600e3;
    if (firstPrompt && created > firstPrompt - 30 * 60e3) created = firstPrompt - 30 * 60e3;
    if (real[0] && created > ms(real[0].at)) created = ms(real[0].at) - 60e3;
    if (created > now) created = now - 60e3;
    events.push({ at: created, kind: 'created', taskId: t.id });

    // Rebuild the moves that happened before real logging started.
    const target = real[0] ? real[0].from : t.status;
    const k = Math.max(0, ORDER.indexOf(target));
    const until = real[0] ? ms(real[0].at) : now;
    if (k > 0) {
      const start = firstPrompt ? Math.max(created + 60e3, firstPrompt - 10 * 60e3) : created + (until - created) * 0.3;
      const end = Math.max(start + 60e3, Math.min(until - 60e3, lastPrompt ? lastPrompt + 20 * 60e3 : created + (until - created) * 0.85));
      for (let i = 1; i <= k; i += 1) {
        const at = k === 1 ? start : start + ((end - start) * (i - 1)) / (k - 1);
        events.push({ at: Math.min(at, until - 1000), kind: 'move', taskId: t.id, to: ORDER[i] });
      }
    }
    real.forEach((h) => events.push({ at: ms(h.at), kind: 'move', taskId: t.id, to: h.to }));
    prompts.forEach((p) => events.push({ at: ms(p.at), kind: 'prompt', taskId: t.id, tool: p.tool, outcome: p.outcome }));
  }

  return events.sort((a, b) => a.at - b.at);
}

// Board state after the first n events: task id -> { status, since } (since = event index it entered).
export function stateAt(events, n) {
  const state = {};
  let prompts = 0;
  let worked = 0;
  for (let i = 0; i < n; i += 1) {
    const e = events[i];
    if (e.kind === 'created') state[e.taskId] = { status: 'todo', since: i };
    else if (e.kind === 'move') state[e.taskId] = { status: e.to, since: i };
    else if (e.kind === 'prompt') {
      prompts += 1;
      if (e.outcome === 'worked') worked += 1;
    }
  }
  return { state, prompts, worked };
}
