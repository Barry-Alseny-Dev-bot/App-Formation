import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../models/etudiant.dart';
import '../models/formation.dart';
import '../providers/formations_provider.dart';
import '../theme/app_theme.dart';
import '../widgets/add_student_dialog.dart';

/// Partie B & C : Description détaillée de la formation et ListView des étudiants.
class FormationDetailView extends StatelessWidget {
  const FormationDetailView({
    super.key,
    required this.formationId,
    this.embedded = false,
  });

  final String formationId;
  final bool embedded;

  Color _statusColor(StatutEtudiant statut) {
    switch (statut) {
      case StatutEtudiant.actif:
        return AppColors.success;
      case StatutEtudiant.enAttente:
        return AppColors.warning;
      case StatutEtudiant.certifie:
        return AppColors.inkSecondary;
    }
  }

  Future<void> _confirmDelete(
    BuildContext context,
    FormationsProvider provider,
    Etudiant etudiant,
  ) async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (dialogContext) => AlertDialog(
        backgroundColor: AppColors.surface,
        title: const Text('Supprimer cet étudiant ?'),
        content: Text(
          'Voulez-vous retirer ${etudiant.nomComplet} (${etudiant.matricule}) de cette formation ?',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(dialogContext).pop(false),
            child: const Text('Annuler'),
          ),
          FilledButton(
            onPressed: () => Navigator.of(dialogContext).pop(true),
            style: FilledButton.styleFrom(backgroundColor: AppColors.danger),
            child: const Text('Supprimer'),
          ),
        ],
      ),
    );

    if (confirmed != true || !context.mounted) return;

    final removed = provider.removeStudent(etudiant.id);
    if (removed == null || !context.mounted) return;

    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar()
      ..showSnackBar(
        SnackBar(
          content: Text('${removed.nomComplet} retiré(e) de la liste.'),
          behavior: SnackBarBehavior.floating,
          action: SnackBarAction(
            label: 'Annuler',
            onPressed: () => provider.restoreStudent(removed),
          ),
        ),
      );
  }

  Widget _buildInfoItem(String label, String value) {
    return Expanded(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            label,
            style: const TextStyle(fontSize: 11, color: AppColors.inkMuted),
          ),
          const SizedBox(height: 2),
          Text(
            value,
            style: const TextStyle(
              fontSize: 13,
              fontWeight: FontWeight.w600,
              color: AppColors.ink,
            ),
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<FormationsProvider>();
    final Formation formation = provider.formations.firstWhere(
      (f) => f.id == formationId,
      orElse: () => provider.selectedFormation,
    );
    final List<Etudiant> students =
        provider.etudiantsParFormation(formation.id);
    final remaining = (formation.capaciteMax - students.length)
        .clamp(0, formation.capaciteMax);

    final body = ListView(
      padding: const EdgeInsets.all(20),
      children: [
        // Carte de description de la formation (Partie B)
        Container(
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(
            color: AppColors.surface,
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: AppColors.line),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                '${formation.code} · ${formation.filiere} · ${formation.niveau}',
                style: const TextStyle(
                  fontSize: 12,
                  fontWeight: FontWeight.w600,
                  color: AppColors.accent,
                ),
              ),
              const SizedBox(height: 8),
              Text(
                formation.titre,
                style: const TextStyle(
                  fontSize: 22,
                  fontWeight: FontWeight.w700,
                  color: AppColors.ink,
                ),
              ),
              const SizedBox(height: 10),
              Text(
                formation.description,
                style: const TextStyle(
                  fontSize: 14,
                  height: 1.5,
                  color: AppColors.inkSecondary,
                ),
              ),
              const SizedBox(height: 18),
              const Divider(height: 1, color: AppColors.line),
              const SizedBox(height: 14),
              Row(
                children: [
                  _buildInfoItem('Formateur', formation.formateur),
                  _buildInfoItem('Durée', '${formation.dureeHeures} heures'),
                  _buildInfoItem('Salle', formation.salle),
                ],
              ),
              const SizedBox(height: 12),
              Row(
                children: [
                  _buildInfoItem('Session', formation.prochaineSession),
                  _buildInfoItem(
                    'Inscrits',
                    '${students.length} / ${formation.capaciteMax}',
                  ),
                  _buildInfoItem('Places libres', '$remaining'),
                ],
              ),
              const SizedBox(height: 18),
              const Text(
                'Programme des modules',
                style: TextStyle(
                  fontSize: 14,
                  fontWeight: FontWeight.w700,
                  color: AppColors.ink,
                ),
              ),
              const SizedBox(height: 8),
              ...formation.modules.map(
                (mod) => Padding(
                  padding: const EdgeInsets.symmetric(vertical: 4),
                  child: Row(
                    children: [
                      SizedBox(
                        width: 28,
                        child: Text(
                          '${mod.ordre.toString().padLeft(2, '0')}.',
                          style: const TextStyle(
                            fontSize: 12,
                            color: AppColors.inkMuted,
                          ),
                        ),
                      ),
                      Expanded(
                        child: Text(
                          mod.titre,
                          style: const TextStyle(
                            fontSize: 13,
                            color: AppColors.ink,
                          ),
                        ),
                      ),
                      Text(
                        '${mod.heures} h',
                        style: const TextStyle(
                          fontSize: 12,
                          color: AppColors.inkMuted,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 16),
              const Text(
                'Objectifs pédagogiques',
                style: TextStyle(
                  fontSize: 14,
                  fontWeight: FontWeight.w700,
                  color: AppColors.ink,
                ),
              ),
              const SizedBox(height: 8),
              ...formation.objectifs.map(
                (obj) => Padding(
                  padding: const EdgeInsets.only(bottom: 4),
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text(
                        '• ',
                        style: TextStyle(
                          color: AppColors.accent,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      Expanded(
                        child: Text(
                          obj,
                          style: const TextStyle(
                            fontSize: 13,
                            color: AppColors.inkSecondary,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),

        const SizedBox(height: 20),

        // En-tête de la liste des étudiants
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(
              'Étudiants inscrits (${students.length})',
              style: const TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.w700,
                color: AppColors.ink,
              ),
            ),
            FilledButton.icon(
              onPressed: () => showAddStudentDialog(
                context,
                defaultFormationId: formation.id,
              ),
              style: FilledButton.styleFrom(backgroundColor: AppColors.ink),
              icon: const Icon(Icons.person_add_outlined, size: 18),
              label: const Text('Ajouter'),
            ),
          ],
        ),
        const SizedBox(height: 12),

        // Liste des étudiants (ListView.separated — Partie B & C)
        Container(
          decoration: BoxDecoration(
            color: AppColors.surface,
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: AppColors.line),
          ),
          child: students.isEmpty
              ? Padding(
                  padding: const EdgeInsets.all(28),
                  child: Column(
                    children: [
                      const Icon(
                        Icons.groups_outlined,
                        size: 36,
                        color: AppColors.inkMuted,
                      ),
                      const SizedBox(height: 10),
                      const Text(
                        'Aucun étudiant inscrit à cette formation.',
                        style: TextStyle(
                          fontWeight: FontWeight.w600,
                          color: AppColors.ink,
                        ),
                      ),
                      const SizedBox(height: 6),
                      const Text(
                        'Ajoutez le premier étudiant pour mettre à jour la grille.',
                        style: TextStyle(
                          fontSize: 13,
                          color: AppColors.inkMuted,
                        ),
                        textAlign: TextAlign.center,
                      ),
                      const SizedBox(height: 14),
                      FilledButton.icon(
                        onPressed: () => showAddStudentDialog(
                          context,
                          defaultFormationId: formation.id,
                        ),
                        style: FilledButton.styleFrom(
                          backgroundColor: AppColors.accent,
                        ),
                        icon: const Icon(Icons.add, size: 18),
                        label: const Text('Ajouter un étudiant'),
                      ),
                    ],
                  ),
                )
              : ListView.separated(
                  shrinkWrap: true,
                  physics: const NeverScrollableScrollPhysics(),
                  itemCount: students.length,
                  separatorBuilder: (_, __) =>
                      const Divider(height: 1, color: AppColors.line),
                  itemBuilder: (context, index) {
                    final etudiant = students[index];
                    final statusColor = _statusColor(etudiant.statut);

                    return ListTile(
                      contentPadding: const EdgeInsets.symmetric(
                        horizontal: 16,
                        vertical: 6,
                      ),
                      leading: CircleAvatar(
                        backgroundColor: AppColors.accentSoft,
                        foregroundColor: AppColors.accent,
                        child: Text(
                          '${etudiant.prenom[0]}${etudiant.nom[0]}'.toUpperCase(),
                          style: const TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                      ),
                      title: Text(
                        etudiant.nomComplet,
                        style: const TextStyle(
                          fontWeight: FontWeight.w600,
                          color: AppColors.ink,
                        ),
                      ),
                      subtitle: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            '${etudiant.matricule} · ${etudiant.email}',
                            style: const TextStyle(
                              fontSize: 12,
                              color: AppColors.inkMuted,
                            ),
                            overflow: TextOverflow.ellipsis,
                          ),
                          const SizedBox(height: 4),
                          DropdownButton<StatutEtudiant>(
                            value: etudiant.statut,
                            isDense: true,
                            underline: const SizedBox.shrink(),
                            style: TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w600,
                              color: statusColor,
                            ),
                            items: StatutEtudiant.values
                                .map(
                                  (s) => DropdownMenuItem<StatutEtudiant>(
                                    value: s,
                                    child: Text(
                                      s.label,
                                      style: TextStyle(color: _statusColor(s)),
                                    ),
                                  ),
                                )
                                .toList(),
                            onChanged: (value) {
                              if (value != null) {
                                provider.updateStudentStatus(
                                  etudiant.id,
                                  value,
                                );
                              }
                            },
                          ),
                        ],
                      ),
                      trailing: IconButton(
                        tooltip: 'Supprimer ${etudiant.nomComplet}',
                        icon: const Icon(
                          Icons.delete_outline_rounded,
                          color: AppColors.danger,
                        ),
                        onPressed: () =>
                            _confirmDelete(context, provider, etudiant),
                      ),
                    );
                  },
                ),
        ),
        const SizedBox(height: 80),
      ],
    );

    if (embedded) return body;

    return Scaffold(
      appBar: AppBar(
        title: Text(formation.code),
        bottom: const PreferredSize(
          preferredSize: Size.fromHeight(1),
          child: Divider(height: 1, color: AppColors.line),
        ),
      ),
      body: body,
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => showAddStudentDialog(
          context,
          defaultFormationId: formation.id,
        ),
        backgroundColor: AppColors.accent,
        foregroundColor: Colors.white,
        icon: const Icon(Icons.add),
        label: const Text('Inscrire'),
      ),
    );
  }
}
