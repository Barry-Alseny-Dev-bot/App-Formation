import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../models/etudiant.dart';
import '../providers/formations_provider.dart';
import '../theme/app_theme.dart';

Future<void> showAddStudentDialog(
  BuildContext context, {
  String? defaultFormationId,
}) {
  return showDialog<void>(
    context: context,
    builder: (_) => _AddStudentDialog(defaultFormationId: defaultFormationId),
  );
}

class _AddStudentDialog extends StatefulWidget {
  const _AddStudentDialog({this.defaultFormationId});

  final String? defaultFormationId;

  @override
  State<_AddStudentDialog> createState() => _AddStudentDialogState();
}

class _AddStudentDialogState extends State<_AddStudentDialog> {
  final _formKey = GlobalKey<FormState>();
  final _prenomController = TextEditingController();
  final _nomController = TextEditingController();
  final _emailController = TextEditingController();
  final _telephoneController = TextEditingController();
  late final TextEditingController _matriculeController;

  late String _formationId;
  StatutEtudiant _statut = StatutEtudiant.actif;

  @override
  void initState() {
    super.initState();
    final provider = context.read<FormationsProvider>();
    _formationId = widget.defaultFormationId ?? provider.selectedFormationId;
    _matriculeController =
        TextEditingController(text: provider.generateNextMatricule());
  }

  @override
  void dispose() {
    _prenomController.dispose();
    _nomController.dispose();
    _emailController.dispose();
    _telephoneController.dispose();
    _matriculeController.dispose();
    super.dispose();
  }

  void _submit() {
    if (!(_formKey.currentState?.validate() ?? false)) return;

    final provider = context.read<FormationsProvider>();
    final prenom = _prenomController.text.trim();
    final nom = _nomController.text.trim();

    provider.addStudent(
      prenom: prenom,
      nom: nom,
      email: _emailController.text,
      telephone: _telephoneController.text,
      matricule: _matriculeController.text,
      formationId: _formationId,
      statut: _statut,
    );

    Navigator.of(context).pop();
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text('$prenom $nom a été inscrit(e) avec succès.'),
        behavior: SnackBarBehavior.floating,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<FormationsProvider>();

    return AlertDialog(
      backgroundColor: AppColors.surface,
      title: const Text(
        'Ajouter un étudiant',
        style: TextStyle(fontWeight: FontWeight.w700, color: AppColors.ink),
      ),
      content: SizedBox(
        width: 440,
        child: Form(
          key: _formKey,
          child: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                TextFormField(
                  controller: _prenomController,
                  decoration: const InputDecoration(
                    labelText: 'Prénom *',
                    border: OutlineInputBorder(),
                  ),
                  textCapitalization: TextCapitalization.words,
                  validator: (value) {
                    if (value == null || value.trim().length < 2) {
                      return 'Saisissez un prénom valide.';
                    }
                    return null;
                  },
                ),
                const SizedBox(height: 12),
                TextFormField(
                  controller: _nomController,
                  decoration: const InputDecoration(
                    labelText: 'Nom *',
                    border: OutlineInputBorder(),
                  ),
                  textCapitalization: TextCapitalization.words,
                  validator: (value) {
                    if (value == null || value.trim().length < 2) {
                      return 'Saisissez un nom valide.';
                    }
                    return null;
                  },
                ),
                const SizedBox(height: 12),
                TextFormField(
                  controller: _emailController,
                  keyboardType: TextInputType.emailAddress,
                  decoration: const InputDecoration(
                    labelText: 'Adresse e-mail *',
                    border: OutlineInputBorder(),
                  ),
                  validator: (value) {
                    final email = value?.trim() ?? '';
                    final reg = RegExp(r'^[^\s@]+@[^\s@]+\.[^\s@]+$');
                    if (!reg.hasMatch(email)) {
                      return 'Adresse e-mail invalide.';
                    }
                    if (provider.emailExistsInFormation(email, _formationId)) {
                      return 'Déjà inscrit à cette formation.';
                    }
                    return null;
                  },
                ),
                const SizedBox(height: 12),
                TextFormField(
                  controller: _telephoneController,
                  keyboardType: TextInputType.phone,
                  decoration: const InputDecoration(
                    labelText: 'Téléphone',
                    border: OutlineInputBorder(),
                  ),
                ),
                const SizedBox(height: 12),
                TextFormField(
                  controller: _matriculeController,
                  decoration: const InputDecoration(
                    labelText: 'Matricule *',
                    border: OutlineInputBorder(),
                  ),
                  validator: (value) {
                    final m = value?.trim() ?? '';
                    if (m.length < 4) {
                      return 'Minimum 4 caractères.';
                    }
                    if (provider.matriculeExists(m)) {
                      return 'Ce matricule est déjà utilisé.';
                    }
                    return null;
                  },
                ),
                const SizedBox(height: 12),
                DropdownButtonFormField<String>(
                  value: _formationId,
                  isExpanded: true,
                  decoration: const InputDecoration(
                    labelText: 'Formation *',
                    border: OutlineInputBorder(),
                  ),
                  items: provider.formations
                      .map(
                        (f) => DropdownMenuItem<String>(
                          value: f.id,
                          child: Text(
                            '${f.code} — ${f.titre}',
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),
                      )
                      .toList(),
                  onChanged: (value) {
                    if (value != null) {
                      setState(() => _formationId = value);
                    }
                  },
                ),
                const SizedBox(height: 12),
                DropdownButtonFormField<StatutEtudiant>(
                  value: _statut,
                  decoration: const InputDecoration(
                    labelText: 'Statut initial',
                    border: OutlineInputBorder(),
                  ),
                  items: StatutEtudiant.values
                      .map(
                        (s) => DropdownMenuItem<StatutEtudiant>(
                          value: s,
                          child: Text(s.label),
                        ),
                      )
                      .toList(),
                  onChanged: (value) {
                    if (value != null) {
                      setState(() => _statut = value);
                    }
                  },
                ),
              ],
            ),
          ),
        ),
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.of(context).pop(),
          child: const Text('Annuler'),
        ),
        FilledButton(
          onPressed: _submit,
          style: FilledButton.styleFrom(backgroundColor: AppColors.accent),
          child: const Text('Enregistrer'),
        ),
      ],
    );
  }
}
