# Aivora: Design

**Status:** Design system for Aivora (formerly VibeBoard, then FetchPup). Complete.

## 1. Mood / vibe

Cute but professional: a calm periwinkle dashboard with soft pastel teammate cards, a sidebar like a real SaaS product, and Mochi the pixel puppy keeping you company.

Visual references: Jiron time tracker (Dribbble), Linear, Notion

Anti-references: busy Jira dashboards, low-contrast pastel text, neon gaming RGB

## 2. Color palette

### Brand

| Token | Hex | Where it shows up |
|---|---|---|
| `brand-primary` | `#5B5DC1` | Indigo: active nav bar, badges, focus rings |
| `brand-accent` | `#6D8BF6` to `#4F6CF0` | Blue gradient: active calendar toggle, primary buttons |
| `surface-page` | `#F4F7FE` | App shell (rounded 40px) on a periwinkle gradient (#BBDCFD to #9AB0FC to #6F75FD) |
| `surface-card` | `#FFFFFF` | Cards, columns, sidebar |
| `text-primary` | `#1F2937` | Headings and body text |
| `text-muted` | `#6B7280` | Captions, dates, counts |

### Teammate cards (pastel)

| Token | Hex | Used for |
|---|---|---|
| `pastel-purple` | `#B28FF5` (strip `#9D5CF4`, track `#BE9FFD`) | Gauri's card |
| `pastel-blue` | `#94A5FD` (strip `#576CEB`, track `#9FB2FF`) | GitHub Copilot's card |
| `pastel-yellow` | `#F7C54C` (strip `#FCAE28`, track `#FED377`) | Claude's card |
| `pastel-pink` | `#FF89ED` (strip `#EC5DAD`, track `#FF97F0`) | Whole project card, bugs in the calendar |

Note: the pastel cards copy the Jiron inspo exactly, so white text on them is below WCAG AA (worst: yellow). Body content stays on white cards with AA text.

### Task type (M6 `tag-style`)

| Token | Hex | When used |
|---|---|---|
| `type-feature` | `#3B5BDB` | Cards tagged `feature` (blue edge + sparkle icon + text label) |
| `type-bug` | `#C2255C` | Cards tagged `bug` (pink edge + bug icon + text label) |

### Due-date states (M8 `due-tint`)

| Token | Hex | When used |
|---|---|---|
| `due-safe` | `#2B8A3E` | More than 2 days out |
| `due-warning` | `#B35C00` | Less than 24 hours |
| `due-overdue` | `#C92A2A` | Past due |
| `due-neutral` | `#5B5F7A` | Done (overrides date) |

## 3. Typography

| Role | Font | Why |
|---|---|---|
| Heading | Space Grotesk | Geometric and techy, gives the board a futuristic personality. |
| Body | Inter | Very readable at small sizes on light glass. |
| Monospace (tags, badges, code) | JetBrains Mono | Terminal feel for labels, counters and the Context prompt field. |

Sizes: page title 30px bold; section labels 12px mono uppercase with wide tracking; card title 15px semibold; body 14px regular; caption 11px mono muted.

## 4. Component principles

- **Cards:** White cards with a 1px soft border, a thin left edge in the task-type color, and a soft tint in the corner for the due state. Every state also has a text label, so color is never the only signal. Cards lift on hover and are keyboard focusable.
- **Buttons:** The primary button is a indigo-to-violet gradient with white text (AA contrast); secondary buttons are outlined; every control has a 3px indigo focus ring for keyboard users.
- **Modal:** White panel over a blurred backdrop, max 560px wide, labelled fields, closes with Escape, Save on the right and Delete in pink on the left.
- **Empty states:** A short friendly mono sentence inside a dashed glass outline instead of a blank column.
- **Drag affordance (if used):** The card lifts with a stronger glow and the target column lights up with an indigo border and a soft tint.

## 5. Voice / microcopy

| Where | Text |
|---|---|
| "+" button label | + New vibe task |
| Empty column placeholder | Nothing here yet. Your next idea goes here. |
| Toast after "Copy as Prompt Context" | Context copied! Paste it into your AI chat. |
| Confirm-delete message | Delete this task? This can't be undone. |
| Handoff toast (M7 `task-owner`) | Handed off to {name}. |

## 6. Logo / wordmark

- **Product name:** Aivora
- **Wordmark style:** "Aivora" in Inter semibold, #1F2937, next to a small Mochi puppy. Mascot: Mochi, an illustrated puppy who walks along the bottom of the screen, follows the cursor and gives all feedback in a speech bubble (with sounds).

## 7. Out of scope (this hackathon)

No dark mode toggle (light only), no multiple themes, no heavy animations beyond Mochi's small moves, toast fade and hover lift (all switched off for users with reduced-motion settings), no custom icon set.


## 8. Layout

Copied from the Jiron Time Tracker inspo.

- **Shell:** white-ish `#F4F7FE` panel with 40px corners, floating on the periwinkle gradient.
- **Sidebar (white):** Aivora logo, groups "Main" (Board, AI Insights, Deliverables) and "Communication" (Team), active item with a 3px indigo bar, user at the bottom.
- **Header:** page title left, round white buttons right (new task, settings, help, bell).
- **Board page:**
  1. Four pastel cards (one per teammate + whole project): avatar stack, title, current task, bottom progress strip.
  2. Four white status cards (To Do, In Progress, Review, Done) with avatar rows, drag and drop between them.
  3. "Task Management" week calendar: Month / Day / Week toggle, 08:30+ time axis, pastel task blocks with a progress strip, striped "today" column and a blue "now" line.
