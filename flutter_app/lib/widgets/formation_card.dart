import 'package:flutter/material.dart';

import '../models/formation.dart';
import '../theme/app_theme.dart';

class FormationCard extends StatelessWidget {
  const FormationCard({
    super.key,
    required this.formation,
    required this.enrolledCount,
    required this.isSelected,
    required this.onTap,
  });

  final Formation formation;
  final int enrolledCount;
  final bool isSelected;
  final VoidCallback onTap;

  IconData _iconForFiliere(String filiere) {
    switch (filiere) {
      case 'Développement':
        return Icons.code_rounded;
      case 'Mobile':
        return Icons.smartphone_rounded;
      case 'Data & IA':
        return Icons.analytics_outlined;
      case 'Sécurité':
        return Icons.shield_outlined;
      case 'Cloud & DevOps':
        return Icons.cloud_outlined;
      case 'Design':
        return Icons.grid_view_rounded;
      default:
        return Icons.menu_book_outlined;
    }
  }

  @override
  Widget build(BuildContext context) {
    final ratio = (enrolledCount / formation.capaciteMax).clamp(0.0, 1.0);
    final isFull = enrolledCount >= formation.capaciteMax;

    return Material(
      color: AppColors.surface,
      borderRadius: BorderRadius.circular(12),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(12),
        child: Container(
          padding: const EdgeInsets.all(18),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(12),
            border: Border.all(
              color: isSelected ? AppColors.accent : AppColors.line,
              width: isSelected ? 1.5 : 1,
            ),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Container(
                    width: 40,
                    height: 40,
                    decoration: BoxDecoration(
                      color: isSelected ? AppColors.accentSoft : AppColors.canvas,
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Icon(
                      _iconForFiliere(formation.filiere),
                      size: 20,
                      color: isSelected ? AppColors.accent : AppColors.inkSecondary,
                    ),
                  ),
                  Text(
                    formation.code,
                    style: const TextStyle(
                      fontSize: 11,
                      fontWeight: FontWeight.w600,
                      color: AppColors.inkMuted,
                      letterSpacing: 0.3,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 14),
              Text(
                '${formation.filiere} · ${formation.niveau}',
                style: const TextStyle(
                  fontSize: 12,
                  color: AppColors.inkMuted,
                ),
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
              ),
              const SizedBox(height: 6),
              Text(
                formation.titre,
                style: const TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.w700,
                  color: AppColors.ink,
                  height: 1.25,
                ),
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
              ),
              const SizedBox(height: 8),
              Expanded(
                child: Text(
                  formation.resume,
                  style: const TextStyle(
                    fontSize: 13,
                    color: AppColors.inkSecondary,
                    height: 1.4,
                  ),
                  maxLines: 3,
                  overflow: TextOverflow.ellipsis,
                ),
              ),
              const SizedBox(height: 12),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Expanded(
                    child: Text(
                      formation.formateur,
                      style: const TextStyle(
                        fontSize: 12,
                        color: AppColors.inkMuted,
                      ),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
                  ),
                  const SizedBox(width: 8),
                  Text(
                    '${formation.dureeHeures} h',
                    style: const TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.w500,
                      color: AppColors.inkMuted,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 10),
              const Divider(height: 1, color: AppColors.line),
              const SizedBox(height: 10),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    '$enrolledCount / ${formation.capaciteMax} étudiants',
                    style: TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.w600,
                      color: isFull ? AppColors.warning : AppColors.ink,
                    ),
                  ),
                  Icon(
                    Icons.chevron_right_rounded,
                    size: 18,
                    color: isSelected ? AppColors.accent : AppColors.inkMuted,
                  ),
                ],
              ),
              const SizedBox(height: 8),
              ClipRRect(
                borderRadius: BorderRadius.circular(99),
                child: LinearProgressIndicator(
                  value: ratio,
                  minHeight: 5,
                  backgroundColor: AppColors.canvas,
                  color: isFull
                      ? AppColors.warning
                      : (isSelected ? AppColors.accent : AppColors.inkSecondary),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
