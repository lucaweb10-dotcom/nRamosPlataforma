"use client";

import { useTheme } from "next-themes";
import { Sun, Moon, User } from "lucide-react";
import { useEffect, useState } from "react";

type TopbarProps = {
  userName: string;
  companyName: string;
  userRole?: string;
  pageTitle?: string;
};

export default function Topbar({ userName, companyName, userRole, pageTitle = "Dashboard" }: TopbarProps) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Evitar hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <header className="sticky top-0 z-50 flex h-16 items-center justify-between border-b border-white/5 bg-bg-primary/70 px-6 shadow-sm backdrop-blur-xl transition-all">
      <div className="flex items-center gap-4">
        <h2 className="text-sm font-semibold tracking-tight text-text-primary">
          {pageTitle}
        </h2>
      </div>

      <div className="flex items-center gap-4">
        {mounted && (
          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-text-secondary transition-colors hover:bg-white/10 hover:text-text-primary dark:border-white/5"
            aria-label="Alternar tema"
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        )}

        <div className="h-6 w-px bg-white/10" />

        <div className="flex items-center gap-3">
          <div className="text-right flex flex-col items-end">
            <p className="text-sm font-bold text-text-primary leading-tight tracking-tighter">{userName}</p>
            <p className="text-[10px] font-medium text-text-secondary/50 uppercase tracking-widest leading-none mt-0.5">{companyName}</p>
            {userRole && (
              <span className="mt-1.5 px-1.5 py-0.5 rounded-md bg-brand-primary/10 text-brand-primary text-[8px] font-black uppercase tracking-[0.2em] ring-1 ring-brand-primary/20">
                {userRole}
              </span>
            )}
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-surface-soft border border-white/5 shadow-inner relative group cursor-pointer hover:bg-white/5 transition-colors">
            <User size={20} className="text-text-secondary group-hover:text-text-primary transition-colors" />
            <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-status-success border-2 border-bg-primary" />
          </div>
        </div>
      </div>
    </header>
  );
}
