import 'dart:math' as math;
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:geolocator/geolocator.dart';
import '../data/clinics_data.dart';
import '../domain/clinic_repository.dart';
import '../models/clinic.dart';
import '../services/cache_service.dart';

class ClinicWithDistance {
  final Clinic clinic;
  final double distanceKm;
  final int estimatedDriveMins;

  const ClinicWithDistance({
    required this.clinic,
    required this.distanceKm,
    required this.estimatedDriveMins,
  });
}

class ClinicState {
  final double userLat;
  final double userLng;
  final String locationLabel;
  final List<Clinic> allClinics;
  final List<String> favouriteIds;
  final HealthcareSector? sectorFilter;
  final FacilityKind? kindFilter;
  final String provinceFilter;
  final bool only24h;
  final bool onlyFreeCare;
  final String? triageFilter;
  final String searchQuery;
  final bool isLoading;
  final bool isOffline;

  const ClinicState({
    this.userLat = -26.1885, // Benoni / Ekurhuleni default, supports all 9 SA Provinces
    this.userLng = 28.3208,
    this.locationLabel = 'Benoni · Ekurhuleni, Gauteng',
    this.allClinics = const [],
    this.favouriteIds = const [],
    this.sectorFilter,
    this.kindFilter,
    this.provinceFilter = 'All',
    this.only24h = false,
    this.onlyFreeCare = false,
    this.triageFilter,
    this.searchQuery = '',
    this.isLoading = false,
    this.isOffline = false,
  });

  ClinicState copyWith({
    double? userLat,
    double? userLng,
    String? locationLabel,
    List<Clinic>? allClinics,
    List<String>? favouriteIds,
    HealthcareSector? sectorFilter,
    bool clearSector = false,
    FacilityKind? kindFilter,
    bool clearKind = false,
    String? provinceFilter,
    bool? only24h,
    bool? onlyFreeCare,
    String? triageFilter,
    bool clearTriage = false,
    String? searchQuery,
    bool? isLoading,
    bool? isOffline,
  }) {
    return ClinicState(
      userLat: userLat ?? this.userLat,
      userLng: userLng ?? this.userLng,
      locationLabel: locationLabel ?? this.locationLabel,
      allClinics: allClinics ?? this.allClinics,
      favouriteIds: favouriteIds ?? this.favouriteIds,
      sectorFilter: clearSector ? null : (sectorFilter ?? this.sectorFilter),
      kindFilter: clearKind ? null : (kindFilter ?? this.kindFilter),
      provinceFilter: provinceFilter ?? this.provinceFilter,
      only24h: only24h ?? this.only24h,
      onlyFreeCare: onlyFreeCare ?? this.onlyFreeCare,
      triageFilter: clearTriage ? null : (triageFilter ?? this.triageFilter),
      searchQuery: searchQuery ?? this.searchQuery,
      isLoading: isLoading ?? this.isLoading,
      isOffline: isOffline ?? this.isOffline,
    );
  }

  static double haversineKm(
      double lat1, double lon1, double lat2, double lon2) {
    const r = 6371.0;
    final dLat = (lat2 - lat1) * math.pi / 180.0;
    final dLon = (lon2 - lon1) * math.pi / 180.0;
    final a = math.sin(dLat / 2) * math.sin(dLat / 2) +
        math.cos(lat1 * math.pi / 180.0) *
            math.cos(lat2 * math.pi / 180.0) *
            math.sin(dLon / 2) *
            math.sin(dLon / 2);
    final c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a));
    return r * c;
  }

  SaAreaPreset get closestArea {
    var best = saPresetAreas.first;
    var bestDist = double.infinity;
    for (final a in saPresetAreas) {
      final d = haversineKm(userLat, userLng, a.lat, a.lng);
      if (d < bestDist) {
        bestDist = d;
        best = a;
      }
    }
    return best;
  }

  List<ClinicWithDistance> get allSortedByDistance {
    final items = allClinics.map((c) {
      final dist = haversineKm(userLat, userLng, c.latitude, c.longitude);
      final mins = math.max(2, ((dist * 1.25 / 50.0) * 60).round());
      return ClinicWithDistance(
        clinic: c,
        distanceKm: dist,
        estimatedDriveMins: mins,
      );
    }).toList();
    items.sort((a, b) => a.distanceKm.compareTo(b.distanceKm));
    return items;
  }

  ClinicWithDistance? get closestPublicHospital => allSortedByDistance
      .where((e) =>
          e.clinic.sector == HealthcareSector.publicSector &&
          e.clinic.kind == FacilityKind.hospital)
      .firstOrNull;

  ClinicWithDistance? get closestPublicClinic => allSortedByDistance
      .where((e) =>
          e.clinic.sector == HealthcareSector.publicSector &&
          e.clinic.kind == FacilityKind.clinic)
      .firstOrNull;

  ClinicWithDistance? get closestPrivateHospital => allSortedByDistance
      .where((e) =>
          e.clinic.sector == HealthcareSector.privateSector &&
          e.clinic.kind == FacilityKind.hospital)
      .firstOrNull;

  ClinicWithDistance? get closestPrivateClinic => allSortedByDistance
      .where((e) =>
          e.clinic.sector == HealthcareSector.privateSector &&
          e.clinic.kind == FacilityKind.clinic)
      .firstOrNull;

  List<ClinicWithDistance> get filteredSorted {
    final q = searchQuery.trim().toLowerCase();
    return allSortedByDistance.where((entry) {
      final c = entry.clinic;
      if (sectorFilter != null && c.sector != sectorFilter) return false;
      if (kindFilter != null && c.kind != kindFilter) return false;
      if (provinceFilter != 'All' && c.province != provinceFilter) return false;
      if (only24h && !c.emergency24h) return false;
      if (onlyFreeCare && !c.freePrimaryCare) return false;
      if (triageFilter != null && !c.triageTags.contains(triageFilter)) {
        return false;
      }
      if (q.isNotEmpty) {
        final hay =
            '${c.name} ${c.city} ${c.region} ${c.province} ${c.subType} ${c.services.join(" ")}'
                .toLowerCase();
        if (!hay.contains(q)) return false;
      }
      return true;
    }).toList();
  }
}

class ClinicNotifier extends StateNotifier<ClinicState> {
  final ClinicRepository _repository;
  final CacheService _cacheService;

  ClinicNotifier(this._repository, this._cacheService)
      : super(const ClinicState()) {
    initialize();
  }

  Future<void> initialize() async {
    state = state.copyWith(isLoading: true);
    final favs = await _cacheService.loadFavouriteIds();
    final facilities = await _repository.getSouthAfricaFacilities();
    state = state.copyWith(
      allClinics: facilities,
      favouriteIds: favs,
      isLoading: false,
    );
  }

  Future<void> locateUserInSouthAfrica() async {
    try {
      bool enabled = await Geolocator.isLocationServiceEnabled();
      if (!enabled) return;

      LocationPermission perm = await Geolocator.checkPermission();
      if (perm == LocationPermission.denied) {
        perm = await Geolocator.requestPermission();
      }
      if (perm == LocationPermission.denied ||
          perm == LocationPermission.deniedForever) {
        return;
      }

      final pos = await Geolocator.getCurrentPosition(
        desiredAccuracy: LocationAccuracy.high,
        timeLimit: const Duration(seconds: 7),
      );
      final inSouthAfrica = pos.latitude >= -34.90 &&
          pos.latitude <= -22.10 &&
          pos.longitude >= 16.40 &&
          pos.longitude <= 33.00;

      if (inSouthAfrica) {
        state = state.copyWith(
          userLat: pos.latitude,
          userLng: pos.longitude,
          locationLabel:
              'Live SA GPS (${pos.latitude.toStringAsFixed(3)}, ${pos.longitude.toStringAsFixed(3)})',
          provinceFilter: 'All',
        );
      }
    } catch (_) {
      // Keep verified SA coordinates
    }
  }

  Future<void> searchAndJumpToSaArea(String query) async {
    final result = await _repository.geocodeSaArea(query);
    if (result != null) {
      state = state.copyWith(
        userLat: result.lat,
        userLng: result.lng,
        locationLabel: result.label,
        provinceFilter: 'All',
        searchQuery: '',
      );
      await scanLiveOpenStreetMap();
    }
  }

  void setPresetLocation(double lat, double lng, String label) {
    state = state.copyWith(
      userLat: lat,
      userLng: lng,
      locationLabel: label,
    );
  }

  Future<void> scanLiveOpenStreetMap() async {
    state = state.copyWith(isLoading: true);
    final merged = await _repository.getSouthAfricaFacilities(
      nearLat: state.userLat,
      nearLng: state.userLng,
      includeLiveOsm: true,
    );
    state = state.copyWith(allClinics: merged, isLoading: false);
  }

  Future<void> toggleFavourite(String id) async {
    final updated = List<String>.from(state.favouriteIds);
    if (updated.contains(id)) {
      updated.remove(id);
    } else {
      updated.add(id);
    }
    state = state.copyWith(favouriteIds: updated);
    await _cacheService.saveFavouriteIds(updated);
  }

  void setSectorFilter(HealthcareSector? sector) {
    state = state.copyWith(sectorFilter: sector, clearSector: sector == null);
  }

  void setKindFilter(FacilityKind? kind) {
    state = state.copyWith(kindFilter: kind, clearKind: kind == null);
  }

  void setProvinceFilter(String province) {
    state = state.copyWith(provinceFilter: province);
  }

  void toggleOnly24h() => state = state.copyWith(only24h: !state.only24h);

  void toggleOnlyFreeCare() =>
      state = state.copyWith(onlyFreeCare: !state.onlyFreeCare);

  void setTriage(String? tag) {
    state = state.copyWith(triageFilter: tag, clearTriage: tag == null);
  }

  void setSearchQuery(String q) => state = state.copyWith(searchQuery: q);
}

final cacheServiceProvider = Provider<CacheService>((ref) => CacheService());

final clinicRepositoryProvider = Provider<ClinicRepository>(
  (ref) => ClinicRepository(ref.watch(cacheServiceProvider)),
);

final clinicProvider =
    StateNotifierProvider<ClinicNotifier, ClinicState>((ref) {
  return ClinicNotifier(
    ref.watch(clinicRepositoryProvider),
    ref.watch(cacheServiceProvider),
  );
});
