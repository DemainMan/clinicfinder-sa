import React from 'react';
import { Building2, HeartHandshake, MapPin, Navigation, PhoneCall, ShieldAlert, Stethoscope } from 'lucide-react';
import { buildGoogleMapsDirectionsUrl } from '../config/env';
import { EnrichedFacility } from './GautengHealthcareMap';
import { SouthAfricaAreaPreset } from '../data/southAfricaFacilities';

interface ClosestCareSpotlightProps {
  userLat: number;
  userLng: number;
  userLocationLabel: string;
  nearestArea: { area: SouthAfricaAreaPreset; distanceKm: number };
  closestPublicHospital: EnrichedFacility | null;
  closestPublicClinic: EnrichedFacility | null;
  closestPrivateHospital: EnrichedFacility | null;
  closestPrivateClinic: EnrichedFacility | null;
  onSelectFacility: (fac: EnrichedFacility) => void;
}

export const ClosestCareSpotlight: React.FC<ClosestCareSpotlightProps> = ({
  userLat,
  userLng,
  userLocationLabel,
  nearestArea,
  closestPublicHospital,
  closestPublicClinic,
  closestPrivateHospital,
  closestPrivateClinic,
  onSelectFacility,
}) => {
  const cards: {
    key: string;
    badge: string;
    accentClass: string;
    icon: React.ReactNode;
    fac: EnrichedFacility | null;
  }[] = [
    {
      key: 'pub-hosp',
      badge: 'CLOSEST PUBLIC HOSPITAL',
      accentClass: 'spot-pub-hosp',
      icon: <ShieldAlert size={16} />,
      fac: closestPublicHospital,
    },
    {
      key: 'pub-clin',
      badge: 'CLOSEST PUBLIC FREE CLINIC',
      accentClass: 'spot-pub-clin',
      icon: <HeartHandshake size={16} />,
      fac: closestPublicClinic,
    },
    {
      key: 'priv-hosp',
      badge: 'CLOSEST PRIVATE HOSPITAL',
      accentClass: 'spot-priv-hosp',
      icon: <Building2 size={16} />,
      fac: closestPrivateHospital,
    },
    {
      key: 'priv-clin',
      badge: 'CLOSEST PRIVATE CLINIC',
      accentClass: 'spot-priv-clin',
      icon: <Stethoscope size={16} />,
      fac: closestPrivateClinic,
    },
  ];

  return (
    <section className="closest-spotlight-shell" aria-label="Closest Healthcare Areas, Hospitals and Clinics">
      <div className="closest-spotlight-head">
        <div className="closest-area-summary">
          <span className="closest-area-pill">
            <MapPin size={14} /> CLOSEST SA HEALTHCARE HUB
          </span>
          <div>
            <h2 className="closest-area-title">
              {nearestArea.area.name} <span className="text-ruby">({nearestArea.area.province})</span>
            </h2>
            <p className="closest-area-sub">
              Active Search Point: <strong>{userLocationLabel}</strong> · Hub center{' '}
              {nearestArea.distanceKm < 0.5
                ? 'at your pin'
                : `${nearestArea.distanceKm.toFixed(1)} km from your pin`}{' '}
              · District: {nearestArea.area.district}
            </p>
          </div>
        </div>
      </div>

      <div className="closest-four-grid">
        {cards.map(({ key, badge, accentClass, icon, fac }) => {
          if (!fac) return null;
          const dirUrl = buildGoogleMapsDirectionsUrl(userLat, userLng, fac.lat, fac.lng);
          return (
            <div
              key={key}
              className={`closest-card ${accentClass}`}
              onClick={() => onSelectFacility(fac)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && onSelectFacility(fac)}
            >
              <div className="closest-card-top">
                <span className="closest-badge">
                  {icon} {badge}
                </span>
                <span className="closest-km">{fac.distanceKm.toFixed(1)} km</span>
              </div>

              <h3 className="closest-fac-name">{fac.name}</h3>
              <p className="closest-fac-loc">
                {fac.city} · <strong>{fac.province}</strong> (~{fac.driveMins} min drive)
              </p>

              <div className="closest-card-actions" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  className="closest-mini-btn btn-view"
                  onClick={() => onSelectFacility(fac)}
                >
                  Inspect
                </button>
                <a
                  href={dirUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="closest-mini-btn btn-go"
                >
                  <Navigation size={12} /> Route
                </a>
                <a
                  href={`tel:${fac.phone.replace(/\s+/g, '')}`}
                  className="closest-mini-btn btn-tel"
                >
                  <PhoneCall size={12} /> Call
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
