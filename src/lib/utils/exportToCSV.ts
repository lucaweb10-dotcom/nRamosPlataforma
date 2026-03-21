/**
 * Utility functions for exporting data to CSV format
 */

export function exportToCSV(data: any[], filename: string, headers?: string[]) {
  if (data.length === 0) {
    throw new Error("Não há dados para exportar");
  }

  // Get headers from first object if not provided
  const csvHeaders = headers || Object.keys(data[0]);

  // Create CSV content
  const csvRows = [
    csvHeaders.join(","), // Header row
    ...data.map((row) =>
      csvHeaders
        .map((header) => {
          const value = row[header];
          // Handle null/undefined
          if (value === null || value === undefined) return "";
          // Escape quotes and wrap in quotes if contains comma or quote
          const stringValue = String(value);
          if (stringValue.includes(",") || stringValue.includes('"') || stringValue.includes("\n")) {
            return `"${stringValue.replace(/"/g, '""')}"`;
          }
          return stringValue;
        })
        .join(",")
    ),
  ];

  const csvContent = csvRows.join("\n");

  // Create blob and download
  const blob = new Blob(["\ufeff" + csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);

  link.setAttribute("href", url);
  link.setAttribute("download", `${filename}.csv`);
  link.style.visibility = "hidden";

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function formatSaleForExport(sale: any) {
  return {
    Data: new Date(sale.created_at).toLocaleDateString("pt-BR"),
    Cliente: sale.client_name || sale.title || "",
    Telefone: sale.client_phone || "",
    "Origem (Cidade)": sale.origin_city || "",
    "Origem (Estado)": sale.origin_state || "",
    "Destino (Cidade)": sale.destination_city || "",
    "Destino (Estado)": sale.destination_state || "",
    Tipo: sale.move_type || "",
    Status: sale.status || "",
    "Valor Venda": sale.sale_value || 0,
    "Valor Seguro": sale.insurance_value || 0,
    "Valor Final": sale.final_value || sale.sale_value || 0,
    "Status Pagamento": sale.payment_status || "",
    Observações: sale.observations || "",
  };
}

export function formatCommissionForExport(commission: any) {
  const sale = Array.isArray(commission.sale) ? commission.sale[0] : commission.sale;
  const seller = Array.isArray(commission.seller) ? commission.seller[0] : commission.seller;

  return {
    Data: new Date(commission.created_at).toLocaleDateString("pt-BR"),
    Vendedor: seller?.full_name || "",
    Venda: sale?.client_name || sale?.title || "",
    "Valor Venda": sale?.final_value || sale?.sale_value || 0,
    "Percentual (%)": commission.commission_percentage,
    "Valor Comissão": commission.commission_value,
    "Data Venda": sale?.created_at ? new Date(sale.created_at).toLocaleDateString("pt-BR") : "",
  };
}
