import { useState } from 'react';
import { BookOpen, ChevronRight } from 'lucide-react';
import type { Formation } from '../types/formation';

interface FormationCardProps {
  formation: Formation;
  enrolledCount: number;
  isSelected: boolean;
  onSelect: (formationId: string) => void;
}

export function FormationCard({
  formation,
  enrolledCount,
  isSelected,
  onSelect,
}: FormationCardProps) {
  const [imageError, setImageError] = useState(false);
  const fillPercent = Math.min(
    100,
    Math.round((enrolledCount / formation.capaciteMax) * 100),
  );
  const isFull = enrolledCount >= formation.capaciteMax;

  return (
    <button
      type="button"
      onClick={() => onSelect(formation.id)}
      aria-pressed={isSelected}
      className={`group flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-xl border bg-white text-left transition-[border-color,box-shadow,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 ${
        isSelected
          ? 'border-[#1D4ED8] shadow-[0_0_0_1px_#1D4ED8,0_6px_20px_-8px_rgba(29,78,216,0.28)]'
          : 'border-[#E2E6EC] hover:border-[#CBD2DC] hover:shadow-[0_6px_18px_-10px_rgba(15,23,42,0.12)]'
      }`}
    >
      {/* Visuel de couverture 4:3 avec fallback robuste */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#ECEFF4]">
        {!imageError ? (
          <img
            src={formation.imageUrl}
            alt={formation.imageAlt}
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#E2E8F0] to-[#F1F5F9] p-6 text-center">
            <BookOpen className="mb-2 h-8 w-8 text-[#64748B]" aria-hidden="true" />
            <span className="text-xs font-medium text-[#475569]">
              {formation.titre}
            </span>
          </div>
        )}
      </div>

      {/* Corps de carte épuré — métadonnées en texte simple sans pastilles */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-[#64748B]">
          <span className="font-mono tabular-nums tracking-tight text-[#475569]">
            {formation.code}
          </span>
          <span aria-hidden="true" className="text-[#CBD2DC]">·</span>
          <span className="truncate">{formation.filiere}</span>
        </div>

        <h3 className="font-display mt-2 text-lg font-semibold leading-snug text-[#0F172A] text-balance">
          {formation.titre}
        </h3>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#475569]">
          {formation.resume}
        </p>

        {/* Informations complémentaires en bas de carte */}
        <div className="mt-auto pt-5">
          <div className="flex items-center justify-between text-xs text-[#64748B]">
            <span>{formation.formateur}</span>
            <span className="font-mono tabular-nums">
              {formation.dureeHeures} h
            </span>
          </div>

          <div className="mt-3 border-t border-[#F1F3F6] pt-3">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span
                className={`font-medium tabular-nums ${
                  isFull ? 'text-[#B45309]' : 'text-[#0F172A]'
                }`}
              >
                {enrolledCount} / {formation.capaciteMax} étudiants
              </span>
              <span
                className={`inline-flex items-center gap-0.5 font-medium transition-colors ${
                  isSelected
                    ? 'text-[#1D4ED8]'
                    : 'text-[#64748B] group-hover:text-[#0F172A]'
                }`}
              >
                {isSelected ? 'Sélectionnée' : 'Consulter'}
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </div>

            <div
              className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#ECEFF4]"
              aria-hidden="true"
            >
              <div
                className={`h-full rounded-full transition-[width] duration-200 ${
                  isFull
                    ? 'bg-[#B45309]'
                    : isSelected
                      ? 'bg-[#1D4ED8]'
                      : 'bg-[#64748B]'
                }`}
                style={{ width: `${fillPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </button>
  );
}
