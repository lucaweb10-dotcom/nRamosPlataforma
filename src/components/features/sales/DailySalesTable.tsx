"use client";

import { useState } from "react";
import { Plus, Trash2, Loader2 } from "lucide-react";
import { useToast } from "@/components/providers/ToastProvider";
import type { Sale } from "@/types";

type DailySaleRow = {
  id?: string;
  seller_id: string;
  seller_name: string;
  sale_value: number;
  insurance_value: number;
  client_name: string;
  origin_city: string;
  destination_city: string;
  move_date: string;
  ag_sis: "OK" | "NOK" | "";
  client_phone: string;
  observations: string;
};

type DailySalesTableProps = {
  sales: Sale[];
  sellers: Array<{ id: string; full_name: string }>;
  onAddSale: (sale: Partial<Sale>) => Promise<void>;
  onUpdateSale: (id: string, sale: Partial<Sale>) => Promise<void>;
  onDeleteSale: (id: string) => Promise<void>;
  selectedDate: string;
};

export default function DailySalesTable({
  sales,
  sellers,
  onAddSale,
  onUpdateSale,
  onDeleteSale,
  selectedDate,
}: DailySalesTableProps) {
  const toast = useToast();
  const [newRow, setNewRow] = useState<DailySaleRow>({
    seller_id: "",
    seller_name: "",
    sale_value: 0,
    insurance_value: 0,
    client_name: "",
    origin_city: "",
    destination_city: "",
    move_date: selectedDate,
    ag_sis: "",
    client_phone: "",
    observations: "",
  });

  const [editingId, setEditingId] = useState<string | null>(null);

  const handleAddRow = async () => {
    if (!newRow.seller_id || !newRow.client_name || newRow.sale_value <= 0) {
      toast.error("Campos obrigatórios", "Preencha pelo menos: Vendedor, Cliente e Valor");
      return;
    }

    const saleData: Partial<Sale> = {
      seller_id: newRow.seller_id,
      sale_value: newRow.sale_value,
      insurance_value: newRow.insurance_value,
      client_name: newRow.client_name,
      origin_city: newRow.origin_city,
      destination_city: newRow.destination_city,
      move_date: newRow.move_date,
      ag_sis: newRow.ag_sis === "" ? undefined : newRow.ag_sis,
      client_phone: newRow.client_phone,
      observations: newRow.observations,
      title: `Venda - ${newRow.client_name}`,
      status: "PENDENTE_OPERACAO",
    };

    await onAddSale(saleData);

    setNewRow({
      seller_id: "",
      seller_name: "",
      sale_value: 0,
      insurance_value: 0,
      client_name: "",
      origin_city: "",
      destination_city: "",
      move_date: selectedDate,
      ag_sis: "",
      client_phone: "",
      observations: "",
    });
  };

  const handleUpdateRow = async (sale: Sale) => {
    if (editingId === sale.id) {
      await onUpdateSale(sale.id, sale);
      setEditingId(null);
    } else {
      setEditingId(sale.id);
    }
  };

  const dailyTotal = sales.reduce((sum, sale) => sum + (sale.sale_value || 0), 0);

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-[#0E1F18] border-b-2 border-[#19352D]">
              <th className="px-3 py-3 text-left text-xs font-semibold text-[#DADADA] border-r border-[#19352D] min-w-[140px]">
                Vendedor
              </th>
              <th className="px-3 py-3 text-left text-xs font-semibold text-[#DADADA] border-r border-[#19352D] min-w-[120px]">
                Valor
              </th>
              <th className="px-3 py-3 text-left text-xs font-semibold text-[#DADADA] border-r border-[#19352D] min-w-[100px]">
                Seguro
              </th>
              <th className="px-3 py-3 text-left text-xs font-semibold text-[#DADADA] border-r border-[#19352D] min-w-[150px]">
                Cliente
              </th>
              <th className="px-3 py-3 text-left text-xs font-semibold text-[#DADADA] border-r border-[#19352D] min-w-[120px]">
                Origem
              </th>
              <th className="px-3 py-3 text-left text-xs font-semibold text-[#DADADA] border-r border-[#19352D] min-w-[120px]">
                Destino
              </th>
              <th className="px-3 py-3 text-left text-xs font-semibold text-[#DADADA] border-r border-[#19352D] min-w-[110px]">
                DATA
              </th>
              <th className="px-3 py-3 text-left text-xs font-semibold text-[#DADADA] border-r border-[#19352D] min-w-[80px]">
                AGSIS
              </th>
              <th className="px-3 py-3 text-left text-xs font-semibold text-[#DADADA] border-r border-[#19352D] min-w-[110px]">
                Final tel
              </th>
              <th className="px-3 py-3 text-left text-xs font-semibold text-[#DADADA] border-r border-[#19352D] min-w-[120px]">
                Preenchido Clint
              </th>
              <th className="px-3 py-3 text-center text-xs font-semibold text-[#DADADA] min-w-[80px]">
                Ações
              </th>
            </tr>
          </thead>
          <tbody>
            {sales.map((sale) => {
              const sellerProfile = Array.isArray(sale.profiles) 
                ? sale.profiles[0] 
                : sale.profiles;
              const sellerName = sellerProfile?.full_name || "N/A";
              
              return (
                <tr
                  key={sale.id}
                  className="border-b border-[#19352D] hover:bg-[#0E1F18]/50 transition-colors"
                >
                  <td className="px-3 py-2 text-sm text-[#DADADA] border-r border-[#19352D]">
                    {sellerName}
                  </td>
                  <td className="px-3 py-2 text-sm text-[#DADADA] border-r border-[#19352D] font-semibold">
                    {new Intl.NumberFormat("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    }).format(sale.sale_value)}
                  </td>
                  <td className="px-3 py-2 text-sm text-[#DADADA] border-r border-[#19352D]">
                    {sale.insurance_value
                      ? new Intl.NumberFormat("pt-BR", {
                          style: "currency",
                          currency: "BRL",
                        }).format(sale.insurance_value)
                      : "-"}
                  </td>
                  <td className="px-3 py-2 text-sm text-[#DADADA] border-r border-[#19352D]">
                    {sale.client_name || "-"}
                  </td>
                  <td className="px-3 py-2 text-sm text-[#DADADA] border-r border-[#19352D]">
                    {sale.origin_city || "-"}
                  </td>
                  <td className="px-3 py-2 text-sm text-[#DADADA] border-r border-[#19352D]">
                    {sale.destination_city || "-"}
                  </td>
                  <td className="px-3 py-2 text-sm text-[#DADADA] border-r border-[#19352D]">
                    {sale.move_date
                      ? new Date(sale.move_date).toLocaleDateString("pt-BR")
                      : "-"}
                  </td>
                  <td className="px-3 py-2 text-sm border-r border-[#19352D]">
                    {sale.ag_sis === "OK" ? (
                      <span className="px-2 py-1 bg-[#2ECC71]/20 text-[#2ECC71] rounded text-xs font-semibold">
                        OK
                      </span>
                    ) : sale.ag_sis === "NOK" ? (
                      <span className="px-2 py-1 bg-[#FB3640]/20 text-[#FB3640] rounded text-xs font-semibold">
                        NOK
                      </span>
                    ) : (
                      <span className="text-[#A8B0AD]">-</span>
                    )}
                  </td>
                  <td className="px-3 py-2 text-sm text-[#DADADA] border-r border-[#19352D]">
                    {sale.client_phone || "-"}
                  </td>
                  <td className="px-3 py-2 text-sm text-[#DADADA] border-r border-[#19352D]">
                    {sale.observations || "-"}
                  </td>
                  <td className="px-3 py-2 text-center">
                    <button
                      onClick={() => onDeleteSale(sale.id)}
                      className="p-1.5 hover:bg-[#FB3640]/20 rounded transition-colors"
                      title="Excluir"
                    >
                      <Trash2 className="w-4 h-4 text-[#FB3640]" />
                    </button>
                  </td>
                </tr>
              );
            })}

            <tr className="border-b-2 border-[#19352D] bg-[#071A13]">
              <td className="px-3 py-2 border-r border-[#19352D]">
                <select
                  value={newRow.seller_id}
                  onChange={(e) => {
                    const seller = sellers.find((s) => s.id === e.target.value);
                    setNewRow({
                      ...newRow,
                      seller_id: e.target.value,
                      seller_name: seller?.full_name || "",
                    });
                  }}
                  className="w-full px-2 py-1.5 bg-[#0E1F18] border border-[#19352D] rounded text-sm text-[#DADADA] focus:outline-none focus:border-[#FB3640]"
                >
                  <option value="">Selecione...</option>
                  {sellers.map((seller) => (
                    <option key={seller.id} value={seller.id}>
                      {seller.full_name}
                    </option>
                  ))}
                </select>
              </td>
              <td className="px-3 py-2 border-r border-[#19352D]">
                <input
                  type="number"
                  step="0.01"
                  value={newRow.sale_value || ""}
                  onChange={(e) =>
                    setNewRow({ ...newRow, sale_value: parseFloat(e.target.value) || 0 })
                  }
                  placeholder="0,00"
                  className="w-full px-2 py-1.5 bg-[#0E1F18] border border-[#19352D] rounded text-sm text-[#DADADA] focus:outline-none focus:border-[#FB3640]"
                />
              </td>
              <td className="px-3 py-2 border-r border-[#19352D]">
                <input
                  type="number"
                  step="0.01"
                  value={newRow.insurance_value || ""}
                  onChange={(e) =>
                    setNewRow({ ...newRow, insurance_value: parseFloat(e.target.value) || 0 })
                  }
                  placeholder="0,00"
                  className="w-full px-2 py-1.5 bg-[#0E1F18] border border-[#19352D] rounded text-sm text-[#DADADA] focus:outline-none focus:border-[#FB3640]"
                />
              </td>
              <td className="px-3 py-2 border-r border-[#19352D]">
                <input
                  type="text"
                  value={newRow.client_name}
                  onChange={(e) => setNewRow({ ...newRow, client_name: e.target.value })}
                  placeholder="Nome do cliente"
                  className="w-full px-2 py-1.5 bg-[#0E1F18] border border-[#19352D] rounded text-sm text-[#DADADA] focus:outline-none focus:border-[#FB3640]"
                />
              </td>
              <td className="px-3 py-2 border-r border-[#19352D]">
                <input
                  type="text"
                  value={newRow.origin_city}
                  onChange={(e) => setNewRow({ ...newRow, origin_city: e.target.value })}
                  placeholder="Cidade"
                  className="w-full px-2 py-1.5 bg-[#0E1F18] border border-[#19352D] rounded text-sm text-[#DADADA] focus:outline-none focus:border-[#FB3640]"
                />
              </td>
              <td className="px-3 py-2 border-r border-[#19352D]">
                <input
                  type="text"
                  value={newRow.destination_city}
                  onChange={(e) => setNewRow({ ...newRow, destination_city: e.target.value })}
                  placeholder="Cidade"
                  className="w-full px-2 py-1.5 bg-[#0E1F18] border border-[#19352D] rounded text-sm text-[#DADADA] focus:outline-none focus:border-[#FB3640]"
                />
              </td>
              <td className="px-3 py-2 border-r border-[#19352D]">
                <input
                  type="date"
                  value={newRow.move_date}
                  onChange={(e) => setNewRow({ ...newRow, move_date: e.target.value })}
                  className="w-full px-2 py-1.5 bg-[#0E1F18] border border-[#19352D] rounded text-sm text-[#DADADA] focus:outline-none focus:border-[#FB3640]"
                />
              </td>
              <td className="px-3 py-2 border-r border-[#19352D]">
                <select
                  value={newRow.ag_sis}
                  onChange={(e) =>
                    setNewRow({ ...newRow, ag_sis: e.target.value as "OK" | "NOK" | "" })
                  }
                  className="w-full px-2 py-1.5 bg-[#0E1F18] border border-[#19352D] rounded text-sm text-[#DADADA] focus:outline-none focus:border-[#FB3640]"
                >
                  <option value="">-</option>
                  <option value="OK">OK</option>
                  <option value="NOK">NOK</option>
                </select>
              </td>
              <td className="px-3 py-2 border-r border-[#19352D]">
                <input
                  type="text"
                  value={newRow.client_phone}
                  onChange={(e) => setNewRow({ ...newRow, client_phone: e.target.value })}
                  placeholder="Telefone"
                  className="w-full px-2 py-1.5 bg-[#0E1F18] border border-[#19352D] rounded text-sm text-[#DADADA] focus:outline-none focus:border-[#FB3640]"
                />
              </td>
              <td className="px-3 py-2 border-r border-[#19352D]">
                <input
                  type="text"
                  value={newRow.observations}
                  onChange={(e) => setNewRow({ ...newRow, observations: e.target.value })}
                  placeholder="Observações"
                  className="w-full px-2 py-1.5 bg-[#0E1F18] border border-[#19352D] rounded text-sm text-[#DADADA] focus:outline-none focus:border-[#FB3640]"
                />
              </td>
              <td className="px-3 py-2 text-center">
                <button
                  onClick={handleAddRow}
                  className="p-1.5 bg-[#FB3640] hover:bg-[#FB3640]/80 rounded transition-colors"
                  title="Adicionar"
                >
                  <Plus className="w-4 h-4 text-white" />
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between bg-[#0E1F18] border-2 border-[#19352D] rounded-lg p-4">
        <div className="text-sm text-[#A8B0AD]">
          <span className="font-semibold">TOTAL DO DIA:</span>
        </div>
        <div className="text-2xl font-bold text-[#DADADA]">
          {new Intl.NumberFormat("pt-BR", {
            style: "currency",
            currency: "BRL",
          }).format(dailyTotal)}
        </div>
      </div>
    </div>
  );
}
