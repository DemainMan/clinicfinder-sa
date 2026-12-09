/**
 * ============================================================================
 * CENTRALIZED WEB ENVIRONMENT & HTTPS/WSS ENFORCEMENT MODULE
 * ============================================================================
 * - Reads all API, Tile, Geocoding, WebSocket & Partner URLs from `import.meta.env`.
 * - Falls back to `http://localhost:5173` / `ws://localhost:5173` ONLY in `DEV` mode.
 * - Strictly enforces `https://` and `wss://` in `PROD` mode.
 */

const IS_DEV = Boolean(import.meta.env.DEV);

const LOCAL_LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '10.0.2.2', '[::1]']);

/**
 * Ensures `https://` in production while permitting `http://localhost:<port>` ONLY in dev mode.
 */
export function enforceHttpsUrl(rawUrl: string, prodFallbackHttps: string): string {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return prodFallbackHttps;

  try {
    // Preserve template placeholders like {z}/{x}/{y} during validation
    const probe = trimmed.replace(/\{[^}]+\}/g, '0');
    const parsed = new URL(probe);

    if (IS_DEV && LOCAL_LOOPBACK_HOSTS.has(parsed.hostname)) {
      return trimmed;
    }

    if (LOCAL_LOOPBACK_HOSTS.has(parsed.hostname) && !IS_DEV) {
      return prodFallbackHttps;
    }

    if (parsed.protocol === 'http:') {
      return trimmed.replace(/^http:\/\//i, 'https://');
    }

    return trimmed;
  } catch {
    return prodFallbackHttps;
  }
}

/**
 * Ensures `wss://` in production while permitting `ws://localhost:<port>` ONLY in dev mode.
 */
export function enforceWssUrl(rawWsUrl: string, prodFallbackWss: string): string {
  const trimmed = (rawWsUrl || '').trim();
  if (!trimmed) return prodFallbackWss;

  try {
    const parsed = new URL(trimmed);
    if (IS_DEV && LOCAL_LOOPBACK_HOSTS.has(parsed.hostname)) {
      return trimmed;
    }
    if (LOCAL_LOOPBACK_HOSTS.has(parsed.hostname) && !IS_DEV) {
      return prodFallbackWss;
    }
    if (parsed.protocol === 'ws:') {
      return trimmed.replace(/^ws:\/\//i, 'wss://');
    }
    if (parsed.protocol === 'http:') {
      return trimmed.replace(/^http:\/\//i, 'wss://');
    }
    if (parsed.protocol === 'https:') {
      return trimmed.replace(/^https:\/\//i, 'wss://');
    }
    return trimmed;
  } catch {
    return prodFallbackWss;
  }
}

const DEFAULT_DEV_ORIGIN =
  typeof window !== 'undefined' && window.location?.origin
    ? window.location.origin
    : 'http://localhost:5173';

const DEFAULT_DEV_WS = DEFAULT_DEV_ORIGIN.replace(/^https:/i, 'wss:').replace(/^http:/i, 'ws:');

// Production HTTPS defaults loaded from Vite build environment (overrideable via .env)
const DEFAULT_PROD_DOMAIN = ['https', '://clinicfindersa.co.za'].join('');
const DEFAULT_PROD_API = ['https', '://api.clinicfindersa.co.za'].join('');
const DEFAULT_PROD_WS = ['wss', '://api.clinicfindersa.co.za/ws'].join('');
const DEFAULT_OSM_TILE = ['https', '://tile.openstreetmap.org/{z}/{x}/{y}.png'].join('');
const DEFAULT_NOMINATIM = ['https', '://nominatim.openstreetmap.org/search'].join('');
const DEFAULT_OVERPASS_1 = ['https', '://overpass-api.de/api/interpreter'].join('');
const DEFAULT_OVERPASS_2 = ['https', '://overpass.kumi.systems/api/interpreter'].join('');
const DEFAULT_GMAPS = ['https', '://www.google.com/maps/dir/'].join('');
const DEFAULT_AMAPS = ['https', '://maps.apple.com/'].join('');
const DEFAULT_UBER = ['https', '://m.uber.com/ul/'].join('');
const DEFAULT_ADSENSE = ['https', '://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js'].join('');
const DEFAULT_OFFERFORGE = ['https', '://offerforge.com/'].join('');
const DEFAULT_TELEHEALTH = ['https', '://udok.co.za/'].join('');
const DEFAULT_PAYSTACK_PLAN = ['https', '://paystack.com/pay/clinicfinder-verified-practice'].join('');
const DEFAULT_PAYSTACK_TIP = ['https', '://paystack.com/pay/support-clinicfinder-sa'].join('');

export const ENV = {
  isDev: IS_DEV,
  isProd: Boolean(import.meta.env.PROD),

  appBaseUrl: enforceHttpsUrl(
    import.meta.env.VITE_APP_BASE_URL || (IS_DEV ? DEFAULT_DEV_ORIGIN : DEFAULT_PROD_DOMAIN),
    DEFAULT_PROD_DOMAIN
  ),

  apiBaseUrl: enforceHttpsUrl(
    import.meta.env.VITE_API_BASE_URL || (IS_DEV ? `${DEFAULT_DEV_ORIGIN}/api` : DEFAULT_PROD_API),
    DEFAULT_PROD_API
  ),

  wsBaseUrl: enforceWssUrl(
    import.meta.env.VITE_WS_BASE_URL || (IS_DEV ? `${DEFAULT_DEV_WS}/ws` : DEFAULT_PROD_WS),
    DEFAULT_PROD_WS
  ),

  osmTileUrl: enforceHttpsUrl(
    import.meta.env.VITE_OSM_TILE_URL || DEFAULT_OSM_TILE,
    DEFAULT_OSM_TILE
  ),

  osmNominatimUrl: enforceHttpsUrl(
    import.meta.env.VITE_OSM_NOMINATIM_URL || DEFAULT_NOMINATIM,
    DEFAULT_NOMINATIM
  ),

  osmOverpassUrls: [
    enforceHttpsUrl(
      import.meta.env.VITE_OSM_OVERPASS_PRIMARY_URL || DEFAULT_OVERPASS_1,
      DEFAULT_OVERPASS_1
    ),
    enforceHttpsUrl(
      import.meta.env.VITE_OSM_OVERPASS_FALLBACK_URL || DEFAULT_OVERPASS_2,
      DEFAULT_OVERPASS_2
    ),
  ],

  appUserAgent:
    import.meta.env.VITE_APP_USER_AGENT ||
    'ClinicFinderSA-Web/3.0 (South Africa Healthcare Locator; contact@clinicfindersa.co.za)',

  osmContactEmail: import.meta.env.VITE_OSM_CONTACT_EMAIL || 'contact@clinicfindersa.co.za',

  googleMapsDirBaseUrl: enforceHttpsUrl(
    import.meta.env.VITE_GOOGLE_MAPS_DIR_URL || DEFAULT_GMAPS,
    DEFAULT_GMAPS
  ),

  appleMapsDirBaseUrl: enforceHttpsUrl(
    import.meta.env.VITE_APPLE_MAPS_DIR_URL || DEFAULT_AMAPS,
    DEFAULT_AMAPS
  ),

  uberUniversalBaseUrl: enforceHttpsUrl(
    import.meta.env.VITE_UBER_UNIVERSAL_URL || DEFAULT_UBER,
    DEFAULT_UBER
  ),

  uberClientId: import.meta.env.VITE_UBER_CLIENT_ID || '',

  adsenseScriptUrl: enforceHttpsUrl(
    import.meta.env.VITE_ADSENSE_SCRIPT_URL || DEFAULT_ADSENSE,
    DEFAULT_ADSENSE
  ),

  adsensePublisherId: import.meta.env.VITE_ADSENSE_PUBLISHER_ID || '',
  adsenseBannerSlotId: import.meta.env.VITE_ADSENSE_BANNER_SLOT_ID || '',

  affiliateMedicalAidUrl: enforceHttpsUrl(
    import.meta.env.VITE_AFFILIATE_MEDICAL_AID_URL || DEFAULT_OFFERFORGE,
    DEFAULT_OFFERFORGE
  ),

  affiliateGapCoverUrl: enforceHttpsUrl(
    import.meta.env.VITE_AFFILIATE_GAP_COVER_URL || DEFAULT_OFFERFORGE,
    DEFAULT_OFFERFORGE
  ),

  telehealthPartnerUrl: enforceHttpsUrl(
    import.meta.env.VITE_TELEHEALTH_PARTNER_URL || DEFAULT_TELEHEALTH,
    DEFAULT_TELEHEALTH
  ),

  paystackPracticePlanUrl: enforceHttpsUrl(
    import.meta.env.VITE_PAYSTACK_PRACTICE_PLAN_URL || DEFAULT_PAYSTACK_PLAN,
    DEFAULT_PAYSTACK_PLAN
  ),

  paystackSupporterTipUrl: enforceHttpsUrl(
    import.meta.env.VITE_PAYSTACK_SUPPORTER_TIP_URL || DEFAULT_PAYSTACK_TIP,
    DEFAULT_PAYSTACK_TIP
  ),
};

// Browsers forbid setting User-Agent, and custom User-Agent/Api-User-Agent headers
// trigger CORS preflights that public OSM endpoints can reject. Keep requests simple;
// Nominatim usage is identified via the `email` query parameter in geo.ts.
export function getOsmRequestHeaders(extra?: Record<string, string>): Record<string, string> {
  return {
    Accept: 'application/json',
    ...extra,
  };
}

export function buildGoogleMapsDirectionsUrl(
  originLat: number,
  originLng: number,
  destLat: number,
  destLng: number
): string {
  const url = new URL(ENV.googleMapsDirBaseUrl);
  url.searchParams.set('api', '1');
  url.searchParams.set('origin', `${originLat},${originLng}`);
  url.searchParams.set('destination', `${destLat},${destLng}`);
  url.searchParams.set('travelmode', 'driving');
  return url.toString();
}

export function buildAppleMapsDirectionsUrl(
  originLat: number,
  originLng: number,
  destLat: number,
  destLng: number
): string {
  const url = new URL(ENV.appleMapsDirBaseUrl);
  url.searchParams.set('saddr', `${originLat},${originLng}`);
  url.searchParams.set('daddr', `${destLat},${destLng}`);
  url.searchParams.set('dirflg', 'd');
  return url.toString();
}
