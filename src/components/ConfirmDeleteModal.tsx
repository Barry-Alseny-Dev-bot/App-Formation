import { useEffect } from 'react';
import { Trash2, X } from 'lucide-react';
import type { Etudiant } from '../types/formation';

interface ConfirmDeleteModalProps {
  student: Etudiant | null;
  formationTitle?: string;
  onCancel: () => void;
  onConfirm: (student: Etudiant) => void;
}

export function ConfirmDeleteModal({
  student,
  formationTitle,
  onCancel,
  onConfirm,
}: ConfirmDeleteModalProps) {
  useEffect(() => {
    if (!student) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [student, onCancel]);

  if (!student) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4 backdrop-blur-[2px] animate-fm-fade"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-student-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="w-full max-w-md rounded-xl border border-[#E2E6EC] bg-white shadow-xl animate-fm-panel overflow-hidden">
        <div className="flex items-start justify-between p-6 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FEF2F2] text-[#DC2626]">
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </div>
            <h2
              id="delete-student-title"
              className="font-display text-lg font-semibold text-[#0F172A]"
            >
              Supprimer cet étudiant ?
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Fermer"
            className="cursor-pointer rounded-lg p-1 text-[#64748B] hover:bg-[#F1F3F6] hover:text-[#0F172A]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="px-6 pb-6 text-sm leading-relaxed text-[#475569]">
          Vous êtes sur le point de retirer{' '}
          <strong className="font-semibold text-[#0F172A]">
            {student.prenom} {student.nom}
          </strong>{' '}
          (<span className="font-mono text-xs">{student.matricule}</span>)
          {formationTitle ? ` de la formation « ${formationTitle} »` : ''}. Les
          compteurs de la grille et de la liste seront mis à jour
          immédiatement.
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-[#E2E6EC] bg-[#FAFBFD] px-6 py-4">
          <button
            type="button"
            onClick={onCancel}
            className="cursor-pointer rounded-lg border border-[#E2E6EC] bg-white px-4 py-2 text-sm font-medium text-[#475569] hover:bg-[#F1F3F6] hover:text-[#0F172A]"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={() => onConfirm(student)}
            className="cursor-pointer rounded-lg bg-[#DC2626] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#B91C1C]"
          >
            Confirmer la suppression
          </button>
        </div>
      </div>
    </div>
  );
}
