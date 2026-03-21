"use client";

import { useState, useEffect } from "react";
import { Building2, Loader2, Save } from "lucide-react";
import { getCompanyAction, updateCompanyAction } from "@/actions/company";
import { useToast } from "@/components/providers/ToastProvider";

export default function CompanySettingsPage() {
  const [company, setCompany] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();

  const [formData, setFormData] = useState({
    name: "",
    logo_url: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    state: "",
    zipcode: "",
  });

  useEffect(() => {
    loadCompany();
  }, []);

  const loadCompany = async () => {
    setIsLoading(true);
    const { data, error } = await getCompanyAction();
    
    if (error) {
      setError(error);
      toast.error("Erro ao carregar empresa", error);
    } else if (data) {
      setCompany(data);
      setFormData({
        name: data.name || "",
        logo_url: data.logo_url || "",
        phone: data.phone || "",
        email: data.email || "",
        address: data.address || "",
        city: data.city || "",
        state: data.state || "",
        zipcode: data.zipcode || "",
      });
    }
    
    setIsLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    const { data, error } = await updateCompanyAction(formData);

    if (error) {
      toast.error("Erro ao salvar", error);
    } else {
      toast.success("Empresa atualizada", "As informações foram salvas com sucesso");
      setCompany(data);
    }

    setIsSaving(false);
  };

  const updateField = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 text-[#FB3640] animate-spin" />
          <p className="text-sm text-[#A8B0AD]">Carregando configurações...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-[#DADADA]">Configurações da Empresa</h1>
          <p className="text-sm text-[#A8B0AD] mt-1">Gerencie os dados da sua empresa</p>
        </div>
        <div className="bg-[#FB3640]/10 border border-[#FB3640] rounded-lg p-4">
          <p className="text-sm text-[#FB3640]">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#DADADA]">Configurações da Empresa</h1>
        <p className="text-sm text-[#A8B0AD] mt-1">
          Gerencie os dados e informações da sua empresa
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* INFORMAÇÕES BÁSICAS */}
        <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-[#FB3640]/10 rounded-lg">
              <Building2 className="w-5 h-5 text-[#FB3640]" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-[#DADADA]">Informações Básicas</h2>
              <p className="text-xs text-[#A8B0AD]">Dados principais da empresa</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
                Nome da Empresa *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => updateField("name", e.target.value)}
                className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
                placeholder="Nome da sua empresa"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
                URL do Logo
              </label>
              <input
                type="url"
                value={formData.logo_url}
                onChange={(e) => updateField("logo_url", e.target.value)}
                className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
                placeholder="https://exemplo.com/logo.png"
              />
              {formData.logo_url && (
                <div className="mt-3 p-4 bg-[#071A13] rounded-lg border border-[#19352D]">
                  <p className="text-xs text-[#A8B0AD] mb-2">Preview:</p>
                  <img
                    src={formData.logo_url}
                    alt="Logo preview"
                    className="h-16 object-contain"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = "none";
                    }}
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* CONTATO */}
        <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-6">
          <h3 className="text-lg font-semibold text-[#DADADA] mb-4">Contato</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
                Telefone
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => updateField("phone", e.target.value)}
                className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
                placeholder="(00) 0000-0000"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
                E-mail
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => updateField("email", e.target.value)}
                className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
                placeholder="contato@empresa.com"
              />
            </div>
          </div>
        </div>

        {/* ENDEREÇO */}
        <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-6">
          <h3 className="text-lg font-semibold text-[#DADADA] mb-4">Endereço</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
                Endereço Completo
              </label>
              <input
                type="text"
                value={formData.address}
                onChange={(e) => updateField("address", e.target.value)}
                className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
                placeholder="Rua, número, complemento"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
                Cidade
              </label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) => updateField("city", e.target.value)}
                className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
                placeholder="Cidade"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
                Estado
              </label>
              <input
                type="text"
                maxLength={2}
                value={formData.state}
                onChange={(e) => updateField("state", e.target.value.toUpperCase())}
                className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
                placeholder="UF"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
                CEP
              </label>
              <input
                type="text"
                value={formData.zipcode}
                onChange={(e) => updateField("zipcode", e.target.value)}
                className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
                placeholder="00000-000"
              />
            </div>
          </div>
        </div>

        {/* BOTÕES */}
        <div className="flex items-center justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={loadCompany}
            disabled={isSaving}
            className="px-6 py-2 border border-[#19352D] text-[#DADADA] rounded-lg font-medium hover:border-[#19352D]/60 transition-colors disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="px-6 py-2 bg-[#FB3640] text-white rounded-lg font-medium hover:bg-[#FB3640]/90 transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Salvando...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Salvar Alterações
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
