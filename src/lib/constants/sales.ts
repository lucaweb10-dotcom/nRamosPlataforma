export const SALE_STATUS = {
  ORCAMENTO: "ORCAMENTO",
  APROVADO: "APROVADO",
  EM_OPERACAO: "EM_OPERACAO",
  CONCLUIDO: "CONCLUIDO",
  CANCELADO: "CANCELADO",
} as const;

export type SaleStatus = (typeof SALE_STATUS)[keyof typeof SALE_STATUS];

export const SALE_STATUS_OPTIONS: Array<{ value: SaleStatus; label: string }> = [
  { value: SALE_STATUS.ORCAMENTO, label: "ORÇAMENTO" },
  { value: SALE_STATUS.APROVADO, label: "APROVADO" },
  { value: SALE_STATUS.EM_OPERACAO, label: "EM OPERAÇÃO" },
  { value: SALE_STATUS.CONCLUIDO, label: "CONCLUÍDO" },
  { value: SALE_STATUS.CANCELADO, label: "CANCELADO" },
];

export const SALE_STATUS_LABELS: Record<SaleStatus, string> = {
  [SALE_STATUS.ORCAMENTO]: "ORÇAMENTO",
  [SALE_STATUS.APROVADO]: "APROVADO",
  [SALE_STATUS.EM_OPERACAO]: "EM OPERAÇÃO",
  [SALE_STATUS.CONCLUIDO]: "CONCLUÍDO",
  [SALE_STATUS.CANCELADO]: "CANCELADO",
};
