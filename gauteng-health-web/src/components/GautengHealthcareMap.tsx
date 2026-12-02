import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { ENV } from '../config/env';
import { NationalFacility, SOUTH_AFRICA_BOUNDS } from '../data/southAfricaFacilities';
import { isInsideSouthAfrica } from '../utils/geo';

export interface EnrichedFacility extends NationalFacility {
  distanceKm: number;
  driveMins: number;
  compass: string;
}

interface GautengHealthcareMapProps {
  userLat: number;
  userLng: number;
  radiusKm: number;
  showNationalCircle: boolean;
  facilities: EnrichedFacility[];
  selectedFacility: EnrichedFacility | null;
  onSelectFacility: (facility: EnrichedFacility) => void;
  onMapPickLocation: (lat: number, lng: number) => void;
}

export const GautengHealthcareMap: React.FC<GautengHealthcareMapProps> = ({
  userLat,
  userLng,
  radiusKm,
  showNationalCircle,
  facilities,
  selectedFacility,
  onSelectFacility,
  onMapPickLocation,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);
  const radiusCircleRef = useRef<L.Circle | null>(null);
  const routeLineRef = useRef<L.Polyline | null>(null);
  const [darkMapMode, setDarkMapMode] = useState<boolean>(true);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [userLat, userLng],
      zoom: 10,
      zoomControl: true,
    });

    // 100% Free HTTPS OpenStreetMap Tiles configured via environment variable
    L.tileLayer(ENV.osmTileUrl, {
      attribution: '&copy; OpenStreetMap contributors · Free South Africa Health GPS',
      maxZoom: 19,
    }).addTo(map);

    const markersLayer = L.layerGroup().addTo(map);
    markersLayerRef.current = markersLayer;

    map.on('click', (e: L.LeafletMouseEvent) => {
      const { lat, lng } = e.latlng;
      if (isInsideSouthAfrica(lat, lng)) {
        onMapPickLocation(lat, lng);
      }
    });

    mapRef.current = map;

    setTimeout(() => {
      map.invalidateSize();
    }, 200);

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (userMarkerRef.current) {
      userMarkerRef.current.setLatLng([userLat, userLng]);
    } else {
      const userIcon = L.divIcon({
        className: 'custom-gps-user-icon',
        html: `
          <div class="gps-user-beacon">
            <span class="gps-ring r1"></span>
            <span class="gps-ring r2"></span>
            <span class="gps-core">YOU</span>
          </div>
        `,
        iconSize: [44, 44],
        iconAnchor: [22, 22],
      });
      userMarkerRef.current = L.marker([userLat, userLng], {
        icon: userIcon,
        zIndexOffset: 1000,
      })
        .bindTooltip('Your Active South African GPS Pin (Click anywhere in SA to relocate)', {
          direction: 'top',
          offset: [0, -16],
        })
        .addTo(map);
    }

    if (radiusCircleRef.current) {
      radiusCircleRef.current.remove();
      radiusCircleRef.current = null;
    }

    if (!showNationalCircle) {
      radiusCircleRef.current = L.circle([userLat, userLng], {
        radius: radiusKm * 1000,
        color: '#e11d48',
        weight: 1.5,
        dashArray: '6 6',
        fillColor: '#800020',
        fillOpacity: 0.11,
      }).addTo(map);
    }

    map.flyTo([userLat, userLng], 11, { duration: 0.9 });
  }, [userLat, userLng, radiusKm, showNationalCircle]);

  useEffect(() => {
    const layer = markersLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    facilities.forEach((f) => {
      const isSelected = selectedFacility?.id === f.id;
      const cls =
        f.sector === 'Public' && f.type === 'Hospital'
          ? 'pin-pub-hosp'
          : f.sector === 'Public' && f.type === 'Clinic'
          ? 'pin-pub-clinic'
          : f.sector === 'Private' && f.type === 'Hospital'
          ? 'pin-priv-hosp'
          : 'pin-priv-clinic';

      const code = f.type === 'Hospital' ? 'H' : 'C';
      const icon = L.divIcon({
        className: 'facility-leaflet-divicon',
        html: `
          <div class="map-med-pin ${cls} ${isSelected ? 'pin-selected' : ''} ${f.emergency24h ? 'pin-24h' : ''}">
            <span class="pin-letter">${code}</span>
            ${f.freePrimaryCare ? '<span class="pin-free-dot" title="100% Free Primary Care"></span>' : ''}
          </div>
        `,
        iconSize: [34, 34],
        iconAnchor: [17, 17],
      });

      const marker = L.marker([f.lat, f.lng], {
        icon,
        zIndexOffset: isSelected ? 900 : f.type === 'Hospital' ? 400 : 200,
      });

      marker.bindTooltip(
        `<div class="map-tooltip-inner">
          <strong>${f.name}</strong><br/>
          <span>${f.sector} ${f.type} · ${f.city}, ${f.province} · ${f.distanceKm.toFixed(1)} km</span>
        </div>`,
        { direction: 'top', offset: [0, -14] }
      );

      marker.on('click', () => {
        onSelectFacility(f);
      });

      marker.addTo(layer);
    });
  }, [facilities, selectedFacility]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (routeLineRef.current) {
      routeLineRef.current.remove();
      routeLineRef.current = null;
    }

    if (selectedFacility) {
      routeLineRef.current = L.polyline(
        [
          [userLat, userLng],
          [selectedFacility.lat, selectedFacility.lng],
        ],
        {
          color: '#ff3b5c',
          weight: 3.5,
          dashArray: '10 8',
          opacity: 0.92,
        }
      ).addTo(map);

      const bounds = L.latLngBounds([
        [userLat, userLng],
        [selectedFacility.lat, selectedFacility.lng],
      ]);
      map.flyToBounds(bounds.pad(0.28), { maxZoom: 13, duration: 0.85 });
    }
  }, [selectedFacility, userLat, userLng]);

  const handleViewAllSouthAfrica = () => {
    if (!mapRef.current) return;
    mapRef.current.flyTo([SOUTH_AFRICA_BOUNDS.centerLat, SOUTH_AFRICA_BOUNDS.centerLng], 5.4, {
      duration: 0.9,
    });
  };

  const handleZoomMyArea = () => {
    if (!mapRef.current) return;
    mapRef.current.flyTo([userLat, userLng], 11, { duration: 0.8 });
  };

  return (
    <div className="map-card-wrapper">
      <div className="map-legend-bar">
        <div className="legend-items">
          <span className="legend-item">
            <span className="legend-swatch sw-pub-hosp">H</span> Public Hospital
          </span>
          <span className="legend-item">
            <span className="legend-swatch sw-pub-clinic">C</span> Public Clinic (Free)
          </span>
          <span className="legend-item">
            <span className="legend-swatch sw-priv-hosp">H</span> Private Hospital
          </span>
          <span className="legend-item">
            <span className="legend-swatch sw-priv-clinic">C</span> Private Clinic
          </span>
        </div>
        <div className="map-bar-right">
          <button type="button" className="map-theme-toggle" onClick={handleZoomMyArea}>
            My Area
          </button>
          <button type="button" className="map-theme-toggle" onClick={handleViewAllSouthAfrica}>
            All SA Map
          </button>
          <button
            type="button"
            className="map-theme-toggle"
            onClick={() => setDarkMapMode((v) => !v)}
          >
            {darkMapMode ? 'Daylight Streets' : 'Dark Radar'}
          </button>
        </div>
      </div>
      <div
        ref={containerRef}
        className={`gauteng-leaflet-canvas ${darkMapMode ? 'map-dark-filter' : ''}`}
      />
    </div>
  );
};
