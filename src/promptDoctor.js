// Prompt Doctor: scores a prompt 0-100 as you type, with plain-language checks.
// Rule based (no AI call), so it is instant, free and works offline.

const STACK = /\b(react|tailwind|vite|next(\.js)?|vue|svelte|angular|typescript|javascript|js|ts|css|html|node|express|python|django|flask|supabase|firebase|postgres|sql|api|json|localstorage|figma|jsx|tsx|component|hook|useState|useEffect|props?)\b|\.(jsx?|tsx?|css|html|py|md)\b/i;
const ACTION = /^\s*(please\s+)?(add|create|build|make|write|fix|refactor|change|update|replace|remove|rename|move|implement|explain|convert|debug|style|turn|generate|use|give|show)\b/i;
const CONSTRAINT = /\b(only|don'?t|do not|never|without|keep|must|no (new )?(libraries|library|packages|dependencies)|instead of|avoid|max(imum)?|at most|under \d+|same)\b/i;
const OUTCOME = /\b(should|so that|expected|result|return(s|ing)?|output|look like|when i|after|then|until|must show|shows?|display(s|ed)?)\b/i;
const DETAIL = /(\d+\s*(px|ms|s|%|rem|columns?|items?|chars?)|#[0-9a-fA-F]{3,6}\b|\d+(\.\d+)?:1\b|`[^`]+`|"[^"]+"|'[^']{3,}'|\b[a-z]+[A-Z][a-zA-Z]+\b|\b[A-Z][a-z]+[A-Z][a-zA-Z]+\b)/;
const BUG_INFO = /\b(error|errors|exception|console|stack ?trace|undefined|null|crash(es)?|broken|instead|actually|happens|(on|in) (safari|chrome|firefox|mobile|iphone|android)|steps?)\b/i;
const VAGUE = /\b(fix it|make it (better|nice|good|work)|doesn'?t work|not working|something|stuff|etc\.?|whatever|somehow|asap|like before)\b/gi;

export function diagnose(text, taskType = 'feature') {
  const t = (text || '').trim();
  const words = t ? t.split(/\s+/).length : 0;
  const isBug = taskType === 'bug';

  const checks = [
    {
      id: 'action',
      label: 'Starts with a clear action',
      tip: 'Start with a verb, like "Add", "Fix" or "Refactor".',
      add: 'Add ',
      ok: ACTION.test(t),
      pts: 10,
    },
    {
      id: 'length',
      label: 'Enough detail (12+ words)',
      tip: 'Say a bit more: what, where and why.',
      ok: words >= 12,
      partial: words >= 6,
      pts: 15,
    },
    {
      id: 'stack',
      label: 'Names your stack or file',
      tip: 'Tell the AI your tools, e.g. "React + Tailwind" or the file name.',
      add: '\nStack: React 18 + Tailwind CSS (Vite).',
      ok: STACK.test(t),
      pts: 20,
    },
    {
      id: 'constraint',
      label: 'Sets limits',
      tip: 'Add what the AI must NOT do, e.g. "no new libraries, keep my classes".',
      add: '\nConstraints: no new libraries, keep my existing Tailwind classes.',
      ok: CONSTRAINT.test(t),
      pts: 20,
    },
    {
      id: 'outcome',
      label: 'Describes the result',
      tip: 'Say what "done" looks like: "When I click X, it should Y."',
      add: '\nExpected result: when I ..., it should ...',
      ok: OUTCOME.test(t),
      pts: 20,
    },
    isBug
      ? {
          id: 'bug',
          label: 'Explains what goes wrong',
          tip: 'For a bug: paste the error, or say what happens instead and where.',
          add: '\nWhat happens instead: ... (error message / browser).',
          ok: BUG_INFO.test(t),
          pts: 15,
        }
      : {
          id: 'detail',
          label: 'Has specifics',
          tip: 'Add a concrete detail: a size, a name, a color or an example.',
          add: '\nDetails: ...',
          ok: DETAIL.test(t),
          pts: 15,
        },
  ];

  let score = checks.reduce((n, c) => n + (c.ok ? c.pts : c.partial ? Math.round(c.pts / 2) : 0), 0);
  const vague = t.match(VAGUE) || [];
  const penalty = Math.min(20, vague.length * 10);
  score = Math.max(0, Math.min(100, score - penalty));
  if (!t) score = 0;

  const level = score >= 80 ? 'healthy' : score >= 50 ? 'okay' : 'weak';
  const firstMiss = checks.find((c) => !c.ok);
  const tip = vague.length
    ? `Swap vague words like "${vague[0].trim()}" for exactly what you want.`
    : firstMiss
      ? firstMiss.tip
      : 'Looks great. Send it!';

  return { score, level, checks, tip, vague };
}

export const LEVELS = {
  weak: { label: 'Needs a vet', color: '#E5484D', soft: '#FDECEC' },
  okay: { label: 'Getting there', color: '#F59E0B', soft: '#FFF4E0' },
  healthy: { label: 'Healthy prompt', color: '#22A55B', soft: '#E6F8EE' },
};
