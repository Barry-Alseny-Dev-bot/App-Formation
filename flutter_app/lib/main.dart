import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import 'providers/formations_provider.dart';
import 'screens/home_screen.dart';
import 'theme/app_theme.dart';

void main() {
  runApp(
    ChangeNotifierProvider<FormationsProvider>(
      create: (_) => FormationsProvider(),
      child: const FormaModApp(),
    ),
  );
}

class FormaModApp extends StatelessWidget {
  const FormaModApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'FormaMod',
      debugShowCheckedModeBanner: false,
      theme: buildFormaModTheme(),
      home: const HomeScreen(),
    );
  }
}
