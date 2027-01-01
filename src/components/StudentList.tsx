import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Award,
  CheckCircle2,
  Clock3,
  Download,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  StatutEtudiant,
  type Etudiant,
  type Formation,
  type SortDirection,
  type StudentSortKey,
} from '../types/formation';
import { exportStudentsToCsv, formatDateFr } from '../utils/exportCsv';

interface StudentListProps {
  students: Etudiant[];
  formations: Formation[];
  selectedFormation?: Formation;
  showFormationColumn?: boolean;
  heading?: string;
  subheading?: string;
  onAddStudent: () => void;
  onRequestDelete: (student: Etudiant) => void;
  onStatusChange: (studentId: string, statut: StatutEtudiant) => void;
}

const STATUS_STYLE: Record<
  StatutEtudiant,
  { color: string; icon: typeof CheckCircle2 }
> = {
  [StatutEtudiant.Actif]: { color: 'text-[#15803D]', icon: CheckCircle2 },
  [StatutEtudiant.EnAttente]: { color: 'text-[#B45309]', icon: Clock3 },
  [StatutEtudiant.Certifie]: { color: 'text-[#334155]', icon: Award },
};

const ALL_STATUSES = [
  StatutEtudiant.Actif,
  StatutEtudiant.EnAttente,
  StatutEtudiant.Certifie,
];

export function StudentList({
  students,
  formations,
  selectedFormation,
  showFormationColumn = false,
  heading = 'Étudiants inscrits',
  subheading = 'Vue en liste (ListView)',
  onAddStudent,
  onRequestDelete,
  onStatusChange,
}: StudentListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Tous' | StatutEtudiant>('Tous');
  const [sortKey, setSortKey] = useState<StudentSortKey>('nom');
  const [sortDir, setSortDir] = useState<SortDirection>('asc');

  const formationMap = useMemo(
    () => new Map<string, Formation>(formations.map((f) => [f.id, f])),
    [formations],
  );

  const visibleStudents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = students.filter((student) => {
      if (statusFilter !== 'Tous' && student.statut !== statusFilter) {
        return false;
      }
      if (!query) return true;
      const formationTitle =
        formationMap.get(student.formationId)?.titre.toLowerCase() ?? '';
      return (
        student.nom.toLowerCase().includes(query) ||
        student.prenom.toLowerCase().includes(query) ||
        student.email.toLowerCase().includes(query) ||
        student.matricule.toLowerCase().includes(query) ||
        formationTitle.includes(query)
      );
    });

    return [...filtered].sort((a, b) => {
      let comparison = 0;
      switch (sortKey) {
        case 'nom':
          comparison = `${a.nom} ${a.prenom}`.localeCompare(
            `${b.nom} ${b.prenom}`,
            'fr',
          );
          break;
        case 'matricule':
          comparison = a.matricule.localeCompare(b.matricule, 'fr');
          break;
        case 'dateInscription':
          comparison = a.dateInscription.localeCompare(b.dateInscription);
          break;
        case 'statut':
          comparison = a.statut.localeCompare(b.statut, 'fr');
          break;
      }
      return sortDir === 'asc' ? comparison : -comparison;
    });
  }, [students, searchQuery, statusFilter, sortKey, sortDir, formationMap]);

  const handleSort = (key: StudentSortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const renderSortIcon = (key: StudentSortKey) => {
    if (sortKey !== key) {
      return <ArrowUpDown className="h-3.5 w-3.5 text-[#94A3B8]" aria-hidden="true" />;
    }
    return sortDir === 'asc' ? (
      <ArrowUp className="h-3.5 w-3.5 text-[#1D4ED8]" aria-hidden="true" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-[#1D4ED8]" aria-hidden="true" />
    );
  };

  const handleExport = () => {
    const slug = selectedFormation
      ? selectedFormation.code.toLowerCase()
      : 'tous-etudiants';
    exportStudentsToCsv(visibleStudents, formations, `formamod-${slug}.csv`);
  };

  return (
    <div className="rounded-xl border border-[#E2E6EC] bg-white overflow-hidden">
      {/* Barre supérieure de la liste */}
      <div className="flex flex-col gap-4 border-b border-[#E2E6EC] p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="text-xs font-medium text-[#64748B]">{subheading}</p>
          <div className="mt-0.5 flex items-baseline gap-2.5">
            <h3 className="font-display text-xl font-semibold text-[#0F172A]">
              {heading}
            </h3>
            <span className="font-mono text-sm text-[#64748B] tabular-nums">
              {visibleStudents.length}
              {visibleStudents.length !== students.length
                ? ` / ${students.length}`
                : ''}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExport}
            disabled={visibleStudents.length === 0}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E2E6EC] bg-white px-3.5 py-2 text-xs font-medium text-[#0F172A] transition-colors hover:bg-[#F1F3F6] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Exporter CSV</span>
          </button>

          <button
            type="button"
            onClick={onAddStudent}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0F172A] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1E293B] whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Inscrire</span>
          </button>
        </div>
      </div>

      {/* Outils de recherche et filtre de statut */}
      <div className="flex flex-col gap-3 border-b border-[#E2E6EC] bg-[#FAFBFD] px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filtrer par nom, matricule, email…"
            aria-label="Filtrer la liste des étudiants"
            className="w-full rounded-lg border border-[#E2E6EC] bg-white py-2 pl-8 pr-8 text-xs text-[#0F172A] placeholder:text-[#64748B] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Effacer le filtre"
              className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer p-0.5 text-[#64748B] hover:text-[#0F172A]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div
          role="group"
          aria-label="Filtrer par statut"
          className="flex items-center gap-1 rounded-lg bg-[#ECEFF4] p-1 overflow-x-auto"
        >
          {(['Tous', ...ALL_STATUSES] as const).map((status) => {
            const isActive = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`cursor-pointer rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {status}
              </button>
            );
          })}
        </div>
      </div>

      {/* Contenu ListView */}
      {visibleStudents.length > 0 ? (
        <>
          {/* Table dense pour tablette et desktop */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2E6EC] text-xs font-medium text-[#64748B]">
                  <th className="py-3 pl-6 pr-3">
                    <button
                      type="button"
                      onClick={() => handleSort('matricule')}
                      className="inline-flex cursor-pointer items-center gap-1 hover:text-[#0F172A]"
                    >
                      <span>Matricule</span>
                      {renderSortIcon('matricule')}
                    </button>
                  </th>
                  <th className="py-3 px-3">
                    <button
                      type="button"
                      onClick={() => handleSort('nom')}
                      className="inline-flex cursor-pointer items-center gap-1 hover:text-[#0F172A]"
                    >
                      <span>Étudiant</span>
                      {renderSortIcon('nom')}
                    </button>
                  </th>
                  {showFormationColumn && (
                    <th className="py-3 px-3">Formation</th>
                  )}
                  <th className="py-3 px-3">Contact</th>
                  <th className="py-3 px-3">
                    <button
                      type="button"
                      onClick={() => handleSort('dateInscription')}
                      className="inline-flex cursor-pointer items-center gap-1 hover:text-[#0F172A]"
                    >
                      <span>Inscription</span>
                      {renderSortIcon('dateInscription')}
                    </button>
                  </th>
                  <th className="py-3 px-3">
                    <button
                      type="button"
                      onClick={() => handleSort('statut')}
                      className="inline-flex cursor-pointer items-center gap-1 hover:text-[#0F172A]"
                    >
                      <span>Statut</span>
                      {renderSortIcon('statut')}
                    </button>
                  </th>
                  <th className="py-3 pl-3 pr-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F3F6]">
                {visibleStudents.map((student) => {
                  const statusMeta = STATUS_STYLE[student.statut];
                  const StatusIcon = statusMeta.icon;
                  const formation = formationMap.get(student.formationId);

                  return (
                    <tr
                      key={student.id}
                      className="transition-colors hover:bg-[#F8FAFC]"
                    >
                      <td className="py-3.5 pl-6 pr-3 font-mono text-xs text-[#475569] tabular-nums whitespace-nowrap">
                        {student.matricule}
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="font-medium text-[#0F172A] whitespace-nowrap">
                          {student.prenom} {student.nom}
                        </div>
                      </td>
                      {showFormationColumn && (
                        <td className="py-3.5 px-3 text-xs text-[#475569]">
                          <div className="max-w-[200px] truncate" title={formation?.titre}>
                            {formation?.titre ?? 'Non assignée'}
                          </div>
                        </td>
                      )}
                      <td className="py-3.5 px-3">
                        <div className="text-xs text-[#0F172A]">
                          {student.email}
                        </div>
                        {student.telephone && (
                          <div className="mt-0.5 font-mono text-[11px] text-[#64748B] tabular-nums">
                            {student.telephone}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-3 text-xs text-[#475569] tabular-nums whitespace-nowrap">
                        {formatDateFr(student.dateInscription)}
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="inline-flex items-center gap-1.5">
                          <StatusIcon
                            className={`h-3.5 w-3.5 shrink-0 ${statusMeta.color}`}
                            aria-hidden="true"
                          />
                          <select
                            value={student.statut}
                            onChange={(e) =>
                              onStatusChange(
                                student.id,
                                e.target.value as StatutEtudiant,
                              )
                            }
                            aria-label={`Statut de ${student.prenom} ${student.nom}`}
                            className={`cursor-pointer bg-transparent text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 rounded py-0.5 pr-1 ${statusMeta.color}`}
                          >
                            {ALL_STATUSES.map((s) => (
                              <option key={s} value={s} className="text-[#0F172A]">
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td className="py-3.5 pl-3 pr-6 text-right">
                        <button
                          type="button"
                          onClick={() => onRequestDelete(student)}
                          aria-label={`Supprimer ${student.prenom} ${student.nom}`}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-[#64748B] transition-colors hover:bg-[#FEF2F2] hover:text-[#DC2626] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Supprimer</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Liste empilée ergonomique pour mobile */}
          <ul className="divide-y divide-[#F1F3F6] md:hidden">
            {visibleStudents.map((student) => {
              const statusMeta = STATUS_STYLE[student.statut];
              const StatusIcon = statusMeta.icon;
              const formation = formationMap.get(student.formationId);

              return (
                <li key={student.id} className="p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-medium text-[#0F172A]">
                        {student.prenom} {student.nom}
                      </div>
                      <div className="mt-0.5 font-mono text-xs text-[#64748B] tabular-nums">
                        {student.matricule}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRequestDelete(student)}
                      aria-label={`Supprimer ${student.prenom} ${student.nom}`}
                      className="inline-flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-lg text-[#64748B] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  {showFormationColumn && formation && (
                    <div className="mt-2 text-xs font-medium text-[#1D4ED8]">
                      {formation.titre}
                    </div>
                  )}

                  <div className="mt-2 space-y-1 text-xs text-[#475569]">
                    <div>{student.email}</div>
                    {student.telephone && (
                      <div className="font-mono text-[#64748B] tabular-nums">
                        {student.telephone}
                      </div>
                    )}
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-[#F1F3F6] pt-3">
                    <span className="text-xs text-[#64748B] tabular-nums">
                      Inscrit le {formatDateFr(student.dateInscription)}
                    </span>
                    <div className="inline-flex items-center gap-1.5">
                      <StatusIcon
                        className={`h-3.5 w-3.5 ${statusMeta.color}`}
                        aria-hidden="true"
                      />
                      <select
                        value={student.statut}
                        onChange={(e) =>
                          onStatusChange(
                            student.id,
                            e.target.value as StatutEtudiant,
                          )
                        }
                        aria-label={`Statut de ${student.prenom} ${student.nom}`}
                        className={`cursor-pointer bg-transparent text-xs font-medium ${statusMeta.color}`}
                      >
                        {ALL_STATUSES.map((s) => (
                          <option key={s} value={s} className="text-[#0F172A]">
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      ) : (
        <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
          <Users className="mb-3 h-7 w-7 text-[#94A3B8]" aria-hidden="true" />
          <p className="font-display text-base font-semibold text-[#0F172A]">
            {students.length === 0
              ? 'Aucun étudiant inscrit'
              : 'Aucun résultat pour ce filtre'}
          </p>
          <p className="mt-1 max-w-sm text-sm text-[#64748B]">
            {students.length === 0
              ? 'Ajoutez le premier étudiant pour alimenter cette formation et synchroniser la grille.'
              : 'Modifiez votre recherche ou réinitialisez le filtre de statut.'}
          </p>
          {students.length === 0 ? (
            <button
              type="button"
              onClick={onAddStudent}
              className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1E40AF]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Ajouter un étudiant</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('Tous');
              }}
              className="mt-5 cursor-pointer rounded-lg border border-[#E2E6EC] bg-white px-4 py-2 text-sm font-medium text-[#0F172A] hover:bg-[#F1F3F6]"
            >
              Réinitialiser les filtres
            </button>
          )}
        </div>
      )}
    </div>
  );
}
