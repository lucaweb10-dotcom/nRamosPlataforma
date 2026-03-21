"use client";

import { useEffect } from "react";
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from "lucide-react";

export type ToastType = "success" | "error" | "info" | "warning";

export type ToastProps = {
  id: string;
  type: ToastType;
  message: string;
  description?: string;
  duration?: number;
  onClose: (id: string) => void;
};

export default function Toast({
  id,
  type,
  message,
  description,
  duration = 5000,
  onClose,
}: ToastProps) {
  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => {
        onClose(id);
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [id, duration, onClose]);

  const getIcon = () => {
    switch (type) {
      case "success":
        return <CheckCircle className="w-5 h-5 text-[#2ECC71]" />;
      case "error":
        return <AlertCircle className="w-5 h-5 text-[#FB3640]" />;
      case "warning":
        return <AlertTriangle className="w-5 h-5 text-[#F5A524]" />;
      case "info":
        return <Info className="w-5 h-5 text-[#3FA7FF]" />;
    }
  };

  const getStyles = () => {
    switch (type) {
      case "success":
        return "bg-[#2ECC71]/10 border-[#2ECC71]/20";
      case "error":
        return "bg-[#FB3640]/10 border-[#FB3640]/20";
      case "warning":
        return "bg-[#F5A524]/10 border-[#F5A524]/20";
      case "info":
        return "bg-[#3FA7FF]/10 border-[#3FA7FF]/20";
    }
  };

  return (
    <div
      className={`flex items-start gap-3 p-4 rounded-lg border ${getStyles()} backdrop-blur-sm shadow-lg animate-in slide-in-from-right duration-300`}
    >
      <div className="flex-shrink-0 mt-0.5">{getIcon()}</div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-[#DADADA]">{message}</p>
        {description && (
          <p className="text-xs text-[#A8B0AD] mt-1 leading-relaxed">{description}</p>
        )}
      </div>
      <button
        onClick={() => onClose(id)}
        className="flex-shrink-0 p-1 hover:bg-white/5 rounded transition-colors"
      >
        <X className="w-4 h-4 text-[#A8B0AD]" />
      </button>
    </div>
  );
}
