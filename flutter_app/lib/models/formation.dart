class ModuleCours {
  const ModuleCours({
    required this.ordre,
    required this.titre,
    required this.heures,
  });

  final int ordre;
  final String titre;
  final int heures;
}

class Formation {
  const Formation({
    required this.id,
    required this.code,
    required this.titre,
    required this.filiere,
    required this.niveau,
    required this.dureeHeures,
    required this.capaciteMax,
    required this.formateur,
    required this.salle,
    required this.prochaineSession,
    required this.resume,
    required this.description,
    required this.objectifs,
    required this.modules,
  });

  final String id;
  final String code;
  final String titre;
  final String filiere;
  final String niveau;
  final int dureeHeures;
  final int capaciteMax;
  final String formateur;
  final String salle;
  final String prochaineSession;
  final String resume;
  final String description;
  final List<String> objectifs;
  final List<ModuleCours> modules;
}
