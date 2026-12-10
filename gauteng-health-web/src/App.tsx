import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BadgeCheck,
  Building2,
  Clock,
  Coffee,
  Compass,
  Download,
  FileCheck2,
  Filter,
  Heart,
  HeartHandshake,
  LocateFixed,
  MapPin,
  Navigation,
  PhoneCall,
  Radar,
  Search,
  ShieldAlert,
  Sparkles,
  WifiOff,
} from 'lucide-react';
import { buildGoogleMapsDirectionsUrl } from './config/env';
import { MONETIZATION_CONFIG } from './config/monetization';
import {
  FacilityType,
  HealthcareSector,
  TriageCategory,
} from './data/gautengFacilities';
import {
  NationalFacility,
  SA_AREAS,
  SA_PROVINCES,
  SOUTH_AFRICA_FACILITIES,
  SouthAfricaProvince,
} from './data/southAfricaFacilities';
import {
  compassDirection,
  estimateDriveMinutes,
  fetchLiveSaOsmFacilities,
  findNearestSaArea,
  geocodeSouthAfricaArea,
  haversineKm,
  isInsideSouthAfrica,
  reverseGeocodeSa,
} from './utils/geo';
import { syncProgrammaticSeo } from './utils/seoEngine';
import { InteractiveWelcomeHero } from './components/InteractiveWelcomeHero';
import { ClosestCareSpotlight } from './components/ClosestCareSpotlight';
import { EnrichedFacility, GautengHealthcareMap } from './components/GautengHealthcareMap';
import { GautengAnalyticsPanel } from './components/GautengAnalyticsPanel';
import {
  EmergencyDispatchModal,
  FacilityDetailDrawer,
  FreeDownloadModal,
} from './components/AppModals';
import {
  ClaimPracticeModal,
  EmergencySafeAdBanner,
  LegalComplianceModal,
  NationalSeoDirectory,
  NonEmergencyPartnerCards,
} from './components/MonetizationHub';

const FAV_STORAGE_KEY = 'clinicfinder_sa_national_favs_v3';
const OSM_CACHE_KEY = 'clinicfinder_sa_national_osm_cache_v3';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const App: React.FC = () => {
  const [userLat, setUserLat] = useState<number>(-26.1885);
  const [userLng, setUserLng] = useState<number>(28.3208);
  const [userLocationLabel, setUserLocationLabel] = useState<string>('Benoni · Ekurhuleni, Gauteng');
  const [gpsStatus, setGpsStatus] = useState<'preset' | 'locating' | 'locked' | 'custom'>('preset');
  const [gpsAccuracyM, setGpsAccuracyM] = useState<number | null>(null);
  const [locationError, setLocationError] = useState<string>('');
  const locateRequestId = useRef(0);

  const [isOffline, setIsOffline] = useState<boolean>(!navigator.onLine);

  const [sectorFilter, setSectorFilter] = useState<'All' | HealthcareSector>('All');
  const [typeFilter, setTypeFilter] = useState<'All' | FacilityType>('All');
  const [provinceFilter, setProvinceFilter] = useState<'All' | SouthAfricaProvince>('All');
  const [only24h, setOnly24h] = useState<boolean>(false);
  const [onlyFreeCare, setOnlyFreeCare] = useState<boolean>(false);
  const [onlyFavourites, setOnlyFavourites] = useState<boolean>(false);
  const [nationwideScope, setNationwideScope] = useState<boolean>(true);
  const [radiusKm, setRadiusKm] = useState<number>(50);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [geocodingArea, setGeocodingArea] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'distance' | 'wait' | 'rating'>('distance');
  const [activeTriage, setActiveTriage] = useState<TriageCategory | null>(null);

  const [liveOsmFacilities, setLiveOsmFacilities] = useState<NationalFacility[]>(() => {
    try {
      const raw = localStorage.getItem(OSM_CACHE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [scanningOsm, setScanningOsm] = useState<boolean>(false);
  const [osmStatusMsg, setOsmStatusMsg] = useState<string>('');

  const [favourites, setFavourites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(FAV_STORAGE_KEY);
      return saved ? JSON.parse(saved) : ['gp-ek-01', 'wc-01', 'kzn-01'];
    } catch {
      return [];
    }
  });

  const [selectedFacilityId, setSelectedFacilityId] = useState<string | null>(null);
  const [drawerFacility, setDrawerFacility] = useState<EnrichedFacility | null>(null);
  const [emergencyModalOpen, setEmergencyModalOpen] = useState<boolean>(false);
  const [downloadModalOpen, setDownloadModalOpen] = useState<boolean>(false);
  const [claimModalOpen, setClaimModalOpen] = useState<boolean>(false);
  const [claimPrefillName, setClaimPrefillName] = useState<string>('');
  const [legalModalOpen, setLegalModalOpen] = useState<boolean>(false);
  const [deferredPwaPrompt, setDeferredPwaPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);
    const onInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPwaPrompt(e as BeforeInstallPromptEvent);
    };

    // Deep-link URL query parameters (?area=..., ?province=..., ?facility=...)
    const params = new URLSearchParams(window.location.search);
    const areaId = params.get('area');
    const provParam = params.get('province');
    const facId = params.get('facility');
    const hasExplicitLocation = Boolean(areaId || provParam);

    if (areaId) {
      const matched = SA_AREAS.find((a) => a.id === areaId);
      if (matched) {
        setUserLat(matched.lat);
        setUserLng(matched.lng);
        setUserLocationLabel(`${matched.name}, ${matched.province}`);
      }
    } else if (provParam && SA_PROVINCES.includes(provParam as SouthAfricaProvince)) {
      setProvinceFilter(provParam as SouthAfricaProvince);
      const firstArea = SA_AREAS.find((a) => a.province === provParam);
      if (firstArea) {
        setUserLat(firstArea.lat);
        setUserLng(firstArea.lng);
        setUserLocationLabel(`${firstArea.name}, ${firstArea.province}`);
      }
    }
    if (facId) {
      setSelectedFacilityId(facId);
    }

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('beforeinstallprompt', onInstallPrompt);

    if (!hasExplicitLocation) {
      if (navigator.geolocation) {
        setUserLocationLabel('Detecting your location…');
        void locateUser(true);
      } else {
        setLocationError('Location is not supported in this browser. Search or select your area below.');
      }
    }

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('beforeinstallprompt', onInstallPrompt);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const locateUser = async (highAccuracy = true) => {
    if (!navigator.geolocation) {
      setLocationError('Location is not supported in this browser. Search or select your area below.');
      return;
    }
    const requestId = ++locateRequestId.current;
    setGpsStatus('locating');
    setLocationError('');

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        if (requestId !== locateRequestId.current) return;
        const { latitude, longitude, accuracy } = pos.coords;

        if (!isInsideSouthAfrica(latitude, longitude)) {
          setUserLat(-26.1885);
          setUserLng(28.3208);
          setUserLocationLabel('Benoni · Ekurhuleni, Gauteng');
          setGpsStatus('preset');
          setGpsAccuracyM(null);
          setLocationError(
            'Your location appears to be outside South Africa, so we are showing Benoni by default. Search or select your area below.'
          );
          return;
        }

        const nearest = findNearestSaArea(latitude, longitude).area;
        setUserLat(latitude);
        setUserLng(longitude);
        setGpsAccuracyM(Number.isFinite(accuracy) ? accuracy : null);
        setUserLocationLabel(`Near ${nearest.name}, ${nearest.province}`);
        setProvinceFilter('All');
        setNationwideScope(true);
        setSortBy('distance');
        setGpsStatus('locked');
        setLocationError('');

        const place = await reverseGeocodeSa(latitude, longitude);
        if (requestId !== locateRequestId.current) return;
        if (place?.label) {
          setUserLocationLabel(place.label);
        }
        scanOsmAtCoords(latitude, longitude, place?.suburb || place?.city || place?.label || nearest.name);
      },
      (err) => {
        if (requestId !== locateRequestId.current) return;
        if (err.code === err.PERMISSION_DENIED) {
          setGpsStatus('preset');
          setGpsAccuracyM(null);
          setLocationError(
            'Location access was denied. Allow Location for this site using the lock icon in your browser address bar, then press "My SA GPS". You can still search or select your area below.'
          );
          return;
        }
        if (highAccuracy) {
          void locateUser(false);
          return;
        }
        setGpsStatus('preset');
        setGpsAccuracyM(null);
        setLocationError(
          'We could not determine your location. Check your connection or location settings, then try "My SA GPS" again. You can still search or select your area below.'
        );
      },
      { enableHighAccuracy: highAccuracy, timeout: highAccuracy ? 12000 : 10000, maximumAge: 60000 }
    );
  };

  const handleLocateMe = () => {
    void locateUser(true);
  };

  const scanOsmAtCoords = async (lat: number, lng: number, labelHint?: string) => {
    setScanningOsm(true);
    setOsmStatusMsg(`Scanning live HTTPS OpenStreetMap hospitals & clinics near ${labelHint || 'your SA pin'}...`);
    const found = await fetchLiveSaOsmFacilities(lat, lng, 25000);
    setScanningOsm(false);
    if (found.length > 0) {
      setLiveOsmFacilities((prev) => {
        const map = new Map<string, NationalFacility>();
        [...prev, ...found].forEach((item) => map.set(`${item.name.toLowerCase()}-${item.province}`, item));
        const merged = Array.from(map.values());
        try {
          localStorage.setItem(OSM_CACHE_KEY, JSON.stringify(merged.slice(0, 220)));
        } catch {
          // ignore quota
        }
        return merged;
      });
      setOsmStatusMsg(`Found & synced +${found.length} live OpenStreetMap facilities around ${labelHint || 'your SA area'}!`);
    } else {
      setOsmStatusMsg(`Ranked all verified South African Public & Private Hospitals and Clinics closest to ${labelHint || 'your pin'}.`);
    }
    setTimeout(() => setOsmStatusMsg(''), 5500);
  };

  const handleLocateSearchArea = async (explicitQuery?: string) => {
    const q = (explicitQuery ?? searchQuery).trim();
    if (!q) return;
    setGeocodingArea(true);
    const place = await geocodeSouthAfricaArea(q);
    setGeocodingArea(false);

    if (place) {
      locateRequestId.current += 1;
      setUserLat(place.lat);
      setUserLng(place.lng);
      setUserLocationLabel(place.label);
      setProvinceFilter('All');
      setSortBy('distance');
      setGpsStatus('custom');
      setGpsAccuracyM(null);
      setLocationError('');
      setSearchQuery('');
      scanOsmAtCoords(place.lat, place.lng, place.label);
    } else {
      setOsmStatusMsg(`Filtering nationwide facilities matching "${q}" sorted by closest GPS distance.`);
      setTimeout(() => setOsmStatusMsg(''), 4000);
    }
  };

  const toggleFavourite = (id: string) => {
    setFavourites((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const allCombinedFacilities = useMemo<NationalFacility[]>(() => {
    const seen = new Set(SOUTH_AFRICA_FACILITIES.map((f) => `${f.name.toLowerCase()}-${f.province}`));
    const extras = liveOsmFacilities.filter((f) => !seen.has(`${f.name.toLowerCase()}-${f.province}`));
    return [...SOUTH_AFRICA_FACILITIES, ...extras];
  }, [liveOsmFacilities]);

  const enrichedAll = useMemo<EnrichedFacility[]>(() => {
    const list = allCombinedFacilities.map((f) => {
      const dist = haversineKm(userLat, userLng, f.lat, f.lng);
      return {
        ...f,
        distanceKm: dist,
        driveMins: estimateDriveMinutes(dist, activeTriage === 'trauma_emergency' || activeTriage === 'cardiac_stroke'),
        compass: compassDirection(userLat, userLng, f.lat, f.lng),
      };
    });
    return list.sort((a, b) => a.distanceKm - b.distanceKm);
  }, [allCombinedFacilities, userLat, userLng, activeTriage]);

  const nearestSaArea = useMemo(() => findNearestSaArea(userLat, userLng), [userLat, userLng]);

  const closestPublicHospital = useMemo(
    () =>
      enrichedAll.find(
        (f) =>
          f.sector === 'Public' &&
          f.type === 'Hospital' &&
          (!activeTriage || f.triageTags.includes(activeTriage))
      ) || null,
    [enrichedAll, activeTriage]
  );

  const closestPublicClinic = useMemo(
    () =>
      enrichedAll.find(
        (f) =>
          f.sector === 'Public' &&
          f.type === 'Clinic' &&
          (!activeTriage || f.triageTags.includes(activeTriage))
      ) ||
      enrichedAll.find((f) => f.sector === 'Public' && f.type === 'Clinic') ||
      null,
    [enrichedAll, activeTriage]
  );

  const closestPrivateHospital = useMemo(
    () =>
      enrichedAll.find(
        (f) =>
          f.sector === 'Private' &&
          f.type === 'Hospital' &&
          (!activeTriage || f.triageTags.includes(activeTriage))
      ) || null,
    [enrichedAll, activeTriage]
  );

  const closestPrivateClinic = useMemo(
    () =>
      enrichedAll.find(
        (f) =>
          f.sector === 'Private' &&
          f.type === 'Clinic' &&
          (!activeTriage || f.triageTags.includes(activeTriage))
      ) ||
      enrichedAll.find((f) => f.sector === 'Private' && f.type === 'Clinic') ||
      null,
    [enrichedAll, activeTriage]
  );

  const matchingSaAreas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 2) return [];
    return SA_AREAS.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.province.toLowerCase().includes(q) ||
        a.district.toLowerCase().includes(q) ||
        (a.keywords && a.keywords.some((kw) => kw.includes(q)))
    ).slice(0, 6);
  }, [searchQuery]);

  const filteredFacilities = useMemo<EnrichedFacility[]>(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = enrichedAll.filter((f) => {
      if (sectorFilter !== 'All' && f.sector !== sectorFilter) return false;
      if (typeFilter !== 'All' && f.type !== typeFilter) return false;
      if (provinceFilter !== 'All' && f.province !== provinceFilter) return false;
      if (only24h && !f.emergency24h) return false;
      if (onlyFreeCare && !f.freePrimaryCare) return false;
      if (onlyFavourites && !favourites.includes(f.id)) return false;
      if (!nationwideScope && f.distanceKm > radiusKm) return false;
      if (activeTriage && !f.triageTags.includes(activeTriage)) return false;
      if (q) {
        const hay = `${f.name} ${f.city} ${f.region} ${f.province} ${f.subType} ${f.address} ${f.services.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'wait') return a.waitEstimateMins - b.waitEstimateMins;
      if (sortBy === 'rating') return b.rating - a.rating;
      return a.distanceKm - b.distanceKm;
    });
  }, [
    enrichedAll,
    sectorFilter,
    typeFilter,
    provinceFilter,
    only24h,
    onlyFreeCare,
    onlyFavourites,
    nationwideScope,
    radiusKm,
    activeTriage,
    searchQuery,
    sortBy,
    favourites,
  ]);

  const nearestEmergency = useMemo(
    () => enrichedAll.find((f) => f.emergency24h && f.type === 'Hospital') || enrichedAll[0],
    [enrichedAll]
  );

  const selectedFacility = useMemo(
    () =>
      filteredFacilities.find((f) => f.id === selectedFacilityId) ||
      enrichedAll.find((f) => f.id === selectedFacilityId) ||
      null,
    [filteredFacilities, enrichedAll, selectedFacilityId]
  );

  // Sync Programmatic SEO Metadata & Schema.org JSON-LD dynamically
  useEffect(() => {
    syncProgrammaticSeo({
      locationLabel: userLocationLabel,
      nearestArea: nearestSaArea.area,
      selectedFacility: drawerFacility || selectedFacility,
      topNearbyFacilities: filteredFacilities,
    });
  }, [userLocationLabel, nearestSaArea, drawerFacility, selectedFacility, filteredFacilities]);

  const totalPublic = allCombinedFacilities.filter((f) => f.sector === 'Public').length;
  const totalPrivate = allCombinedFacilities.filter((f) => f.sector === 'Private').length;

  const handleJumpNearestEmergency = () => {
    if (!nearestEmergency) return;
    setSelectedFacilityId(nearestEmergency.id);
    setDrawerFacility(nearestEmergency);
  };

  return (
    <div className="app-root">
      <div className="ambient-bg-orb orb-1" aria-hidden="true" />
      <div className="ambient-bg-orb orb-2" aria-hidden="true" />

      {isOffline && (
        <div className="offline-banner">
          <WifiOff size={16} />
          <span>
            Offline Mode Active — All {allCombinedFacilities.length} South African Public &amp; Private Hospitals and Clinics across all 9 provinces work 100% offline!
          </span>
        </div>
      )}

      <header className="top-navbar">
        <div className="navbar-inner">
          <div className="brand-cluster">
            <img src={`${import.meta.env.BASE_URL}images/app-icon-512.png`} alt="ClinicFinder SA Icon" className="brand-app-icon" />
            <div>
              <div className="brand-title">
                ClinicFinder <span className="brand-accent">South Africa</span>
              </div>
              <div className="brand-sub">All 9 Provinces · Public &amp; Private Hospitals + Clinics</div>
            </div>
          </div>

          <div className="gps-selector-bar">
            <MapPin size={15} className="text-ruby" />
            <select
              aria-label="Select South African City or Area"
              className="gauteng-select"
              value={
                gpsStatus === 'locked'
                  ? '__gps__'
                  : SA_AREAS.find(
                      (loc) => Math.abs(loc.lat - userLat) < 0.002 && Math.abs(loc.lng - userLng) < 0.002
                    )?.id || 'custom'
              }
              onChange={(e) => {
                if (e.target.value === '__gps__') {
                  void locateUser(true);
                  return;
                }
                const found = SA_AREAS.find((l) => l.id === e.target.value);
                if (found) {
                  locateRequestId.current += 1;
                  setUserLat(found.lat);
                  setUserLng(found.lng);
                  setUserLocationLabel(`${found.name}, ${found.province}`);
                  setProvinceFilter('All');
                  setGpsStatus('preset');
                  setGpsAccuracyM(null);
                  setLocationError('');
                }
              }}
            >
              <option value="__gps__">📍 Use my current location (GPS)</option>
              {SA_PROVINCES.map((prov) => (
                <optgroup key={prov} label={`── ${prov} ──`}>
                  {SA_AREAS.filter((a) => a.province === prov).map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.name} ({prov})
                    </option>
                  ))}
                </optgroup>
              ))}
              {gpsStatus === 'custom' || gpsStatus === 'locked' ? (
                <option value="custom">{userLocationLabel}</option>
              ) : null}
            </select>

            <button
              type="button"
              className="gps-lock-btn"
              onClick={handleLocateMe}
              title="Use my live device GPS anywhere in South Africa"
            >
              <LocateFixed size={15} className={gpsStatus === 'locating' ? 'spin-anim' : ''} />
              <span>{gpsStatus === 'locating' ? 'Locating...' : 'My SA GPS'}</span>
            </button>
          </div>

          <div className="nav-actions">
            <button
              type="button"
              className={`nav-pill-btn ${onlyFavourites ? 'active' : ''}`}
              onClick={() => setOnlyFavourites((v) => !v)}
            >
              <Heart size={15} fill={onlyFavourites ? 'currentColor' : 'none'} />
              <span>Saved ({favourites.length})</span>
            </button>

            <button
              type="button"
              className="nav-pill-btn btn-download-free"
              onClick={() => setDownloadModalOpen(true)}
            >
              <Download size={15} />
              <span>Free App (iOS · Android · Web)</span>
            </button>

            <button
              type="button"
              className="nav-sos-btn"
              onClick={() => setEmergencyModalOpen(true)}
            >
              <PhoneCall size={15} />
              <span>SOS 112</span>
            </button>
          </div>
        </div>
      </header>

      <main className="main-container">
        <InteractiveWelcomeHero
          activeTriage={activeTriage}
          onSelectTriage={(t) => setActiveTriage(t)}
          onLocateMe={handleLocateMe}
          onOpenEmergencyModal={() => setEmergencyModalOpen(true)}
          onJumpNearestEmergency={handleJumpNearestEmergency}
          userLocationLabel={userLocationLabel}
          totalPublicCount={totalPublic}
          totalPrivateCount={totalPrivate}
          nearestFacilityName={nearestEmergency?.name || 'Closest SA Hospital'}
          nearestDistanceKm={nearestEmergency?.distanceKm || 0}
        />

        <ClosestCareSpotlight
          userLat={userLat}
          userLng={userLng}
          userLocationLabel={userLocationLabel}
          nearestArea={nearestSaArea}
          closestPublicHospital={closestPublicHospital}
          closestPublicClinic={closestPublicClinic}
          closestPrivateHospital={closestPrivateHospital}
          closestPrivateClinic={closestPrivateClinic}
          onSelectFacility={(fac) => {
            setSelectedFacilityId(fac.id);
            setDrawerFacility(fac);
          }}
        />

        <section className="filter-command-deck" aria-label="South Africa Healthcare Search and Filters">
          <div className="filter-top-row">
            <form
              className="search-input-box"
              onSubmit={(e) => {
                e.preventDefault();
                handleLocateSearchArea();
              }}
            >
              <Search size={17} className="search-icon" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search any SA town, suburb, province, hospital or clinic (e.g. Durban, Cape Town, Soweto, Polokwane, Knysna, Maternity)..."
              />
              {searchQuery && (
                <button type="button" className="clear-input-btn" onClick={() => setSearchQuery('')}>
                  Clear
                </button>
              )}
              <button
                type="submit"
                className="locate-area-submit-btn"
                disabled={geocodingArea || !searchQuery.trim()}
                title="Jump to this South African town/area & rank closest Public/Private Hospitals and Clinics"
              >
                <MapPin size={14} />
                <span>{geocodingArea ? 'Locating...' : 'Find Closest Care'}</span>
              </button>
            </form>

            <button
              type="button"
              className="btn-osm-scan"
              onClick={() => scanOsmAtCoords(userLat, userLng, userLocationLabel)}
              disabled={scanningOsm}
            >
              <Radar size={16} className={scanningOsm ? 'spin-anim' : ''} />
              <span>{scanningOsm ? 'Scanning SA OSM...' : 'Scan Nearby SA OSM'}</span>
            </button>
          </div>

          {matchingSaAreas.length > 0 && (
            <div className="area-suggestions-bar">
              <span className="area-sug-lbl">Jump to SA Area &amp; Show Closest Public/Private Care:</span>
              <div className="area-sug-pills">
                {matchingSaAreas.map((area) => (
                  <button
                    key={area.id}
                    type="button"
                    className="area-sug-btn"
                    onClick={() => {
                      setUserLat(area.lat);
                      setUserLng(area.lng);
                      setUserLocationLabel(`${area.name}, ${area.province}`);
                      setProvinceFilter('All');
                      setSortBy('distance');
                      setGpsStatus('preset');
                      setSearchQuery('');
                    }}
                  >
                    <MapPin size={13} />
                    <span>
                      {area.name} <em>({area.province})</em>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {locationError && (
            <div className="osm-toast" role="alert">
              <ShieldAlert size={14} /> {locationError}
            </div>
          )}
          {osmStatusMsg && (
            <div className="osm-toast">
              <Sparkles size={14} /> {osmStatusMsg}
            </div>
          )}

          <div className="filter-controls-wrap">
            <div className="segmented-group" role="group" aria-label="Healthcare Sector">
              <span className="seg-group-label">Sector:</span>
              {(['All', 'Public', 'Private'] as const).map((sec) => (
                <button
                  key={sec}
                  type="button"
                  className={`seg-btn ${sectorFilter === sec ? 'active' : ''}`}
                  onClick={() => setSectorFilter(sec)}
                >
                  {sec === 'All'
                    ? 'All (Public & Private)'
                    : sec === 'Public'
                    ? 'Public (Gov / DoH)'
                    : 'Private Network'}
                </button>
              ))}
            </div>

            <div className="segmented-group" role="group" aria-label="Facility Type">
              <span className="seg-group-label">Facility:</span>
              {(['All', 'Hospital', 'Clinic'] as const).map((tp) => (
                <button
                  key={tp}
                  type="button"
                  className={`seg-btn ${typeFilter === tp ? 'active' : ''}`}
                  onClick={() => setTypeFilter(tp)}
                >
                  {tp === 'All' ? 'Hospitals & Clinics' : tp === 'Hospital' ? 'Hospitals Only' : 'Clinics & CHCs'}
                </button>
              ))}
            </div>

            <div className="compact-select-wrap">
              <Filter size={14} className="text-ruby" />
              <select
                aria-label="Filter by South African Province"
                value={provinceFilter}
                onChange={(e) => setProvinceFilter(e.target.value as 'All' | SouthAfricaProvince)}
              >
                <option value="All">All 9 SA Provinces (Sorted Closest First)</option>
                {SA_PROVINCES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div className="compact-select-wrap">
              <Compass size={14} className="text-ruby" />
              <select
                aria-label="Sort Facilities"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'distance' | 'wait' | 'rating')}
              >
                <option value="distance">Sort: Closest GPS Distance</option>
                <option value="wait">Sort: Fastest Triage Wait</option>
                <option value="rating">Sort: Highest Patient Rating</option>
              </select>
            </div>
          </div>

          <div className="filter-bottom-row">
            <div className="toggle-chips-row">
              <button
                type="button"
                className={`quick-chip ${only24h ? 'active' : ''}`}
                onClick={() => setOnly24h((v) => !v)}
              >
                <Clock size={14} /> 24/7 Emergency Only
              </button>

              <button
                type="button"
                className={`quick-chip ${onlyFreeCare ? 'active' : ''}`}
                onClick={() => setOnlyFreeCare((v) => !v)}
              >
                <HeartHandshake size={14} /> 100% Free Primary Clinics
              </button>

              <button
                type="button"
                className={`quick-chip ${nationwideScope ? 'active' : ''}`}
                onClick={() => setNationwideScope((v) => !v)}
              >
                <Building2 size={14} /> {nationwideScope ? 'Nationwide (All SA Ranked by Distance)' : `Within ${radiusKm} km`}
              </button>
            </div>

            {!nationwideScope && (
              <div className="radius-slider-box">
                <label htmlFor="radiusRange">GPS Radius: <strong>{radiusKm} km</strong></label>
                <input
                  id="radiusRange"
                  type="range"
                  min={5}
                  max={250}
                  step={5}
                  value={radiusKm}
                  onChange={(e) => setRadiusKm(Number(e.target.value))}
                />
              </div>
            )}

            <div className="results-counter">
              Showing <strong>{filteredFacilities.length}</strong> SA facilities ranked closest to{' '}
              <span className="text-blush">{userLocationLabel}</span>
              {gpsStatus === 'locked' && gpsAccuracyM != null && (
                <span> · GPS accuracy ±{gpsAccuracyM >= 1000 ? `${(gpsAccuracyM / 1000).toFixed(1)} km` : `${Math.round(gpsAccuracyM)} m`}</span>
              )}
            </div>
          </div>
        </section>

        <section className="explorer-split-grid">
          <div className="map-column">
            <GautengHealthcareMap
              userLat={userLat}
              userLng={userLng}
              radiusKm={radiusKm}
              showNationalCircle={nationwideScope}
              facilities={filteredFacilities}
              selectedFacility={selectedFacility}
              onSelectFacility={(fac) => {
                setSelectedFacilityId(fac.id);
                setDrawerFacility(fac);
              }}
              onMapPickLocation={(lat, lng) => {
                const nearest = findNearestSaArea(lat, lng).area;
                setUserLat(lat);
                setUserLng(lng);
                setUserLocationLabel(`Pinned near ${nearest.name}, ${nearest.province} (${lat.toFixed(3)}, ${lng.toFixed(3)})`);
                setGpsStatus('custom');
              }}
            />
          </div>

          <div className="directory-column">
            {filteredFacilities.length === 0 ? (
              <div className="empty-results-card">
                <ShieldAlert size={34} className="text-ruby" />
                <h3>No Direct Name Match — Want Closest Care to "{searchQuery}"?</h3>
                <p>
                  If "{searchQuery}" is a South African town, suburb, or street, click below to locate that area on the map and rank the closest Public &amp; Private Hospitals and Clinics!
                </p>
                <div className="hero-cta-row">
                  {searchQuery.trim() && (
                    <button
                      type="button"
                      className="btn-emergency-primary"
                      onClick={() => handleLocateSearchArea()}
                    >
                      <MapPin size={16} /> Locate "{searchQuery}" in South Africa
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn-maroon-glass"
                    onClick={() => {
                      setSectorFilter('All');
                      setTypeFilter('All');
                      setProvinceFilter('All');
                      setOnly24h(false);
                      setOnlyFreeCare(false);
                      setOnlyFavourites(false);
                      setNationwideScope(true);
                      setActiveTriage(null);
                      setSearchQuery('');
                    }}
                  >
                    Reset All Filters
                  </button>
                </div>
              </div>
            ) : (
              <div className="facility-cards-list">
                {filteredFacilities.map((fac, idx) => {
                  const isFav = favourites.includes(fac.id);
                  const isSelected = selectedFacilityId === fac.id;
                  const dirUrl = buildGoogleMapsDirectionsUrl(userLat, userLng, fac.lat, fac.lng);

                  return (
                    <article
                      key={fac.id}
                      className={`facility-card ${isSelected ? 'card-selected' : ''} sector-border-${fac.sector.toLowerCase()}`}
                      style={{ animationDelay: `${Math.min(idx * 30, 300)}ms` }}
                      onClick={() => setSelectedFacilityId(fac.id)}
                    >
                      <div className="fcard-top">
                        <div className="fcard-badges">
                          <span className={`sector-pill sector-${fac.sector.toLowerCase()}`}>
                            {fac.sector} · {fac.type}
                          </span>
                          <span className="badge-province">{fac.province}</span>
                          {fac.emergency24h && <span className="badge-24h">24/7</span>}
                          {fac.freePrimaryCare && <span className="badge-free-care">FREE CARE</span>}
                        </div>

                        <div className="fcard-distance-box">
                          <span className="dist-km">{fac.distanceKm.toFixed(1)} km</span>
                          <span className="dist-eta">~{fac.driveMins} min drive</span>
                        </div>
                      </div>

                      <h3 className="fcard-name">{fac.name}</h3>
                      <p className="fcard-meta">
                        {fac.subType} · <strong>{fac.city}</strong> ({fac.region}, {fac.province})
                      </p>
                      <p className="fcard-address">
                        <MapPin size={13} /> {fac.address}
                      </p>

                      <div className="fcard-services-preview">
                        {fac.services.slice(0, 4).map((srv) => (
                          <span key={srv} className="mini-srv-tag">
                            {srv}
                          </span>
                        ))}
                        {fac.services.length > 4 && (
                          <span className="mini-srv-more">+{fac.services.length - 4} more</span>
                        )}
                      </div>

                      <div className="fcard-cost-note">{fac.costSummary}</div>

                      <div className="fcard-actions" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          className="fcard-btn btn-details"
                          onClick={() => {
                            setSelectedFacilityId(fac.id);
                            setDrawerFacility(fac);
                          }}
                        >
                          Details &amp; Triage
                        </button>

                        <a
                          href={dirUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="fcard-btn btn-route"
                        >
                          <Navigation size={14} /> Route
                        </a>

                        <a
                          href={`tel:${fac.phone.replace(/\s+/g, '')}`}
                          className="fcard-btn btn-call"
                        >
                          <PhoneCall size={14} /> Call
                        </a>

                        <button
                          type="button"
                          className={`fcard-fav-btn ${isFav ? 'active' : ''}`}
                          onClick={() => toggleFavourite(fac.id)}
                          aria-label="Save facility"
                        >
                          <Heart size={15} fill={isFav ? 'currentColor' : 'none'} />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* NON-EMERGENCY PARTNER & MEDICAL AID / TELEHEALTH / SAAS CARDS */}
        <NonEmergencyPartnerCards
          activeTriage={activeTriage}
          currentProvince={nearestSaArea.area.province}
          onOpenClaimPractice={() => {
            setClaimPrefillName('');
            setClaimModalOpen(true);
          }}
        />

        {/* EMERGENCY-SAFE GOOGLE ADSENSE / HOUSE PARTNER SLOT */}
        <EmergencySafeAdBanner
          activeTriage={activeTriage}
          currentProvince={nearestSaArea.area.province}
          onOpenClaimPractice={() => {
            setClaimPrefillName('');
            setClaimModalOpen(true);
          }}
        />

        {/* NATIONAL 9-PROVINCE ANALYTICS BREAKDOWN */}
        <GautengAnalyticsPanel facilities={filteredFacilities} />

        {/* CRAWLABLE PROGRAMMATIC SEO DIRECTORY FOR ALL 9 PROVINCES & 42 SA HUBS */}
        <NationalSeoDirectory
          onSelectSaArea={(area) => {
            setUserLat(area.lat);
            setUserLng(area.lng);
            setUserLocationLabel(`${area.name}, ${area.province}`);
            setProvinceFilter('All');
            setGpsStatus('preset');
          }}
        />
      </main>

      <footer className="app-footer">
        <div className="footer-inner">
          <div>
            <strong>ClinicFinder SA · Nationwide South African Emergency &amp; Healthcare GPS</strong>
            <p>
              100% Free for everyone on <strong>iOS, Android, and Web</strong> · Covering Public DoH &amp; Private Hospitals and Clinics across all 9 Provinces of South Africa.
            </p>
            <p style={{ marginTop: '8px', fontSize: '13px', opacity: 0.9 }}>
  © 2026 DemainMan. ClinicFinder-SA created and owned by DemainMan. All Rights Reserved.
</p>
            <div className="footer-links-row">
              <button
                type="button"
                className="footer-text-btn"
                onClick={() => setLegalModalOpen(true)}
              >
                <FileCheck2 size={13} /> POPIA Privacy &amp; Medical Disclaimer
              </button>
              <button
                type="button"
                className="footer-text-btn"
                onClick={() => {
                  setClaimPrefillName('');
                  setClaimModalOpen(true);
                }}
              >
                <BadgeCheck size={13} /> Verify Private Practice (R{MONETIZATION_CONFIG.practiceMonthlyPriceZar}/mo)
              </button>
              <a
                href={MONETIZATION_CONFIG.paystackSupporterTipUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-text-btn"
              >
                <Coffee size={13} /> Support Free Access (R{MONETIZATION_CONFIG.suggestedTipZar})
              </a>
            </div>
          </div>
          <button
            type="button"
            className="btn-maroon-glass"
            onClick={() => setDownloadModalOpen(true)}
          >
            <Download size={16} />
            <span>Free Download (iOS · Android · Web)</span>
          </button>
        </div>
      </footer>

      <FacilityDetailDrawer
        facility={drawerFacility}
        userLat={userLat}
        userLng={userLng}
        isFavourite={drawerFacility ? favourites.includes(drawerFacility.id) : false}
        onToggleFavourite={toggleFavourite}
        onClaimPractice={(name) => {
          setClaimPrefillName(name);
          setClaimModalOpen(true);
        }}
        onClose={() => setDrawerFacility(null)}
      />

      <EmergencyDispatchModal
        open={emergencyModalOpen}
        userLat={userLat}
        userLng={userLng}
        userLocationLabel={userLocationLabel}
        onClose={() => setEmergencyModalOpen(false)}
      />

      <FreeDownloadModal
        open={downloadModalOpen}
        canInstallPwa={Boolean(deferredPwaPrompt)}
        onInstallPwa={async () => {
          if (!deferredPwaPrompt) return;
          await deferredPwaPrompt.prompt();
          setDeferredPwaPrompt(null);
        }}
        onClose={() => setDownloadModalOpen(false)}
      />

      <ClaimPracticeModal
        open={claimModalOpen}
        prefilledFacilityName={claimPrefillName}
        onClose={() => setClaimModalOpen(false)}
      />

      <LegalComplianceModal
        open={legalModalOpen}
        onClose={() => setLegalModalOpen(false)}
      />
    </div>
  );
};
