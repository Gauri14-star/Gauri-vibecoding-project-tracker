# Vibecoding Project Tracker: Design

**Status:** Design system for VibeBoard. Complete.

## 1. Mood / vibe

Calm, focused and a little playful: a quiet studio desk where your AI teammates hand you sticky notes.

Visual references: Linear, Notion boards, Things 3

Anti-references: busy Jira dashboards, neon "hacker" themes

## 2. Color palette

### Brand

| Token | Hex | Where it shows up |
|---|---|---|
| `brand-primary` | `#6D28D9` | Header, "+" button, focus rings |
| `brand-accent` | `#8B5CF6` | Highlights, hover states, links |
| `surface-page` | `#F7F7FB` | Page background |
| `surface-card` | `#FFFFFF` | Card background |
| `text-primary` | `#1F2937` | Body text |
| `text-muted` | `#6B7280` | Captions, dates, counts |

### Task type (M6 `tag-style`)

| Token | Hex | When used |
|---|---|---|
| `type-feature` | `#2563EB` | Cards tagged `feature` (accent stripe + sparkle icon) |
| `type-bug` | `#E11D48` | Cards tagged `bug` (accent stripe + bug icon) |

### Due-date states (M8 `due-tint`)

| Token | Hex | When used |
|---|---|---|
| `due-safe` | `#10B981` | More than 2 days out |
| `due-warning` | `#F59E0B` | Less than 24 hours |
| `due-overdue` | `#DC2626` | Past due |
| `due-neutral` | `#9CA3AF` | Done (overrides date) |

## 3. Typography

| Role | Font | Why |
|---|---|---|
| Heading | Space Grotesk | Friendly and slightly techy, gives the board personality. |
| Body | Inter | Very readable at small sizes on cards and in forms. |
| Monospace (tags, badges, code) | JetBrains Mono | Clear for prompts, tags and code snippets in the Context field. |

Sizes: page title 24px semibold; section header 16px semibold uppercase; card title 14px medium; body 14px regular; caption 12px regular muted.

## 4. Component principles

- **Cards:** White, 12px rounded corners, soft shadow, a 4px colored left stripe for the task type, and the owner's initials in a circle at the bottom right.
- **Buttons:** Primary buttons are solid brand-primary with white text; secondary buttons are outlined; every button has a visible focus ring.
- **Modal:** Centered, max 560px wide, dimmed background, fields grouped from most to least important, Save on the right and Delete in red on the left.
- **Empty states:** A short friendly sentence and a dashed outline instead of a blank column.
- **Drag affordance (if used):** The card lifts slightly with a stronger shadow and the target column highlights in brand-accent.

## 5. Voice / microcopy

| Where | Text |
|---|---|
| "+" button label | + New vibe task |
| Empty column placeholder | Nothing here yet. Your next idea goes here. |
| Toast after "Copy as Prompt Context" | Context copied! Paste it into your AI chat. |
| Confirm-delete message | Delete this task? This can't be undone. |
| Handoff toast (M7 `task-owner`) | Handed off to {name}. |

## 6. Logo / wordmark

- **Product name:** VibeBoard
- **Wordmark style:** "Vibe" in Space Grotesk bold, brand-primary, plus "Board" in regular weight, text-primary.

## 7. Out of scope (this hackathon)

No dark mode toggle, no multiple themes, no animations beyond a 200 ms toast fade, no custom icon set (use Lucide icons).