import type { ReactNode } from "react";

import Button from "./Button";
import Feedback from "./Feedback";

type ErrorStateProps = {
  message: string | null;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
  after?: ReactNode;
};

export default function ErrorState({
  message,
  onRetry,
  retryLabel = "Tentar novamente",
  className = "",
  after,
}: ErrorStateProps) {
  if (!message) {
    return null;
  }

  return (
    <div className={className}>
      <Feedback message={message} tone="error" className="text-sm" />
      {onRetry ? (
        <div className="mt-3">
          <Button type="button" variant="secondary" onClick={onRetry}>
            {retryLabel}
          </Button>
        </div>
      ) : null}
      {after ? <div className="mt-3">{after}</div> : null}
    </div>
  );
}
