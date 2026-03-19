type FeedbackTone = "success" | "error" | "warning" | "info";

type FeedbackProps = {
  message: string | null;
  tone?: FeedbackTone | null;
  className?: string;
};

const toneClasses: Record<FeedbackTone, string> = {
  success: "border-status-success/20 bg-status-success/5 text-status-success",
  error: "border-status-error/20 bg-status-error/5 text-status-error",
  warning: "border-status-warning/20 bg-status-warning/5 text-status-warning",
  info: "border-status-info/20 bg-status-info/5 text-status-info",
};

export default function Feedback({ message, tone = "info", className = "" }: FeedbackProps) {
  if (!message) {
    return null;
  }

  return (
    <div
      className={[
        "rounded-xl border p-3 text-xs font-medium animate-in fade-in zoom-in duration-300",
        toneClasses[tone],
        className,
      ].join(" ")}
      role={tone === "error" ? "alert" : "status"}
    >
      {message}
    </div>
  );
}
