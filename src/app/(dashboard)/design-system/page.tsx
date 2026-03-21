"use client";

import { Palette, Type, Layout, Zap } from "lucide-react";

export default function DesignSystemPage() {
  const colors = [
    { name: "NIGHT", hex: "#000F08", desc: "Background Principal" },
    { name: "Deep Night", hex: "#071A13", desc: "Background Secundário" },
    { name: "Dark Surface", hex: "#0E1F18", desc: "Cards Principal" },
    { name: "Dark Surface Hover", hex: "#19352D", desc: "Cards Hover" },
    { name: "IMPERIAL", hex: "#FB3640", desc: "Ação Primária" },
    { name: "Soft Blush", hex: "#F2C6C2", desc: "Ação Secundária" },
    { name: "Green", hex: "#2ECC71", desc: "Sucesso" },
    { name: "Amber", hex: "#F5A524", desc: "Alerta" },
    { name: "Blue", hex: "#3FA7FF", desc: "Informação" },
    { name: "Warm Grey", hex: "#DADADA", desc: "Texto Principal" },
    { name: "Soft Grey", hex: "#A8B0AD", desc: "Texto Secundário" },
  ];

  const typography = [
    { name: "Número KPI", size: "32px", weight: "700", class: "text-[32px] font-bold" },
    { name: "Título Página", size: "28px", weight: "600", class: "text-[28px] font-semibold" },
    { name: "Título Card", size: "18px", weight: "600", class: "text-lg font-semibold" },
    { name: "Texto Padrão", size: "15px", weight: "400", class: "text-[15px] font-normal" },
    { name: "Texto Secundário", size: "14px", weight: "400", class: "text-sm font-normal" },
  ];

  const spacing = [
    { name: "XS", value: "4px", class: "w-1 h-1" },
    { name: "SM", value: "8px", class: "w-2 h-2" },
    { name: "MD", value: "16px", class: "w-4 h-4" },
    { name: "LG", value: "24px", class: "w-6 h-6" },
    { name: "XL", value: "32px", class: "w-8 h-8" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-[#DADADA] mb-2">Design System NRamos</h1>
        <p className="text-sm text-[#A8B0AD]">
          Tokens, componentes e diretrizes visuais da plataforma
        </p>
      </div>

      <section>
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-[#19352D] rounded-lg">
            <Palette className="w-5 h-5 text-[#FB3640]" />
          </div>
          <h2 className="text-xl font-semibold text-[#DADADA]">Paleta de Cores</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {colors.map((color) => (
            <div
              key={color.name}
              className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-4 hover:border-[#19352D]/60 transition-colors"
            >
              <div
                className="w-full h-20 rounded-lg mb-3 border border-[#19352D]"
                style={{ backgroundColor: color.hex }}
              />
              <h3 className="text-sm font-semibold text-[#DADADA] mb-1">{color.name}</h3>
              <p className="text-xs text-[#A8B0AD] mb-1">{color.hex}</p>
              <p className="text-xs text-[#A8B0AD]">{color.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-[#19352D] rounded-lg">
            <Type className="w-5 h-5 text-[#FB3640]" />
          </div>
          <h2 className="text-xl font-semibold text-[#DADADA]">Tipografia</h2>
        </div>

        <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-6">
          <div className="space-y-6">
            {typography.map((type) => (
              <div key={type.name} className="border-b border-[#19352D] pb-6 last:border-0 last:pb-0">
                <div className="flex items-baseline justify-between mb-2">
                  <span className="text-sm text-[#A8B0AD]">{type.name}</span>
                  <span className="text-xs text-[#A8B0AD]">
                    {type.size} / {type.weight}
                  </span>
                </div>
                <p className={`${type.class} text-[#DADADA]`}>
                  The quick brown fox jumps over the lazy dog
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-[#19352D] rounded-lg">
            <Layout className="w-5 h-5 text-[#FB3640]" />
          </div>
          <h2 className="text-xl font-semibold text-[#DADADA]">Espaçamento</h2>
        </div>

        <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-6">
          <p className="text-sm text-[#A8B0AD] mb-6">
            Escala baseada em múltiplos de 8px para consistência visual
          </p>
          <div className="space-y-4">
            {spacing.map((space) => (
              <div key={space.name} className="flex items-center gap-4">
                <div className="w-20 text-sm text-[#A8B0AD]">{space.name}</div>
                <div className="w-16 text-sm text-[#A8B0AD]">{space.value}</div>
                <div className={`${space.class} bg-[#FB3640] rounded`} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-[#19352D] rounded-lg">
            <Zap className="w-5 h-5 text-[#FB3640]" />
          </div>
          <h2 className="text-xl font-semibold text-[#DADADA]">Componentes</h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-6">
            <h3 className="text-sm font-semibold text-[#DADADA] mb-4">Botões</h3>
            <div className="space-y-3">
              <button className="w-full px-4 py-2 bg-[#FB3640] text-white rounded-lg font-medium hover:bg-[#FB3640]/90 transition-colors">
                Primário
              </button>
              <button className="w-full px-4 py-2 bg-[#19352D] text-[#DADADA] rounded-lg font-medium hover:bg-[#19352D]/80 transition-colors">
                Secundário
              </button>
              <button className="w-full px-4 py-2 border border-[#19352D] text-[#DADADA] rounded-lg font-medium hover:border-[#19352D]/60 transition-colors">
                Outline
              </button>
            </div>
          </div>

          <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-6">
            <h3 className="text-sm font-semibold text-[#DADADA] mb-4">Cards</h3>
            <div className="space-y-3">
              <div className="bg-[#071A13] rounded-lg p-4 border border-[#19352D]">
                <p className="text-sm text-[#DADADA]">Card Padrão</p>
                <p className="text-xs text-[#A8B0AD] mt-1">Padding: 16px</p>
              </div>
              <div className="bg-[#071A13] rounded-lg p-4 border border-[#19352D] hover:border-[#19352D]/60 transition-colors cursor-pointer">
                <p className="text-sm text-[#DADADA]">Card Hover</p>
                <p className="text-xs text-[#A8B0AD] mt-1">Com estado hover</p>
              </div>
            </div>
          </div>

          <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-6">
            <h3 className="text-sm font-semibold text-[#DADADA] mb-4">Badges de Status</h3>
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-[#2ECC71]/10 text-[#2ECC71]">
                Sucesso
              </span>
              <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-[#F5A524]/10 text-[#F5A524]">
                Alerta
              </span>
              <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-[#FB3640]/10 text-[#FB3640]">
                Erro
              </span>
              <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-[#3FA7FF]/10 text-[#3FA7FF]">
                Info
              </span>
            </div>
          </div>

          <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-6">
            <h3 className="text-sm font-semibold text-[#DADADA] mb-4">Inputs</h3>
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Input padrão"
                className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
              />
              <input
                type="text"
                placeholder="Input com foco"
                className="w-full px-3 py-2 bg-[#071A13] border border-[#FB3640] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-6">
        <h3 className="text-lg font-semibold text-[#DADADA] mb-4">Filosofia de Design</h3>
        <div className="space-y-4 text-sm text-[#A8B0AD]">
          <div>
            <h4 className="text-[#DADADA] font-medium mb-2">Regra 90/10</h4>
            <p>
              A interface deve ser 90% neutra e silenciosa, utilizando cor em apenas 10% da tela
              para destaques reais.
            </p>
          </div>
          <div>
            <h4 className="text-[#DADADA] font-medium mb-2">Semântica de Cores</h4>
            <p>
              As cores carregam significado e não devem ser usadas para mera decoração. A cor
              Imperial nunca deve ser usada para representar um dado neutro em gráficos.
            </p>
          </div>
          <div>
            <h4 className="text-[#DADADA] font-medium mb-2">Dark-First</h4>
            <p>
              Interface otimizada para dashboards profissionais, reduzindo fadiga visual em
              sessões longas de trabalho.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
