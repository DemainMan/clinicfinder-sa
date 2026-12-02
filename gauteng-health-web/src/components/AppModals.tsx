import React, { useState } from 'react';
import {
  BadgeCheck,
  Car,
  Check,
  Clock,
  Coffee,
  Copy,
  Download,
  ExternalLink,
  Globe,
  Heart,
  MapPin,
  Navigation,
  PhoneCall,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Star,
  X,
} from 'lucide-react';
import {
  buildAppleMapsDirectionsUrl,
  buildGoogleMapsDirectionsUrl,
} from '../config/env';
import {
  buildAffiliateUrl,
  buildUberClinicLink,
  MONETIZATION_CONFIG,
} from '../config/monetization';
import { NATIONAL_EMERGENCY_HOTLINES } from '../data/southAfricaFacilities';
import { EnrichedFacility } from './GautengHealthcareMap';

interface DetailDrawerProps {
  facility: EnrichedFacility | null;
  userLat: number;
  userLng: number;
  isFavourite: boolean;
  onToggleFavourite: (id: string) => void;
  onClaimPractice: (facilityName: string) => void;
  onClose: () => void;
}

export const FacilityDetailDrawer: React.FC<DetailDrawerProps> = ({
  facility,
  userLat,
  userLng,
  isFavourite,
  onToggleFavourite,
  onClaimPractice,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  if (!facility) return null;

  const mapsUrl = buildGoogleMapsDirectionsUrl(userLat, userLng, facility.lat, facility.lng);
  const appleMapsUrl = buildAppleMapsDirectionsUrl(userLat, userLng, facility.lat, facility.lng);
  const uberUrl = buildUberClinicLink(facility.lat, facility.lng, facility.name, facility.address);

  const quoteUrl = buildAffiliateUrl(
    facility.sector === 'Private'
      ? MONETIZATION_CONFIG.gapCoverAffiliateUrl
      : MONETIZATION_CONFIG.medicalAidQuoteAffiliateUrl,
    {
      utm_source: 'clinicfinder_sa',
      utm_medium: 'facility_drawer',
      province: facility.province,
      sector: facility.sector,
    }
  );

  const copyDetails = () => {
    navigator.clipboard
      ?.writeText(
        `${facility.name} (${facility.sector} ${facility.type}) — ${facility.address}, ${facility.province} | Tel: ${facility.phone} | GPS: ${facility.lat}, ${facility.lng}`
      )
      .catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="detail-drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-top-bar">
          <div className="drawer-badges">
            <span className={`sector-pill sector-${facility.sector.toLowerCase()}`}>
              {facility.sector} {facility.type}
            </span>
            <span className="badge-province">{facility.province}</span>
            {facility.emergency24h && <span className="badge-24h">24/7 EMERGENCY</span>}
            {facility.freePrimaryCare && <span className="badge-free-care">100% FREE CARE</span>}
          </div>
          <div className="drawer-icon-actions">
            <button
              type="button"
              className={`icon-circle-btn ${isFavourite ? 'fav-active' : ''}`}
              onClick={() => onToggleFavourite(facility.id)}
              title="Save to Favourites"
            >
              <Heart size={18} fill={isFavourite ? 'currentColor' : 'none'} />
            </button>
            <button type="button" className="icon-circle-btn" onClick={onClose} title="Close">
              <X size={18} />
            </button>
          </div>
        </div>

        <h2 className="drawer-title">{facility.name}</h2>
        <p className="drawer-subtype">
          {facility.subType} · {facility.city}, {facility.region} ({facility.province})
        </p>

        {facility.traumaLevel && (
          <div className="drawer-trauma-banner">
            <ShieldAlert size={17} />
            <span>{facility.traumaLevel}</span>
          </div>
        )}

        <div className="drawer-metrics-grid">
          <div className="metric-tile">
            <span className="metric-val">
              {facility.distanceKm.toFixed(1)} km ({facility.compass})
            </span>
            <span className="metric-lbl">GPS Straight-Line Distance</span>
          </div>
          <div className="metric-tile">
            <span className="metric-val">~{facility.driveMins} mins</span>
            <span className="metric-lbl">Est. SA Road Drive</span>
          </div>
          <div className="metric-tile">
            <span className="metric-val">~{facility.waitEstimateMins} mins</span>
            <span className="metric-lbl">Typical Triage Wait</span>
          </div>
          <div className="metric-tile">
            <span className="metric-val">
              <Star size={14} className="inline-star" /> {facility.rating.toFixed(1)} / 5
            </span>
            <span className="metric-lbl">Patient Care Rating</span>
          </div>
        </div>

        <div className="drawer-info-list">
          <div className="info-row">
            <MapPin size={17} className="text-ruby" />
            <div>
              <strong>Physical Address &amp; South Africa GPS</strong>
              <p>{facility.address}</p>
              <code className="gps-code">
                {facility.province} · Lat {facility.lat.toFixed(4)}, Lng {facility.lng.toFixed(4)}
              </code>
            </div>
          </div>
          <div className="info-row">
            <Clock size={17} className="text-ruby" />
            <div>
              <strong>Operating Hours</strong>
              <p>{facility.openHours}</p>
            </div>
          </div>
          <div className="info-row">
            <ShieldAlert size={17} className="text-ruby" />
            <div>
              <strong>Cost, Public Subsidy &amp; Medical Aid</strong>
              <p>{facility.costSummary}</p>
            </div>
          </div>
        </div>

        {/* Contextual SA Medical Aid / Primary Plan / Gap Cover Affiliate Card */}
        <div className="drawer-affiliate-box">
          <div className="drawer-aff-text">
            <ShieldCheck size={17} className="text-ruby" />
            <div>
              <strong>
                {facility.sector === 'Private'
                  ? 'Avoid Co-Payments — Check SA Medical Aid & Gap Cover'
                  : 'Want 15-Min Private Clinic & Hospital Cover?'}
              </strong>
              <p>
                {facility.sector === 'Private'
                  ? 'Get a free 2-minute South African Gap Cover or Hospital Plan comparison.'
                  : 'Compare affordable SA Primary Health & Day-Hospital Plans (from ~R299/pm).'}
              </p>
            </div>
          </div>
          <a
            href={quoteUrl}
            target="_blank"
            rel="noopener noreferrer sponsored"
            className="drawer-aff-btn"
          >
            <span>Free Quote</span>
            <ExternalLink size={12} />
          </a>
        </div>

        <div className="drawer-services-section">
          <h4>Available Clinical &amp; Emergency Services</h4>
          <div className="service-tags-wrap">
            {facility.services.map((s) => (
              <span key={s} className="service-chip">
                {s}
              </span>
            ))}
          </div>
        </div>

        <div className="drawer-cta-stack">
          <a
            href={`tel:${facility.phone.replace(/\s+/g, '')}`}
            className="btn-emergency-primary full-w"
          >
            <PhoneCall size={18} />
            <span>Call Facility Now ({facility.phone})</span>
          </a>
          <div className="drawer-cta-triple">
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-maroon-glass"
            >
              <Navigation size={15} />
              <span>Google Maps</span>
            </a>
            <a
              href={appleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-maroon-glass"
            >
              <MapPin size={15} />
              <span>Apple Maps</span>
            </a>
            <a
              href={uberUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-maroon-glass"
              title="Request non-emergency Uber ride to this facility"
            >
              <Car size={15} />
              <span>Uber Ride</span>
            </a>
          </div>
          <div className="drawer-bottom-utility-row">
            <button type="button" className="btn-copy-details" onClick={copyDetails}>
              {copied ? <Check size={14} /> : <Copy size={14} />}
              <span>{copied ? 'Copied!' : 'Copy Info & GPS'}</span>
            </button>
            {facility.sector === 'Private' && (
              <button
                type="button"
                className="btn-claim-inline"
                onClick={() => {
                  onClose();
                  onClaimPractice(facility.name);
                }}
              >
                <BadgeCheck size={14} />
                <span>Manage Practice? Verify (R{MONETIZATION_CONFIG.practiceMonthlyPriceZar}/mo)</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

interface EmergencyModalProps {
  open: boolean;
  userLat: number;
  userLng: number;
  userLocationLabel: string;
  onClose: () => void;
}

export const EmergencyDispatchModal: React.FC<EmergencyModalProps> = ({
  open,
  userLat,
  userLng,
  userLocationLabel,
  onClose,
}) => {
  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="center-modal-card emergency-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div className="modal-title-row">
            <span className="siren-badge-live">24/7 SOS · AD-FREE</span>
            <h2>South Africa Nationwide Emergency Dispatch</h2>
          </div>
          <button type="button" className="icon-circle-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="gps-readout-banner">
          <MapPin size={18} className="text-ruby" />
          <div>
            <div className="gps-readout-lbl">Give This Exact South African GPS Location to Dispatcher:</div>
            <div className="gps-readout-coords">
              {userLocationLabel} · <strong>{userLat.toFixed(5)}, {userLng.toFixed(5)}</strong>
            </div>
          </div>
        </div>

        <div className="hotlines-list">
          {NATIONAL_EMERGENCY_HOTLINES.map((h) => (
            <a key={h.number} href={`tel:${h.number}`} className="hotline-card">
              <div>
                <span className="hotline-type">{h.type}</span>
                <h4>{h.name}</h4>
                <p>{h.note}</p>
              </div>
              <div className="hotline-dial-pill">
                <PhoneCall size={16} />
                <span>{h.display || h.number}</span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
};

interface FreeDownloadModalProps {
  open: boolean;
  canInstallPwa: boolean;
  onInstallPwa: () => void;
  onClose: () => void;
}

export const FreeDownloadModal: React.FC<FreeDownloadModalProps> = ({
  open,
  canInstallPwa,
  onInstallPwa,
  onClose,
}) => {
  const [iosGuideOpen, setIosGuideOpen] = useState(false);
  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="center-modal-card download-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <span className="free-forever-pill">R0.00 · 100% FREE FOREVER · ALL 9 SA PROVINCES</span>
            <h2>Download ClinicFinder SA (iOS · Android · Web)</h2>
          </div>
          <button type="button" className="icon-circle-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <p className="modal-desc">
          Built with a single unified architecture for <strong>iOS, Android, and Web</strong> covering <strong>all 9 South African Provinces</strong> using 100% free open-source mapping &amp; GPS (zero subscriptions, zero paywalls).
        </p>

        <div className="platform-cards-grid">
          <div className="platform-card">
            <div className="platform-icon-wrap">
              <Smartphone size={24} />
            </div>
            <h3>Android Phone &amp; Tablet</h3>
            <p>Install instantly as a native-feel Android app or build the free signed APK from our Flutter codebase.</p>
            <button
              type="button"
              className="btn-emergency-primary full-w"
              onClick={() => {
                if (canInstallPwa) onInstallPwa();
                else alert('On Android Chrome: tap the 3-dot menu (⋮) and tap "Install app" / "Add to Home screen" — 100% Free!');
              }}
            >
              <Download size={16} />
              <span>{canInstallPwa ? 'Install Free Android App' : 'Free Android Install'}</span>
            </button>
          </div>

          <div className="platform-card">
            <div className="platform-icon-wrap">
              <Smartphone size={24} />
            </div>
            <h3>Apple iOS (iPhone &amp; iPad)</h3>
            <p>Works offline-ready across South Africa on iOS with Apple Maps GPS routing &amp; Flutter iOS Runner.</p>
            <button
              type="button"
              className="btn-maroon-glass full-w"
              onClick={() => setIosGuideOpen((v) => !v)}
            >
              <Download size={16} />
              <span>Free iOS Install Steps</span>
            </button>
          </div>

          <div className="platform-card">
            <div className="platform-icon-wrap">
              <Globe size={24} />
            </div>
            <h3>Web &amp; Full Flutter Bundle</h3>
            <p>Download the complete nationwide Flutter source (`android/`, `ios/`, `web/`, `lib/`) + free GitHub Actions builder.</p>
            <a
              href={`${import.meta.env.BASE_URL}downloads/ClinicFinder-SA-Flutter-Multiplatform.zip`}
              download="ClinicFinder-SA-Flutter-Multiplatform.zip"
              className="btn-siren-outline full-w"
            >
              <Download size={16} />
              <span>Download Full Source (.zip)</span>
            </a>
          </div>
        </div>

        {iosGuideOpen && (
          <div className="ios-steps-callout">
            <strong>Install Free on iPhone / iPad in 10 Seconds (No App Store Fee Required):</strong>
            <ol>
              <li>Open this app in <strong>Safari</strong> on iOS.</li>
              <li>Tap the <strong>Share</strong> icon at the bottom of the screen.</li>
              <li>Tap <strong>"Add to Home Screen"</strong> — launches full-screen with the Maroon GPS Cross icon, offline nationwide SA directory &amp; live GPS!</li>
            </ol>
          </div>
        )}

        <div className="supporter-modal-strip">
          <span>Found ClinicFinder SA helpful? Voluntary community support keeps it 100% free:</span>
          <a
            href={MONETIZATION_CONFIG.paystackSupporterTipUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ps-tip-pill"
          >
            <Coffee size={14} /> Support with R{MONETIZATION_CONFIG.suggestedTipZar} (Paystack SA)
          </a>
        </div>
      </div>
    </div>
  );
};
