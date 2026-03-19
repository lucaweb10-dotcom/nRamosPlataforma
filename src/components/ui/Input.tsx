import type { InputHTMLAttributes } from "react";

type InputProps = InputHTMLAttributes<HTMLInputElement>;

export default function Input({ className = "", ...props }: InputProps) {
  return (
    <input
      className={`w-full h-11 rounded-xl border border-white/5 bg-white/[0.03] px-4 text-sm text-text-primary placeholder:text-text-secondary/30 transition-all focus:border-brand-primary/40 focus:bg-white/[0.05] focus:outline-none focus:ring-4 focus:ring-brand-primary/10 ${className}`.trim()}
      {...props}
    />
  );
}
