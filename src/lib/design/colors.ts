export const LEADERBOARD_BAR_COLORS = [
  "var(--color-brand-primary)",
  "var(--color-status-info)",
  "var(--color-status-success)",
  "var(--color-status-warning)",
  "var(--color-text-secondary)",
] as const;

export const PODIUM_TONE_CLASSES = {
  first: {
    pedestal: "bg-gradient-to-t from-status-warning to-status-warning/80",
    avatarBorder: "border-status-warning ring-8 ring-status-warning/10",
    badge: "bg-status-warning",
  },
  second: {
    pedestal: "bg-gradient-to-t from-status-info to-status-info/80",
    avatarBorder: "border-status-info",
    badge: "bg-status-info",
  },
  third: {
    pedestal: "bg-gradient-to-t from-text-secondary to-text-secondary/80",
    avatarBorder: "border-text-secondary",
    badge: "bg-text-secondary",
  },
} as const;
