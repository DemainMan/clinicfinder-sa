import { MONETIZATION_CONFIG } from '../config/monetization';
import { EnrichedFacility } from '../components/GautengHealthcareMap';
import { SouthAfricaAreaPreset } from '../data/southAfricaFacilities';

/**
 * Dynamically updates <title>, <meta name="description">, <link rel="canonical">,
 * and injects Schema.org MedicalClinic / Hospital JSON-LD structured data so Google
 * indexes every South African city, province, hospital, and clinic cleanly.
 */
export function syncProgrammaticSeo(options: {
  locationLabel: string;
  nearestArea: SouthAfricaAreaPreset;
  selectedFacility: EnrichedFacility | null;
  topNearbyFacilities: EnrichedFacility[];
}) {
  const { locationLabel, nearestArea, selectedFacility, topNearbyFacilities } = options;

  const title = selectedFacility
    ? `${selectedFacility.name} (${selectedFacility.sector} ${selectedFacility.type}) — ${selectedFacility.city}, ${selectedFacility.province} | ${MONETIZATION_CONFIG.brandName}`
    : `Closest Public & Private Hospitals and Clinics in ${nearestArea.name}, ${nearestArea.province} | ${MONETIZATION_CONFIG.brandName}`;

  const description = selectedFacility
    ? `Find GPS directions, phone (${selectedFacility.phone}), hours (${selectedFacility.openHours}), and clinical services for ${selectedFacility.name} in ${selectedFacility.city}, ${selectedFacility.province}, South Africa.`
    : `Locate 24/7 emergency hospitals, 100% free government clinics, and private day clinics near ${locationLabel} (${nearestArea.province}). Free GPS routing across all 9 South African provinces.`;

  document.title = title;

  let metaDesc = document.querySelector('meta[name="description"]');
  if (!metaDesc) {
    metaDesc = document.createElement('meta');
    metaDesc.setAttribute('name', 'description');
    document.head.appendChild(metaDesc);
  }
  metaDesc.setAttribute('content', description);

  // Inject or update JSON-LD Structured Data
  const scriptId = 'clinicfinder-sa-jsonld';
  let scriptEl = document.getElementById(scriptId) as HTMLScriptElement | null;
  if (!scriptEl) {
    scriptEl = document.createElement('script');
    scriptEl.id = scriptId;
    scriptEl.type = 'application/ld+json';
    document.head.appendChild(scriptEl);
  }

  const itemListElements = topNearbyFacilities.slice(0, 10).map((f, idx) => ({
    '@type': 'ListItem',
    position: idx + 1,
    item: {
      '@type': f.type === 'Hospital' ? 'Hospital' : 'MedicalClinic',
      name: f.name,
      telephone: f.phone,
      isAcceptingNewPatients: true,
      openingHours: f.openHours,
      address: {
        '@type': 'PostalAddress',
        streetAddress: f.address,
        addressLocality: f.city,
        addressRegion: f.province,
        addressCountry: 'ZA',
      },
      geo: {
        '@type': 'GeoCoordinates',
        latitude: f.lat,
        longitude: f.lng,
      },
    },
  }));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        name: MONETIZATION_CONFIG.brandName,
        url: MONETIZATION_CONFIG.siteDomain,
        applicationCategory: 'HealthApplication',
        operatingSystem: 'Web, Android, iOS',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'ZAR',
        },
        areaServed: {
          '@type': 'Country',
          name: 'South Africa',
        },
      },
      {
        '@type': 'ItemList',
        name: `Closest Hospitals and Clinics near ${nearestArea.name}, ${nearestArea.province}`,
        numberOfItems: itemListElements.length,
        itemListElement: itemListElements,
      },
    ],
  };

  scriptEl.textContent = JSON.stringify(jsonLd);
}
