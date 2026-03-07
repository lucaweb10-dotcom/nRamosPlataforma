import type { HTMLAttributes, ReactNode } from "react";

type CardProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
};

export default function Card({ children, className = "", ...props }: CardProps) {
  return (
    <div
      className={`rounded-md border border-border-card bg-surface-card p-2 ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  );
}
