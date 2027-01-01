import 'package:flutter/foundation.dart';

import '../data/seed_data.dart';
import '../models/etudiant.dart';
import '../models/formation.dart';

/// Source de vérité centralisée (Partie D : Provider).
/// Synchronise automatiquement GridView, détail, ListView et formulaires.
class FormationsProvider extends ChangeNotifier {
  FormationsProvider()
      : _formations = List<Formation>.unmodifiable(initialFormations),
        _etudiants = List<Etudiant>.from(initialEtudiants),
        _selectedFormationId = initialFormations.first.id;

  final List<Formation> _formations;
  final List<Etudiant> _etudiants;
  String _selectedFormationId;
  String _searchQuery = '';
  String _activeFiliere = 'Toutes';

  List<Formation> get formations => _formations;
  List<Etudiant> get etudiants => List<Etudiant>.unmodifiable(_etudiants);
  String get selectedFormationId => _selectedFormationId;
  String get searchQuery => _searchQuery;
  String get activeFiliere => _activeFiliere;

  List<String> get filieres {
    final set = <String>{'Toutes'};
    for (final f in _formations) {
      set.add(f.filiere);
    }
    return set.toList();
  }

  Formation get selectedFormation => _formations.firstWhere(
        (f) => f.id == _selectedFormationId,
        orElse: () => _formations.first,
      );

  List<Formation> get filteredFormations {
    final q = _searchQuery.trim().toLowerCase();
    return _formations.where((formation) {
      final matchFiliere =
          _activeFiliere == 'Toutes' || formation.filiere == _activeFiliere;
      if (!matchFiliere) return false;
      if (q.isEmpty) return true;
      return formation.titre.toLowerCase().contains(q) ||
          formation.code.toLowerCase().contains(q) ||
          formation.formateur.toLowerCase().contains(q) ||
          formation.filiere.toLowerCase().contains(q);
    }).toList();
  }

  int get totalEtudiants => _etudiants.length;

  int get totalCapacite =>
      _formations.fold<int>(0, (sum, f) => sum + f.capaciteMax);

  int nombreEtudiants(String formationId) =>
      _etudiants.where((e) => e.formationId == formationId).length;

  List<Etudiant> etudiantsParFormation(String formationId) {
    final list = _etudiants.where((e) => e.formationId == formationId).toList();
    list.sort((a, b) => a.nom.toLowerCase().compareTo(b.nom.toLowerCase()));
    return list;
  }

  void setSearchQuery(String query) {
    if (_searchQuery == query) return;
    _searchQuery = query;
    notifyListeners();
  }

  void setActiveFiliere(String filiere) {
    if (_activeFiliere == filiere) return;
    _activeFiliere = filiere;
    notifyListeners();
  }

  void selectFormation(String formationId) {
    if (_selectedFormationId == formationId) return;
    if (_formations.any((f) => f.id == formationId)) {
      _selectedFormationId = formationId;
      notifyListeners();
    }
  }

  /// Ajoute un étudiant (Partie C) et notifie tous les composants abonnés.
  void addStudent({
    required String prenom,
    required String nom,
    required String email,
    required String telephone,
    required String matricule,
    required String formationId,
    required StatutEtudiant statut,
  }) {
    final nouveau = Etudiant(
      id: 'et-${DateTime.now().microsecondsSinceEpoch}',
      matricule: matricule.trim().toUpperCase(),
      nom: nom.trim(),
      prenom: prenom.trim(),
      email: email.trim().toLowerCase(),
      telephone: telephone.trim(),
      formationId: formationId,
      statut: statut,
      dateInscription: DateTime.now(),
    );
    _etudiants.insert(0, nouveau);
    _selectedFormationId = formationId;
    notifyListeners();
  }

  /// Supprime un étudiant (Partie C) et retourne l'objet supprimé pour permettre l'annulation.
  Etudiant? removeStudent(String studentId) {
    final index = _etudiants.indexWhere((e) => e.id == studentId);
    if (index == -1) return null;
    final removed = _etudiants.removeAt(index);
    notifyListeners();
    return removed;
  }

  void restoreStudent(Etudiant etudiant) {
    if (_etudiants.any((e) => e.id == etudiant.id)) return;
    _etudiants.insert(0, etudiant);
    notifyListeners();
  }

  void updateStudentStatus(String studentId, StatutEtudiant statut) {
    final index = _etudiants.indexWhere((e) => e.id == studentId);
    if (index == -1) return;
    _etudiants[index] = _etudiants[index].copyWith(statut: statut);
    notifyListeners();
  }

  bool matriculeExists(String matricule) {
    final normalized = matricule.trim().toUpperCase();
    return _etudiants.any((e) => e.matricule.toUpperCase() == normalized);
  }

  bool emailExistsInFormation(String email, String formationId) {
    final normalized = email.trim().toLowerCase();
    return _etudiants.any(
      (e) =>
          e.email.toLowerCase() == normalized && e.formationId == formationId,
    );
  }

  String generateNextMatricule() {
    var maxNum = 100;
    final regExp = RegExp(r'(\d+)$');
    for (final student in _etudiants) {
      final match = regExp.firstMatch(student.matricule);
      if (match != null) {
        final parsed = int.tryParse(match.group(1)!) ?? 0;
        if (parsed > maxNum) maxNum = parsed;
      }
    }
    return 'ETU-2027-${(maxNum + 1).toString().padLeft(3, '0')}';
  }
}
