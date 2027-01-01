import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react';
import { INITIAL_ETUDIANTS, INITIAL_FORMATIONS } from '../data/seedData';
import type {
  Etudiant,
  Formation,
  FormationsAction,
  FormationsState,
  NewEtudiantPayload,
  StatutEtudiant,
} from '../types/formation';

const STORAGE_KEY = 'formamod_state_v1';

function buildInitialState(): FormationsState {
  return {
    formations: INITIAL_FORMATIONS,
    etudiants: INITIAL_ETUDIANTS,
    selectedFormationId: INITIAL_FORMATIONS[0].id,
    lastUpdatedAt: new Date().toISOString(),
  };
}

function loadStateFromStorage(): FormationsState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildInitialState();

    const parsed = JSON.parse(raw) as Partial<FormationsState>;
    if (
      !Array.isArray(parsed.formations) ||
      parsed.formations.length === 0 ||
      !Array.isArray(parsed.etudiants)
    ) {
      return buildInitialState();
    }

    const validSelectedId = parsed.formations.some(
      (f) => f.id === parsed.selectedFormationId,
    )
      ? (parsed.selectedFormationId as string)
      : parsed.formations[0].id;

    return {
      formations: parsed.formations,
      etudiants: parsed.etudiants,
      selectedFormationId: validSelectedId,
      lastUpdatedAt: parsed.lastUpdatedAt ?? new Date().toISOString(),
    };
  } catch {
    return buildInitialState();
  }
}

function formationsReducer(
  state: FormationsState,
  action: FormationsAction,
): FormationsState {
  const now = new Date().toISOString();

  switch (action.type) {
    case 'SELECT_FORMATION': {
      const exists = state.formations.some(
        (f) => f.id === action.payload.formationId,
      );
      if (!exists || state.selectedFormationId === action.payload.formationId) {
        return state;
      }
      return {
        ...state,
        selectedFormationId: action.payload.formationId,
      };
    }

    case 'ADD_STUDENT':
      return {
        ...state,
        etudiants: [action.payload, ...state.etudiants],
        lastUpdatedAt: now,
      };

    case 'REMOVE_STUDENT':
      return {
        ...state,
        etudiants: state.etudiants.filter(
          (e) => e.id !== action.payload.studentId,
        ),
        lastUpdatedAt: now,
      };

    case 'UPDATE_STUDENT_STATUS':
      return {
        ...state,
        etudiants: state.etudiants.map((e) =>
          e.id === action.payload.studentId
            ? { ...e, statut: action.payload.statut }
            : e,
        ),
        lastUpdatedAt: now,
      };

    case 'RESTORE_STUDENT': {
      const alreadyPresent = state.etudiants.some(
        (e) => e.id === action.payload.id,
      );
      if (alreadyPresent) return state;
      return {
        ...state,
        etudiants: [action.payload, ...state.etudiants],
        lastUpdatedAt: now,
      };
    }

    case 'RESET_DATA':
      return action.payload;

    default:
      return state;
  }
}

interface FormationsContextValue {
  formations: Formation[];
  etudiants: Etudiant[];
  selectedFormationId: string;
  selectedFormation: Formation | undefined;
  selectedFormationStudents: Etudiant[];
  lastUpdatedAt: string;
  studentCountByFormation: Record<string, number>;
  selectFormation: (formationId: string) => void;
  addStudent: (payload: NewEtudiantPayload) => Etudiant;
  removeStudent: (studentId: string) => Etudiant | undefined;
  updateStudentStatus: (studentId: string, statut: StatutEtudiant) => void;
  restoreStudent: (student: Etudiant) => void;
  generateNextMatricule: () => string;
  resetData: () => void;
}

const FormationsContext = createContext<FormationsContextValue | null>(null);

export function FormationsProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(
    formationsReducer,
    undefined,
    loadStateFromStorage,
  );

  // Persistance automatique dans localStorage à chaque changement d'état
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore les erreurs de quota ou navigation privée
    }
  }, [state]);

  const selectFormation = useCallback((formationId: string) => {
    dispatch({ type: 'SELECT_FORMATION', payload: { formationId } });
  }, []);

  const addStudent = useCallback((payload: NewEtudiantPayload): Etudiant => {
    const newStudent: Etudiant = {
      id: `et-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      matricule: payload.matricule.trim().toUpperCase(),
      nom: payload.nom.trim(),
      prenom: payload.prenom.trim(),
      email: payload.email.trim().toLowerCase(),
      telephone: payload.telephone.trim(),
      formationId: payload.formationId,
      statut: payload.statut,
      dateInscription:
        payload.dateInscription ?? new Date().toISOString().slice(0, 10),
    };
    dispatch({ type: 'ADD_STUDENT', payload: newStudent });
    return newStudent;
  }, []);

  const removeStudent = useCallback(
    (studentId: string): Etudiant | undefined => {
      const target = state.etudiants.find((e) => e.id === studentId);
      if (target) {
        dispatch({ type: 'REMOVE_STUDENT', payload: { studentId } });
      }
      return target;
    },
    [state.etudiants],
  );

  const updateStudentStatus = useCallback(
    (studentId: string, statut: StatutEtudiant) => {
      dispatch({
        type: 'UPDATE_STUDENT_STATUS',
        payload: { studentId, statut },
      });
    },
    [],
  );

  const restoreStudent = useCallback((student: Etudiant) => {
    dispatch({ type: 'RESTORE_STUDENT', payload: student });
  }, []);

  const generateNextMatricule = useCallback(() => {
    let maxNum = 100;
    for (const student of state.etudiants) {
      const match = student.matricule.match(/(\d+)$/);
      if (match) {
        const parsed = parseInt(match[1], 10);
        if (parsed > maxNum) maxNum = parsed;
      }
    }
    return `ETU-2027-${String(maxNum + 1).padStart(3, '0')}`;
  }, [state.etudiants]);

  const resetData = useCallback(() => {
    const fresh = buildInitialState();
    dispatch({ type: 'RESET_DATA', payload: fresh });
  }, []);

  const studentCountByFormation = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const formation of state.formations) {
      counts[formation.id] = 0;
    }
    for (const etudiant of state.etudiants) {
      counts[etudiant.formationId] = (counts[etudiant.formationId] ?? 0) + 1;
    }
    return counts;
  }, [state.formations, state.etudiants]);

  const selectedFormation = useMemo(
    () => state.formations.find((f) => f.id === state.selectedFormationId),
    [state.formations, state.selectedFormationId],
  );

  const selectedFormationStudents = useMemo(
    () =>
      state.etudiants.filter(
        (e) => e.formationId === state.selectedFormationId,
      ),
    [state.etudiants, state.selectedFormationId],
  );

  const value = useMemo<FormationsContextValue>(
    () => ({
      formations: state.formations,
      etudiants: state.etudiants,
      selectedFormationId: state.selectedFormationId,
      selectedFormation,
      selectedFormationStudents,
      lastUpdatedAt: state.lastUpdatedAt,
      studentCountByFormation,
      selectFormation,
      addStudent,
      removeStudent,
      updateStudentStatus,
      restoreStudent,
      generateNextMatricule,
      resetData,
    }),
    [
      state.formations,
      state.etudiants,
      state.selectedFormationId,
      state.lastUpdatedAt,
      selectedFormation,
      selectedFormationStudents,
      studentCountByFormation,
      selectFormation,
      addStudent,
      removeStudent,
      updateStudentStatus,
      restoreStudent,
      generateNextMatricule,
      resetData,
    ],
  );

  return (
    <FormationsContext.Provider value={value}>
      {children}
    </FormationsContext.Provider>
  );
}

/**
 * Hook principal pour consommer les données et actions synchronisées par FormationsProvider.
 */
export function useFormations(): FormationsContextValue {
  const ctx = useContext(FormationsContext);
  if (!ctx) {
    throw new Error(
      'useFormations doit être utilisé à l’intérieur d’un <FormationsProvider>.',
    );
  }
  return ctx;
}
