-- Add sale_date column to sales table
ALTER TABLE public.sales
ADD COLUMN IF NOT EXISTS sale_date DATE;

-- Add comment to explain the field
COMMENT ON COLUMN public.sales.sale_date IS 'Data em que a venda foi realizada/contratada pelo cliente';

-- Create index for better query performance on sale_date
CREATE INDEX IF NOT EXISTS idx_sales_sale_date ON public.sales(sale_date);
