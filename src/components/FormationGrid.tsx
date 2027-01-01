import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { useFormations } from '../context/FormationsContext';
import type { Filiere } from '../types/formation';
import { FormationCard } from './FormationCard';

interface FormationGridProps {
  onSelectFormation: (formationId: string) => void;
}

const FILIERE_FILTERS: Array<'Toutes' | Filiere> = [
  'Toutes',
  'Développement',
  'Mobile',
  'Data & IA',
  'Sécurité',
  'Cloud & DevOps',
  'Design',
];

export function FormationGrid({ onSelectFormation }: FormationGridProps) {
  const { formations, selectedFormationId, studentCountByFormation } =
    useFormations();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFiliere, setActiveFiliere] = useState<'Toutes' | Filiere>('Toutes');

  const filteredFormations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return formations.filter((formation) => {
      const matchesFiliere =
        activeFiliere === 'Toutes' || formation.filiere === activeFiliere;
      if (!matchesFiliere) return false;
      if (!query) return true;
      return (
        formation.titre.toLowerCase().includes(query) ||
        formation.code.toLowerCase().includes(query) ||
        formation.formateur.toLowerCase().includes(query) ||
        formation.filiere.toLowerCase().includes(query) ||
        formation.resume.toLowerCase().includes(query)
      );
    });
  }, [formations, searchQuery, activeFiliere]);

  return (
    <section aria-labelledby="grid-heading">
      {/* En-tête de section + recherche & filtres */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-medium text-[#64748B]">
            Catalogue des programmes · Vue en grille (GridView)
          </p>
          <h2
            id="grid-heading"
            className="font-display mt-1 text-2xl font-semibold tracking-tight text-[#0F172A] sm:text-3xl text-balance"
          >
            Sélectionnez une formation modulaire
          </h2>
        </div>

        <div className="relative w-full lg:w-80 shrink-0">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher un module, formateur…"
            aria-label="Rechercher une formation"
            className="w-full rounded-lg border border-[#E2E6EC] bg-white py-2.5 pl-9 pr-9 text-sm text-[#0F172A] placeholder:text-[#64748B] transition-colors focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Effacer la recherche"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded p-1 text-[#64748B] hover:text-[#0F172A]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Filtres interactifs par filière */}
      <div
        role="tablist"
        aria-label="Filtrer par filière"
        className="mt-5 flex items-center gap-1.5 overflow-x-auto pb-1"
      >
        {FILIERE_FILTERS.map((filiere) => {
          const isActive = activeFiliere === filiere;
          return (
            <button
              key={filiere}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveFiliere(filiere)}
              className={`cursor-pointer rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] ${
                isActive
                  ? 'bg-[#0F172A] text-white'
                  : 'bg-white text-[#475569] border border-[#E2E6EC] hover:border-[#CBD2DC] hover:text-[#0F172A]'
              }`}
            >
              {filiere}
            </button>
          );
        })}
      </div>

      {/* Grille responsive (GridView) */}
      {filteredFormations.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredFormations.map((formation) => (
            <FormationCard
              key={formation.id}
              formation={formation}
              enrolledCount={studentCountByFormation[formation.id] ?? 0}
              isSelected={formation.id === selectedFormationId}
              onSelect={onSelectFormation}
            />
          ))}
        </div>
      ) : (
        <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-[#E2E6EC] bg-white px-6 py-14 text-center">
          <p className="font-display text-lg font-semibold text-[#0F172A]">
            Aucune formation trouvée
          </p>
          <p className="mt-1.5 max-w-md text-sm text-[#64748B]">
            Aucun programme ne correspond à votre recherche ou à la filière
            sélectionnée.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setActiveFiliere('Toutes');
            }}
            className="mt-5 cursor-pointer rounded-lg border border-[#E2E6EC] bg-white px-4 py-2 text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#F1F3F6]"
          >
            Réinitialiser les filtres
          </button>
        </div>
      )}
    </section>
  );
}
