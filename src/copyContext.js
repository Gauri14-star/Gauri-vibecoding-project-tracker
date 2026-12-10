// Builds the Markdown briefing for "Copy Context" (M10 copy-context).
export function buildContextBlock(task) {
  const lines = [
    `# Task: ${task.title}`,
    '',
    `- Type: ${task.type}`,
    `- Status: ${task.status}`,
    `- Owner: ${task.assignee}`,
    `- Due: ${task.dueDate || 'none'}`,
    '',
    '## Description',
    task.description || '(none)',
    '',
    '## Context',
    task.context || '(none)',
    '',
  ];
  const prompts = task.prompts || [];
  if (prompts.length) {
    lines.push('## Prompts tried so far');
    prompts.forEach((p, i) => {
      lines.push(`${i + 1}. [${p.outcome === 'worked' ? 'worked' : 'did not work'}] (${p.tool}) ${p.text}`);
    });
    lines.push('');
  }
  lines.push('Please help me continue this task.');
  return lines.join('\n');
}

// Backup method for browsers that block navigator.clipboard.
function fallbackCopy(text) {
  const area = document.createElement('textarea');
  area.value = text;
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(area);
  if (!ok) throw new Error('copy failed');
}

export async function copyTaskContext(task) {
  const text = buildContextBlock(task);
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    fallbackCopy(text);
  }
}
