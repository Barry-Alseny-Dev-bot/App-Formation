import { useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { useFormations } from '../context/FormationsContext';

interface ArchitectureViewProps {
  onResetSuccess: (message: string) => void;
}

const LAYERS = [
  {
    index: '01.',
    title: 'Modèles typés (src/types/formation.ts)',
    description:
      'Définit les contrats TypeScript stricts : Formation, ModuleCours, Etudiant, StatutEtudiant (enum), l’état global FormationsState et les actions discriminées du réducteur.',
  },
  {
    index: '02.',
    title: 'Source de vérité Provider (src/context/FormationsContext.tsx)',
    description:
      'Centralise les données via React Context et useReducer. Expose selectFormation, addStudent, removeStudent, restoreStudent et updateStudentStatus, avec persistance automatique dans localStorage et compteurs mémoïsés.',
  },
  {
    index: '03.',
    title: 'Vue en grille — Partie A (FormationGrid & FormationCard)',
    description:
      'Affiche les formations modulaires dans une grille responsive à 1, 2 ou 3 colonnes. Intègre recherche textuelle, filtres par filière et compteur de remplissage synchronisé en direct.',
  },
  {
    index: '04.',
    title: 'Détail & Vue en liste — Parties B & C (FormationDetail & StudentList)',
    description:
      'Présente la description complète, les modules et les objectifs de la formation sélectionnée, suivis de la liste triable et filtrable des étudiants avec ajout validé, changement de statut, export CSV et suppression avec annulation.',
  },
];

export function ArchitectureView({ onResetSuccess }: ArchitectureViewProps) {
  const { formations, etudiants, resetData } = useFormations();
  const [confirmingReset, setConfirmingReset] = useState(false);

  const handleReset = () => {
    resetData();
    setConfirmingReset(false);
    onResetSuccess('Les données de démonstration ont été restaurées.');
  };

  return (
    <div className="space-y-10">
      <div>
        <p className="text-xs font-medium text-[#64748B]">
          Documentation technique du TP & mini-projet
        </p>
        <h1 className="font-display mt-1 text-3xl font-semibold tracking-tight text-[#0F172A] text-balance">
          Architecture & synchronisation par Provider
        </h1>
        <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-[#475569]">
          L’application repose sur un flux de données unidirectionnel où un
          unique <span className="font-mono text-xs text-[#0F172A]">FormationsProvider</span>{' '}
          alimente simultanément la grille des formations, la fiche descriptive,
          la liste des étudiants et l’annuaire global.
        </p>
      </div>

      {/* Schéma du flux unidirectionnel */}
      <div className="rounded-xl border border-[#E2E6EC] bg-white p-6 sm:p-8">
        <h2 className="font-display text-lg font-semibold text-[#0F172A]">
          Flux de synchronisation des données
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-4 md:items-center">
          <div className="rounded-lg border border-[#E2E6EC] bg-[#FAFBFD] p-4">
            <div className="text-xs text-[#64748B]">Interaction</div>
            <div className="mt-1 font-medium text-sm text-[#0F172A]">
              Sélection, ajout ou suppression
            </div>
          </div>

          <div className="hidden md:flex justify-center text-[#94A3B8]">
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </div>

          <div className="rounded-lg border border-[#1D4ED8]/40 bg-[#EFF4FF] p-4">
            <div className="text-xs text-[#1D4ED8] font-medium">
              FormationsProvider
            </div>
            <div className="mt-1 font-mono text-xs text-[#0F172A]">
              useReducer + localStorage
            </div>
          </div>

          <div className="rounded-lg border border-[#E2E6EC] bg-[#FAFBFD] p-4">
            <div className="text-xs text-[#64748B]">Re-rendu synchronisé</div>
            <div className="mt-1 font-medium text-sm text-[#0F172A] tabular-nums">
              {formations.length} cartes · {etudiants.length} lignes
            </div>
          </div>
        </div>
      </div>

      {/* Découpage en couches */}
      <div className="rounded-xl border border-[#E2E6EC] bg-white divide-y divide-[#E2E6EC]">
        {LAYERS.map((layer) => (
          <div
            key={layer.index}
            className="grid grid-cols-1 gap-2 p-6 md:grid-cols-12 md:gap-6"
          >
            <div className="md:col-span-5 flex items-baseline gap-3">
              <span className="font-mono text-xs text-[#1D4ED8] tabular-nums shrink-0">
                {layer.index}
              </span>
              <h3 className="font-display text-base font-semibold text-[#0F172A]">
                {layer.title}
              </h3>
            </div>
            <p className="md:col-span-7 text-sm leading-relaxed text-[#475569]">
              {layer.description}
            </p>
          </div>
        ))}
      </div>

      {/* Réinitialisation des données */}
      <div className="flex flex-col gap-4 rounded-xl border border-[#E2E6EC] bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-display text-base font-semibold text-[#0F172A]">
            Réinitialiser les données de démonstration
          </h3>
          <p className="mt-1 text-sm text-[#64748B]">
            Restaure les 6 formations modulaires et les 20 étudiants initiaux
            en effaçant les modifications enregistrées localement.
          </p>
        </div>

        {!confirmingReset ? (
          <button
            type="button"
            onClick={() => setConfirmingReset(true)}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#E2E6EC] bg-white px-4 py-2 text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#F1F3F6] whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Réinitialiser</span>
          </button>
        ) : (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setConfirmingReset(false)}
              className="cursor-pointer rounded-lg border border-[#E2E6EC] bg-white px-3.5 py-2 text-sm font-medium text-[#475569] hover:bg-[#F1F3F6]"
            >
              Annuler
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="cursor-pointer rounded-lg bg-[#DC2626] px-3.5 py-2 text-sm font-medium text-white hover:bg-[#B91C1C] whitespace-nowrap"
            >
              Confirmer
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
