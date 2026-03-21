begin;

-- 1. Adicionar novo status 'ORCAMENTO' ao ENUM existente
alter type public.sale_status add value if not exists 'ORCAMENTO';

-- 2. Atualizar comentário para documentar a nova máquina de estados
comment on type public.sale_status is 'Estados da venda: ORCAMENTO → PENDENTE_OPERACAO → EM_OPERACAO → CONCLUIDO ou CANCELADO';

commit;
