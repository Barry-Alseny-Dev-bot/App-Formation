/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { AddStudentModal } from './components/AddStudentModal';
import { AllStudentsView } from './components/AllStudentsView';
import { ArchitectureView } from './components/ArchitectureView';
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal';
import { FormationDetail } from './components/FormationDetail';
import { FormationGrid } from './components/FormationGrid';
import { Header } from './components/Header';
import { StudentList } from './components/StudentList';
import { Toast } from './components/Toast';
import { FormationsProvider, useFormations } from './context/FormationsContext';
import type { ActiveTab, Etudiant, ToastMessage } from './types/formation';

function FormaModWorkspace() {
  const {
    formations,
    etudiants,
    selectedFormation,
    selectedFormationStudents,
    studentCountByFormation,
    selectFormation,
    removeStudent,
    restoreStudent,
    updateStudentStatus,
  } = useFormations();

  const [activeTab, setActiveTab] = useState<ActiveTab>('catalogue');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState<Etudiant | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const detailSectionRef = useRef<HTMLElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string, undoStudent?: Etudiant) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({
      id: String(Date.now()),
      message,
      undoStudent,
    });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 5200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handleSelectFormation = useCallback(
    (formationId: string) => {
      selectFormation(formationId);
      // Scroll fluide vers le panneau détail (Partie B) si l'utilisateur est sur mobile/tablette ou au-dessus
      if (detailSectionRef.current) {
        const rect = detailSectionRef.current.getBoundingClientRect();
        if (rect.top > window.innerHeight * 0.7 || rect.top < 0) {
          detailSectionRef.current.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
          });
        }
      }
    },
    [selectFormation],
  );

  const handleConfirmDelete = useCallback(
    (student: Etudiant) => {
      const removed = removeStudent(student.id);
      setStudentToDelete(null);
      if (removed) {
        showToast(
          `${removed.prenom} ${removed.nom} a été retiré(e) de la liste.`,
          removed,
        );
      }
    },
    [removeStudent, showToast],
  );

  const handleUndoDelete = useCallback(
    (student: Etudiant) => {
      restoreStudent(student);
      setToast(null);
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
        toastTimerRef.current = null;
      }
      showToast(`${student.prenom} ${student.nom} a été restauré(e).`);
    },
    [restoreStudent, showToast],
  );

  const totalCapacity = formations.reduce((sum, f) => sum + f.capaciteMax, 0);
  const deleteTargetFormation = studentToDelete
    ? formations.find((f) => f.id === studentToDelete.formationId)
    : undefined;

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F9] text-[#0F172A]">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onOpenAddStudent={() => setIsAddModalOpen(true)}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {activeTab === 'catalogue' && (
          <div className="space-y-12">
            {/* En-tête éditorial sobre avec indicateurs synchronisés */}
            <div className="flex flex-col gap-6 border-b border-[#E2E6EC] pb-8 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <h1 className="font-display text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl text-balance">
                  Gestion des formations modulaires
                </h1>
                <p className="mt-2.5 text-[15px] leading-relaxed text-[#475569]">
                  Parcourez le catalogue en grille, consultez le programme
                  détaillé d’une formation et gérez les inscriptions en temps
                  réel grâce à une synchronisation centralisée.
                </p>
              </div>

              <dl className="flex items-center gap-8 shrink-0">
                <div>
                  <dt className="text-xs text-[#64748B]">Formations</dt>
                  <dd className="font-display mt-0.5 text-2xl font-semibold text-[#0F172A] tabular-nums">
                    {formations.length}
                  </dd>
                </div>
                <div className="h-8 w-px bg-[#E2E6EC]" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-[#64748B]">Étudiants inscrits</dt>
                  <dd className="font-display mt-0.5 text-2xl font-semibold text-[#0F172A] tabular-nums">
                    {etudiants.length}
                    <span className="ml-1 font-sans text-xs font-normal text-[#64748B]">
                      / {totalCapacity}
                    </span>
                  </dd>
                </div>
              </dl>
            </div>

            {/* Partie A : Grille des formations (GridView) */}
            <FormationGrid onSelectFormation={handleSelectFormation} />

            {/* Partie B & C : Fiche descriptive + Liste des étudiants (ListView) */}
            {selectedFormation && (
              <section
                ref={detailSectionRef}
                aria-labelledby="detail-section-heading"
                className="scroll-mt-24 space-y-6 border-t border-[#E2E6EC] pt-10"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="text-xs font-medium text-[#64748B]">
                      Formation sélectionnée · Détail et étudiants (ListView)
                    </p>
                    <h2
                      id="detail-section-heading"
                      className="font-display mt-1 text-2xl font-semibold tracking-tight text-[#0F172A]"
                    >
                      Fiche descriptive & cohorte
                    </h2>
                  </div>
                  <p className="text-xs text-[#64748B] font-mono tabular-nums">
                    {selectedFormation.code} ·{' '}
                    {studentCountByFormation[selectedFormation.id] ?? 0}/
                    {selectedFormation.capaciteMax} places occupées
                  </p>
                </div>

                <FormationDetail
                  formation={selectedFormation}
                  enrolledCount={
                    studentCountByFormation[selectedFormation.id] ?? 0
                  }
                />

                <StudentList
                  students={selectedFormationStudents}
                  formations={formations}
                  selectedFormation={selectedFormation}
                  heading={`Étudiants — ${selectedFormation.titre}`}
                  subheading="Cohorte de la formation sélectionnée (ListView)"
                  onAddStudent={() => setIsAddModalOpen(true)}
                  onRequestDelete={setStudentToDelete}
                  onStatusChange={updateStudentStatus}
                />
              </section>
            )}
          </div>
        )}

        {activeTab === 'etudiants' && (
          <AllStudentsView
            onAddStudent={() => setIsAddModalOpen(true)}
            onRequestDelete={setStudentToDelete}
          />
        )}

        {activeTab === 'architecture' && (
          <ArchitectureView onResetSuccess={(msg) => showToast(msg)} />
        )}
      </main>

      <footer className="border-t border-[#E2E6EC] bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-[#64748B] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span>FormaMod — Gestion de formations modulaires</span>
          <span className="tabular-nums">
            {formations.length} formations · {etudiants.length} étudiants
            enregistrés
          </span>
        </div>
      </footer>

      <AddStudentModal
        isOpen={isAddModalOpen}
        defaultFormationId={selectedFormation?.id}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={(message) => showToast(message)}
      />

      <ConfirmDeleteModal
        student={studentToDelete}
        formationTitle={deleteTargetFormation?.titre}
        onCancel={() => setStudentToDelete(null)}
        onConfirm={handleConfirmDelete}
      />

      <Toast
        toast={toast}
        onUndo={handleUndoDelete}
        onDismiss={() => setToast(null)}
      />
    </div>
  );
}

export default function App() {
  return (
    <FormationsProvider>
      <FormaModWorkspace />
    </FormationsProvider>
  );
}
