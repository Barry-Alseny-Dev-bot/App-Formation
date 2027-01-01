import { CheckCircle2, RotateCcw, X } from 'lucide-react';
import type { Etudiant, ToastMessage } from '../types/formation';

interface ToastProps {
  toast: ToastMessage | null;
  onUndo: (student: Etudiant) => void;
  onDismiss: () => void;
}

export function Toast({ toast, onUndo, onDismiss }: ToastProps) {
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex max-w-md items-center gap-3 rounded-xl border border-[#1E293B] bg-[#0F172A] px-4 py-3 text-sm text-white shadow-lg animate-fm-panel"
    >
      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#93C5FD]" aria-hidden="true" />
      <span className="flex-1 leading-snug">{toast.message}</span>

      {toast.undoStudent && (
        <button
          type="button"
          onClick={() => onUndo(toast.undoStudent as Etudiant)}
          className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-white/10 px-2.5 py-1 text-xs font-medium text-white transition-colors hover:bg-white/20 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3 w-3" aria-hidden="true" />
          <span>Annuler</span>
        </button>
      )}

      <button
        type="button"
        onClick={onDismiss}
        aria-label="Fermer la notification"
        className="cursor-pointer rounded p-0.5 text-[#94A3B8] hover:text-white shrink-0"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
