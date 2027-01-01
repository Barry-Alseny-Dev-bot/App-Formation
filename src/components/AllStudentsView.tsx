import { useMemo, useState } from 'react';
import { useFormations } from '../context/FormationsContext';
import { StatutEtudiant, type Etudiant } from '../types/formation';
import { StudentList } from './StudentList';

interface AllStudentsViewProps {
  onAddStudent: () => void;
  onRequestDelete: (student: Etudiant) => void;
}

export function AllStudentsView({
  onAddStudent,
  onRequestDelete,
}: AllStudentsViewProps) {
  const {
    formations,
    etudiants,
    studentCountByFormation,
    updateStudentStatus,
  } = useFormations();
  const [formationFilter, setFormationFilter] = useState<string>('toutes');

  const stats = useMemo(() => {
    const totalCapacite = formations.reduce((sum, f) => sum + f.capaciteMax, 0);
    const actifs = etudiants.filter((e) => e.statut === StatutEtudiant.Actif).length;
    const enAttente = etudiants.filter(
      (e) => e.statut === StatutEtudiant.EnAttente,
    ).length;
    const certifies = etudiants.filter(
      (e) => e.statut === StatutEtudiant.Certifie,
    ).length;
    return {
      total: etudiants.length,
      totalCapacite,
      actifs,
      enAttente,
      certifies,
      tauxOccupation: totalCapacite
        ? Math.round((etudiants.length / totalCapacite) * 100)
        : 0,
    };
  }, [formations, etudiants]);

  const filteredStudents = useMemo(() => {
    if (formationFilter === 'toutes') return etudiants;
    return etudiants.filter((e) => e.formationId === formationFilter);
  }, [etudiants, formationFilter]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-[#64748B]">
            Annuaire synchronisé · Toutes les formations
          </p>
          <h1 className="font-display mt-1 text-3xl font-semibold tracking-tight text-[#0F172A] text-balance">
            Ensemble des étudiants inscrits
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#475569]">
            Chaque ajout, modification de statut ou suppression effectuée ici se
            répercute immédiatement sur la grille des formations et les fiches
            détaillées grâce à <span className="font-mono text-xs">FormationsProvider</span>.
          </p>
        </div>

        <div className="w-full sm:w-72 shrink-0">
          <label
            htmlFor="filter-formation-global"
            className="block text-xs font-medium text-[#64748B] mb-1.5"
          >
            Filtrer par formation
          </label>
          <select
            id="filter-formation-global"
            value={formationFilter}
            onChange={(e) => setFormationFilter(e.target.value)}
            className="w-full cursor-pointer rounded-lg border border-[#E2E6EC] bg-white px-3 py-2.5 text-sm text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
          >
            <option value="toutes">
              Toutes les formations ({etudiants.length})
            </option>
            {formations.map((f) => (
              <option key={f.id} value={f.id}>
                {f.code} — {f.titre} ({studentCountByFormation[f.id] ?? 0})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Synthèse quantitative en bande épurée sans cartes imbriquées */}
      <dl className="grid grid-cols-2 gap-6 rounded-xl border border-[#E2E6EC] bg-white p-6 sm:grid-cols-4">
        <div>
          <dt className="text-xs text-[#64748B]">Total inscrits</dt>
          <dd className="font-display mt-1 text-2xl font-semibold text-[#0F172A] tabular-nums">
            {stats.total}{' '}
            <span className="font-sans text-xs font-normal text-[#64748B]">
              / {stats.totalCapacite} places
            </span>
          </dd>
        </div>
        <div>
          <dt className="text-xs text-[#64748B]">Taux d’occupation</dt>
          <dd className="font-display mt-1 text-2xl font-semibold text-[#0F172A] tabular-nums">
            {stats.tauxOccupation}%
          </dd>
        </div>
        <div>
          <dt className="text-xs text-[#64748B]">Actifs / En attente</dt>
          <dd className="font-display mt-1 text-2xl font-semibold text-[#0F172A] tabular-nums">
            {stats.actifs}{' '}
            <span className="font-sans text-xs font-normal text-[#64748B]">
              · {stats.enAttente} en attente
            </span>
          </dd>
        </div>
        <div>
          <dt className="text-xs text-[#64748B]">Certifiés</dt>
          <dd className="font-display mt-1 text-2xl font-semibold text-[#0F172A] tabular-nums">
            {stats.certifies}
          </dd>
        </div>
      </dl>

      <StudentList
        students={filteredStudents}
        formations={formations}
        showFormationColumn
        heading={
          formationFilter === 'toutes'
            ? 'Liste complète des étudiants'
            : formations.find((f) => f.id === formationFilter)?.titre ??
              'Étudiants filtrés'
        }
        subheading="Annuaire global synchronisé (ListView)"
        onAddStudent={onAddStudent}
        onRequestDelete={onRequestDelete}
        onStatusChange={updateStudentStatus}
      />
    </div>
  );
}
