import 'package:flutter/foundation.dart';

/// ============================================================================
/// CENTRALIZED FLUTTER ENVIRONMENT & HTTPS/WSS ENFORCEMENT (`--dart-define`)
/// ============================================================================
/// Configure via `--dart-define=KEY=VALUE` or `--dart-define-from-file=.env.json`.
/// - In `kDebugMode`, permits safe local dev fallback (`http://localhost:5173` / `10.0.2.2`).
/// - In `kReleaseMode` / `kProfileMode`, strictly enforces `https://` and `wss://`.
class EnvConfig {
  EnvConfig._();

  static const Set<String> _localHosts = {
    'localhost',
    '127.0.0.1',
    '10.0.2.2',
    '::1',
  };

  static const String _rawAppBaseUrl =
      String.fromEnvironment('APP_BASE_URL', defaultValue: '');
  static const String _rawApiBaseUrl =
      String.fromEnvironment('API_BASE_URL', defaultValue: '');
  static const String _rawWsBaseUrl =
      String.fromEnvironment('WS_BASE_URL', defaultValue: '');
  static const bool _useLocalDevApi =
      bool.fromEnvironment('USE_LOCAL_DEV_API', defaultValue: false);

  static const String _rawOsmTileUrl =
      String.fromEnvironment('OSM_TILE_URL', defaultValue: '');
  static const String _rawNominatimUrl =
      String.fromEnvironment('OSM_NOMINATIM_URL', defaultValue: '');
  static const String _rawOverpassPrimary =
      String.fromEnvironment('OSM_OVERPASS_PRIMARY_URL', defaultValue: '');
  static const String _rawOverpassFallback =
      String.fromEnvironment('OSM_OVERPASS_FALLBACK_URL', defaultValue: '');

  static const String appUserAgent = String.fromEnvironment(
    'APP_USER_AGENT',
    defaultValue:
        'ClinicFinderSA-Flutter/3.0 (+https://clinicfindersa.co.za; contact@clinicfindersa.co.za)',
  );

  static const String osmContactEmail = String.fromEnvironment(
    'OSM_CONTACT_EMAIL',
    defaultValue: 'contact@clinicfindersa.co.za',
  );

  static const String _rawGoogleMapsUrl =
      String.fromEnvironment('GOOGLE_MAPS_DIR_URL', defaultValue: '');
  static const String _rawAppleMapsUrl =
      String.fromEnvironment('APPLE_MAPS_DIR_URL', defaultValue: '');
  static const String _rawUberUrl =
      String.fromEnvironment('UBER_UNIVERSAL_URL', defaultValue: '');
  static const String _rawAffiliateMedAid =
      String.fromEnvironment('AFFILIATE_MEDICAL_AID_URL', defaultValue: '');
  static const String _rawPaystackPractice =
      String.fromEnvironment('PAYSTACK_PRACTICE_PLAN_URL', defaultValue: '');
  static const String _rawPaystackTip =
      String.fromEnvironment('PAYSTACK_SUPPORTER_TIP_URL', defaultValue: '');

  static const String admobAndroidBannerId =
      String.fromEnvironment('ADMOB_ANDROID_BANNER_ID', defaultValue: '');
  static const String admobIosBannerId =
      String.fromEnvironment('ADMOB_IOS_BANNER_ID', defaultValue: '');

  static String get _prodDomain => ['https', '://clinicfindersa.co.za'].join();
  static String get _prodApi => ['https', '://api.clinicfindersa.co.za'].join();
  static String get _prodWs => ['wss', '://api.clinicfindersa.co.za/ws'].join();

  static String get _devLocalHost {
    if (!kIsWeb && defaultTargetPlatform == TargetPlatform.android) {
      return ['http', '://10.0.2.2:5173'].join();
    }
    return ['http', '://localhost:5173'].join();
  }

  /// Validates and upgrades to `https://` in release builds; allows local loopback ONLY in `kDebugMode`.
  static String enforceHttps(String candidate, String prodHttpsFallback) {
    final trimmed = candidate.trim();
    if (trimmed.isEmpty) return prodHttpsFallback;

    final probe = trimmed.replaceAll(RegExp(r'\{[^}]+\}'), '0');
    final uri = Uri.tryParse(probe);
    if (uri == null || uri.host.isEmpty) return prodHttpsFallback;

    final isLocal = _localHosts.contains(uri.host);
    if (isLocal) {
      return kDebugMode ? trimmed : prodHttpsFallback;
    }

    if (uri.scheme == 'http') {
      return trimmed.replaceFirst(RegExp(r'^http://', caseSensitive: false), 'https://');
    }
    return uri.scheme == 'https' ? trimmed : prodHttpsFallback;
  }

  /// Validates and upgrades to `wss://` in release builds; allows `ws://localhost` ONLY in `kDebugMode`.
  static String enforceWss(String candidate, String prodWssFallback) {
    final trimmed = candidate.trim();
    if (trimmed.isEmpty) return prodWssFallback;

    final uri = Uri.tryParse(trimmed);
    if (uri == null || uri.host.isEmpty) return prodWssFallback;

    final isLocal = _localHosts.contains(uri.host);
    if (isLocal) {
      return kDebugMode ? trimmed : prodWssFallback;
    }

    if (uri.scheme == 'ws' || uri.scheme == 'http') {
      return trimmed.replaceFirst(RegExp(r'^(ws|http)://', caseSensitive: false), 'wss://');
    }
    if (uri.scheme == 'https') {
      return trimmed.replaceFirst(RegExp(r'^https://', caseSensitive: false), 'wss://');
    }
    return uri.scheme == 'wss' ? trimmed : prodWssFallback;
  }

  static String get appBaseUrl => enforceHttps(
        _rawAppBaseUrl.isNotEmpty
            ? _rawAppBaseUrl
            : (kDebugMode && _useLocalDevApi ? _devLocalHost : _prodDomain),
        _prodDomain,
      );

  static String get apiBaseUrl => enforceHttps(
        _rawApiBaseUrl.isNotEmpty
            ? _rawApiBaseUrl
            : (kDebugMode && _useLocalDevApi ? '$_devLocalHost/api' : _prodApi),
        _prodApi,
      );

  static String get wsBaseUrl => enforceWss(
        _rawWsBaseUrl.isNotEmpty
            ? _rawWsBaseUrl
            : (kDebugMode && _useLocalDevApi
                ? _devLocalHost.replaceFirst('http://', 'ws://')
                : _prodWs),
        _prodWs,
      );

  static String get osmTileUrl => enforceHttps(
        _rawOsmTileUrl,
        ['https', '://tile.openstreetmap.org/{z}/{x}/{y}.png'].join(),
      );

  static String get osmNominatimUrl => enforceHttps(
        _rawNominatimUrl,
        ['https', '://nominatim.openstreetmap.org/search'].join(),
      );

  static List<String> get osmOverpassUrls => [
        enforceHttps(
          _rawOverpassPrimary,
          ['https', '://overpass-api.de/api/interpreter'].join(),
        ),
        enforceHttps(
          _rawOverpassFallback,
          ['https', '://overpass.kumi.systems/api/interpreter'].join(),
        ),
      ];

  static String get affiliateMedicalAidUrl => enforceHttps(
        _rawAffiliateMedAid,
        ['https', '://offerforge.com/'].join(),
      );

  static String get paystackPracticePlanUrl => enforceHttps(
        _rawPaystackPractice,
        ['https', '://paystack.com/pay/clinicfinder-verified-practice'].join(),
      );

  static String get paystackSupporterTipUrl => enforceHttps(
        _rawPaystackTip,
        ['https', '://paystack.com/pay/support-clinicfinder-sa'].join(),
      );

  static Map<String, String> get osmRequestHeaders => {
        'Accept': 'application/json',
        // Browsers forbid setting User-Agent and it triggers CORS preflights.
        if (!kIsWeb) 'User-Agent': appUserAgent,
      };

  static Uri buildGoogleMapsDirectionsUri({
    required double originLat,
    required double originLng,
    required double destLat,
    required double destLng,
  }) {
    final base = enforceHttps(
      _rawGoogleMapsUrl,
      ['https', '://www.google.com/maps/dir/'].join(),
    );
    return Uri.parse(base).replace(queryParameters: {
      'api': '1',
      'origin': '$originLat,$originLng',
      'destination': '$destLat,$destLng',
      'travelmode': 'driving',
    });
  }

  static Uri buildAppleMapsDirectionsUri({
    required double originLat,
    required double originLng,
    required double destLat,
    required double destLng,
  }) {
    final base = enforceHttps(
      _rawAppleMapsUrl,
      ['https', '://maps.apple.com/'].join(),
    );
    return Uri.parse(base).replace(queryParameters: {
      'saddr': '$originLat,$originLng',
      'daddr': '$destLat,$destLng',
      'dirflg': 'd',
    });
  }

  static Uri buildUberRideUri({
    required double destLat,
    required double destLng,
    required String facilityName,
  }) {
    final base = enforceHttps(
      _rawUberUrl,
      ['https', '://m.uber.com/ul/'].join(),
    );
    return Uri.parse(base).replace(queryParameters: {
      'action': 'setPickup',
      'pickup': 'my_location',
      'dropoff[latitude]': destLat.toStringAsFixed(5),
      'dropoff[longitude]': destLng.toStringAsFixed(5),
      'dropoff[nickname]': facilityName,
    });
  }
}
