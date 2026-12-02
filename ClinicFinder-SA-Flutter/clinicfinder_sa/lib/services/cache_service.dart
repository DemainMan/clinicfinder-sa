import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/clinic.dart';

class CacheService {
  static const String _favouritesKey = 'clinicfinder_gauteng_favourites_v2';
  static const String _cachedClinicsKey = 'clinicfinder_gauteng_cached_clinics_v2';

  Future<List<String>> loadFavouriteIds() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getStringList(_favouritesKey) ?? <String>[];
  }

  Future<void> saveFavouriteIds(List<String> ids) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setStringList(_favouritesKey, ids);
  }

  Future<void> cacheClinics(List<Clinic> clinics) async {
    final prefs = await SharedPreferences.getInstance();
    final encoded = jsonEncode(clinics.map((c) => c.toJson()).toList());
    await prefs.setString(_cachedClinicsKey, encoded);
  }

  Future<List<Clinic>> loadCachedClinics() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_cachedClinicsKey);
    if (raw == null || raw.isEmpty) return const [];
    try {
      final decoded = jsonDecode(raw) as List<dynamic>;
      return decoded
          .map((item) => Clinic.fromJson(item as Map<String, dynamic>))
          .toList();
    } catch (_) {
      return const [];
    }
  }
}
