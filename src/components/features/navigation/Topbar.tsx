"use client";

import { User, Settings, LogOut, ChevronDown } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import { logoutAction } from "@/lib/application/auth/logoutAction";

type TopbarProps = {
  userName: string;
  companyName: string;
  userRole?: string;
  pageTitle?: string;
};

function getPageTitle(pathname: string): string {
  const normalizedPath = pathname.replace(/\/$/, '');
  
  if (normalizedPath.includes('/sales')) return 'Vendas';
  if (normalizedPath.includes('/operations')) return 'Operações';
  if (normalizedPath.includes('/users')) return 'Colaboradores';
  if (normalizedPath.includes('/commissions')) return 'Comissões';
  if (normalizedPath.includes('/goals')) return 'Metas';
  if (normalizedPath.includes('/reports')) return 'Relatórios';
  
  return 'Dashboard';
}

export default function Topbar({ userName, companyName, userRole, pageTitle }: TopbarProps) {
  const pathname = usePathname();
  const [currentTitle, setCurrentTitle] = useState(pageTitle || "Dashboard");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCurrentTitle(getPageTitle(pathname));
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await logoutAction();
  };

  return (
    <header className="sticky top-0 z-50 flex h-16 items-center justify-between border-b border-[#19352D]/50 bg-[#0E1F18]/40 backdrop-blur-xl px-4 md:px-6 shadow-[0_8px_32px_-8px_rgba(0,0,0,0.4)] transition-all animate-[fadeSlideIn_0.3s_ease-in-out]">
      {/* Título da Página */}
      <div className="flex items-center">
        <h1 className="text-lg md:text-xl font-bold text-[#DADADA] tracking-tight">
          {currentTitle}
        </h1>
      </div>

      {/* Perfil do Usuário - Card Glassmorphism */}
      <div className="flex items-center gap-3" ref={menuRef}>
        <div className="hidden md:flex items-center gap-3 px-3 py-1.5 rounded-lg bg-[#0E1F18]/60 backdrop-blur-xl border border-[#19352D] hover:border-[#FB3640]/30 transition-all shadow-[0_4px_16px_-4px_rgba(0,0,0,0.3)]">
          <div className="flex flex-col items-end">
            <p className="text-sm font-bold text-[#DADADA] leading-tight">
              {userName}
            </p>
            <p className="text-[10px] font-semibold text-[#A8B0AD] uppercase tracking-wider leading-none mt-0.5">
              nRamos
            </p>
          </div>
          
          {/* Avatar com Badge de Role e Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#0E1F18] to-[#071A13] border-2 border-[#19352D] cursor-pointer hover:border-[#FB3640]/50 hover:scale-105 transition-all shadow-lg"
            >
              <User size={16} className="text-[#DADADA]" />
            </button>

            {/* Dropdown Menu */}
            {isMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 rounded-xl bg-[#0E1F18]/95 backdrop-blur-xl border border-[#19352D] shadow-[0_8px_32px_-8px_rgba(0,0,0,0.6)] animate-[fadeSlideIn_0.2s_ease-in-out] overflow-hidden">
                <div className="p-2">
                  <button
                    onClick={() => {
                      setIsMenuOpen(false);
                      handleLogout();
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-[#FB3640] hover:bg-[#FB3640]/10 transition-all"
                  >
                    <LogOut size={16} className="text-[#FB3640]" />
                    <span>Sair da Plataforma</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Avatar Mobile com Dropdown */}
        <div className="md:hidden relative">
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#0E1F18] to-[#071A13] border-2 border-[#19352D] cursor-pointer hover:border-[#FB3640]/50 transition-all shadow-lg"
          >
            <User size={16} className="text-[#DADADA]" />
          </button>

          {/* Dropdown Menu Mobile */}
          {isMenuOpen && (
            <div className="absolute right-0 mt-2 w-48 rounded-xl bg-[#0E1F18]/95 backdrop-blur-xl border border-[#19352D] shadow-[0_8px_32px_-8px_rgba(0,0,0,0.6)] animate-[fadeSlideIn_0.2s_ease-in-out] overflow-hidden">
              <div className="p-2">
                <button
                  onClick={() => {
                    setIsMenuOpen(false);
                    handleLogout();
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-[#FB3640] hover:bg-[#FB3640]/10 transition-all"
                >
                  <LogOut size={16} className="text-[#FB3640]" />
                  <span>Sair da Plataforma</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
