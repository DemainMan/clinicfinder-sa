import React, { useEffect, useState } from 'react';
import {
  Award,
  BadgeCheck,
  Coffee,
  ExternalLink,
  FileCheck2,
  Globe,
  HeartHandshake,
  Lock,
  MapPin,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Video,
  X,
} from 'lucide-react';
import { buildAffiliateUrl, MONETIZATION_CONFIG } from '../config/monetization';
import { SA_AREAS, SA_PROVINCES, SouthAfricaAreaPreset, SouthAfricaProvince } from '../data/southAfricaFacilities';
import { TriageCategory } from '../data/gautengFacilities';

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

/**
 * MODULE 2: Emergency-Safe Google AdSense Slot (Automatically hides during Trauma / Cardiac emergencies)
 */
export const EmergencySafeAdBanner: React.FC<{
  activeTriage: TriageCategory | null;
  currentProvince: SouthAfricaProvince;
  onOpenClaimPractice: () => void;
}> = ({ activeTriage, currentProvince, onOpenClaimPractice }) => {
  const isEmergencyMode =
    activeTriage === 'trauma_emergency' || activeTriage === 'cardiac_stroke';

  const hasLiveAdSense =
    Boolean(MONETIZATION_CONFIG.adsensePublisherId) &&
    Boolean(MONETIZATION_CONFIG.adsenseBannerSlotId);

  useEffect(() => {
    if (!hasLiveAdSense || isEmergencyMode) return;

    const existingScript = document.querySelector(
      `script[src*="adsbygoogle.js"]`
    );
    if (!existingScript) {
      const s = document.createElement('script');
      s.async = true;
      s.crossOrigin = 'anonymous';
      s.src = `${MONETIZATION_CONFIG.adsenseScriptUrl}?client=${encodeURIComponent(MONETIZATION_CONFIG.adsensePublisherId)}`;
      document.head.appendChild(s);
    }

    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // AdSense initializes asynchronously
    }
  }, [hasLiveAdSense, isEmergencyMode]);

  // Strict Ethical Guard: Never render ads when user selects Trauma or Chest Pain/Stroke
  if (isEmergencyMode) return null;

  return (
    <section className="safe-ad-slot-shell" aria-label="Sponsored Healthcare Partner">
      <div className="safe-ad-label-row">
        <span className="sponsored-micro-tag">SPONSORED HEALTHCARE PARTNER · EMERGENCY-SAFE SLOT</span>
        <span className="sponsored-micro-note">100% of proceeds keep ClinicFinder SA free across all 9 provinces</span>
      </div>

      {hasLiveAdSense ? (
        <div className="adsense-live-container">
          <ins
            className="adsbygoogle"
            style={{ display: 'block' }}
            data-ad-client={MONETIZATION_CONFIG.adsensePublisherId}
            data-ad-slot={MONETIZATION_CONFIG.adsenseBannerSlotId}
            data-ad-format="auto"
            data-full-width-responsive="true"
          />
        </div>
      ) : (
        /* Smart Self-Monetizing House Banner whenever AdSense ID is not yet pasted */
        <div className="house-partner-banner">
          <div className="house-partner-left">
            <div className="house-partner-icon">
              <BadgeCheck size={24} />
            </div>
            <div>
              <h4>
                Manage a Private GP, Dental, Optometry, or Day Clinic in {currentProvince}?
              </h4>
              <p>
                Add a <strong>Verified Partner Badge</strong>, live triage wait times &amp; <strong>1-Tap WhatsApp Patient Booking</strong> for{' '}
                <strong>R{MONETIZATION_CONFIG.practiceMonthlyPriceZar}/month</strong> (HPCSA-compliant flat SaaS fee · never alters emergency GPS ranking).
              </p>
            </div>
          </div>
          <button type="button" className="btn-emergency-primary" onClick={onOpenClaimPractice}>
            <Award size={16} />
            <span>Verify Practice (R{MONETIZATION_CONFIG.practiceMonthlyPriceZar}/mo)</span>
          </button>
        </div>
      )}
    </section>
  );
};

/**
 * MODULE 3: SA Medical Aid, Primary Care Plan, Gap Cover & Telehealth Companion Strip
 */
export const NonEmergencyPartnerCards: React.FC<{
  activeTriage: TriageCategory | null;
  currentProvince: SouthAfricaProvince;
  onOpenClaimPractice: () => void;
}> = ({ activeTriage, currentProvince, onOpenClaimPractice }) => {
  const isEmergencyMode =
    activeTriage === 'trauma_emergency' || activeTriage === 'cardiac_stroke';

  if (isEmergencyMode) return null;

  const medAidLink = buildAffiliateUrl(MONETIZATION_CONFIG.medicalAidQuoteAffiliateUrl, {
    utm_source: 'clinicfinder_sa',
    utm_medium: 'partner_strip',
    province: currentProvince,
  });

  const gapLink = buildAffiliateUrl(MONETIZATION_CONFIG.gapCoverAffiliateUrl, {
    utm_source: 'clinicfinder_sa',
    utm_medium: 'gap_card',
    province: currentProvince,
  });

  const telehealthLink = buildAffiliateUrl(MONETIZATION_CONFIG.telehealthPartnerUrl, {
    utm_source: 'clinicfinder_sa',
    province: currentProvince,
  });

  return (
    <section className="partner-solutions-grid" aria-label="Healthcare Coverage & Virtual Care Options">
      {/* Card 1: Affordable SA Medical Aid / Primary Health Plans */}
      <div className="partner-solution-card">
        <div className="ps-top">
          <span className="ps-tag">SA MEDICAL AID &amp; PRIMARY PLANS</span>
          <ShieldCheck size={17} className="text-ruby" />
        </div>
        <h3>Want 15-Min Private Hospital &amp; GP Access?</h3>
        <p>
          Compare affordable South African Primary Health Plans (from ~R299/pm), Hospital Plans &amp; Gap Cover quotes in 2 minutes.
        </p>
        <div className="ps-btn-row">
          <a
            href={medAidLink}
            target="_blank"
            rel="noopener noreferrer sponsored"
            className="btn-maroon-glass full-w"
          >
            <span>Compare Free SA Quotes</span>
            <ExternalLink size={13} />
          </a>
          <a
            href={gapLink}
            target="_blank"
            rel="noopener noreferrer sponsored"
            className="ps-secondary-link"
          >
            Gap Cover
          </a>
        </div>
      </div>

      {/* Card 2: Online SA Telehealth Doctor (Skip Queue for Flu/Scripts/Sick Notes) */}
      <div className="partner-solution-card">
        <div className="ps-top">
          <span className="ps-tag">ONLINE SA DOCTOR · 5 MIN CONSULT</span>
          <Video size={17} className="text-ruby" />
        </div>
        <h3>Need a GP Consult, Repeat Script or Sick Note?</h3>
        <p>
          Skip traffic and waiting rooms — speak to a registered South African doctor via video from your phone anywhere in {currentProvince}.
        </p>
        <div className="ps-btn-row">
          <a
            href={telehealthLink}
            target="_blank"
            rel="noopener noreferrer sponsored"
            className="btn-maroon-glass full-w"
          >
            <Stethoscope size={15} />
            <span>Consult SA Doctor Online</span>
            <ExternalLink size={13} />
          </a>
        </div>
      </div>

      {/* Card 3: Self-Serve Practice SaaS + Supporter Tip Jar */}
      <div className="partner-solution-card">
        <div className="ps-top">
          <span className="ps-tag">CLINIC PORTAL &amp; COMMUNITY SUPPORT</span>
          <HeartHandshake size={17} className="text-ruby" />
        </div>
        <h3>Keep ClinicFinder SA 100% Free Forever</h3>
        <p>
          Private clinics fund free public access via our Verified Booking Portal, or citizens can chip in R{MONETIZATION_CONFIG.suggestedTipZar} via Paystack SA.
        </p>
        <div className="ps-btn-row">
          <button type="button" className="btn-siren-outline full-w" onClick={onOpenClaimPractice}>
            <BadgeCheck size={15} />
            <span>List / Verify Clinic</span>
          </button>
          <a
            href={MONETIZATION_CONFIG.paystackSupporterTipUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ps-tip-pill"
            title="Support via Paystack SA (Card / Instant EFT / Apple Pay)"
          >
            <Coffee size={14} /> Tip R{MONETIZATION_CONFIG.suggestedTipZar}
          </a>
        </div>
      </div>
    </section>
  );
};

/**
 * MODULE 1 (UI Part): Crawlable Programmatic SEO Directory for All 9 Provinces & 42 SA Cities
 */
export const NationalSeoDirectory: React.FC<{
  onSelectSaArea: (area: SouthAfricaAreaPreset) => void;
}> = ({ onSelectSaArea }) => {
  const [expanded, setExpanded] = useState<boolean>(false);

  return (
    <section className="seo-directory-shell" aria-label="South Africa Provincial Healthcare Directory">
      <div className="seo-dir-header">
        <div>
          <h2 className="seo-dir-title">
            <Globe size={18} className="text-ruby" /> Nationwide South Africa Healthcare Directory (All 9 Provinces · 42 Hubs)
          </h2>
          <p className="seo-dir-sub">
            Direct regional index for instant Public &amp; Private Hospital and Clinic lookup across South Africa
          </p>
        </div>
        <button
          type="button"
          className="nav-pill-btn"
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? 'Collapse City Links' : 'Show All 42 SA Cities'}
        </button>
      </div>

      <div className={`seo-provinces-grid ${expanded ? 'seo-expanded' : 'seo-compact'}`}>
        {SA_PROVINCES.map((prov) => {
          const areas = SA_AREAS.filter((a) => a.province === prov);
          return (
            <div key={prov} className="seo-prov-col">
              <h4>{prov}</h4>
              <div className="seo-city-links">
                {areas.map((area) => (
                  <a
                    key={area.id}
                    href={`/?area=${area.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectSaArea(area);
                      window.history.replaceState(null, '', `/?area=${area.id}`);
                      window.scrollTo({ top: 380, behavior: 'smooth' });
                    }}
                    className="seo-city-anchor"
                  >
                    <MapPin size={11} /> Hospitals &amp; Clinics in {area.name}
                  </a>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

/**
 * MODULE 4A: Self-Serve "Verify & Feature Practice (R499/mo)" Paystack Automated Checkout Modal
 */
export const ClaimPracticeModal: React.FC<{
  open: boolean;
  prefilledFacilityName?: string;
  onClose: () => void;
}> = ({ open, prefilledFacilityName, onClose }) => {
  const [practiceName, setPracticeName] = useState(prefilledFacilityName || '');
  const [practiceNo, setPracticeNo] = useState('');
  const [whatsappNo, setWhatsappNo] = useState('');
  const [email, setEmail] = useState('');

  useEffect(() => {
    if (prefilledFacilityName) setPracticeName(prefilledFacilityName);
  }, [prefilledFacilityName]);

  if (!open) return null;

  const handleProceedPaystack = (e: React.FormEvent) => {
    e.preventDefault();
    const checkoutUrl = buildAffiliateUrl(MONETIZATION_CONFIG.paystackPracticePlanUrl, {
      practice: practiceName,
      bhf_hpcsa: practiceNo,
      whatsapp: whatsappNo,
      email,
    });
    window.open(checkoutUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="center-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <span className="free-forever-pill">SELF-SERVE PRACTICE SAAS · HPCSA COMPLIANT</span>
            <h2>Verify &amp; Upgrade Your Healthcare Practice</h2>
          </div>
          <button type="button" className="icon-circle-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <p className="modal-desc">
          Flat technology subscription (<strong>R{MONETIZATION_CONFIG.practiceMonthlyPriceZar}/month via Paystack SA</strong> — zero per-patient commissions, cancel anytime). Unlocks:
        </p>

        <ul className="upgrade-perks-list">
          <li><Sparkles size={14} className="text-ruby" /> <strong>Verified Practice Badge</strong> + Accepted Medical Aid Schemes list</li>
          <li><Sparkles size={14} className="text-ruby" /> <strong>1-Tap WhatsApp &amp; Online Booking Button</strong> on your facility profile</li>
          <li><Sparkles size={14} className="text-ruby" /> <strong>Live Reception Wait-Time Updater</strong> (helps patients pick shorter queues)</li>
        </ul>

        <form className="claim-form" onSubmit={handleProceedPaystack}>
          <div className="form-field">
            <label>Clinic / GP / Dental / Hospital Name *</label>
            <input
              type="text"
              required
              value={practiceName}
              onChange={(e) => setPracticeName(e.target.value)}
              placeholder="e.g. Medicross Sandton / Dr Mokoena Family Practice"
            />
          </div>
          <div className="form-row-2">
            <div className="form-field">
              <label>BHF / HPCSA Practice Number *</label>
              <input
                type="text"
                required
                value={practiceNo}
                onChange={(e) => setPracticeNo(e.target.value)}
                placeholder="e.g. PR-0123456"
              />
            </div>
            <div className="form-field">
              <label>Reception WhatsApp / Booking Phone *</label>
              <input
                type="tel"
                required
                value={whatsappNo}
                onChange={(e) => setWhatsappNo(e.target.value)}
                placeholder="e.g. 082 555 0199"
              />
            </div>
          </div>
          <div className="form-field">
            <label>Practice Manager Billing Email *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="accounts@yourpractice.co.za"
            />
          </div>

          <button type="submit" className="btn-emergency-primary full-w">
            <Lock size={16} />
            <span>Activate via Paystack SA (R{MONETIZATION_CONFIG.practiceMonthlyPriceZar}/month)</span>
          </button>
        </form>
      </div>
    </div>
  );
};

/**
 * MODULE 4B: POPIA Privacy, Medical Triage & AdSense/Affiliate Disclosure Modal
 * (Essential so Google AdSense, OfferForge, Play Store & App Store approve your app!)
 */
export const LegalComplianceModal: React.FC<{
  open: boolean;
  onClose: () => void;
}> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="center-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div className="modal-title-row">
            <FileCheck2 size={20} className="text-ruby" />
            <h2>POPIA Privacy, Medical Disclaimer &amp; Partner Disclosure</h2>
          </div>
          <button type="button" className="icon-circle-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="legal-sections">
          <div>
            <h4>1. Emergency Medical Disclaimer</h4>
            <p>
              ClinicFinder SA is an informational healthcare facility directory and GPS distance calculator — it does not provide medical diagnosis or clinical advice. In any life-threatening emergency, dial <strong>112</strong> or <strong>10177</strong> immediately. Drive times and triage wait estimates are indicative.
            </p>
          </div>
          <div>
            <h4>2. South Africa POPIA Privacy Notice (Zero Personal Data Stored)</h4>
            <p>
              In compliance with the <strong>Protection of Personal Information Act (POPIA, Act 4 of 2013)</strong>, your GPS coordinates and triage selections are processed <strong>strictly locally on your device</strong> to calculate distance to South African facilities. We do not store, track, or sell your personal location history or health queries.
            </p>
          </div>
          <div>
            <h4>3. HPCSA Ethical Integrity &amp; Partner Disclosure</h4>
            <p>
              Patient access across iOS, Android, and Web is <strong>100% free forever</strong>. To sustain hosting and data updates without charging patients, non-emergency screens may display clearly labeled sponsored ads (Google AdSense/AdMob), optional medical-aid/telehealth partner links (which may earn a referral fee at zero cost to you), and flat-rate Verified Practice SaaS tools. Paid partnerships <strong>never</strong> alter mathematical GPS distance rankings or emergency routing.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
