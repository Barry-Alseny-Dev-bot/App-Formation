export type Filiere =
  | 'Développement'
  | 'Mobile'
  | 'Data & IA'
  | 'Sécurité'
  | 'Cloud & DevOps'
  | 'Design';

export type Niveau = 'Débutant' | 'Intermédiaire' | 'Avancé';

export enum StatutEtudiant {
  Actif = 'Actif',
  EnAttente = 'En attente',
  Certifie = 'Certifié',
}

export interface ModuleCours {
  ordre: number;
  titre: string;
  heures: number;
}

export interface Etudiant {
  id: string;
  matricule: string;
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  formationId: string;
  statut: StatutEtudiant;
  dateInscription: string; // ISO YYYY-MM-DD
}

export interface Formation {
  id: string;
  code: string;
  titre: string;
  filiere: Filiere;
  niveau: Niveau;
  dureeHeures: number;
  capaciteMax: number;
  formateur: string;
  salle: string;
  prochaineSession: string;
  imageUrl: string;
  imageAlt: string;
  resume: string;
  description: string;
  objectifs: string[];
  modules: ModuleCours[];
}

export type ActiveTab = 'catalogue' | 'etudiants' | 'architecture';

export type StudentSortKey = 'nom' | 'matricule' | 'dateInscription' | 'statut';
export type SortDirection = 'asc' | 'desc';

export interface ToastMessage {
  id: string;
  message: string;
  undoStudent?: Etudiant;
}

export interface FormationsState {
  formations: Formation[];
  etudiants: Etudiant[];
  selectedFormationId: string;
  lastUpdatedAt: string;
}

export type NewEtudiantPayload = Omit<Etudiant, 'id' | 'dateInscription'> & {
  dateInscription?: string;
};

export type FormationsAction =
  | { type: 'SELECT_FORMATION'; payload: { formationId: string } }
  | { type: 'ADD_STUDENT'; payload: Etudiant }
  | { type: 'REMOVE_STUDENT'; payload: { studentId: string } }
  | { type: 'UPDATE_STUDENT_STATUS'; payload: { studentId: string; statut: StatutEtudiant } }
  | { type: 'RESTORE_STUDENT'; payload: Etudiant }
  | { type: 'RESET_DATA'; payload: FormationsState };
