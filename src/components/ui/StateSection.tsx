import type { ReactNode } from "react";

import EmptyState from "./EmptyState";
import ErrorState from "./ErrorState";

type StateSectionProps = {
  loading?: boolean;
  loadingFallback?: ReactNode;
  error?: string | null;
  errorRetry?: () => void;
  errorRetryLabel?: string;
  errorAction?: ReactNode;
  isEmpty?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyIcon?: ReactNode;
  emptyAction?: ReactNode;
  children: ReactNode;
};

export default function StateSection({
  loading = false,
  loadingFallback,
  error = null,
  errorRetry,
  errorRetryLabel,
  errorAction,
  isEmpty = false,
  emptyTitle = "Sem dados",
  emptyDescription = "Nenhum registro encontrado.",
  emptyIcon,
  emptyAction,
  children,
}: StateSectionProps) {
  if (loading) {
    return <>{loadingFallback ?? null}</>;
  }

  if (error) {
    return <ErrorState message={error} onRetry={errorRetry} retryLabel={errorRetryLabel} after={errorAction} />;
  }

  if (isEmpty) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        icon={emptyIcon}
        action={emptyAction}
      />
    );
  }

  return <>{children}</>;
}
