"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Card from "../ui/Card";
import Button from "../ui/Button";
import SaleFormModal from "./SaleFormModal";
import { createSaleAction } from "../../actions/createSale";
import { Sale } from "../../types";

export default function SalesTable({ sales }: { sales: Sale[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const filtered = sales.filter((s) => {
    const name = Array.isArray(s.profiles) ? s.profiles[0]?.full_name : s.profiles?.full_name;
    return (
      s.title.toLowerCase().includes(filter.toLowerCase()) || 
      (name && name.toLowerCase().includes(filter.toLowerCase()))
    );
  });

  const handleCreateSale = async (saleData: any) => {
    const { error } = await createSaleAction(saleData);
    
    if (error) {
      alert(`Erro ao criar venda: ${error}`);
      return;
    }
    
    router.refresh();
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-6">
        <input 
          placeholder="Buscar venda ou vendedor..." 
          className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-brand-primary/50"
          value={filter}
          onChange={e => setFilter(e.target.value)}
        />
        <Button onClick={() => setIsModalOpen(true)}>Lançar Venda</Button>
      </div>

      <SaleFormModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateSale}
      />

      <Card className="overflow-hidden p-0 border-white/5 bg-white/[0.02]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-text-secondary">
            <thead className="text-xs uppercase bg-white/5 text-text-primary border-b border-white/10">
              <tr>
                <th className="px-6 py-4 font-black tracking-widest">Negócio</th>
                <th className="px-6 py-4 font-black tracking-widest">Vendedor</th>
                <th className="px-6 py-4 font-black tracking-widest">Valor</th>
                <th className="px-6 py-4 font-black tracking-widest">Status</th>
                <th className="px-6 py-4 font-black tracking-widest text-right">Data</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-10 opacity-50">Nenhuma venda encontrada.</td>
                </tr>
              ) : (
                filtered.map((sale) => {
                  const sellerName = Array.isArray(sale.profiles) ? sale.profiles[0]?.full_name : sale.profiles?.full_name;
                  return (
                    <tr key={sale.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors group">
                      <td className="px-6 py-4 font-bold text-text-primary">{sale.title}</td>
                      <td className="px-6 py-4">{sellerName || "Desconhecido"}</td>
                      <td className="px-6 py-4 font-mono text-status-success font-bold">
                        R$ {Number(sale.sale_value).toLocaleString("pt-BR")}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 text-[10px] font-black uppercase tracking-wider rounded-md ${
                          sale.status === 'CONCLUIDO' ? 'bg-status-success/20 text-status-success' :
                          sale.status === 'PENDENTE_OPERACAO' ? 'bg-status-warning/20 text-status-warning' :
                          'bg-white/10 text-white'
                        }`}>
                          {sale.status.replace("_", " ")}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right opacity-60 font-mono text-xs">
                        {new Date(sale.created_at).toLocaleDateString("pt-BR")}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
