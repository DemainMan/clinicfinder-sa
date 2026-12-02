import 'dart:convert';
import 'package:http/http.dart' as http;
import '../config/env_config.dart';
import '../data/clinics_data.dart';
import '../models/clinic.dart';
import '../services/cache_service.dart';

class ClinicRepository {
  final CacheService _cacheService;

  ClinicRepository(this._cacheService);

  /// Loads 165+ verified South African Public & Private Hospitals and Clinics
  /// across all 9 Provinces immediately, and optionally merges live HTTPS OpenStreetMap Overpass nodes.
  Future<List<Clinic>> getSouthAfricaFacilities({
    double? nearLat,
    double? nearLng,
    bool includeLiveOsm = false,
  }) async {
    final baseList = List<Clinic>.from(southAfricaClinicsAndHospitals);

    if (!includeLiveOsm || nearLat == null || nearLng == null) {
      await _cacheService.cacheClinics(baseList);
      return baseList;
    }

    try {
      final liveNodes = await _queryOverpassSouthAfrica(nearLat, nearLng);
      final seen =
          baseList.map((c) => '${c.name.toLowerCase()}-${c.province}').toSet();
      for (final item in liveNodes) {
        final key = '${item.name.toLowerCase()}-${item.province}';
        if (!seen.contains(key)) {
          baseList.add(item);
          seen.add(key);
        }
      }
      await _cacheService.cacheClinics(baseList);
      return baseList;
    } catch (_) {
      final cached = await _cacheService.loadCachedClinics();
      return cached.isNotEmpty ? cached : baseList;
    }
  }

  /// Resolves any town, suburb, township, or city in South Africa via HTTPS Nominatim (`countrycodes=za`).
  Future<({double lat, double lng, String label, String province})?>
      geocodeSaArea(String query) async {
    final q = query.trim().toLowerCase();
    if (q.isEmpty) return null;

    for (final area in saPresetAreas) {
      if (area.name.toLowerCase().contains(q) ||
          area.province.toLowerCase().contains(q)) {
        return (
          lat: area.lat,
          lng: area.lng,
          label: '${area.name}, ${area.province}',
          province: area.province,
        );
      }
    }

    try {
      final uri = Uri.parse(EnvConfig.osmNominatimUrl).replace(
        queryParameters: {
          'format': 'json',
          'countrycodes': 'za',
          'limit': '1',
          'email': EnvConfig.osmContactEmail,
          'q': query,
        },
      );
      final res = await http
          .get(uri, headers: EnvConfig.osmRequestHeaders)
          .timeout(const Duration(seconds: 8));
      if (res.statusCode != 200) return null;
      final list = jsonDecode(res.body) as List<dynamic>;
      if (list.isEmpty) return null;
      final first = list.first as Map<String, dynamic>;
      final lat = double.tryParse(first['lat']?.toString() ?? '');
      final lng = double.tryParse(first['lon']?.toString() ?? '');
      if (lat == null || lng == null) return null;
      final title =
          (first['display_name']?.toString() ?? query).split(',').first;
      return (
        lat: lat,
        lng: lng,
        label: '$title, South Africa',
        province: 'South Africa'
      );
    } catch (_) {
      return null;
    }
  }

  Future<List<Clinic>> _queryOverpassSouthAfrica(double lat, double lng) async {
    final query = '''
[out:json][timeout:11];
(
  node["amenity"~"^(hospital|clinic)\$"](around:25000,${lat.toStringAsFixed(4)},${lng.toStringAsFixed(4)});
  way["amenity"~"^(hospital|clinic)\$"](around:25000,${lat.toStringAsFixed(4)},${lng.toStringAsFixed(4)});
);
out center tags 120;
''';

    final privateHints = [
      'netcare',
      'mediclinic',
      'life ',
      'medicross',
      'intercare',
      'lenmed',
      'clinix',
      'busamed',
      'arwyp',
      'private',
      'day clinic',
      'melomed',
    ];

    for (final endpoint in EnvConfig.osmOverpassUrls) {
      try {
        final response = await http
            .post(
              Uri.parse(endpoint),
              headers: {
                ...EnvConfig.osmRequestHeaders,
                'Content-Type': 'application/x-www-form-urlencoded',
              },
              body: {'data': query},
            )
            .timeout(const Duration(seconds: 11));

        if (response.statusCode != 200) continue;
        final payload = jsonDecode(response.body) as Map<String, dynamic>;
        final elements = payload['elements'] as List<dynamic>? ?? const [];

        final results = <Clinic>[];
        for (final el in elements) {
          final map = el as Map<String, dynamic>;
          final tags = (map['tags'] as Map<String, dynamic>?) ?? const {};
          final name = tags['name'] as String?;
          final center = map['center'] as Map<String, dynamic>?;
          final nLat = (map['lat'] as num?)?.toDouble() ??
              (center?['lat'] as num?)?.toDouble();
          final nLng = (map['lon'] as num?)?.toDouble() ??
              (center?['lon'] as num?)?.toDouble();

          if (name == null || nLat == null || nLng == null) continue;
          if (nLat < -34.90 || nLat > -22.10 || nLng < 16.40 || nLng > 33.00) {
            continue;
          }

          final hay =
              '$name ${tags['operator'] ?? ''} ${tags['operator:type'] ?? ''}'
                  .toLowerCase();
          final isPrivate = tags['operator:type'] == 'private' ||
              privateHints.any((kw) => hay.contains(kw));
          final isHospital = tags['amenity'] == 'hospital';

          results.add(
            Clinic(
              id: 'osm-${map['id']}',
              name: name,
              province: (tags['addr:province'] as String?) ?? 'South Africa',
              sector: isPrivate
                  ? HealthcareSector.privateSector
                  : HealthcareSector.publicSector,
              kind: isHospital ? FacilityKind.hospital : FacilityKind.clinic,
              subType:
                  '${isPrivate ? "Private" : "Public"} ${isHospital ? "Hospital" : "Clinic"} (OSM Live)',
              region: 'South Africa',
              city: (tags['addr:suburb'] as String?) ??
                  (tags['addr:city'] as String?) ??
                  'South Africa',
              address: (tags['addr:street'] as String?) ??
                  'GPS ${nLat.toStringAsFixed(4)}, ${nLng.toStringAsFixed(4)}',
              latitude: nLat,
              longitude: nLng,
              phone: (tags['phone'] as String?) ??
                  (isPrivate ? '082 911' : '10177 / 112'),
              emergency24h: isHospital || tags['opening_hours'] == '24/7',
              openHours: (tags['opening_hours'] as String?) ??
                  (isHospital ? 'Open 24 Hours' : 'Mon–Fri 07:30–16:30'),
              freePrimaryCare: !isPrivate && !isHospital,
              medicalAidAccepted: isPrivate || isHospital,
              costSummary: (!isPrivate && !isHospital)
                  ? '100% FREE Public Primary Care'
                  : isPrivate
                      ? 'Medical Aid & Private Tariff'
                      : 'Public DoH UPFS Scale',
              services: isHospital
                  ? const ['Emergency Casualty', 'Inpatient Care', 'Pharmacy']
                  : const ['Primary Care', 'Chronic Meds', 'Wellness'],
              triageTags: isHospital
                  ? const [
                      'trauma_emergency',
                      'maternity_peds',
                      'primary_chronic'
                    ]
                  : const ['primary_chronic'],
              rating: 4.2,
              waitEstimateMins: isPrivate ? 18 : 42,
            ),
          );
        }
        if (results.isNotEmpty) return results;
      } catch (_) {
        // try next HTTPS mirror
      }
    }
    return const [];
  }
}
