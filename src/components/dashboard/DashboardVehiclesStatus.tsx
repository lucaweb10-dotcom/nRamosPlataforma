"use client";

import { useMemo } from "react";
import { Truck, AlertCircle, Wrench, CheckCircle2, Package } from "lucide-react";
import type { Vehicle, VehicleStatus } from "@/types";

interface DashboardVehiclesStatusProps {
  vehicles: Vehicle[];
  operations?: any[];
}

export default function DashboardVehiclesStatus({ vehicles, operations = [] }: DashboardVehiclesStatusProps) {
  const vehicleStats = useMemo(() => {
    const available = vehicles.filter((v) => v.status === "DISPONIVEL").length;
    const inUse = vehicles.filter((v) => v.status === "EM_USO").length;
    const maintenance = vehicles.filter((v) => v.status === "MANUTENCAO").length;
    
    return { available, inUse, maintenance, total: vehicles.length };
  }, [vehicles]);

  const getStatusColor = (status?: VehicleStatus) => {
    switch (status) {
      case "DISPONIVEL":
        return "text-[#2ECC71] bg-[#2ECC71]/10";
      case "EM_USO":
        return "text-[#F5A524] bg-[#F5A524]/10";
      case "MANUTENCAO":
        return "text-[#FB3640] bg-[#FB3640]/10";
      default:
        return "text-[#A8B0AD] bg-[#19352D]";
    }
  };

  const getStatusIcon = (status?: VehicleStatus) => {
    switch (status) {
      case "DISPONIVEL":
        return <CheckCircle2 className="w-4 h-4" />;
      case "EM_USO":
        return <Package className="w-4 h-4" />;
      case "MANUTENCAO":
        return <Wrench className="w-4 h-4" />;
      default:
        return <AlertCircle className="w-4 h-4" />;
    }
  };

  const getStatusLabel = (status?: VehicleStatus) => {
    switch (status) {
      case "DISPONIVEL":
        return "Disponível";
      case "EM_USO":
        return "Em Uso";
      case "MANUTENCAO":
        return "Manutenção";
      default:
        return "Indefinido";
    }
  };

  const getVehicleOperation = (vehicleId: string) => {
    return operations.find((op) => op.vehicle_id === vehicleId && !op.delivery_done);
  };

  return (
    <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-[#19352D] rounded-lg">
          <Truck className="w-5 h-5 text-[#FB3640]" />
        </div>
        <h2 className="text-lg font-semibold text-[#DADADA]">Status da Frota</h2>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-[#071A13] rounded-lg p-4 border border-[#19352D]">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle2 className="w-4 h-4 text-[#2ECC71]" />
            <span className="text-sm text-[#A8B0AD]">Disponíveis</span>
          </div>
          <p className="text-2xl font-bold text-[#DADADA]">{vehicleStats.available}</p>
        </div>

        <div className="bg-[#071A13] rounded-lg p-4 border border-[#19352D]">
          <div className="flex items-center gap-2 mb-2">
            <Package className="w-4 h-4 text-[#F5A524]" />
            <span className="text-sm text-[#A8B0AD]">Em Uso</span>
          </div>
          <p className="text-2xl font-bold text-[#DADADA]">{vehicleStats.inUse}</p>
        </div>

        <div className="bg-[#071A13] rounded-lg p-4 border border-[#19352D]">
          <div className="flex items-center gap-2 mb-2">
            <Wrench className="w-4 h-4 text-[#FB3640]" />
            <span className="text-sm text-[#A8B0AD]">Manutenção</span>
          </div>
          <p className="text-2xl font-bold text-[#DADADA]">{vehicleStats.maintenance}</p>
        </div>
      </div>

      <div className="space-y-3 max-h-96 overflow-y-auto">
        {vehicles.length === 0 ? (
          <p className="text-sm text-[#A8B0AD] text-center py-8">
            Nenhum veículo cadastrado
          </p>
        ) : (
          vehicles.map((vehicle) => {
            const operation = getVehicleOperation(vehicle.id);
            return (
              <div
                key={vehicle.id}
                className="bg-[#071A13] rounded-lg p-4 border border-[#19352D] hover:border-[#19352D]/60 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3 flex-1">
                    <div className="p-2 bg-[#19352D] rounded-lg">
                      <Truck className="w-5 h-5 text-[#A8B0AD]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-sm font-semibold text-[#DADADA]">
                          {vehicle.plate}
                        </h3>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${getStatusColor(
                            vehicle.status
                          )}`}
                        >
                          {getStatusIcon(vehicle.status)}
                          {getStatusLabel(vehicle.status)}
                        </span>
                      </div>
                      {vehicle.model && (
                        <p className="text-sm text-[#A8B0AD] mb-1">{vehicle.model}</p>
                      )}
                      {vehicle.capacity_m3 && (
                        <p className="text-xs text-[#A8B0AD]">
                          Capacidade: {vehicle.capacity_m3}m³
                        </p>
                      )}
                      {operation && (
                        <div className="mt-2 pt-2 border-t border-[#19352D]">
                          <p className="text-xs text-[#A8B0AD]">
                            <span className="text-[#F5A524]">Em operação:</span>{" "}
                            {operation.sale?.title || "Sem título"}
                          </p>
                          {operation.scheduled_date && (
                            <p className="text-xs text-[#A8B0AD] mt-1">
                              Agendado para:{" "}
                              {new Date(operation.scheduled_date).toLocaleDateString("pt-BR")}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {vehicles.length > 0 && (
        <div className="mt-6 pt-6 border-t border-[#19352D]">
          <div className="flex items-center justify-between text-sm">
            <span className="text-[#A8B0AD]">Total de Veículos</span>
            <span className="font-semibold text-[#DADADA]">{vehicleStats.total}</span>
          </div>
          <div className="mt-2 h-2 bg-[#071A13] rounded-full overflow-hidden">
            <div className="h-full flex">
              {vehicleStats.available > 0 && (
                <div
                  className="bg-[#2ECC71]"
                  style={{ width: `${(vehicleStats.available / vehicleStats.total) * 100}%` }}
                />
              )}
              {vehicleStats.inUse > 0 && (
                <div
                  className="bg-[#F5A524]"
                  style={{ width: `${(vehicleStats.inUse / vehicleStats.total) * 100}%` }}
                />
              )}
              {vehicleStats.maintenance > 0 && (
                <div
                  className="bg-[#FB3640]"
                  style={{ width: `${(vehicleStats.maintenance / vehicleStats.total) * 100}%` }}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
