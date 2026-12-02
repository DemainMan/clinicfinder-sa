import { ENV } from './env';

/**
 * ============================================================================
 * CLINICFINDER SA — CENTRAL PASSIVE MONETIZATION & SEO CONFIGURATION
 * ============================================================================
 * All URLs and Publisher IDs are loaded dynamically from environment variables
 * (`import.meta.env.VITE_*` via `src/config/env.ts` — see `.env.example`).
 */

export const MONETIZATION_CONFIG = {
  siteDomain: ENV.appBaseUrl,
  brandName: 'ClinicFinder SA',
  contactEmail: ENV.osmContactEmail,

  // Google AdSense (set VITE_ADSENSE_PUBLISHER_ID & VITE_ADSENSE_BANNER_SLOT_ID in .env)
  adsenseScriptUrl: ENV.adsenseScriptUrl,
  adsensePublisherId: ENV.adsensePublisherId,
  adsenseBannerSlotId: ENV.adsenseBannerSlotId,

  // SA Medical Aid, Primary Care & Gap Cover Affiliate Endpoints
  medicalAidQuoteAffiliateUrl: ENV.affiliateMedicalAidUrl,
  gapCoverAffiliateUrl: ENV.affiliateGapCoverUrl,
  telehealthPartnerUrl: ENV.telehealthPartnerUrl,
  uberClientId: ENV.uberClientId,

  // Paystack South Africa Self-Serve Practice SaaS & Supporter Tip Jar
  paystackPracticePlanUrl: ENV.paystackPracticePlanUrl,
  practiceMonthlyPriceZar: 499,
  paystackSupporterTipUrl: ENV.paystackSupporterTipUrl,
  suggestedTipZar: 25,
};

export function buildAffiliateUrl(
  baseUrl: string,
  params: Record<string, string | undefined>
): string {
  try {
    const url = new URL(baseUrl);
    Object.entries(params).forEach(([k, v]) => {
      if (v) url.searchParams.set(k, v);
    });
    return url.toString();
  } catch {
    return baseUrl;
  }
}

export function buildUberClinicLink(
  destLat: number,
  destLng: number,
  facilityName: string,
  address: string
): string {
  const base = new URL(ENV.uberUniversalBaseUrl);
  base.searchParams.set('action', 'setPickup');
  base.searchParams.set('pickup', 'my_location');
  base.searchParams.set('dropoff[latitude]', destLat.toFixed(5));
  base.searchParams.set('dropoff[longitude]', destLng.toFixed(5));
  base.searchParams.set('dropoff[nickname]', facilityName);
  base.searchParams.set('dropoff[formatted_address]', address);
  if (MONETIZATION_CONFIG.uberClientId) {
    base.searchParams.set('client_id', MONETIZATION_CONFIG.uberClientId);
  }
  return base.toString();
}
