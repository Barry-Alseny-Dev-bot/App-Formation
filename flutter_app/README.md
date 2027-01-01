# FormaMod — Application Flutter

Application Flutter de gestion de formations modulaires combinant **GridView**, **ListView** et **Provider**.

## Lancer le projet

1. Créez la structure de plateforme si nécessaire dans ce dossier :
   ```bash
   cd flutter_app
   flutter create . --platforms=android,ios,web
   ```
2. Installez les dépendances :
   ```bash
   flutter pub get
   ```
3. Lancez l'application :
   ```bash
   flutter run
   ```

## Architecture

- `lib/main.dart` : initialise `ChangeNotifierProvider<FormationsProvider>`.
- `lib/models/` : modèles immuables `Formation`, `ModuleCours`, `Etudiant` et `StatutEtudiant`.
- `lib/data/seed_data.dart` : données initiales de démonstration.
- `lib/providers/formations_provider.dart` : gestion d'état centralisée (**Partie D**).
- `lib/screens/home_screen.dart` : affichage des formations en grille `GridView.builder` avec recherche et filtres (**Partie A**).
- `lib/screens/formation_detail_screen.dart` : fiche descriptive complète et liste `ListView.separated` des étudiants avec ajout/suppression/annulation (**Parties B & C**).
- `lib/widgets/formation_card.dart` : carte réutilisable pour la grille.
- `lib/widgets/add_student_dialog.dart` : formulaire modal validé pour inscrire un étudiant.
