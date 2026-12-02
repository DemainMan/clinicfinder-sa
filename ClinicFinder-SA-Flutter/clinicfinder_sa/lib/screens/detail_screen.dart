import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:url_launcher/url_launcher.dart';

import '../config/env_config.dart';
import '../models/clinic.dart';
import '../providers/clinic_provider.dart';

class DetailScreen extends ConsumerWidget {
  final ClinicWithDistance item;
  final double userLat;
  final double userLng;

  const DetailScreen({
    super.key,
    required this.item,
    required this.userLat,
    required this.userLng,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final c = item.clinic;
    final favs = ref.watch(clinicProvider).favouriteIds;
    final isFav = favs.contains(c.id);

    final googleMapsUri = EnvConfig.buildGoogleMapsDirectionsUri(
      originLat: userLat,
      originLng: userLng,
      destLat: c.latitude,
      destLng: c.longitude,
    );

    final uberUri = EnvConfig.buildUberRideUri(
      destLat: c.latitude,
      destLng: c.longitude,
      facilityName: c.name,
    );

    final medAidQuoteUri = Uri.parse(EnvConfig.affiliateMedicalAidUrl).replace(
      queryParameters: {
        'utm_source': 'clinicfinder_sa_flutter',
        'province': c.province,
      },
    );

    return Scaffold(
      appBar: AppBar(
        backgroundColor: const Color(0xFF1B040A),
        title: Text(c.name),
        actions: [
          IconButton(
            icon: Icon(
              isFav ? Icons.favorite : Icons.favorite_border,
              color: const Color(0xFFFF4D6D),
            ),
            onPressed: () =>
                ref.read(clinicProvider.notifier).toggleFavourite(c.id),
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: [
              Chip(
                backgroundColor: const Color(0xFF800020),
                label: Text('${c.sectorLabel} ${c.kindLabel}',
                    style: const TextStyle(color: Colors.white)),
              ),
              Chip(
                backgroundColor: const Color(0xFF3B0816),
                label: Text(c.province,
                    style: const TextStyle(color: Colors.white)),
              ),
              if (c.emergency24h)
                const Chip(
                  backgroundColor: Color(0xFFDC2626),
                  label: Text('24/7 EMERGENCY',
                      style: TextStyle(color: Colors.white)),
                ),
              if (c.freePrimaryCare)
                const Chip(
                  backgroundColor: Color(0xFF065F46),
                  label: Text('100% FREE PRIMARY CARE',
                      style: TextStyle(color: Colors.white)),
                ),
            ],
          ),
          const SizedBox(height: 14),
          Text(
            c.name,
            style: const TextStyle(
                fontSize: 24, fontWeight: FontWeight.w900, color: Colors.white),
          ),
          const SizedBox(height: 6),
          Text(
            '${c.subType} · ${c.city}, ${c.region} (${c.province})',
            style: const TextStyle(color: Color(0xFFFDA4AF), fontSize: 14),
          ),
          const SizedBox(height: 18),
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: const Color(0xFF280611),
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: const Color(0xFF9F1239)),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Distance: ${item.distanceKm.toStringAsFixed(1)} km (~${item.estimatedDriveMins} min drive)',
                  style: const TextStyle(
                      color: Colors.white, fontWeight: FontWeight.w800),
                ),
                const SizedBox(height: 8),
                Text('Address: ${c.address}',
                    style: const TextStyle(color: Color(0xFFFECDD3))),
                const SizedBox(height: 6),
                Text(
                  'GPS Coordinates: ${c.latitude.toStringAsFixed(4)}, ${c.longitude.toStringAsFixed(4)}',
                  style: const TextStyle(color: Color(0xFFC28695), fontSize: 12),
                ),
                const SizedBox(height: 8),
                Text('Hours: ${c.openHours}',
                    style: const TextStyle(color: Color(0xFFFECDD3))),
                const SizedBox(height: 8),
                Text('Cost & Medical Aid: ${c.costSummary}',
                    style: const TextStyle(color: Color(0xFFFECDD3))),
              ],
            ),
          ),
          const SizedBox(height: 14),
          // Contextual SA Medical Aid / Gap Cover Partner Card
          Container(
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: const Color(0xFF330613),
              borderRadius: BorderRadius.circular(14),
              border: Border.all(color: const Color(0xFFFB7185)),
            ),
            child: Row(
              children: [
                const Icon(Icons.verified_user, color: Color(0xFFFF4D6D)),
                const SizedBox(width: 10),
                const Expanded(
                  child: Text(
                    'Compare SA Medical Aid, Primary Health & Gap Cover Plans (Free Quote)',
                    style: TextStyle(color: Colors.white, fontSize: 12.5),
                  ),
                ),
                TextButton(
                  onPressed: () => launchUrl(medAidQuoteUri,
                      mode: LaunchMode.externalApplication),
                  child: const Text('Compare'),
                ),
              ],
            ),
          ),
          const SizedBox(height: 18),
          const Text(
            'Available Medical Services',
            style: TextStyle(
                color: Colors.white, fontWeight: FontWeight.w800, fontSize: 16),
          ),
          const SizedBox(height: 8),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: c.services
                .map((s) => Chip(
                      backgroundColor: const Color(0xFF3B0816),
                      label:
                          Text(s, style: const TextStyle(color: Colors.white)),
                    ))
                .toList(),
          ),
          const SizedBox(height: 24),
          FilledButton.icon(
            style: FilledButton.styleFrom(
              backgroundColor: const Color(0xFFDC2626),
              padding: const EdgeInsets.symmetric(vertical: 14),
            ),
            onPressed: () =>
                launchUrl(Uri.parse('tel:${c.phone.replaceAll(" ", "")}')),
            icon: const Icon(Icons.phone_in_talk),
            label: Text('Call Facility (${c.phone})'),
          ),
          const SizedBox(height: 10),
          Row(
            children: [
              Expanded(
                child: OutlinedButton.icon(
                  style: OutlinedButton.styleFrom(
                    foregroundColor: Colors.white,
                    side: const BorderSide(color: Color(0xFFFF4D6D)),
                    padding: const EdgeInsets.symmetric(vertical: 13),
                  ),
                  onPressed: () => launchUrl(googleMapsUri,
                      mode: LaunchMode.externalApplication),
                  icon: const Icon(Icons.directions_car, size: 18),
                  label: const Text('GPS Route'),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: OutlinedButton.icon(
                  style: OutlinedButton.styleFrom(
                    foregroundColor: Colors.white,
                    side: const BorderSide(color: Color(0xFFFB7185)),
                    padding: const EdgeInsets.symmetric(vertical: 13),
                  ),
                  onPressed: () =>
                      launchUrl(uberUri, mode: LaunchMode.externalApplication),
                  icon: const Icon(Icons.local_taxi, size: 18),
                  label: const Text('Uber Ride'),
                ),
              ),
            ],
          ),
          if (c.sector == HealthcareSector.privateSector) ...[
            const SizedBox(height: 10),
            TextButton.icon(
              onPressed: () => launchUrl(
                Uri.parse(EnvConfig.paystackPracticePlanUrl),
                mode: LaunchMode.externalApplication,
              ),
              icon: const Icon(Icons.verified, size: 16),
              label: const Text(
                  'Manage This Practice? Verify & Add WhatsApp Booking (R499/mo)'),
            ),
          ],
        ],
      ),
    );
  }
}
