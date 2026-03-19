import type { HTMLAttributes } from "react";

type StatusBadgeTone = "success" | "error" | "warning" | "info" | "brand" | "neutral";
type StatusBadgeSize = "sm" | "md";

type StatusBadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: StatusBadgeTone;
  size?: StatusBadgeSize;
};

const toneClasses: Record<StatusBadgeTone, string> = {
  success: "bg-status-success/10 text-status-success ring-status-success/20",
  error: "bg-status-error/10 text-status-error ring-status-error/20",
  warning: "bg-status-warning/10 text-status-warning ring-status-warning/20",
  info: "bg-status-info/10 text-status-info ring-status-info/20",
  brand: "bg-brand-primary/10 text-brand-primary ring-brand-primary/20",
  neutral: "bg-surface-soft text-text-secondary ring-white/10",
};

const sizeClasses: Record<StatusBadgeSize, string> = {
  sm: "px-2 py-0.5 text-[10px]",
  md: "px-2.5 py-1 text-xs",
};

export default function StatusBadge({
  tone = "neutral",
  size = "sm",
  className = "",
  children,
  ...props
}: StatusBadgeProps) {
  return (
    <span
      className={[
        "inline-flex items-center rounded-md font-black uppercase tracking-wider ring-1",
        toneClasses[tone],
        sizeClasses[size],
        className,
      ].join(" ")}
      {...props}
    >
      {children}
    </span>
  );
}
