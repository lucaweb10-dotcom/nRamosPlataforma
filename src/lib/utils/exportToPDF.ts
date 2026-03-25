/**
 * Utility functions for exporting data to PDF format
 */

import jsPDF from 'jspdf';

export function exportCommissionsToPDF(commissions: any[], filename: string, periodInfo?: { label: string; startDate?: string; endDate?: string; sellerName?: string }) {
  if (commissions.length === 0) {
    throw new Error("Não há dados para exportar");
  }

  // Criar novo documento PDF (A4, portrait)
  const doc = new jsPDF();
  
  // Configurações
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const lineHeight = 7;
  let yPosition = margin;

  // Título
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('Relatório de Comissões', margin, yPosition);
  yPosition += 10;

  // Data de geração
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  const today = new Date().toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });
  doc.text(`Gerado em: ${today}`, margin, yPosition);
  yPosition += 6;

  // Período filtrado
  if (periodInfo) {
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text(`Período: ${periodInfo.label}`, margin, yPosition);
    yPosition += 5;
    
    if (periodInfo.startDate && periodInfo.endDate) {
      doc.setFont('helvetica', 'normal');
      const startFormatted = new Date(periodInfo.startDate + 'T00:00:00').toLocaleDateString('pt-BR');
      const endFormatted = new Date(periodInfo.endDate + 'T00:00:00').toLocaleDateString('pt-BR');
      doc.text(`De ${startFormatted} até ${endFormatted}`, margin, yPosition);
      yPosition += 5;
    }
    
    if (periodInfo.sellerName) {
      doc.setFont('helvetica', 'bold');
      doc.text(`Vendedor: ${periodInfo.sellerName}`, margin, yPosition);
      yPosition += 5;
    }
  }
  yPosition += 4;

  // Linha separadora
  doc.setLineWidth(0.5);
  doc.line(margin, yPosition, pageWidth - margin, yPosition);
  yPosition += 8;

  // Cabeçalho da tabela
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('Venda', margin, yPosition);
  doc.text('Vendedor', margin + 50, yPosition);
  doc.text('Valor Venda', margin + 100, yPosition);
  doc.text('%', margin + 140, yPosition);
  doc.text('Comissão', margin + 160, yPosition);
  yPosition += 5;

  // Linha separadora
  doc.setLineWidth(0.3);
  doc.line(margin, yPosition, pageWidth - margin, yPosition);
  yPosition += 5;

  // Dados
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);

  let totalCommissions = 0;

  commissions.forEach((commission, index) => {
    // Verificar se precisa de nova página
    if (yPosition > pageHeight - 30) {
      doc.addPage();
      yPosition = margin;
      
      // Repetir cabeçalho
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text('Venda', margin, yPosition);
      doc.text('Vendedor', margin + 50, yPosition);
      doc.text('Valor Venda', margin + 100, yPosition);
      doc.text('%', margin + 140, yPosition);
      doc.text('Comissão', margin + 160, yPosition);
      yPosition += 5;
      doc.setLineWidth(0.3);
      doc.line(margin, yPosition, pageWidth - margin, yPosition);
      yPosition += 5;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
    }

    const sale = Array.isArray(commission.sale) ? commission.sale[0] : commission.sale;
    const seller = Array.isArray(commission.seller) ? commission.seller[0] : commission.seller;
    
    const clientName = sale?.client_name || sale?.title || 'N/A';
    const sellerName = seller?.full_name || 'N/A';
    const saleValue = sale?.final_value || sale?.sale_value || 0;
    const percentage = commission.commission_percentage || 0;
    const commissionValue = commission.commission_value || 0;

    totalCommissions += commissionValue;

    // Truncar textos longos
    const truncatedClient = clientName.length > 20 ? clientName.substring(0, 17) + '...' : clientName;
    const truncatedSeller = sellerName.length > 20 ? sellerName.substring(0, 17) + '...' : sellerName;

    doc.text(truncatedClient, margin, yPosition);
    doc.text(truncatedSeller, margin + 50, yPosition);
    doc.text(
      saleValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }),
      margin + 100,
      yPosition
    );
    doc.text(`${percentage.toFixed(1)}%`, margin + 140, yPosition);
    doc.text(
      commissionValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }),
      margin + 160,
      yPosition
    );

    yPosition += lineHeight;
  });

  // Linha separadora final
  yPosition += 3;
  doc.setLineWidth(0.5);
  doc.line(margin, yPosition, pageWidth - margin, yPosition);
  yPosition += 7;

  // Total
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('TOTAL:', margin + 130, yPosition);
  doc.text(
    totalCommissions.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }),
    margin + 160,
    yPosition
  );

  // Rodapé
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text(
      `Página ${i} de ${totalPages}`,
      pageWidth / 2,
      pageHeight - 10,
      { align: 'center' }
    );
  }

  // Salvar PDF
  doc.save(`${filename}.pdf`);
}

export function formatCommissionForPDF(commission: any) {
  const sale = Array.isArray(commission.sale) ? commission.sale[0] : commission.sale;
  const seller = Array.isArray(commission.seller) ? commission.seller[0] : commission.seller;

  return {
    venda: sale?.client_name || sale?.title || 'N/A',
    vendedor: seller?.full_name || 'N/A',
    valorVenda: sale?.final_value || sale?.sale_value || 0,
    percentual: commission.commission_percentage || 0,
    comissao: commission.commission_value || 0,
    data: new Date(sale?.created_at || commission.created_at).toLocaleDateString('pt-BR'),
  };
}

export function exportOperationToPDF(operation: any, filename: string) {
  const doc = new jsPDF();
  
  // Configurações
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  let yPosition = margin;

  // Título
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('Detalhes da Operação', pageWidth / 2, yPosition, { align: 'center' });
  yPosition += 10;

  // Data de geração
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  const today = new Date().toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });
  doc.text(`Gerado em: ${today}`, margin, yPosition);
  yPosition += 10;

  // Linha separadora
  doc.setLineWidth(0.5);
  doc.line(margin, yPosition, pageWidth - margin, yPosition);
  yPosition += 8;

  // INFORMAÇÕES DO CLIENTE
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('CLIENTE', margin, yPosition);
  yPosition += 6;
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Nome: ${operation.client_name || 'N/A'}`, margin + 5, yPosition);
  yPosition += 5;
  
  if (operation.client_phone) {
    doc.text(`Telefone: ${operation.client_phone}`, margin + 5, yPosition);
    yPosition += 5;
  }
  
  if (operation.client_email) {
    doc.text(`Email: ${operation.client_email}`, margin + 5, yPosition);
    yPosition += 5;
  }
  
  if (operation.client_cpf_cnpj) {
    doc.text(`CPF/CNPJ: ${operation.client_cpf_cnpj}`, margin + 5, yPosition);
    yPosition += 5;
  }
  yPosition += 3;

  // ROTA
  if (operation.origin_city || operation.destination_city) {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('ROTA', margin, yPosition);
    yPosition += 6;
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Origem: ${operation.origin_city || 'N/A'}`, margin + 5, yPosition);
    yPosition += 5;
    doc.text(`Destino: ${operation.destination_city || 'N/A'}`, margin + 5, yPosition);
    yPosition += 5;
    yPosition += 3;
  }

  // VALORES
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('VALORES', margin, yPosition);
  yPosition += 6;
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  const saleValue = (operation.sale_value || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  doc.text(`Valor da Venda: ${saleValue}`, margin + 5, yPosition);
  yPosition += 5;
  
  if (operation.insurance_value && operation.insurance_value > 0) {
    const insuranceValue = operation.insurance_value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    doc.text(`Seguro: ${insuranceValue}`, margin + 5, yPosition);
    yPosition += 5;
    
    const totalValue = (operation.sale_value + operation.insurance_value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    doc.setFont('helvetica', 'bold');
    doc.text(`Total (com seguro): ${totalValue}`, margin + 5, yPosition);
    doc.setFont('helvetica', 'normal');
    yPosition += 5;
  }
  yPosition += 3;

  // DATAS
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('DATAS', margin, yPosition);
  yPosition += 6;
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };
  
  const formatDateTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleString('pt-BR', { 
      day: '2-digit', 
      month: '2-digit', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  
  doc.text(`Data de Criação: ${formatDateTime(operation.created_at)}`, margin + 5, yPosition);
  yPosition += 5;
  
  if (operation.sale_date) {
    doc.text(`Data da Venda: ${formatDate(operation.sale_date)}`, margin + 5, yPosition);
    yPosition += 5;
  }
  
  if (operation.move_date) {
    doc.text(`Data da Operação: ${formatDate(operation.move_date)}`, margin + 5, yPosition);
    yPosition += 5;
  }
  
  if (operation.move_type) {
    doc.text(`Tipo de Mudança: ${operation.move_type}`, margin + 5, yPosition);
    yPosition += 5;
  }
  yPosition += 3;

  // STATUS E VENDEDOR
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('INFORMAÇÕES ADICIONAIS', margin, yPosition);
  yPosition += 6;
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  
  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      'ORCAMENTO': 'Orçamento',
      'APROVADO': 'Aprovado',
      'EM_OPERACAO': 'Em Operação',
      'CONCLUIDO': 'Concluído',
      'CANCELADO': 'Cancelado'
    };
    return labels[status] || status;
  };
  
  doc.text(`Status: ${getStatusLabel(operation.status)}`, margin + 5, yPosition);
  yPosition += 5;
  
  const sellerProfile = Array.isArray(operation.profiles) ? operation.profiles[0] : operation.profiles;
  const sellerName = sellerProfile?.full_name || 'N/A';
  doc.text(`Vendedor: ${sellerName}`, margin + 5, yPosition);
  yPosition += 5;
  
  doc.text(`ID: ${operation.id}`, margin + 5, yPosition);
  yPosition += 5;
  yPosition += 3;

  // OBSERVAÇÕES
  if (operation.observations) {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('OBSERVAÇÕES', margin, yPosition);
    yPosition += 6;
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const splitObs = doc.splitTextToSize(operation.observations, pageWidth - 2 * margin);
    doc.text(splitObs, margin + 5, yPosition);
  }

  // Rodapé
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text(
    `Página 1 de 1`,
    pageWidth / 2,
    pageHeight - 10,
    { align: 'center' }
  );

  // Salvar PDF
  doc.save(`${filename}.pdf`);
}
