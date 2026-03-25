"use client";

import { useState, useEffect } from "react";
import { Package, Download, Loader2, CheckCircle, Clock } from "lucide-react";
import { getAllOperationsAction } from "@/actions/operations";
import type { SaleOperation } from "@/types";

export default function OperationsReport() {
  const [operations, setOperations] = useState<SaleOperation[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    const { data, error } = await getAllOperationsAction();
    if (!error && data) {
      setOperations(data);
    }
    setIsLoading(false);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("pt-BR");
  };

  const totalOperations = operations.length;
  const completedOperations = operations.filter(op => op.packing_done && op.disassembly_done && op.delivery_done).length;
  const inProgressOperations = operations.filter(op => (op.packing_done || op.disassembly_done || op.delivery_done) && !(op.packing_done && op.disassembly_done && op.delivery_done)).length;
  const pendingOperations = operations.filter(op => !op.packing_done && !op.disassembly_done && !op.delivery_done).length;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "CONCLUIDA":
        return "bg-[#2ECC71]/10 text-[#2ECC71]";
      case "EM_ANDAMENTO":
        return "bg-[#F5A524]/10 text-[#F5A524]";
      case "PENDENTE":
        return "bg-[#3FA7FF]/10 text-[#3FA7FF]";
      default:
        return "bg-[#A8B0AD]/10 text-[#A8B0AD]";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "CONCLUIDA":
        return "Concluída";
      case "EM_ANDAMENTO":
        return "Em Andamento";
      case "PENDENTE":
        return "Pendente";
      default:
        return status;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 text-[#FB3640] animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#DADADA]">Relatório de Operações</h2>
          <p className="text-sm text-[#A8B0AD]">Status e histórico de operações</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-[#FB3640] hover:bg-[#FB3640]/90 rounded-lg text-white text-sm font-semibold transition-all">
          <Download className="w-4 h-4" />
          Exportar PDF
        </button>
      </div>

      {/* METRICS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-[#0E1F18] to-[#071A13] rounded-xl border-2 border-[#19352D] p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-[#3FA7FF]/10 rounded-lg">
              <Package className="w-5 h-5 text-[#3FA7FF]" />
            </div>
            <p className="text-xs text-[#A8B0AD] font-semibold uppercase">Total</p>
          </div>
          <p className="text-3xl font-black text-[#DADADA]">{totalOperations}</p>
        </div>

        <div className="bg-gradient-to-br from-[#0E1F18] to-[#071A13] rounded-xl border-2 border-[#19352D] p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-[#2ECC71]/10 rounded-lg">
              <CheckCircle className="w-5 h-5 text-[#2ECC71]" />
            </div>
            <p className="text-xs text-[#A8B0AD] font-semibold uppercase">Concluídas</p>
          </div>
          <p className="text-3xl font-black text-[#2ECC71]">{completedOperations}</p>
        </div>

        <div className="bg-gradient-to-br from-[#0E1F18] to-[#071A13] rounded-xl border-2 border-[#19352D] p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-[#F5A524]/10 rounded-lg">
              <Clock className="w-5 h-5 text-[#F5A524]" />
            </div>
            <p className="text-xs text-[#A8B0AD] font-semibold uppercase">Em Andamento</p>
          </div>
          <p className="text-3xl font-black text-[#F5A524]">{inProgressOperations}</p>
        </div>

        <div className="bg-gradient-to-br from-[#0E1F18] to-[#071A13] rounded-xl border-2 border-[#19352D] p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-[#3FA7FF]/10 rounded-lg">
              <Package className="w-5 h-5 text-[#3FA7FF]" />
            </div>
            <p className="text-xs text-[#A8B0AD] font-semibold uppercase">Pendentes</p>
          </div>
          <p className="text-3xl font-black text-[#3FA7FF]">{pendingOperations}</p>
        </div>
      </div>

      {/* OPERATIONS TABLE */}
      <div className="bg-gradient-to-br from-[#0E1F18] to-[#071A13] rounded-xl border-2 border-[#19352D] overflow-hidden">
        <div className="p-6 border-b border-[#19352D]">
          <h3 className="text-base font-bold text-[#DADADA]">Histórico de Operações</h3>
        </div>
        
        {operations.length === 0 ? (
          <div className="p-12 text-center">
            <Package className="w-12 h-12 text-[#A8B0AD] opacity-30 mx-auto mb-4" />
            <p className="text-[#A8B0AD]">Nenhuma operação registrada</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#071A13]">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-[#A8B0AD] uppercase tracking-wider">
                    Venda
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-[#A8B0AD] uppercase tracking-wider">
                    Equipe
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-[#A8B0AD] uppercase tracking-wider">
                    Veículo
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-[#A8B0AD] uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-[#A8B0AD] uppercase tracking-wider">
                    Data Início
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-[#A8B0AD] uppercase tracking-wider">
                    Data Fim
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#19352D]">
                {operations.map((operation) => {
                  const sale = Array.isArray(operation.sale) ? operation.sale[0] : operation.sale;
                  const team = Array.isArray(operation.team) ? operation.team[0] : operation.team;
                  const vehicle = Array.isArray(operation.vehicle) ? operation.vehicle[0] : operation.vehicle;
                  
                  const isCompleted = operation.packing_done && operation.disassembly_done && operation.delivery_done;
                  const isInProgress = (operation.packing_done || operation.disassembly_done || operation.delivery_done) && !isCompleted;
                  const status = isCompleted ? "CONCLUIDA" : isInProgress ? "EM_ANDAMENTO" : "PENDENTE";
                  
                  return (
                    <tr key={operation.id} className="hover:bg-[#0E1F18]/50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-sm font-semibold text-[#DADADA]">
                          {sale?.title || "N/A"}
                        </p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-sm text-[#A8B0AD]">{team?.name || "N/A"}</p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-sm text-[#A8B0AD]">
                          {vehicle?.plate || "N/A"}
                        </p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${getStatusColor(status)}`}>
                          {getStatusLabel(status)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-sm text-[#A8B0AD]">
                          {operation.scheduled_date ? formatDate(operation.scheduled_date) : "-"}
                        </p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-sm text-[#A8B0AD]">
                          {operation.execution_date ? formatDate(operation.execution_date) : "-"}
                        </p>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
