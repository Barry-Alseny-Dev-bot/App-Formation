import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, X } from 'lucide-react';
import { useFormations } from '../context/FormationsContext';
import { StatutEtudiant } from '../types/formation';

interface AddStudentModalProps {
  isOpen: boolean;
  defaultFormationId?: string;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

interface FormErrors {
  prenom?: string;
  nom?: string;
  email?: string;
  matricule?: string;
  formationId?: string;
}

export function AddStudentModal({
  isOpen,
  defaultFormationId,
  onClose,
  onSuccess,
}: AddStudentModalProps) {
  const {
    formations,
    etudiants,
    selectedFormationId,
    studentCountByFormation,
    addStudent,
    selectFormation,
    generateNextMatricule,
  } = useFormations();

  const [prenom, setPrenom] = useState('');
  const [nom, setNom] = useState('');
  const [email, setEmail] = useState('');
  const [telephone, setTelephone] = useState('');
  const [matricule, setMatricule] = useState('');
  const [formationId, setFormationId] = useState(
    defaultFormationId ?? selectedFormationId,
  );
  const [statut, setStatut] = useState<StatutEtudiant>(StatutEtudiant.Actif);
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (!isOpen) return;
    setPrenom('');
    setNom('');
    setEmail('');
    setTelephone('');
    setMatricule(generateNextMatricule());
    setFormationId(defaultFormationId ?? selectedFormationId);
    setStatut(StatutEtudiant.Actif);
    setErrors({});
  }, [isOpen, defaultFormationId, selectedFormationId, generateNextMatricule]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const targetFormation = formations.find((f) => f.id === formationId);
  const targetCount = targetFormation
    ? (studentCountByFormation[targetFormation.id] ?? 0)
    : 0;
  const isTargetFull =
    targetFormation !== undefined && targetCount >= targetFormation.capaciteMax;

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (prenom.trim().length < 2) {
      nextErrors.prenom = 'Veuillez saisir un prénom valide (2 caractères min.).';
    }
    if (nom.trim().length < 2) {
      nextErrors.nom = 'Veuillez saisir un nom valide (2 caractères min.).';
    }
    const emailTrimmed = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
      nextErrors.email = 'Veuillez saisir une adresse e-mail valide.';
    } else if (
      etudiants.some(
        (e) =>
          e.email.toLowerCase() === emailTrimmed && e.formationId === formationId,
      )
    ) {
      nextErrors.email = 'Cet étudiant est déjà inscrit à cette formation.';
    }
    const matTrimmed = matricule.trim().toUpperCase();
    if (matTrimmed.length < 4) {
      nextErrors.matricule = 'Le matricule doit comporter au moins 4 caractères.';
    } else if (etudiants.some((e) => e.matricule.toUpperCase() === matTrimmed)) {
      nextErrors.matricule = 'Ce matricule est déjà attribué.';
    }
    if (!formationId) {
      nextErrors.formationId = 'Veuillez sélectionner une formation.';
    }
    return nextErrors;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const created = addStudent({
      prenom,
      nom,
      email,
      telephone,
      matricule,
      formationId,
      statut,
    });

    selectFormation(formationId);
    onClose();
    onSuccess(
      `${created.prenom} ${created.nom} inscrit(e) dans ${targetFormation?.titre ?? 'la formation'}.`,
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4 backdrop-blur-[2px] animate-fm-fade"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-student-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-xl border border-[#E2E6EC] bg-white shadow-xl animate-fm-panel overflow-hidden">
        <div className="flex items-start justify-between border-b border-[#E2E6EC] px-6 py-5">
          <div>
            <h2
              id="add-student-title"
              className="font-display text-xl font-semibold text-[#0F172A]"
            >
              Ajouter un étudiant
            </h2>
            <p className="mt-1 text-xs text-[#64748B]">
              La grille et les listes seront synchronisées instantanément via
              Provider.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la fenêtre"
            className="cursor-pointer rounded-lg p-1.5 text-[#64748B] transition-colors hover:bg-[#F1F3F6] hover:text-[#0F172A]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="student-prenom"
                className="block text-xs font-medium text-[#0F172A]"
              >
                Prénom *
              </label>
              <input
                id="student-prenom"
                type="text"
                autoFocus
                value={prenom}
                onChange={(e) => {
                  setPrenom(e.target.value);
                  if (errors.prenom) setErrors((p) => ({ ...p, prenom: undefined }));
                }}
                placeholder="Ex. Fatou"
                className={`mt-1.5 w-full rounded-lg border px-3 py-2 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 ${
                  errors.prenom
                    ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/15'
                    : 'border-[#E2E6EC] focus:border-[#1D4ED8] focus:ring-[#1D4ED8]/15'
                }`}
              />
              {errors.prenom && (
                <p className="mt-1 text-xs text-[#DC2626]">{errors.prenom}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="student-nom"
                className="block text-xs font-medium text-[#0F172A]"
              >
                Nom *
              </label>
              <input
                id="student-nom"
                type="text"
                value={nom}
                onChange={(e) => {
                  setNom(e.target.value);
                  if (errors.nom) setErrors((p) => ({ ...p, nom: undefined }));
                }}
                placeholder="Ex. Diallo"
                className={`mt-1.5 w-full rounded-lg border px-3 py-2 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 ${
                  errors.nom
                    ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/15'
                    : 'border-[#E2E6EC] focus:border-[#1D4ED8] focus:ring-[#1D4ED8]/15'
                }`}
              />
              {errors.nom && (
                <p className="mt-1 text-xs text-[#DC2626]">{errors.nom}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="student-email"
                className="block text-xs font-medium text-[#0F172A]"
              >
                Adresse e-mail *
              </label>
              <input
                id="student-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                }}
                placeholder="nom@formamod.edu"
                className={`mt-1.5 w-full rounded-lg border px-3 py-2 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 ${
                  errors.email
                    ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/15'
                    : 'border-[#E2E6EC] focus:border-[#1D4ED8] focus:ring-[#1D4ED8]/15'
                }`}
              />
              {errors.email && (
                <p className="mt-1 text-xs text-[#DC2626]">{errors.email}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="student-tel"
                className="block text-xs font-medium text-[#0F172A]"
              >
                Téléphone
              </label>
              <input
                id="student-tel"
                type="tel"
                value={telephone}
                onChange={(e) => setTelephone(e.target.value)}
                placeholder="+221 77 000 00 00"
                className="mt-1.5 w-full rounded-lg border border-[#E2E6EC] px-3 py-2 font-mono text-sm text-[#0F172A] placeholder:font-sans placeholder:text-[#94A3B8] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="student-matricule"
                className="block text-xs font-medium text-[#0F172A]"
              >
                Matricule *
              </label>
              <input
                id="student-matricule"
                type="text"
                value={matricule}
                onChange={(e) => {
                  setMatricule(e.target.value);
                  if (errors.matricule)
                    setErrors((p) => ({ ...p, matricule: undefined }));
                }}
                className={`mt-1.5 w-full rounded-lg border px-3 py-2 font-mono text-sm text-[#0F172A] focus:outline-none focus:ring-2 ${
                  errors.matricule
                    ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/15'
                    : 'border-[#E2E6EC] focus:border-[#1D4ED8] focus:ring-[#1D4ED8]/15'
                }`}
              />
              {errors.matricule && (
                <p className="mt-1 text-xs text-[#DC2626]">{errors.matricule}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="student-statut"
                className="block text-xs font-medium text-[#0F172A]"
              >
                Statut initial
              </label>
              <select
                id="student-statut"
                value={statut}
                onChange={(e) => setStatut(e.target.value as StatutEtudiant)}
                className="mt-1.5 w-full cursor-pointer rounded-lg border border-[#E2E6EC] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
              >
                <option value={StatutEtudiant.Actif}>Actif</option>
                <option value={StatutEtudiant.EnAttente}>En attente</option>
                <option value={StatutEtudiant.Certifie}>Certifié</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="student-formation"
              className="block text-xs font-medium text-[#0F172A]"
            >
              Formation modulaire *
            </label>
            <select
              id="student-formation"
              value={formationId}
              onChange={(e) => {
                setFormationId(e.target.value);
                if (errors.formationId)
                  setErrors((p) => ({ ...p, formationId: undefined }));
              }}
              className="mt-1.5 w-full cursor-pointer rounded-lg border border-[#E2E6EC] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
            >
              {formations.map((f) => {
                const count = studentCountByFormation[f.id] ?? 0;
                return (
                  <option key={f.id} value={f.id}>
                    {f.code} — {f.titre} ({count}/{f.capaciteMax})
                  </option>
                );
              })}
            </select>
            {errors.formationId && (
              <p className="mt-1 text-xs text-[#DC2626]">{errors.formationId}</p>
            )}
            {isTargetFull && (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-[#B45309]">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  Cette formation a atteint sa capacité nominale de{' '}
                  {targetFormation.capaciteMax} places. L’inscription reste
                  autorisée en surnombre.
                </span>
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-[#E2E6EC] pt-5">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg border border-[#E2E6EC] bg-white px-4 py-2 text-sm font-medium text-[#475569] transition-colors hover:bg-[#F1F3F6] hover:text-[#0F172A]"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1E40AF]"
            >
              Enregistrer l’inscription
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
