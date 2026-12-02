/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_BASE_URL?: string;
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_WS_BASE_URL?: string;
  readonly VITE_CORS_ALLOWED_ORIGINS?: string;
  readonly VITE_OSM_TILE_URL?: string;
  readonly VITE_OSM_NOMINATIM_URL?: string;
  readonly VITE_OSM_OVERPASS_PRIMARY_URL?: string;
  readonly VITE_OSM_OVERPASS_FALLBACK_URL?: string;
  readonly VITE_APP_USER_AGENT?: string;
  readonly VITE_OSM_CONTACT_EMAIL?: string;
  readonly VITE_GOOGLE_MAPS_DIR_URL?: string;
  readonly VITE_APPLE_MAPS_DIR_URL?: string;
  readonly VITE_UBER_UNIVERSAL_URL?: string;
  readonly VITE_UBER_CLIENT_ID?: string;
  readonly VITE_ADSENSE_SCRIPT_URL?: string;
  readonly VITE_ADSENSE_PUBLISHER_ID?: string;
  readonly VITE_ADSENSE_BANNER_SLOT_ID?: string;
  readonly VITE_AFFILIATE_MEDICAL_AID_URL?: string;
  readonly VITE_AFFILIATE_GAP_COVER_URL?: string;
  readonly VITE_TELEHEALTH_PARTNER_URL?: string;
  readonly VITE_PAYSTACK_PRACTICE_PLAN_URL?: string;
  readonly VITE_PAYSTACK_SUPPORTER_TIP_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv & {
    readonly DEV: boolean;
    readonly PROD: boolean;
    readonly MODE: string;
  };
}
