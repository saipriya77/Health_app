import { AlertTriangle, X } from "lucide-react";

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "danger",
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "danger" | "default";
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  const confirmCls =
    tone === "danger"
      ? "bg-risk text-white hover:bg-risk/90"
      : "gradient-ai text-white";
  return (
    <div
      className="fixed inset-0 z-[60] grid place-items-center bg-ink/50 backdrop-blur-sm p-4 animate-fade-in"
      onClick={onCancel}
    >
      <div
        className="relative w-full max-w-md rounded-2xl border bg-background p-6 shadow-2xl animate-scale-in"
        onClick={(e) => e.stopPropagation()}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
      >
        <button
          onClick={onCancel}
          className="absolute top-3 right-3 h-8 w-8 grid place-items-center rounded-full hover:bg-secondary transition"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>
        <div className="flex items-start gap-3">
          <div
            className={`h-10 w-10 shrink-0 rounded-xl grid place-items-center ${
              tone === "danger" ? "bg-risk-soft text-risk" : "bg-cyan/10 text-cyan"
            }`}
          >
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <h3 id="confirm-title" className="font-display text-lg font-semibold text-ink">
              {title}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground leading-relaxed">{description}</p>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <button
            onClick={onCancel}
            className="rounded-full border px-4 py-2 text-sm font-medium hover:bg-secondary transition"
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${confirmCls}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
