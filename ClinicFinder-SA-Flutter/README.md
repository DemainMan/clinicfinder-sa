# ClinicFinder SA · Gauteng Healthcare & Emergency GPS Locator (v2.0)

**100% Free Forever · Built for iOS, Android, and Web**  
*Dark Red & Maroon Interactive Emergency UI · Public & Private Hospitals + Clinics across Gauteng*

---

## Overview

`ClinicFinder SA` (`clinicfinder_sa`) is a free, zero-paywall emergency and primary healthcare locator engineered specifically for residents across **Gauteng, South Africa** (**City of Ekurhuleni / Benoni**, **City of Johannesburg**, **City of Tshwane / Pretoria**, **West Rand**, and **Sedibeng / Vaal**).

### Key Capabilities
1. **Both Public & Private Hospitals and Clinics (70+ Verified Gauteng Facilities + Live OpenStreetMap Sync)**:
   - **Public Hospitals**: Chris Hani Baragwanath, Charlotte Maxeke Johannesburg Academic, Steve Biko Academic, Tambo Memorial (Boksburg/Benoni), Far East Rand Hospital, Helen Joseph, Rahima Moosa Mother & Child, Kalafong, Dr George Mukhari, Thelle Mogoerane, Sebokeng, Leratong, Dr Yusuf Dadoo, Bertha Gxowa, Edenvale, Mamelodi, Tembisa, Sebokeng, Kopanong, and more.
   - **Public Clinics & 24h CHCs (100% Free Primary Healthcare)**: Kemston Ave Clinic (Benoni), Daveyton Main CHC, Hillbrow CHC, Chiawelo CHC, Alexandra 8th Ave, Lillian Ngoyi CHC, Laudium CHC, Soshanguve Block JJ CHC, Discoverers CHC, Johan Heyns CHC, and more.
   - **Private Hospitals**: Life The Glynnwood (Benoni), Netcare Linmed (Rynfield, Benoni), Netcare Milpark (Level 1 Trauma), Netcare Sunninghill, Mediclinic Morningside, Mediclinic Sandton, Netcare Linksfield, Life Groenkloof, Mediclinic Kloof, Netcare Unitas, Netcare Waterfall City, Arwyp Medical Centre, Life Robinson, Lenmed Randfontein, Mediclinic Vereeniging, and more.
   - **Private Clinics & Day Hospitals**: Medicross Benoni, Intercare Fourways, Medicross Sandton, Intercare Irene, Medicross Silverton, Cure Day Clinics Midstream, Dis-Chem / Unjani clinics, and more.
2. **Accurate Gauteng GPS Coordinates & Turn-by-Turn Routing**:
   - Real-time on-device GPS lock (`geolocator` on iOS/Android + HTML5 Geolocation on Web) strictly calibrated to Gauteng (`-26.92..-25.10`, `27.15..29.10`), Haversine distance, Gauteng road ETA, and 1-tap routing via Google Maps & Apple Maps.
3. **Interactive Dark Red & Maroon 21st-Century Motion Frontend**:
   - Features an interactive **3D parallax-tilt welcoming ambulance & South African emergency workers graphic** (`assets/images/hero-emergency-welcome.jpg`) with animated flashing roof beacons, interactive hotspots on the crew/ambulance/skyline, and a real-time 60fps ECG vital-signs waveform.
4. **100% Free Across All 3 Platforms (iOS, Android & Web)**:
   - Uses 100% free open-source OpenStreetMap/Carto tiles and Overpass API — **zero Google Maps billing keys, zero Firebase paywalls, zero subscriptions, MIT licensed**.
   - Installable immediately for free on **iOS** (*Safari → Add to Home Screen* or native Flutter iOS build), **Android** (*1-tap PWA install* or free signed `.apk` via F-Droid / GitHub Releases), and **Web** (any desktop or mobile browser, offline-capable).

---

## Project Structure

- `/home/user/ClinicFinder-SA-Flutter/clinicfinder_sa/` — Full cross-platform **Flutter** codebase (`lib/`, `android/`, `ios/`, `web/`, `assets/`, `pubspec.yaml`) + automated free GitHub Actions workflow (`.github/workflows/free_ios_android_web_release.yml`).
- `/home/user/gauteng-health-web/` — High-speed **Web & Installable iOS/Android PWA** live deployment (`Vite + React + TypeScript + Leaflet`).

---

## Quick Build Commands (100% Free)

### Flutter (iOS, Android & Web)
```bash
cd ClinicFinder-SA-Flutter/clinicfinder_sa
flutter pub get

# Android (Free standalone APK)
flutter build apk --release

# iOS (Xcode / Sideload / App Store)
flutter build ios --release

# Web PWA
flutter build web --release
```

### Web / PWA Instant Server
```bash
cd gauteng-health-web
npm install
npm run dev
```
