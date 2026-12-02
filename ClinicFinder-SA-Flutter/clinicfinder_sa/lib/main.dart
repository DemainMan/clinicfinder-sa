import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'screens/home_screen.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const ProviderScope(child: ClinicFinderGautengApp()));
}

class ClinicFinderGautengApp extends StatelessWidget {
  const ClinicFinderGautengApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'ClinicFinder SA · Gauteng Healthcare GPS',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        brightness: Brightness.dark,
        scaffoldBackgroundColor: const Color(0xFF0E0205),
        colorScheme: const ColorScheme.dark(
          primary: Color(0xFFDC2626),
          secondary: Color(0xFF800020),
          surface: Color(0xFF22050D),
          onPrimary: Colors.white,
          onSurface: Color(0xFFFFF5F7),
        ),
        chipTheme: const ChipThemeData(
          backgroundColor: Color(0xFF2C0611),
          selectedColor: Color(0xFFBE123C),
          labelStyle: TextStyle(color: Colors.white, fontSize: 12),
        ),
      ),
      home: const HomeScreen(),
    );
  }
}
