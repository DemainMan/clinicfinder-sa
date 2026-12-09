import { ENV, getOsmRequestHeaders } from '../config/env';
import { FacilityType, HealthcareSector } from '../data/gautengFacilities';
import {
  NationalFacility,
  SA_AREAS,
  SOUTH_AFRICA_BOUNDS,
  SouthAfricaAreaPreset,
  SouthAfricaProvince,
} from '../data/southAfricaFacilities';

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function isInsideSouthAfrica(lat: number, lng: number): boolean {
  return (
    lat >= SOUTH_AFRICA_BOUNDS.south &&
    lat <= SOUTH_AFRICA_BOUNDS.north &&
    lng >= SOUTH_AFRICA_BOUNDS.west &&
    lng <= SOUTH_AFRICA_BOUNDS.east
  );
}

export function estimateDriveMinutes(distanceKm: number, isEmergency = false): number {
  const roadFactor = distanceKm > 60 ? 1.18 : 1.28;
  const speedKmh = distanceKm > 60 ? (isEmergency ? 95 : 82) : isEmergency ? 62 : 45;
  return Math.max(2, Math.round(((distanceKm * roadFactor) / speedKmh) * 60));
}

export function compassDirection(lat1: number, lng1: number, lat2: number, lng2: number): string {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const y = Math.sin(toRad(lng2 - lng1)) * Math.cos(toRad(lat2));
  const x =
    Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
    Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(toRad(lng2 - lng1));
  const brng = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round(brng / 45) % 8];
}

export function findNearestSaArea(lat: number, lng: number): {
  area: SouthAfricaAreaPreset;
  distanceKm: number;
} {
  let best = SA_AREAS[0];
  let bestDist = Infinity;
  for (const a of SA_AREAS) {
    const d = haversineKm(lat, lng, a.lat, a.lng);
    if (d < bestDist) {
      bestDist = d;
      best = a;
    }
  }
  return { area: best, distanceKm: bestDist };
}

export function inferSouthAfricaProvince(lat: number, lng: number): SouthAfricaProvince {
  return findNearestSaArea(lat, lng).area.province;
}

export interface GeocodedSaPlace {
  label: string;
  province: SouthAfricaProvince;
  lat: number;
  lng: number;
  source: 'Preset SA Area' | 'OpenStreetMap SA Geocoder';
}

export interface ReverseGeocodedPlace {
  label: string;
  street: string;
  suburb: string;
  city: string;
  province: SouthAfricaProvince;
  lat: number;
  lng: number;
}

const SA_PROVINCE_NAMES: SouthAfricaProvince[] = [
  'Gauteng',
  'Western Cape',
  'KwaZulu-Natal',
  'Eastern Cape',
  'Free State',
  'Limpopo',
  'Mpumalanga',
  'North West',
  'Northern Cape',
];

function matchSouthAfricaProvince(value: unknown, lat: number, lng: number): SouthAfricaProvince {
  const stateStr = String(value || '').toLowerCase();
  const matched = SA_PROVINCE_NAMES.find((p) => stateStr.includes(p.toLowerCase()));
  return matched || inferSouthAfricaProvince(lat, lng);
}

export async function reverseGeocodeSa(lat: number, lng: number): Promise<ReverseGeocodedPlace | null> {
  try {
    const base = ENV.osmNominatimUrl.replace(/\/search\/?$/i, '/reverse');
    const reqUrl = new URL(base);
    reqUrl.searchParams.set('format', 'jsonv2');
    reqUrl.searchParams.set('lat', String(lat));
    reqUrl.searchParams.set('lon', String(lng));
    reqUrl.searchParams.set('zoom', '18');
    reqUrl.searchParams.set('addressdetails', '1');
    reqUrl.searchParams.set('accept-language', 'en');
    reqUrl.searchParams.set('email', ENV.osmContactEmail);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(reqUrl.toString(), {
      headers: getOsmRequestHeaders(),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return null;

    const data = await res.json();
    const addr = data?.address || {};
    const street = String(addr.road || addr.pedestrian || addr.footway || '').trim();
    const suburb = String(
      addr.suburb || addr.neighbourhood || addr.quarter || addr.city_district || addr.residential || ''
    ).trim();
    const city = String(
      addr.city || addr.town || addr.village || addr.municipality || addr.county || addr.hamlet || ''
    ).trim();
    const province = matchSouthAfricaProvince(addr.state, lat, lng);

    const parts = [street, suburb, city].filter((p, i, arr) => p && arr.indexOf(p) === i);
    if (parts.length === 0) return null;
    const label = `${parts.join(', ')}, ${province}`;

    return { label, street, suburb, city, province, lat, lng };
  } catch {
    return null;
  }
}

/**
 * Resolves any South African city, town, township, suburb, or street query
 * first against instant offline SA presets, then via HTTPS Nominatim (`countrycodes=za`)
 * with compliant User-Agent & contact email parameters.
 */
export async function geocodeSouthAfricaArea(rawQuery: string): Promise<GeocodedSaPlace | null> {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return null;

  // 1. Check exact or strong match in offline SA_AREAS
  const presetMatch = SA_AREAS.find(
    (a) =>
      a.name.toLowerCase().includes(q) ||
      a.district.toLowerCase().includes(q) ||
      (a.keywords && a.keywords.some((kw) => kw.includes(q) || q.includes(kw)))
  );

  if (presetMatch) {
    return {
      label: `${presetMatch.name}, ${presetMatch.province}`,
      province: presetMatch.province,
      lat: presetMatch.lat,
      lng: presetMatch.lng,
      source: 'Preset SA Area',
    };
  }

  // 2. Query HTTPS OpenStreetMap Nominatim configured via ENV (`countrycodes=za` + User-Agent)
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const reqUrl = new URL(ENV.osmNominatimUrl);
    reqUrl.searchParams.set('format', 'json');
    reqUrl.searchParams.set('countrycodes', 'za');
    reqUrl.searchParams.set('addressdetails', '1');
    reqUrl.searchParams.set('limit', '3');
    reqUrl.searchParams.set('email', ENV.osmContactEmail);
    reqUrl.searchParams.set('q', rawQuery);

    const res = await fetch(reqUrl.toString(), {
      headers: getOsmRequestHeaders(),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const data = await res.json();
    if (!Array.isArray(data) || data.length === 0) return null;

    const top = data[0];
    const lat = parseFloat(top.lat);
    const lng = parseFloat(top.lon);
    if (Number.isNaN(lat) || Number.isNaN(lng) || !isInsideSouthAfrica(lat, lng)) return null;

    const addr = top.address || {};
    const stateStr = String(addr.state || '');
    const matchedProvince =
      ([
        'Gauteng',
        'Western Cape',
        'KwaZulu-Natal',
        'Eastern Cape',
        'Free State',
        'Limpopo',
        'Mpumalanga',
        'North West',
        'Northern Cape',
      ] as SouthAfricaProvince[]).find((p) =>
        stateStr.toLowerCase().includes(p.toLowerCase())
      ) || inferSouthAfricaProvince(lat, lng);

    const shortName =
      addr.suburb ||
      addr.town ||
      addr.city ||
      addr.village ||
      addr.municipality ||
      String(top.display_name || rawQuery).split(',')[0];

    return {
      label: `${shortName}, ${matchedProvince}`,
      province: matchedProvince,
      lat,
      lng,
      source: 'OpenStreetMap SA Geocoder',
    };
  } catch {
    return null;
  }
}

const PRIVATE_KEYWORDS = [
  'netcare',
  'mediclinic',
  'life ',
  'medicross',
  'intercare',
  'lenmed',
  'clinix',
  'busamed',
  'arwyp',
  'day clinic',
  'private',
  'akeso',
  'cure day',
  'dis-chem',
  'clicks',
  'unjani',
  'nhn',
  'kiaat',
  'melomed',
  'rondebosch medical',
];

export async function fetchLiveSaOsmFacilities(
  lat: number,
  lng: number,
  radiusMeters = 25000
): Promise<NationalFacility[]> {
  const query = `[out:json][timeout:12];
(
  node["amenity"~"^(hospital|clinic)$"](around:${radiusMeters},${lat.toFixed(4)},${lng.toFixed(4)});
  way["amenity"~"^(hospital|clinic)$"](around:${radiusMeters},${lat.toFixed(4)},${lng.toFixed(4)});
);
out center tags 300;`;

  for (const endpoint of ENV.osmOverpassUrls) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 11000);
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: getOsmRequestHeaders({
          'Content-Type': 'application/x-www-form-urlencoded',
        }),
        body: `data=${encodeURIComponent(query)}`,
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (!res.ok) continue;
      const json = await res.json();
      const elements = Array.isArray(json.elements) ? json.elements : [];

      const parsed: NationalFacility[] = [];
      for (const el of elements) {
        const tags = el.tags || {};
        const name: string | undefined = tags.name;
        const elLat: number | undefined = el.lat ?? el.center?.lat;
        const elLng: number | undefined = el.lon ?? el.center?.lon;
        if (!name || typeof elLat !== 'number' || typeof elLng !== 'number') continue;
        if (!isInsideSouthAfrica(elLat, elLng)) continue;

        const lower = `${name} ${tags.operator || ''} ${tags['operator:type'] || ''}`.toLowerCase();
        const isPrivate =
          tags['operator:type'] === 'private' ||
          PRIVATE_KEYWORDS.some((kw) => lower.includes(kw));
        const sector: HealthcareSector = isPrivate ? 'Private' : 'Public';
        const type: FacilityType = tags.amenity === 'hospital' ? 'Hospital' : 'Clinic';
        const emergency24h =
          tags.emergency === 'yes' ||
          tags.opening_hours === '24/7' ||
          type === 'Hospital';

        const nearestArea = findNearestSaArea(elLat, elLng).area;

        parsed.push({
          id: `osm-${el.type}-${el.id}`,
          name,
          sector,
          type,
          subType: `${sector} ${type} (OSM Verified SA)`,
          province: nearestArea.province,
          region: nearestArea.district,
          city: tags['addr:suburb'] || tags['addr:city'] || tags['addr:town'] || nearestArea.name,
          address:
            [tags['addr:housenumber'], tags['addr:street'], tags['addr:suburb'], tags['addr:city']]
              .filter(Boolean)
              .join(', ') || `GPS ${elLat.toFixed(4)}, ${elLng.toFixed(4)}`,
          lat: elLat,
          lng: elLng,
          phone: tags.phone || tags['contact:phone'] || (sector === 'Public' ? '10177 / 112' : '082 911'),
          emergency24h,
          openHours: tags.opening_hours || (emergency24h ? 'Open 24 Hours' : 'Mon–Fri 07:30–16:30'),
          freePrimaryCare: sector === 'Public' && type === 'Clinic',
          medicalAidAccepted: sector === 'Private' || type === 'Hospital',
          costSummary:
            sector === 'Public' && type === 'Clinic'
              ? '100% FREE Public Primary Healthcare'
              : sector === 'Public'
              ? 'Public DoH UPFS Scale'
              : 'Medical Aid & Private Tariff',
          services:
            type === 'Hospital'
              ? ['Emergency / Casualty', 'Inpatient Care', 'Outpatient Triage', 'Pharmacy']
              : ['Primary Consultation', 'Chronic Care', 'Preventive Health'],
          triageTags:
            type === 'Hospital'
              ? ['trauma_emergency', 'maternity_peds', 'primary_chronic']
              : ['primary_chronic'],
          rating: 4.2,
          waitEstimateMins: sector === 'Private' ? 18 : 42,
          source: 'OpenStreetMap Live',
        });
      }
      if (parsed.length > 0) return parsed;
    } catch {
      // try next mirror or fallback gracefully
    }
  }
  return [];
}
