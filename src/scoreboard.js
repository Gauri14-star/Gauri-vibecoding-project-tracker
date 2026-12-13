// AI Scoreboard maths. Pure functions, no React.
// Works from every prompt logged in the Prompt Timelines of all tasks.
import { diagnose } from './promptDoctor.js';

// Rank by a smoothed success rate so 1 lucky prompt (1/1 = 100%) does not beat 9/10.
function smoothed(worked, total) {
  return (worked + 1) / (total + 2);
}

export function allPrompts(tasks) {
  return tasks.flatMap((t) => (t.prompts || []).map((p) => ({ ...p, taskId: t.id, taskTitle: t.title, taskType: t.type })));
}

export function buildScoreboard(tasks) {
  const byTool = {};
  for (const task of tasks) {
    const prompts = [...(task.prompts || [])].sort((a, b) => new Date(a.at) - new Date(b.at));
    const perTask = {};
    // Rescue: the first prompt that worked on this task came from a tool
    // other than one that had already failed on it.
    const firstWin = prompts.find((p) => p.outcome === 'worked');
    if (firstWin) {
      const failedBefore = prompts.slice(0, prompts.indexOf(firstWin)).filter((p) => p.outcome !== 'worked' && p.tool !== firstWin.tool);
      if (failedBefore.length) {
        const tool = firstWin.tool || 'Other';
        byTool[tool] ||= { tool, total: 0, worked: 0, solvedTasks: 0, triesToSolve: 0, bug: { total: 0, worked: 0 }, feature: { total: 0, worked: 0 }, firstTry: 0, rescues: 0 };
        byTool[tool].rescues += 1;
      }
    }
    prompts.forEach((p) => {
      const tool = p.tool || 'Other';
      const row = (byTool[tool] ||= { tool, total: 0, worked: 0, solvedTasks: 0, triesToSolve: 0, bug: { total: 0, worked: 0 }, feature: { total: 0, worked: 0 }, firstTry: 0, rescues: 0 });
      row.total += 1;
      row.scoreSum = (row.scoreSum || 0) + (p.score ?? diagnose(p.text, task.type).score);
      const kind = task.type === 'bug' ? row.bug : row.feature;
      kind.total += 1;
      if (p.outcome === 'worked') {
        row.worked += 1;
        kind.worked += 1;
      }
      // Tries until this tool first solved this task.
      const t = (perTask[tool] ||= { tries: 0, solved: false });
      if (t.solved) return;
      t.tries += 1;
      if (p.outcome === 'worked') {
        t.solved = true;
        row.solvedTasks += 1;
        row.triesToSolve += t.tries;
        if (t.tries === 1) row.firstTry += 1;
      }
    });
  }

  const rows = Object.values(byTool).map((r) => ({
    ...r,
    rate: r.total ? r.worked / r.total : 0,
    avgPromptScore: r.total ? Math.round((r.scoreSum || 0) / r.total) : 0,
    avgTries: r.solvedTasks ? r.triesToSolve / r.solvedTasks : null,
    score: smoothed(r.worked, r.total),
    lowData: r.total < 3,
  }));
  rows.sort((a, b) => b.score - a.score || b.total - a.total);
  return rows;
}

const pct = (x) => `${Math.round(x * 100)}%`;

// Plain-language takeaways for the "Mochi's notes" card.
export function insights(rows, tasks = []) {
  const out = [];
  if (!rows.length) return out;
  const [top] = rows;
  out.push(`${top.tool} leads with ${pct(top.rate)} of prompts working (${top.worked} of ${top.total}).`);

  const rescuer = [...rows].sort((a, b) => b.rescues - a.rescues)[0];
  if (rescuer && rescuer.rescues > 0) out.push(`${rescuer.tool} rescued ${rescuer.rescues} ${rescuer.rescues === 1 ? 'task' : 'tasks'} after another AI got stuck.`);

  const sniper = rows.filter((r) => r.tool !== top.tool).sort((a, b) => b.firstTry - a.firstTry)[0];
  if (sniper && sniper.firstTry > 0) out.push(`${sniper.tool} nailed it on the first try ${sniper.firstTry} ${sniper.firstTry === 1 ? 'time' : 'times'}.`);

  const bugPro = rows.filter((r) => r.bug.total > 0).sort((a, b) => smoothed(b.bug.worked, b.bug.total) - smoothed(a.bug.worked, a.bug.total))[0];
  if (bugPro && bugPro.bug.worked > 0) out.push(`Best bug fixer: ${bugPro.tool} (${bugPro.bug.worked} of ${bugPro.bug.total} bug prompts worked).`);

  const struggling = rows.filter((r) => r.total > 0 && r.worked === 0);
  if (struggling.length) out.push(`${struggling.map((r) => r.tool).join(' and ')} ${struggling.length === 1 ? "hasn't" : "haven't"} worked yet. Try adding more context to the brief.`);

  // Does a better Prompt Doctor score mean a better chance of working?
  const scored = allPrompts(tasks).map((p) => ({ ...p, s: p.score ?? diagnose(p.text, p.taskType).score }));
  const hi = scored.filter((p) => p.s >= 60);
  const lo = scored.filter((p) => p.s < 60);
  if (hi.length >= 2 && lo.length >= 2) {
    const r = (list) => Math.round((list.filter((p) => p.outcome === 'worked').length / list.length) * 100);
    out.push(`Prompts scoring 60+ in Prompt Doctor worked ${r(hi)}% of the time, vs ${r(lo)}% below 60.`);
  }

  return out;
}
