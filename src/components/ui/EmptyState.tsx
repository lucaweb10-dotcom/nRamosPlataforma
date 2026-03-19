import type { ReactNode } from "react";

type EmptyStateProps = {
  title: string;
  description: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
};

export default function EmptyState({
  title,
  description,
  icon,
  action,
  className = "",
}: EmptyStateProps) {
  return (
    <div
      className={[
        "flex flex-col items-center justify-center rounded-2xl border border-white/5 bg-white/[0.01] px-6 py-10 text-center",
        className,
      ].join(" ")}
    >
      {icon ? <div className="mb-4 text-text-secondary/30">{icon}</div> : null}
      <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-text-primary">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-text-secondary">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
