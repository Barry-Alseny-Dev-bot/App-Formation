import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../providers/formations_provider.dart';
import '../theme/app_theme.dart';
import '../widgets/add_student_dialog.dart';
import '../widgets/formation_card.dart';
import 'formation_detail_screen.dart';

/// Partie A : Affichage des formations dans une GridView responsive.
/// Sur tablette/desktop (>= 1000 px), affiche en plus le panneau détail synchronisé.
class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<FormationsProvider>();
    final formations = provider.filteredFormations;

    return LayoutBuilder(
      builder: (context, constraints) {
        final isWide = constraints.maxWidth >= 1000;

        final gridPane = Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // En-tête de résumé synchronisé
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 20, 20, 12),
              child: Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'Catalogue des formations',
                          style: TextStyle(
                            fontSize: 22,
                            fontWeight: FontWeight.w700,
                            color: AppColors.ink,
                          ),
                        ),
                        const SizedBox(height: 2),
                        Text(
                          '${provider.formations.length} formations · ${provider.totalEtudiants}/${provider.totalCapacite} étudiants inscrits',
                          style: const TextStyle(
                            fontSize: 13,
                            color: AppColors.inkMuted,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),

            // Barre de recherche
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 20),
              child: TextField(
                onChanged: provider.setSearchQuery,
                decoration: InputDecoration(
                  hintText: 'Rechercher une formation, un code, un formateur…',
                  prefixIcon: const Icon(Icons.search_rounded, size: 20),
                  filled: true,
                  fillColor: AppColors.surface,
                  contentPadding: const EdgeInsets.symmetric(vertical: 12),
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(10),
                    borderSide: const BorderSide(color: AppColors.line),
                  ),
                  enabledBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(10),
                    borderSide: const BorderSide(color: AppColors.line),
                  ),
                ),
              ),
            ),

            // Filtres par filière
            SizedBox(
              height: 54,
              child: ListView.separated(
                padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 10),
                scrollDirection: Axis.horizontal,
                itemCount: provider.filieres.length,
                separatorBuilder: (_, __) => const SizedBox(width: 8),
                itemBuilder: (context, index) {
                  final filiere = provider.filieres[index];
                  final selected = provider.activeFiliere == filiere;
                  return ChoiceChip(
                    label: Text(filiere),
                    selected: selected,
                    onSelected: (_) => provider.setActiveFiliere(filiere),
                    selectedColor: AppColors.ink,
                    backgroundColor: AppColors.surface,
                    labelStyle: TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.w600,
                      color: selected ? Colors.white : AppColors.inkSecondary,
                    ),
                    side: BorderSide(
                      color: selected ? AppColors.ink : AppColors.line,
                    ),
                  );
                },
              ),
            ),

            // GridView des formations (Partie A)
            Expanded(
              child: formations.isEmpty
                  ? const Center(
                      child: Text(
                        'Aucune formation ne correspond à votre recherche.',
                        style: TextStyle(color: AppColors.inkMuted),
                      ),
                    )
                  : LayoutBuilder(
                      builder: (context, gridConstraints) {
                        final width = gridConstraints.maxWidth;
                        final crossAxisCount = width >= 900
                            ? 3
                            : (width >= 580 ? 2 : 1);

                        return GridView.builder(
                          padding: const EdgeInsets.fromLTRB(20, 6, 20, 96),
                          gridDelegate:
                              SliverGridDelegateWithFixedCrossAxisCount(
                            crossAxisCount: crossAxisCount,
                            mainAxisSpacing: 14,
                            crossAxisSpacing: 14,
                            mainAxisExtent: 270,
                          ),
                          itemCount: formations.length,
                          itemBuilder: (context, index) {
                            final formation = formations[index];
                            final count = provider.nombreEtudiants(formation.id);
                            final isSelected =
                                formation.id == provider.selectedFormationId;

                            return FormationCard(
                              formation: formation,
                              enrolledCount: count,
                              isSelected: isSelected,
                              onTap: () {
                                provider.selectFormation(formation.id);
                                if (!isWide) {
                                  Navigator.of(context).push(
                                    MaterialPageRoute<void>(
                                      builder: (_) => FormationDetailView(
                                        formationId: formation.id,
                                      ),
                                    ),
                                  );
                                }
                              },
                            );
                          },
                        );
                      },
                    ),
            ),
          ],
        );

        return Scaffold(
          appBar: AppBar(
            title: const Text(
              'FormaMod',
              style: TextStyle(fontWeight: FontWeight.w800),
            ),
            bottom: const PreferredSize(
              preferredSize: Size.fromHeight(1),
              child: Divider(height: 1, color: AppColors.line),
            ),
            actions: [
              Padding(
                padding: const EdgeInsets.only(right: 14),
                child: FilledButton.icon(
                  onPressed: () => showAddStudentDialog(
                    context,
                    defaultFormationId: provider.selectedFormationId,
                  ),
                  style: FilledButton.styleFrom(
                    backgroundColor: AppColors.accent,
                  ),
                  icon: const Icon(Icons.add, size: 18),
                  label: const Text('Étudiant'),
                ),
              ),
            ],
          ),
          body: isWide
              ? Row(
                  children: [
                    Expanded(flex: 6, child: gridPane),
                    const VerticalDivider(width: 1, color: AppColors.line),
                    Expanded(
                      flex: 5,
                      child: FormationDetailView(
                        formationId: provider.selectedFormationId,
                        embedded: true,
                      ),
                    ),
                  ],
                )
              : gridPane,
        );
      },
    );
  }
}
