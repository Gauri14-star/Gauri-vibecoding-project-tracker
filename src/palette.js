// Inspo palette (sampled from the reference dashboard).
// Each teammate owns one pastel; cards, calendar blocks and initials use it.
export const PASTELS = {
  purple: { card: '#B28FF5', strip: 'linear-gradient(90deg,#8B5CF6,#A855F7)', track: '#BE9FFD', circle: 'linear-gradient(135deg,#9F67F5,#7C3AED)' },
  blue: { card: '#94A5FD', strip: 'linear-gradient(90deg,#4F6AF0,#3B9AF5)', track: '#A9BCFF', circle: 'linear-gradient(135deg,#6D8BF6,#4F6AF0)' },
  yellow: { card: '#F7C54C', strip: 'linear-gradient(90deg,#FFA41B,#FF8A3D)', track: '#FED377', circle: 'linear-gradient(135deg,#FFC067,#FF9A2E)' },
  pink: { card: '#FF89ED', strip: 'linear-gradient(90deg,#F0508C,#E84393)', track: '#FF9EF0', circle: 'linear-gradient(135deg,#F472B6,#E84393)' },
};

export const OWNER_PASTEL = {
  Gauri: 'purple',
  'GitHub Copilot': 'blue',
  Claude: 'yellow',
};

export function pastelFor(name) {
  return PASTELS[OWNER_PASTEL[name] || 'pink'];
}

// Progress of a task by its column, used for the bottom strip of a calendar block.
export const STATUS_PROGRESS = { todo: 0.2, 'in-progress': 0.5, review: 0.75, done: 1 };
