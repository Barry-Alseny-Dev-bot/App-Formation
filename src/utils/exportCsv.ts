import type { Etudiant, Formation } from '../types/formation';

function escapeCsv(value: string): string {
  const sanitized = value.replace(/"/g, '""');
  return `"${sanitized}"`;
}

export function exportStudentsToCsv(
  etudiants: Etudiant[],
  formations: Formation[],
  filename: string,
): void {
  const formationById = new Map<string, Formation>(
    formations.map((f) => [f.id, f]),
  );

  const headers = [
    'Matricule',
    'Nom',
    'Prénom',
    'Email',
    'Téléphone',
    'Formation',
    'Code Module',
    'Statut',
    'Date d’inscription',
  ];

  const rows = etudiants.map((e) => {
    const formation = formationById.get(e.formationId);
    return [
      e.matricule,
      e.nom,
      e.prenom,
      e.email,
      e.telephone,
      formation?.titre ?? '',
      formation?.code ?? '',
      e.statut,
      e.dateInscription,
    ]
      .map(escapeCsv)
      .join(';');
  });

  // BOM UTF-8 pour garantir la lecture correcte des accents dans Excel
  const csvContent = '\uFEFF' + [headers.map(escapeCsv).join(';'), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function formatDateFr(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}
