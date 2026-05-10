# Design

## Theme

Dark. Scene: a gamer at their desk connecting a Samsung phone via USB before a gaming session, in a dimly lit room with ambient monitor light, on a 24-inch monitor at night. The tool is a precision instrument, not a gaming peripheral.

## Color Strategy

**Restrained**: tinted neutrals carry the weight, one accent at <=10% surface.

### Palette (OKLCH)

| Token | Value | Usage |
|---|---|---|
| `--bg-root` | `oklch(0.13 0.006 260)` | Window background |
| `--bg-surface` | `oklch(0.16 0.005 260)` | Cards, panels, elevated surfaces |
| `--bg-surface-raised` | `oklch(0.19 0.004 260)` | Hover states, active surfaces |
| `--border-subtle` | `oklch(0.24 0.004 260)` | Dividers, subtle borders |
| `--border-default` | `oklch(0.32 0.005 260)` | Input borders, focus rings |
| `--text-primary` | `oklch(0.92 0.002 260)` | Headings, body copy, labels |
| `--text-secondary` | `oklch(0.62 0.004 260)` | Descriptions, secondary info |
| `--text-muted` | `oklch(0.42 0.004 260)` | Disabled, placeholder |
| `--accent` | `oklch(0.62 0.14 340)` | Primary actions, focus rings, status indicators |
| `--accent-hover` | `oklch(0.68 0.15 340)` | Hover state for accent elements |
| `--accent-muted` | `oklch(0.35 0.06 340)` | Subtle accent backgrounds |
| `--success` | `oklch(0.64 0.14 150)` | Success states, completion |
| `--warning` | `oklch(0.72 0.12 85)` | Warnings, attention |
| `--error` | `oklch(0.58 0.18 25)` | Errors, destructive actions |

Neutrals tinted toward 260 (cool blue-violet) at chroma 0.002-0.006 to avoid true black. Accent is a muted wine/magenta at oklch(0.62 0.14 340): unexpected for a gaming tool, surgical without being cold.

## Typography

### Font Stack

```
--font-mono: 'JetBrains Mono', 'Cascadia Code', 'Fira Code', monospace;
--font-sans: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
```

JetBrains Mono for UI chrome, status indicators, code paths, technical labels. Inter for body copy and longer text.

### Scale (1.25 ratio minimum between steps)

| Step | Size | Weight | Usage |
|---|---|---|---|
| title | 1.5rem | 500 | Window title, primary heading |
| heading | 1.125rem | 500 | Section headers |
| body | 0.875rem | 400 | Body copy, descriptions |
| label | 0.8125rem | 500 | Button labels, status tags |
| caption | 0.75rem | 400 | Timestamps, metadata |
| mono | 0.8125rem | 400 | Commands, paths, terminal output |

Line height: 1.5 for body, 1.3 for headings, 1.2 for mono text.
Measure: 65ch max for body copy blocks.

## Motion

Rich but purposeful. Tool transitions should feel crisp and deliberate.

- **Easing**: `cubic-bezier(0.16, 1, 0.3, 1)` (ease-out-expo equivalent) for all transitions
- **Duration scale**: 150ms micro (hover, focus), 250ms standard (state changes, reveals), 400ms expressive (panel open, progress completion)
- **Respect** `prefers-reduced-motion`: collapse all durations to 0ms
- **Animate**: opacity, transform (translate/scale), filter (blur). Never layout properties.
- **Progress**: animated step counters, sweeping status indicators, completion pulse
- **State transitions**: slide-up panel reveals, fade-in status updates, scale-down completion

## Layout

- Window: 520px wide, 640px tall minimum. Single column, vertical flow.
- Header zone: device connection status, persistent, 64px
- Action zone: two primary action buttons, full width, 56px tall each, 12px gap
- Log zone: scrollable terminal-style output, flex-grow, monospace
- Footer zone: version, subtle, 32px

## Components

### Action Button
Full-width, rounded (6px), solid accent background. JetBrains Mono label. Loading state shows animated progress indicator. Disabled when no device connected.

### Status Bar
Top-anchored. Shows device connection state: disconnected (muted), connecting (warning + pulse), connected (success + steady). Animated state transitions.

### Log Console
Monospace terminal output. Auto-scrolls to latest. Success lines in green, errors in red, info in secondary text. Subtle left border on each line indicating severity.

### Progress Indicator
Inline, replaces button label during operation. Animated dots or percentage. Never blocks the interface.

## Elevation

| Level | Token | Shadow |
|---|---|---|
| 0 | root | none |
| 1 | surface | `0 1px 2px oklch(0 0 0 / 0.3)` |
| 2 | raised | `0 2px 8px oklch(0 0 0 / 0.4)` |

## Anti-patterns

- No glassmorphism
- No gradient text
- No side-stripe borders
- No hero-metric stats
- No card grids
- No modals (inline everything)
