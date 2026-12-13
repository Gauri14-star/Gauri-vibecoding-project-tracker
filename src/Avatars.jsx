// Illustrated avatars for the team (original drawings, no brand logos).
// Gauri = girl with a bun, Claude = round warm robot, GitHub Copilot = blue goggle robot.
// Anyone else gets a friendly face in their pastel.

function Gauri() {
  return (
    <>
      <rect width="64" height="64" fill="#E9DDFF" />
      <circle cx="32" cy="13" r="8" fill="#2D1B3D" />
      <path d="M12 64c0-12 9-19 20-19s20 7 20 19z" fill="#9F67F5" />
      <rect x="27" y="38" width="10" height="9" rx="4" fill="#F2B99A" />
      <path d="M15 34c0-13 7-21 17-21s17 8 17 21c0 6-2 10-4 12V30H19v16c-2-2-4-6-4-12z" fill="#2D1B3D" />
      <ellipse cx="32" cy="32" rx="12" ry="13" fill="#F8C9AE" />
      <path d="M20 29c2-8 7-11 12-11s11 3 13 10c-6 0-12-3-14-7-2 4-6 7-11 8z" fill="#2D1B3D" />
      <circle cx="27.5" cy="33" r="1.6" fill="#2D1B3D" />
      <circle cx="36.5" cy="33" r="1.6" fill="#2D1B3D" />
      <circle cx="24.5" cy="37" r="2" fill="#FF9EC4" opacity=".7" />
      <circle cx="39.5" cy="37" r="2" fill="#FF9EC4" opacity=".7" />
      <path d="M29 38.5c1.8 1.6 4.2 1.6 6 0" stroke="#B4505F" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </>
  );
}

function ClaudeBot() {
  return (
    <>
      <rect width="64" height="64" fill="#FFE7B8" />
      <path d="M14 64c0-10 8-16 18-16s18 6 18 16z" fill="#FF9A2E" />
      <line x1="32" y1="10" x2="32" y2="17" stroke="#C26A10" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="32" cy="9" r="3" fill="#FF7A45" />
      <rect x="15" y="17" width="34" height="29" rx="13" fill="#FFB54D" />
      <rect x="20" y="23" width="24" height="16" rx="8" fill="#FFF6E4" />
      <circle cx="27" cy="30" r="2.4" fill="#5A3412" />
      <circle cx="37" cy="30" r="2.4" fill="#5A3412" />
      <path d="M29 34.5c1.8 1.4 4.2 1.4 6 0" stroke="#5A3412" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <rect x="11" y="27" width="5" height="9" rx="2.5" fill="#FF9A2E" />
      <rect x="48" y="27" width="5" height="9" rx="2.5" fill="#FF9A2E" />
    </>
  );
}

function CopilotBot() {
  return (
    <>
      <rect width="64" height="64" fill="#DCE3FF" />
      <path d="M14 64c0-10 8-16 18-16s18 6 18 16z" fill="#4F6AF0" />
      <rect x="15" y="15" width="34" height="31" rx="11" fill="#6D8BF6" />
      <rect x="17" y="23" width="30" height="13" rx="6.5" fill="#1E2A6B" />
      <circle cx="25.5" cy="29.5" r="4" fill="#7FE7FF" />
      <circle cx="38.5" cy="29.5" r="4" fill="#7FE7FF" />
      <circle cx="26.5" cy="28.5" r="1.3" fill="#fff" />
      <circle cx="39.5" cy="28.5" r="1.3" fill="#fff" />
      <path d="M28 40.5h8" stroke="#1E2A6B" strokeWidth="2" strokeLinecap="round" />
      <path d="M22 15c2-5 6-7 10-7s8 2 10 7" stroke="#4F6AF0" strokeWidth="3" fill="none" strokeLinecap="round" />
    </>
  );
}

function Generic({ color }) {
  return (
    <>
      <rect width="64" height="64" fill="#FFE1F6" />
      <path d="M14 64c0-11 8-17 18-17s18 6 18 17z" fill={color} />
      <circle cx="32" cy="30" r="13" fill="#F8C9AE" />
      <circle cx="27.5" cy="30" r="1.6" fill="#2D1B3D" />
      <circle cx="36.5" cy="30" r="1.6" fill="#2D1B3D" />
      <path d="M29 35c1.8 1.6 4.2 1.6 6 0" stroke="#B4505F" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </>
  );
}

export default function AvatarArt({ name }) {
  return (
    <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
      {name === 'Gauri' ? <Gauri /> : name === 'Claude' ? <ClaudeBot /> : name === 'GitHub Copilot' ? <CopilotBot /> : <Generic color="#E84393" />}
    </svg>
  );
}
