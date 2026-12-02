import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../providers/clinic_provider.dart';
import 'detail_screen.dart';

class FavouritesScreen extends ConsumerWidget {
  const FavouritesScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final state = ref.watch(clinicProvider);
    final savedItems = state.filteredSorted
        .where((e) => state.favouriteIds.contains(e.clinic.id))
        .toList();

    return Scaffold(
      appBar: AppBar(
        backgroundColor: const Color(0xFF1B040A),
        title: const Text('Saved Gauteng Facilities'),
      ),
      body: savedItems.isEmpty
          ? const Center(
              child: Padding(
                padding: EdgeInsets.all(24),
                child: Text(
                  'No saved hospitals or clinics yet. Tap the heart icon on any Public or Private Gauteng facility to keep it accessible offline.',
                  textAlign: TextAlign.center,
                  style: TextStyle(color: Color(0xFFFECDD3)),
                ),
              ),
            )
          : ListView.builder(
              padding: const EdgeInsets.all(16),
              itemCount: savedItems.length,
              itemBuilder: (context, index) {
                final entry = savedItems[index];
                final c = entry.clinic;
                return Card(
                  color: const Color(0xFF280611),
                  margin: const EdgeInsets.only(bottom: 10),
                  child: ListTile(
                    title: Text(c.name,
                        style: const TextStyle(
                            color: Colors.white, fontWeight: FontWeight.bold)),
                    subtitle: Text(
                      '${c.sectorLabel} ${c.kindLabel} · ${entry.distanceKm.toStringAsFixed(1)} km away',
                      style: const TextStyle(color: Color(0xFFFDA4AF)),
                    ),
                    trailing: IconButton(
                      icon: const Icon(Icons.delete_outline,
                          color: Color(0xFFFF4D6D)),
                      onPressed: () => ref
                          .read(clinicProvider.notifier)
                          .toggleFavourite(c.id),
                    ),
                    onTap: () {
                      Navigator.of(context).push(
                        MaterialPageRoute(
                          builder: (_) => DetailScreen(
                            item: entry,
                            userLat: state.userLat,
                            userLng: state.userLng,
                          ),
                        ),
                      );
                    },
                  ),
                );
              },
            ),
    );
  }
}
