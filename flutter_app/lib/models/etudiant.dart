enum StatutEtudiant {
  actif,
  enAttente,
  certifie;

  String get label {
    switch (this) {
      case StatutEtudiant.actif:
        return 'Actif';
      case StatutEtudiant.enAttente:
        return 'En attente';
      case StatutEtudiant.certifie:
        return 'Certifié';
    }
  }
}

class Etudiant {
  const Etudiant({
    required this.id,
    required this.matricule,
    required this.nom,
    required this.prenom,
    required this.email,
    required this.telephone,
    required this.formationId,
    required this.statut,
    required this.dateInscription,
  });

  final String id;
  final String matricule;
  final String nom;
  final String prenom;
  final String email;
  final String telephone;
  final String formationId;
  final StatutEtudiant statut;
  final DateTime dateInscription;

  String get nomComplet => '$prenom $nom';

  Etudiant copyWith({
    String? id,
    String? matricule,
    String? nom,
    String? prenom,
    String? email,
    String? telephone,
    String? formationId,
    StatutEtudiant? statut,
    DateTime? dateInscription,
  }) {
    return Etudiant(
      id: id ?? this.id,
      matricule: matricule ?? this.matricule,
      nom: nom ?? this.nom,
      prenom: prenom ?? this.prenom,
      email: email ?? this.email,
      telephone: telephone ?? this.telephone,
      formationId: formationId ?? this.formationId,
      statut: statut ?? this.statut,
      dateInscription: dateInscription ?? this.dateInscription,
    );
  }
}
