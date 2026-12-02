import {
  FacilityType,
  GAUTENG_FACILITIES,
  HealthcareFacility,
  HealthcareSector,
  TriageCategory,
} from './gautengFacilities';

export type SouthAfricaProvince =
  | 'Gauteng'
  | 'Western Cape'
  | 'KwaZulu-Natal'
  | 'Eastern Cape'
  | 'Free State'
  | 'Limpopo'
  | 'Mpumalanga'
  | 'North West'
  | 'Northern Cape';

export const SA_PROVINCES: SouthAfricaProvince[] = [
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

export interface NationalFacility extends Omit<HealthcareFacility, 'region'> {
  province: SouthAfricaProvince;
  region: string; // Metro, District, or Corridor across South Africa
}

export interface SouthAfricaAreaPreset {
  id: string;
  name: string;
  province: SouthAfricaProvince;
  district: string;
  lat: number;
  lng: number;
  keywords?: string[];
}

// Official Republic of South Africa Bounding Box
export const SOUTH_AFRICA_BOUNDS = {
  south: -34.90,
  west: 16.40,
  north: -22.10,
  east: 33.00,
  centerLat: -28.65,
  centerLng: 24.80,
};

// Nationwide South African Cities, Townships, Suburbs & Hubs (All 9 Provinces)
export const SA_AREAS: SouthAfricaAreaPreset[] = [
  // GAUTENG
  { id: 'gp-benoni', name: 'Benoni · Ekurhuleni', province: 'Gauteng', district: 'Ekurhuleni', lat: -26.1885, lng: 28.3208, keywords: ['east rand', 'rynfield', 'daveyton', 'boksburg'] },
  { id: 'gp-jhb', name: 'Johannesburg Central', province: 'Gauteng', district: 'Johannesburg', lat: -26.2041, lng: 28.0473, keywords: ['joburg', 'jozi', 'parktown', 'hillbrow', 'braamfontein'] },
  { id: 'gp-sandton', name: 'Sandton · Rosebank', province: 'Gauteng', district: 'Johannesburg', lat: -26.1076, lng: 28.0567, keywords: ['fourways', 'morningside', 'alexandra', 'randburg'] },
  { id: 'gp-soweto', name: 'Soweto · Diepkloof', province: 'Gauteng', district: 'Johannesburg', lat: -26.2678, lng: 27.8585, keywords: ['baragwanath', 'orlando', 'chiawelo', 'dobsonville', 'lenasia'] },
  { id: 'gp-pretoria', name: 'Pretoria · Tshwane', province: 'Gauteng', district: 'Tshwane (Pretoria)', lat: -25.7479, lng: 28.2293, keywords: ['hatfield', 'mamelodi', 'atteridgeville', 'soshanguve', 'centurion'] },
  { id: 'gp-midrand', name: 'Midrand · Waterfall', province: 'Gauteng', district: 'Johannesburg', lat: -25.9992, lng: 28.1263, keywords: ['tembisa', 'ivory park', 'kyalami'] },
  { id: 'gp-krugersdorp', name: 'Krugersdorp · West Rand', province: 'Gauteng', district: 'West Rand', lat: -26.1014, lng: 27.7694, keywords: ['roodepoort', 'randfontein', 'kagiso'] },
  { id: 'gp-vereeniging', name: 'Vereeniging · Vanderbijlpark', province: 'Gauteng', district: 'Sedibeng (Vaal)', lat: -26.6731, lng: 27.9261, keywords: ['sebokeng', 'vaal', 'meyerton'] },

  // WESTERN CAPE
  { id: 'wc-cpt', name: 'Cape Town City Bowl', province: 'Western Cape', district: 'City of Cape Town', lat: -33.9249, lng: 18.4241, keywords: ['observatory', 'sea point', 'green point', 'rondebosch', 'wynberg'] },
  { id: 'wc-bellville', name: 'Bellville · Tygerberg', province: 'Western Cape', district: 'City of Cape Town', lat: -33.9000, lng: 18.6300, keywords: ['parow', 'durbanville', 'goodwood', 'brackenfell'] },
  { id: 'wc-khayelitsha', name: 'Khayelitsha · Mitchells Plain', province: 'Western Cape', district: 'Cape Flats', lat: -34.0381, lng: 18.6758, keywords: ['gugulethu', 'nyanga', 'hanover park', 'philippi'] },
  { id: 'wc-somerset', name: 'Somerset West · Stellenbosch', province: 'Western Cape', district: 'Cape Winelands', lat: -34.0757, lng: 18.8433, keywords: ['strand', 'paarl', 'franschhoek', 'winelands'] },
  { id: 'wc-george', name: 'George · Garden Route', province: 'Western Cape', district: 'Garden Route', lat: -33.9630, lng: 22.4617, keywords: ['knysna', 'mossel bay', 'oudtshoorn', 'plettenberg'] },
  { id: 'wc-worcester', name: 'Worcester · Breede Valley', province: 'Western Cape', district: 'Cape Winelands', lat: -33.6465, lng: 19.4485, keywords: ['ceres', 'robertson', 'swellendam'] },

  // KWAZULU-NATAL
  { id: 'kzn-durban', name: 'Durban Central · Berea', province: 'KwaZulu-Natal', district: 'eThekwini Metro', lat: -29.8587, lng: 31.0218, keywords: ['ethekwini', 'umbilo', 'cato manor', 'pinetown', 'westville'] },
  { id: 'kzn-umhlanga', name: 'uMhlanga · Phoenix · KwaMashu', province: 'KwaZulu-Natal', district: 'eThekwini North', lat: -29.7257, lng: 31.0666, keywords: ['gateway', 'ballito', 'verulam', 'inanda', 'tongaat'] },
  { id: 'kzn-umlazi', name: 'Umlazi · Chatsworth · Amanzimtoti', province: 'KwaZulu-Natal', district: 'eThekwini South', lat: -29.9675, lng: 30.8920, keywords: ['isipingo', 'wentworth', 'rk khan'] },
  { id: 'kzn-pmb', name: 'Pietermaritzburg · uMgungundlovu', province: 'KwaZulu-Natal', district: 'uMgungundlovu', lat: -29.6006, lng: 30.3794, keywords: ['edendale', 'howick', 'hilton', 'imbalenhle'] },
  { id: 'kzn-richardsbay', name: 'Richards Bay · Empangeni', province: 'KwaZulu-Natal', district: 'King Cetshwayo', lat: -28.7807, lng: 32.0383, keywords: ['ngwelezana', 'esikhawini', 'ulundi', 'zululand'] },
  { id: 'kzn-newcastle', name: 'Newcastle · Ladysmith', province: 'KwaZulu-Natal', district: 'Amajuba', lat: -27.7580, lng: 29.9318, keywords: ['madadeni', 'osizweni', 'dundee'] },
  { id: 'kzn-portshepstone', name: 'Port Shepstone · Margate', province: 'KwaZulu-Natal', district: 'Ugu South Coast', lat: -30.7414, lng: 30.4550, keywords: ['south coast', 'uvongo', 'scottburgh'] },

  // EASTERN CAPE
  { id: 'ec-gqeberha', name: 'Gqeberha (Port Elizabeth)', province: 'Eastern Cape', district: 'Nelson Mandela Bay', lat: -33.9608, lng: 25.6022, keywords: ['pe', 'port elizabeth', 'kariega', 'uitenage', 'motherwell', 'korsten', 'zwide'] },
  { id: 'ec-eastlondon', name: 'East London · Mdantsane', province: 'Eastern Cape', district: 'Buffalo City', lat: -33.0153, lng: 27.9116, keywords: ['buffalo city', 'qonce', 'king williams town', 'beacon bay', 'gonubie'] },
  { id: 'ec-mthatha', name: 'Mthatha · OR Tambo District', province: 'Eastern Cape', district: 'OR Tambo', lat: -31.5889, lng: 28.7844, keywords: ['umtata', 'butterworth', 'lusikisiki', 'transkei'] },
  { id: 'ec-makhanda', name: 'Makhanda (Grahamstown) · Komani', province: 'Eastern Cape', district: 'Sarah Baartman / Chris Hani', lat: -33.3102, lng: 26.5256, keywords: ['grahamstown', 'queenstown', 'komani', 'port alfred', 'graaff-reinet'] },

  // FREE STATE
  { id: 'fs-bloem', name: 'Bloemfontein · Mangaung', province: 'Free State', district: 'Mangaung Metro', lat: -29.0852, lng: 26.1596, keywords: ['botshabelo', 'thaba nchu', 'universitas', 'batho'] },
  { id: 'fs-welkom', name: 'Welkom · Kroonstad', province: 'Free State', district: 'Lejweleputswa', lat: -27.9774, lng: 26.7351, keywords: ['thabong', 'odendaalsrus', 'virginia', 'goldfields'] },
  { id: 'fs-bethlehem', name: 'Bethlehem · Phuthaditjhaba', province: 'Free State', district: 'Thabo Mofutsanyana', lat: -28.2308, lng: 28.3071, keywords: ['qwaqwa', 'harrismith', 'clarens', 'ficksburg'] },
  { id: 'fs-sasolburg', name: 'Sasolburg · Parys', province: 'Free State', district: 'Fezile Dabi', lat: -26.8136, lng: 27.8270, keywords: ['zamdela', 'heilbron'] },

  // LIMPOPO
  { id: 'lp-polokwane', name: 'Polokwane · Mankweng', province: 'Limpopo', district: 'Capricorn', lat: -23.9045, lng: 29.4689, keywords: ['pietersburg', 'seshego', 'turfloop', 'sovenga', 'lebowakgomo'] },
  { id: 'lp-thohoyandou', name: 'Thohoyandou · Makhado', province: 'Limpopo', district: 'Vhembe', lat: -22.9456, lng: 30.4850, keywords: ['venda', 'louis trichardt', 'giyani', 'musina', 'elim'] },
  { id: 'lp-tzaneen', name: 'Tzaneen · Phalaborwa', province: 'Limpopo', district: 'Mopani', lat: -23.8332, lng: 30.1635, keywords: ['letaba', 'nkowankowa', 'hoedspruit'] },
  { id: 'lp-mokopane', name: 'Mokopane · Bela-Bela · Lephalale', province: 'Limpopo', district: 'Waterberg', lat: -24.1944, lng: 29.0097, keywords: ['potgietersrus', 'warmbaths', 'ellisras', 'modimolle'] },

  // MPUMALANGA
  { id: 'mp-mbombela', name: 'Mbombela (Nelspruit) · White River', province: 'Mpumalanga', district: 'Ehlanzeni', lat: -25.4753, lng: 30.9694, keywords: ['nelspruit', 'kabokweni', 'kanyamazane', 'hazyview', 'barberton', 'bushbuckridge'] },
  { id: 'mp-emalahleni', name: 'eMalahleni (Witbank) · Middelburg', province: 'Mpumalanga', district: 'Nkangala', lat: -25.8728, lng: 29.2553, keywords: ['witbank', 'kwaguqa', 'middelburg', 'kwamhlanga', 'delmas'] },
  { id: 'mp-secunda', name: 'Secunda · Ermelo · Standerton', province: 'Mpumalanga', district: 'Gert Sibande', lat: -26.5159, lng: 29.2020, keywords: ['evander', 'embalenhle', 'bethal', 'piet retief'] },

  // NORTH WEST
  { id: 'nw-rustenburg', name: 'Rustenburg · Brits', province: 'North West', district: 'Bojanala Platinum', lat: -25.6676, lng: 27.2421, keywords: ['phokeng', 'boitekong', 'hartbeespoort', 'sun city'] },
  { id: 'nw-klerksdorp', name: 'Klerksdorp · Potchefstroom', province: 'North West', district: 'Dr Kenneth Kaunda', lat: -26.8521, lng: 26.6667, keywords: ['matlosana', 'jouberton', 'orkney', 'potch', 'ikageng'] },
  { id: 'nw-mahikeng', name: 'Mahikeng (Mafikeng) · Vryburg', province: 'North West', district: 'Ngaka Modiri Molema', lat: -25.8656, lng: 25.6419, keywords: ['mmabatho', 'zeerust', 'lichtenburg'] },

  // NORTHERN CAPE
  { id: 'nc-kimberley', name: 'Kimberley · Galeshewe', province: 'Northern Cape', district: 'Frances Baard', lat: -28.7282, lng: 24.7499, keywords: ['sol plaatje', 'barkly west', 'warrenton'] },
  { id: 'nc-upington', name: 'Upington · Kuruman · Kathu', province: 'Northern Cape', district: 'ZF Mgcawu / John Taolo Gaetsewe', lat: -28.4478, lng: 21.2561, keywords: ['kakamas', 'postmasburg', 'kalahari'] },
  { id: 'nc-springbok', name: 'Springbok · De Aar', province: 'Northern Cape', district: 'Namakwa / Pixley ka Seme', lat: -29.6643, lng: 17.8865, keywords: ['namaqualand', 'calvinia', 'colesberg'] },
];

export const NATIONAL_EMERGENCY_HOTLINES = [
  { name: 'SA National Emergency (All Cell Networks)', number: '112', type: 'Public Free 24/7', note: '100% Free from Vodacom, MTN, Telkom, Cell C & Rain' },
  { name: 'National Public Ambulance & EMS', number: '10177', type: 'Provincial EMS', note: 'Routes automatically to closest Provincial DoH EMS across all 9 provinces' },
  { name: 'SAPS Emergency Police Response', number: '10111', type: 'National Safety', note: 'Armed trauma, road accident scene & emergency escort' },
  { name: 'Netcare 911 Nationwide EMS', number: '082911', display: '082 911', type: 'Private EMS', note: '24/7 Road & Air Ambulance across all 9 provinces' },
  { name: 'ER24 Nationwide Paramedics', number: '084124', display: '084 124', type: 'Private EMS', note: '24/7 Rapid Trauma Response & Inter-Hospital Transfer' },
  { name: 'SADAG 24h Mental Health Crisis Line', number: '0800567567', display: '0800 567 567', type: 'Free Helpline', note: 'Toll-free nationwide psychiatric & suicide emergency support' },
];

// Helper to create verified facilities across the 8 additional SA provinces
function fac(
  id: string,
  name: string,
  province: SouthAfricaProvince,
  region: string,
  city: string,
  sector: HealthcareSector,
  type: FacilityType,
  subType: string,
  address: string,
  lat: number,
  lng: number,
  phone: string,
  emergency24h: boolean,
  services: string[],
  triageTags: TriageCategory[],
  traumaLevel?: string,
  rating = 4.3,
  waitEstimateMins?: number
): NationalFacility {
  const freePrimaryCare = sector === 'Public' && type === 'Clinic';
  return {
    id,
    name,
    province,
    region,
    city,
    sector,
    type,
    subType,
    address,
    lat,
    lng,
    phone,
    emergency24h,
    openHours: emergency24h ? 'Open 24 Hours · 7 Days' : 'Mon–Fri 07:30–16:30 · Sat 08:00–13:00',
    freePrimaryCare,
    medicalAidAccepted: sector === 'Private' || type === 'Hospital',
    costSummary: freePrimaryCare
      ? '100% FREE Public Primary Healthcare (No Fee)'
      : sector === 'Public'
      ? 'Public DoH UPFS Means-Tested Scale (Free for qualifying patients, pensioners & children <6)'
      : type === 'Hospital'
      ? 'All SA Medical Aids Accepted (Discovery, GEMS, Bonitas, Momentum, Bestmed) & Private Tariff'
      : 'Medical Aid GP/Day Network & Affordable Private Walk-In Rates',
    traumaLevel,
    services,
    triageTags,
    rating,
    waitEstimateMins: waitEstimateMins ?? (sector === 'Private' ? 16 : type === 'Clinic' ? 36 : 48),
    source: 'Verified DoH / Network',
  };
}

const OTHER_PROVINCES_FACILITIES: NationalFacility[] = [
  // ==================== WESTERN CAPE ====================
  fac('wc-01', 'Groote Schuur Hospital', 'Western Cape', 'City of Cape Town', 'Observatory, Cape Town', 'Public', 'Hospital', 'Public Central Academic Hospital', 'Main Rd, Observatory, Cape Town, 7925', -33.9411, 18.4629, '021 404 9111', true, ['Level 1 Trauma & Emergency', 'Cardiothoracic & Transplant', 'Neurosurgery', 'ICU', 'Oncology', 'Maternity'], ['trauma_emergency', 'cardiac_stroke', 'maternity_peds', 'mental_specialist'], 'Level 1 Major Trauma & Academic Centre', 4.6, 38),
  fac('wc-02', 'Tygerberg Hospital', 'Western Cape', 'City of Cape Town', 'Parow / Bellville', 'Public', 'Hospital', 'Public Central Tertiary Hospital', 'Francie van Zyl Dr, Parow Valley, Cape Town, 7505', -33.9102, 18.6129, '021 938 4911', true, ['24/7 Adult & Pediatric Trauma', 'Burns Unit', 'Cardiology', 'High-Risk Obstetrics', 'NICU'], ['trauma_emergency', 'cardiac_stroke', 'maternity_peds', 'mental_specialist'], 'Level 1 Tertiary Trauma & Burns Unit', 4.5, 42),
  fac('wc-03', "Red Cross War Memorial Children's Hospital", 'Western Cape', 'City of Cape Town', 'Rondebosch, Cape Town', 'Public', 'Hospital', 'Public Specialist Pediatric Hospital', 'Klipfontein Rd, Rondebosch, Cape Town, 7700', -33.9541, 18.4877, '021 658 5111', true, ['24/7 Pediatric Trauma', 'Pediatric ICU', 'Child Burns & Cardiac Surgery', 'Poison Information'], ['trauma_emergency', 'maternity_peds'], 'National Pediatric Tertiary Trauma Centre', 4.8, 25),
  fac('wc-04', 'New Somerset Hospital', 'Western Cape', 'City of Cape Town', 'Green Point, Cape Town', 'Public', 'Hospital', 'Public Regional Hospital', 'Portswood Rd, Green Point, Cape Town, 8005', -33.9032, 18.4143, '021 402 6911', true, ['24/7 Emergency Casualty', 'Maternity & Neonatal', 'General Surgery', 'Orthopaedics'], ['trauma_emergency', 'maternity_peds', 'primary_chronic'], '24/7 Regional Emergency Unit', 4.3, 40),
  fac('wc-05', 'Khayelitsha District Hospital', 'Western Cape', 'Cape Flats', 'Khayelitsha, Cape Town', 'Public', 'Hospital', 'Public District Hospital', 'Walter Sisulu Rd & Steve Biko Rd, Khayelitsha, 7784', -34.0499, 18.6725, '021 360 4200', true, ['24/7 Trauma & Casualty', 'Maternity Ward', 'Pediatrics', 'Emergency Surgery'], ['trauma_emergency', 'maternity_peds', 'primary_chronic'], '24/7 Cape Flats Emergency Unit', 4.1, 52),
  fac('wc-06', 'Mitchells Plain District Hospital', 'Western Cape', 'Cape Flats', 'Mitchells Plain, Cape Town', 'Public', 'Hospital', 'Public District Hospital', '8 AZ Berman Dr, Lentegeur, Mitchells Plain, 7785', -34.0342, 18.6186, '021 377 4300', true, ['24/7 Emergency Centre', 'Maternity', 'Internal Medicine', 'Psychiatric Triage'], ['trauma_emergency', 'maternity_peds', 'mental_specialist'], undefined, 4.1, 49),
  fac('wc-07', 'George Regional Hospital', 'Western Cape', 'Garden Route', 'George', 'Public', 'Hospital', 'Public Regional Hospital', 'Davidson Rd, Glen Barrie, George, 6529', -33.9539, 22.4547, '044 802 4911', true, ['24/7 Emergency & Trauma', 'ICU', 'Maternity', 'Orthopaedics', 'Oncology'], ['trauma_emergency', 'cardiac_stroke', 'maternity_peds'], 'Garden Route Regional Referral Hospital', 4.5, 34),
  fac('wc-08', 'Paarl Provincial Hospital', 'Western Cape', 'Cape Winelands', 'Paarl', 'Public', 'Hospital', 'Public Regional Hospital', 'Hospital St, Paarl, 7646', -33.7277, 18.9669, '021 860 2500', true, ['24/7 Emergency Unit', 'Maternity & Pediatrics', 'General Surgery', 'High Care'], ['trauma_emergency', 'maternity_peds', 'primary_chronic'], undefined, 4.3, 38),
  fac('wc-09', 'Worcester Regional Hospital', 'Western Cape', 'Cape Winelands', 'Worcester', 'Public', 'Hospital', 'Public Regional Hospital', 'Murray St, Worcester, 6850', -33.6358, 19.4426, '023 348 1100', true, ['24/7 Emergency Casualty', 'Maternity', 'Internal Medicine', 'Surgery'], ['trauma_emergency', 'maternity_peds', 'primary_chronic'], undefined, 4.2, 40),
  fac('wc-10', 'Hanover Park 24-Hour CHC', 'Western Cape', 'Cape Flats', 'Hanover Park, Cape Town', 'Public', 'Clinic', 'Public 24h Community Health Centre', 'Hanover Park Ave, Hanover Park, Cape Town, 7780', -33.9922, 18.5284, '021 692 1240', true, ['24h Emergency Unit', 'Midwife Obstetric Unit (MOU)', 'Chronic Meds', 'Dental'], ['trauma_emergency', 'maternity_peds', 'primary_chronic', 'dental_eye'], undefined, 4.0, 44),
  fac('wc-11', 'Gugulethu Community Health Centre', 'Western Cape', 'Cape Flats', 'Gugulethu, Cape Town', 'Public', 'Clinic', 'Public CHC & Maternity MOU', 'NY 3, Gugulethu, Cape Town, 7750', -33.9825, 18.5678, '021 637 1280', true, ['24h Maternity MOU', 'Primary Healthcare', 'HIV/TB & Chronic Care', 'Child Immunisation'], ['maternity_peds', 'primary_chronic'], undefined, 4.1, 38),
  fac('wc-12', 'Kraaifontein Community Health Centre', 'Western Cape', 'City of Cape Town', 'Kraaifontein, Cape Town', 'Public', 'Clinic', 'Public 24h CHC', '6th Ave & 20th Ave, Kraaifontein, 7570', -33.8469, 18.7172, '021 987 0080', true, ['24h Trauma & Emergency', 'Primary Care', 'Maternity MOU', 'Oral Health'], ['trauma_emergency', 'maternity_peds', 'primary_chronic', 'dental_eye'], undefined, 4.1, 40),
  fac('wc-13', 'Netcare Christiaan Barnard Memorial Hospital', 'Western Cape', 'City of Cape Town', 'Cape Town Foreshore', 'Private', 'Hospital', 'Private Tertiary Hospital', 'DF Malan St & Rua Bartholomeu Dias Plain, Foreshore, Cape Town, 8001', -33.9182, 18.4288, '021 441 0000', true, ['24/7 Level 1 Emergency & Trauma', 'Heart & Lung Transplant', 'Stroke Centre', 'NICU'], ['trauma_emergency', 'cardiac_stroke', 'maternity_peds'], 'Private Level 1 Cardiac & Trauma Centre', 4.7, 14),
  fac('wc-14', 'Mediclinic Panorama', 'Western Cape', 'City of Cape Town', 'Panorama / Parow', 'Private', 'Hospital', 'Private Specialist Hospital', 'Rothschild Blvd, Panorama, Cape Town, 7500', -33.8768, 18.5739, '021 938 2111', true, ['24/7 Emergency Centre', 'Cardiac Cath Lab', 'Neurosciences', 'Maternity & NICU'], ['trauma_emergency', 'cardiac_stroke', 'maternity_peds'], undefined, 4.6, 15),
  fac('wc-15', 'Life Vincent Pallotti Hospital', 'Western Cape', 'City of Cape Town', 'Pinelands, Cape Town', 'Private', 'Hospital', 'Private Acute Hospital', 'Alexandra Rd, Pinelands, Cape Town, 7405', -33.9369, 18.4905, '021 506 5111', true, ['24/7 Emergency Unit', 'Stroke &Neuro Rehab', 'Orthopaedics', 'Oncology', 'Maternity'], ['trauma_emergency', 'cardiac_stroke', 'maternity_peds', 'mental_specialist'], undefined, 4.6, 16),
  fac('wc-16', 'Mediclinic Vergelegen', 'Western Cape', 'Cape Winelands', 'Somerset West', 'Private', 'Hospital', 'Private Acute Hospital', 'Main Rd, Somerset West, 7130', -34.0792, 18.8498, '021 850 9000', true, ['24/7 Emergency Centre', 'Cardiology', 'Maternity', 'Orthopaedics'], ['trauma_emergency', 'cardiac_stroke', 'maternity_peds'], undefined, 4.6, 16),
  fac('wc-17', 'Mediclinic George', 'Western Cape', 'Garden Route', 'George', 'Private', 'Hospital', 'Private Acute Hospital', '2 Gloucester Ave, George Central, George, 6529', -33.9571, 22.4582, '044 803 2000', true, ['24/7 Emergency Unit', 'Cardiology', 'Maternity', 'General Surgery'], ['trauma_emergency', 'cardiac_stroke', 'maternity_peds'], undefined, 4.6, 15),
  fac('wc-18', 'Intercare Tyger Valley Medical & Dental Centre', 'Western Cape', 'City of Cape Town', 'Bellville, Cape Town', 'Private', 'Clinic', 'Private GP, Sub-Acute & Dental Clinic', '43 Old Oak Rd, Tyger Valley, Bellville, 7530', -33.8759, 18.6347, '021 943 3500', false, ['Walk-In GP Consultations', 'Dentistry', 'Radiology', 'Pathology', 'Chronic Wellness'], ['primary_chronic', 'dental_eye'], undefined, 4.5, 14),

  // ==================== KWAZULU-NATAL ====================
  fac('kzn-01', 'Inkosi Albert Luthuli Central Hospital', 'KwaZulu-Natal', 'eThekwini Metro', 'Cato Manor, Durban', 'Public', 'Hospital', 'Public Central Quaternary Hospital', '800 Vusi Mzimela (Bellair) Rd, Cato Manor, Durban, 4091', -29.8732, 30.9557, '031 240 1000', true, ['Level 1 Quaternary Trauma', 'Cardiothoracic Surgery', 'Neurosurgery', 'Burns ICU', 'Oncology'], ['trauma_emergency', 'cardiac_stroke', 'maternity_peds', 'mental_specialist'], 'Level 1 KZN Quaternary Trauma Centre', 4.5, 36),
  fac('kzn-02', 'King Edward VIII Hospital', 'KwaZulu-Natal', 'eThekwini Metro', 'Umbilo, Durban', 'Public', 'Hospital', 'Public Tertiary Teaching Hospital', 'Corner Rick Turner & Sydney Rd, Umbilo, Durban, 4001', -29.8832, 30.9885, '031 360 3111', true, ['24/7 Casualty & Trauma', 'Maternity & Neonatal', 'Internal Medicine', 'Pediatrics'], ['trauma_emergency', 'maternity_peds', 'primary_chronic'], undefined, 4.1, 48),
  fac('kzn-03', 'Addington Hospital', 'KwaZulu-Natal', 'eThekwini Metro', 'South Beach, Durban', 'Public', 'Hospital', 'Public Regional & District Hospital', '16 Erskine Terrace, South Beach, Durban, 4001', -29.8628, 31.0419, '031 327 2000', true, ['24/7 Emergency Casualty', 'Cardiology', 'Maternity', 'Renal Dialysis', 'Dental'], ['trauma_emergency', 'cardiac_stroke', 'maternity_peds', 'dental_eye'], undefined, 4.1, 46),
  fac('kzn-04', 'Prince Mshiyeni Memorial Hospital', 'KwaZulu-Natal', 'eThekwini South', 'Umlazi, Durban', 'Public', 'Hospital', 'Public Regional Hospital', 'Mangosuthu Hwy, Umlazi, 4031', -29.9612, 30.9163, '031 907 8111', true, ['24/7 Trauma & Resuscitation', 'High-Volume Maternity', 'Pediatrics', 'General Surgery'], ['trauma_emergency', 'maternity_peds', 'primary_chronic'], 'South Durban Major Trauma Hub', 4.0, 54),
  fac('kzn-05', 'R.K. Khan Hospital', 'KwaZulu-Natal', 'eThekwini South', 'Chatsworth, Durban', 'Public', 'Hospital', 'Public Regional Hospital', '336 RK Khan Cir, Westcliff, Chatsworth, 4092', -29.9144, 30.8902, '031 459 6000', true, ['24/7 Emergency Unit', 'Coronary Care', 'Maternity', 'Ophthalmology'], ['trauma_emergency', 'cardiac_stroke', 'maternity_peds', 'dental_eye'], undefined, 4.1, 48),
  fac('kzn-06', "Grey's Tertiary Hospital", 'KwaZulu-Natal', 'uMgungundlovu', 'Pietermaritzburg', 'Public', 'Hospital', 'Public Tertiary Hospital', '201 Town Bush Rd, Northern Park, Pietermaritzburg, 3201', -29.5813, 30.3688, '033 897 3000', true, ['24/7 Tertiary Trauma', 'ICU', 'Oncology', 'Neonatal ICU', 'Cardiology'], ['trauma_emergency', 'cardiac_stroke', 'maternity_peds', 'mental_specialist'], 'Midlands Tertiary Trauma Referral', 4.5, 36),
  fac('kzn-07', 'Harry Gwala (Edendale) Regional Hospital', 'KwaZulu-Natal', 'uMgungundlovu', 'Edendale, Pietermaritzburg', 'Public', 'Hospital', 'Public Regional Hospital', 'Main Rd, Edendale, Pietermaritzburg, 3216', -29.6542, 30.3119, '033 395 4911', true, ['24/7 Trauma & Casualty', 'Maternity', 'Orthopaedics', 'Internal Medicine'], ['trauma_emergency', 'maternity_peds', 'primary_chronic'], undefined, 4.1, 48),
  fac('kzn-08', 'Ngwelezana Tertiary Hospital', 'KwaZulu-Natal', 'King Cetshwayo', 'Empangeni / Richards Bay', 'Public', 'Hospital', 'Public Tertiary Hospital', 'Thanduyise Rd, Ngwelezana, Empangeni, 3880', -28.7755, 31.8602, '035 901 7000', true, ['24/7 Emergency & Burns', 'ICU', 'Maternity', 'Pediatrics', 'General Surgery'], ['trauma_emergency', 'maternity_peds', 'primary_chronic'], 'Northern KZN Tertiary Referral', 4.2, 44),
  fac('kzn-09', 'Madadeni Provincial Hospital', 'KwaZulu-Natal', 'Amajuba', 'Newcastle', 'Public', 'Hospital', 'Public Regional Hospital', 'Section 1, Madadeni, Newcastle, 2951', -27.7634, 30.0384, '034 328 8000', true, ['24/7 Emergency Casualty', 'Maternity', 'Mental Health Unit', 'Orthopaedics'], ['trauma_emergency', 'maternity_peds', 'mental_specialist'], undefined, 4.1, 45),
  fac('kzn-10', 'Port Shepstone Regional Hospital', 'KwaZulu-Natal', 'Ugu South Coast', 'Port Shepstone', 'Public', 'Hospital', 'Public Regional Hospital', '7 Bazley St, Port Shepstone, 4240', -30.7429, 30.4561, '039 688 6000', true, ['24/7 Trauma & Emergency', 'Maternity', 'ICU', 'Snakebite & Marine Trauma'], ['trauma_emergency', 'maternity_peds', 'primary_chronic'], undefined, 4.2, 42),
  fac('kzn-11', 'KwaMashu Poly Community Health Centre', 'KwaZulu-Natal', 'eThekwini North', 'KwaMashu, Durban', 'Public', 'Clinic', 'Public 24h Community Health Centre', 'P79 Malandela Rd, KwaMashu, 4360', -29.7492, 30.9776, '031 504 9100', true, ['24h Emergency & Maternity MOU', 'Free Primary Care', 'HIV/TB & Chronic Meds', 'Dental'], ['trauma_emergency', 'maternity_peds', 'primary_chronic', 'dental_eye'], undefined, 4.0, 42),
  fac('kzn-12', 'Phoenix Community Health Centre', 'KwaZulu-Natal', 'eThekwini North', 'Phoenix, Durban', 'Public', 'Clinic', 'Public 24h CHC', 'Brookstone Pl, Whetstone, Phoenix, 4068', -29.7046, 31.0052, '031 538 0800', true, ['24h Emergency & MOU', 'Free Chronic Clinic', 'Child Health', 'Pharmacy'], ['maternity_peds', 'primary_chronic'], undefined, 4.1, 39),
  fac('kzn-13', 'Netcare St Augustine’s Hospital', 'KwaZulu-Natal', 'eThekwini Metro', 'Berea, Durban', 'Private', 'Hospital', 'Private Level 1 Trauma & Cardiac Hospital', '107 JB Marks (Chelmsford) Rd, Berea, Durban, 4001', -29.8602, 30.9927, '031 268 5000', true, ['24/7 Level 1 Trauma', 'Cardiac & Stroke Centre', 'Neurosurgery', 'NICU', 'Renal'], ['trauma_emergency', 'cardiac_stroke', 'maternity_peds'], 'Private Level 1 Trauma & Stroke Unit', 4.6, 15),
  fac('kzn-14', 'Netcare uMhlanga Hospital', 'KwaZulu-Natal', 'eThekwini North', 'uMhlanga Ridge, Durban', 'Private', 'Hospital', 'Private Acute Hospital', '323 Umhlanga Rocks Dr, uMhlanga, 4319', -29.7302, 31.0695, '031 560 5500', true, ['24/7 Emergency Department', 'Maternity & NICU', 'Cardiology', 'Pediatrics'], ['trauma_emergency', 'cardiac_stroke', 'maternity_peds'], undefined, 4.6, 14),
  fac('kzn-15', 'Life Entabeni Hospital', 'KwaZulu-Natal', 'eThekwini Metro', 'Berea, Durban', 'Private', 'Hospital', 'Private Tertiary Hospital', '148 Mazisi Kunene Rd, Berea, Durban, 4001', -29.8559, 30.9862, '031 204 1300', true, ['24/7 Trauma & Emergency', 'Heart & Stroke Unit', 'Orthopaedics', 'Rehabilitation'], ['trauma_emergency', 'cardiac_stroke', 'mental_specialist'], undefined, 4.6, 16),
  fac('kzn-16', 'Mediclinic Pietermaritzburg', 'KwaZulu-Natal', 'uMgungundlovu', 'Pietermaritzburg', 'Private', 'Hospital', 'Private Acute Hospital', '90 Payn St, Pietermaritzburg, 3201', -29.6079, 30.3821, '033 845 3700', true, ['24/7 Emergency Centre', 'Cardiology', 'Maternity', 'Orthopaedics'], ['trauma_emergency', 'cardiac_stroke', 'maternity_peds'], undefined, 4.5, 16),
  fac('kzn-17', 'Netcare The Bay Hospital', 'KwaZulu-Natal', 'King Cetshwayo', 'Richards Bay', 'Private', 'Hospital', 'Private Acute Hospital', ' Krugerrand Grove, CBD, Richards Bay, 3900', -28.7547, 32.0531, '035 780 6111', true, ['24/7 Emergency & Industrial Trauma', 'ICU', 'Maternity', 'General Surgery'], ['trauma_emergency', 'cardiac_stroke', 'maternity_peds'], undefined, 4.4, 17),
  fac('kzn-18', 'Medicross Pinetown Medical & Dental Centre', 'KwaZulu-Natal', 'eThekwini Metro', 'Pinetown, Durban', 'Private', 'Clinic', 'Private Family GP & Dental Day Clinic', '18 Josiah Gumede Rd, Pinetown, 3610', -29.8165, 30.8588, '031 716 9600', false, ['Walk-In GP', 'Dentistry', 'Optometry', 'Minor Procedures', 'Pharmacy'], ['primary_chronic', 'dental_eye'], undefined, 4.4, 15),

  // ==================== EASTERN CAPE ====================
  fac('ec-01', 'Livingstone Tertiary Hospital', 'Eastern Cape', 'Nelson Mandela Bay', 'Korsten, Gqeberha (PE)', 'Public', 'Hospital', 'Public Tertiary Trauma Hospital', 'Stanford Rd, Korsten, Gqeberha, 6020', -33.9221, 25.5692, '041 405 9111', true, ['24/7 Tertiary Trauma & Burns', 'ICU', 'Neurosurgery', 'Oncology', 'Orthopaedics'], ['trauma_emergency', 'cardiac_stroke', 'mental_specialist'], 'Nelson Mandela Bay Major Trauma Hub', 4.1, 48),
  fac('ec-02', 'Dora Nginza Regional Hospital', 'Eastern Cape', 'Nelson Mandela Bay', 'Zwide, Gqeberha (PE)', 'Public', 'Hospital', 'Public Regional Maternity & Pediatric Hub', 'Spondo Rd, Zwide, Gqeberha, 6201', -33.8768, 25.5582, '041 406 4111', true, ['24/7 Casualty', 'Regional Maternity & Neonatal ICU', 'Pediatric Surgery', 'Psychiatry'], ['trauma_emergency', 'maternity_peds', 'mental_specialist'], undefined, 4.0, 50),
  fac('ec-03', 'Frere Tertiary Hospital', 'Eastern Cape', 'Buffalo City', 'Amalinda, East London', 'Public', 'Hospital', 'Public Tertiary Hospital', 'Amalinda Main Rd, Braelyn, East London, 5201', -33.0056, 27.8893, '043 709 2000', true, ['24/7 Emergency & Trauma', 'ICU', 'Oncology', 'Maternity', 'Cardiology'], ['trauma_emergency', 'cardiac_stroke', 'maternity_peds', 'mental_specialist'], 'Border-Kei Tertiary Trauma Referral', 4.2, 45),
  fac('ec-04', 'Cecilia Makiwane Regional Hospital', 'Eastern Cape', 'Buffalo City', 'Mdantsane, East London', 'Public', 'Hospital', 'Public Regional Hospital', 'NU 4, Billie Rd, Mdantsane, 5219', -32.9428, 27.7568, '043 708 2111', true, ['24/7 Emergency Unit', 'Maternity', 'General Surgery', 'Mental Health'], ['trauma_emergency', 'maternity_peds', 'mental_specialist'], undefined, 4.2, 46),
  fac('ec-05', 'Nelson Mandela Academic Hospital', 'Eastern Cape', 'OR Tambo', 'Mthatha', 'Public', 'Hospital', 'Public Central Academic Hospital', 'Sisson St, Fort Gale, Mthatha, 5099', -31.5944, 28.7745, '047 502 4400', true, ['24/7 Central Trauma & ICU', 'Cardiology', 'Neurosurgery', 'High-Risk Obstetrics'], ['trauma_emergency', 'cardiac_stroke', 'maternity_peds'], 'Eastern Cape Eastern Academic Referral', 4.2, 48),
  fac('ec-06', 'Settlers Day & District Hospital', 'Eastern Cape', 'Sarah Baartman', 'Makhanda (Grahamstown)', 'Public', 'Hospital', 'Public District Hospital', 'Milner St, Cradock Heights, Makhanda, 6139', -33.3046, 26.5138, '046 602 5000', true, ['24/7 Casualty', 'Maternity', 'Primary & District Inpatient Care'], ['trauma_emergency', 'maternity_peds', 'primary_chronic'], undefined, 4.1, 42),
  fac('ec-07', 'Motherwell Community Health Centre (NU8)', 'Eastern Cape', 'Nelson Mandela Bay', 'Motherwell, Gqeberha', 'Public', 'Clinic', 'Public 24h CHC', 'Tyinira St, Motherwell NU 8, Gqeberha, 6211', -33.8025, 25.6033, '041 462 1310', true, ['24h Emergency & Maternity MOU', 'Free Primary Care', 'Chronic Meds', 'Dental'], ['maternity_peds', 'primary_chronic', 'dental_eye'], undefined, 4.0, 40),
  fac('ec-08', 'Duncan Village Day Hospital (CHC)', 'Eastern Cape', 'Buffalo City', 'Duncan Village, East London', 'Public', 'Clinic', 'Public Free Community Health Centre', 'Jabavu St, Duncan Village, East London, 5209', -33.0169, 27.8781, '043 733 2316', false, ['Free Primary Consultations', 'Maternal & Child Care', 'HIV/TB & Chronic Care'], ['maternity_peds', 'primary_chronic'], undefined, 4.0, 38),
  fac('ec-09', 'Netcare Greenacres Hospital', 'Eastern Cape', 'Nelson Mandela Bay', 'Greenacres, Gqeberha (PE)', 'Private', 'Hospital', 'Private Tertiary Hospital', 'Corner Cape & Rochelle Rd, Greenacres, Gqeberha, 6045', -33.9499, 25.5764, '041 390 7000', true, ['24/7 Trauma & Emergency', 'Cardiac Cath Lab', 'Stroke Unit', 'Maternity & NICU'], ['trauma_emergency', 'cardiac_stroke', 'maternity_peds'], 'Private Level 1 Trauma & Heart Unit', 4.5, 16),
  fac('ec-10', 'Life St Dominic’s Hospital', 'Eastern Cape', 'Buffalo City', 'Southernwood, East London', 'Private', 'Hospital', 'Private Acute Hospital', '45 St Marks Rd, Southernwood, East London, 5201', -33.0044, 27.9041, '043 707 9000', true, ['24/7 Emergency Unit', 'Cardiac Centre', 'Maternity & NICU', 'Neurosurgery'], ['trauma_emergency', 'cardiac_stroke', 'maternity_peds'], undefined, 4.5, 16),
  fac('ec-11', 'Life St Mary’s Private Hospital', 'Eastern Cape', 'OR Tambo', 'Mthatha', 'Private', 'Hospital', 'Private Acute Hospital', '30 Durham St, Mthatha, 5099', -31.5882, 28.7866, '047 505 5600', true, ['24/7 Emergency Casualty', 'Maternity', 'General Surgery', 'High Care'], ['trauma_emergency', 'maternity_peds', 'primary_chronic'], undefined, 4.3, 18),
  fac('ec-12', 'Medicross Westering Medical & Dental', 'Eastern Cape', 'Nelson Mandela Bay', 'Westering, Gqeberha', 'Private', 'Clinic', 'Private GP & Dental Clinic', '525 Cape Rd, Linton Grange, Gqeberha, 6025', -33.9428, 25.5184, '041 360 2023', false, ['Walk-In GP', 'Dentistry', 'Radiology', 'Chronic Scripts'], ['primary_chronic', 'dental_eye'], undefined, 4.4, 15),

  // ==================== FREE STATE ====================
  fac('fs-01', 'Pelonomi Tertiary Hospital', 'Free State', 'Mangaung Metro', 'Heidedal, Bloemfontein', 'Public', 'Hospital', 'Public Tertiary Trauma Hospital', '121 Dr Belcher Rd, Heidedal, Bloemfontein, 9301', -29.1369, 26.2421, '051 405 1911', true, ['24/7 Level 1 Trauma & Burns', 'Orthopaedics', 'Maternity & Neonatal', 'ICU'], ['trauma_emergency', 'maternity_peds'], 'Central SA Public Level 1 Trauma Hub', 4.2, 44),
  fac('fs-02', 'Universitas Academic Hospital', 'Free State', 'Mangaung Metro', 'Universitas, Bloemfontein', 'Public', 'Hospital', 'Public Central Academic Hospital', '1 Logeman St, Universitas, Bloemfontein, 9301', -29.1157, 26.1859, '051 405 3911', true, ['Cardiothoracic & Cardiology', 'Oncology', 'Neurosurgery', 'Specialist Pediatrics', 'Renal'], ['cardiac_stroke', 'maternity_peds', 'mental_specialist'], 'Central SA Academic Specialist Referral', 4.5, 34),
  fac('fs-03', 'Bongani Regional Hospital', 'Free State', 'Lejweleputswa', 'Thabong, Welkom', 'Public', 'Hospital', 'Public Regional Hospital', 'Mothusi Rd, Thabong, Welkom, 9463', -27.9736, 26.8049, '057 916 8000', true, ['24/7 Emergency Casualty', 'Maternity', 'Burns & Mining Trauma', 'Internal Medicine'], ['trauma_emergency', 'maternity_peds', 'primary_chronic'], undefined, 4.1, 45),
  fac('fs-04', 'Dihlabeng Regional Hospital', 'Free State', 'Thabo Mofutsanyana', 'Bethlehem', 'Public', 'Hospital', 'Public Regional Hospital', '2 Eeufees St, Bethlehem, 9701', -28.2414, 28.3133, '058 307 1000', true, ['24/7 Emergency & Trauma', 'ICU', 'Maternity', 'General Surgery'], ['trauma_emergency', 'maternity_peds', 'primary_chronic'], undefined, 4.3, 38),
  fac('fs-05', 'Fezi Ngubentombi District Hospital', 'Free State', 'Fezile Dabi', 'Sasolburg', 'Public', 'Hospital', 'Public District Hospital', 'Civic Rd, Sasolburg, 1947', -26.8169, 27.8211, '016 970 9400', true, ['24/7 Casualty', 'Maternity', 'Outpatient Care'], ['trauma_emergency', 'maternity_peds', 'primary_chronic'], undefined, 4.0, 44),
  fac('fs-06', 'Mangaung MUCPP Community Health Centre', 'Free State', 'Mangaung Metro', 'Rocklands, Bloemfontein', 'Public', 'Clinic', 'Public 24h CHC', 'Moshoeshoe Rd, Rocklands, Bloemfontein, 9323', -29.1674, 26.2389, '051 432 4881', true, ['24h Maternity MOU', 'Free Primary Healthcare', 'HIV/TB & Chronic Meds', 'Dental'], ['maternity_peds', 'primary_chronic', 'dental_eye'], undefined, 4.1, 38),
  fac('fs-07', 'Mediclinic Bloemfontein', 'Free State', 'Mangaung Metro', 'Westdene, Bloemfontein', 'Private', 'Hospital', 'Private Tertiary Hospital', 'Kellner St & Parfitt Ave, Westdene, Bloemfontein, 9301', -29.1101, 26.2032, '051 404 6666', true, ['24/7 Emergency & Trauma', 'Heart & Stroke Unit', 'Neurosurgery', 'NICU', 'Oncology'], ['trauma_emergency', 'cardiac_stroke', 'maternity_peds', 'mental_specialist'], 'Private Central SA Trauma & Cardiac Hub', 4.6, 14),
  fac('fs-08', 'Life Rosepark Hospital', 'Free State', 'Mangaung Metro', 'Fichardt Park, Bloemfontein', 'Private', 'Hospital', 'Private Acute Hospital', '57 Gustav Crescent, Fichardt Park, Bloemfontein, 9301', -29.1525, 26.1892, '051 505 5111', true, ['24/7 Emergency Unit', 'Cardiology', 'Maternity', 'Renal Dialysis', 'Rehab'], ['trauma_emergency', 'cardiac_stroke', 'maternity_peds'], undefined, 4.6, 15),
  fac('fs-09', 'Mediclinic Hoogland', 'Free State', 'Thabo Mofutsanyana', 'Bethlehem', 'Private', 'Hospital', 'Private Acute Hospital', '62 Muller St, Bethlehem, 9701', -28.2347, 28.3039, '058 307 2000', true, ['24/7 Emergency Unit', 'Maternity', 'General Surgery', 'High Care'], ['trauma_emergency', 'maternity_peds', 'primary_chronic'], undefined, 4.5, 16),
  fac('fs-10', 'Medicross Bloemfontein Medical & Dental', 'Free State', 'Mangaung Metro', 'Westdene, Bloemfontein', 'Private', 'Clinic', 'Private GP & Dental Day Clinic', 'Corner Kellner & First Ave, Westdene, Bloemfontein, 9301', -29.1108, 26.2067, '051 447 2262', false, ['Walk-In GP', 'Dentistry', 'Optometry', 'Pathology'], ['primary_chronic', 'dental_eye'], undefined, 4.4, 15),

  // ==================== LIMPOPO ====================
  fac('lp-01', 'Pietersburg (Polokwane) Tertiary Hospital', 'Limpopo', 'Capricorn', 'Polokwane', 'Public', 'Hospital', 'Public Tertiary Provincial Hospital', 'Corner Dorp & Hospital St, Polokwane, 0699', -23.9094, 29.4557, '015 287 5000', true, ['24/7 Tertiary Trauma & ICU', 'Oncology', 'Renal Dialysis', 'Cardiology', 'Maternity'], ['trauma_emergency', 'cardiac_stroke', 'maternity_peds', 'mental_specialist'], 'Limpopo Provincial Tertiary Referral', 4.2, 44),
  fac('lp-02', 'Mankweng Tertiary Hospital', 'Limpopo', 'Capricorn', 'Mankweng / Sovenga', 'Public', 'Hospital', 'Public Tertiary Academic Hospital', 'Houtbosdorp Rd, Turfloop, Mankweng, 0727', -23.8819, 29.7276, '015 286 1000', true, ['24/7 Emergency & Trauma', 'Neonatal ICU', 'High-Risk Maternity', 'Eye Care'], ['trauma_emergency', 'maternity_peds', 'dental_eye'], undefined, 4.1, 46),
  fac('lp-03', 'Tshilidzini Regional Hospital', 'Limpopo', 'Vhembe', 'Shayandima / Thohoyandou', 'Public', 'Hospital', 'Public Regional Hospital', 'R524 Punda Maria Rd, Shayandima, Thohoyandou, 0950', -22.9908, 30.4357, '015 964 4200', true, ['24/7 Emergency Casualty', 'Maternity', 'Malaria & Infectious Diseases', 'Surgery'], ['trauma_emergency', 'maternity_peds', 'primary_chronic'], undefined, 4.1, 46),
  fac('lp-04', 'Letaba Regional Hospital', 'Limpopo', 'Mopani', 'Nkowankowa / Tzaneen', 'Public', 'Hospital', 'Public Regional Hospital', 'R529 Lydenburg Rd, Tzaneen, 0850', -23.8781, 30.2655, '015 303 8200', true, ['24/7 Trauma & Casualty', 'Maternity', 'Burns Unit', 'Pediatrics'], ['trauma_emergency', 'maternity_peds', 'primary_chronic'], undefined, 4.1, 44),
  fac('lp-05', 'Mokopane Regional Hospital', 'Limpopo', 'Waterberg', 'Mahwelereng, Mokopane', 'Public', 'Hospital', 'Public Regional Hospital', 'Dudu Madisha Dr, Mahwelereng, Mokopane, 0626', -24.1489, 28.9834, '015 483 4000', true, ['24/7 Emergency Unit', 'Maternity', 'Orthopaedics', 'Internal Medicine'], ['trauma_emergency', 'maternity_peds', 'primary_chronic'], undefined, 4.1, 43),
  fac('lp-06', 'Rethabile Community Health Centre', 'Limpopo', 'Capricorn', 'Polokwane Central', 'Public', 'Clinic', 'Public 24h CHC', '68 Church St, Polokwane, 0699', -23.9022, 29.4525, '015 297 1096', true, ['24h Primary Emergency & Maternity', 'Free Chronic Meds', 'Immunisation', 'HIV/TB'], ['maternity_peds', 'primary_chronic'], undefined, 4.1, 36),
  fac('lp-07', 'Netcare Pholoso Hospital', 'Limpopo', 'Capricorn', 'Savannah, Polokwane', 'Private', 'Hospital', 'Private Level 2 Trauma & Acute Hospital', 'Corner Grobler & Eland Ave, Savannah, Polokwane, 0699', -23.8902, 29.4851, '015 296 6500', true, ['24/7 Emergency & Trauma', 'Cardiac Cath Lab', 'Maternity & NICU', 'Neurosurgery'], ['trauma_emergency', 'cardiac_stroke', 'maternity_peds'], 'Limpopo Private Trauma & Heart Centre', 4.6, 15),
  fac('lp-08', 'Mediclinic Limpopo', 'Limpopo', 'Capricorn', 'Polokwane', 'Private', 'Hospital', 'Private Acute Hospital', '64 Burger St, Polokwane, 0699', -23.9082, 29.4593, '015 290 3600', true, ['24/7 Emergency Centre', 'ICU', 'Maternity', 'Orthopaedics', 'Pediatrics'], ['trauma_emergency', 'cardiac_stroke', 'maternity_peds'], undefined, 4.5, 16),
  fac('lp-09', 'Mediclinic Tzaneen', 'Limpopo', 'Mopani', 'Tzaneen', 'Private', 'Hospital', 'Private Acute Hospital', '24 Douglas St, Tzaneen, 0850', -23.8299, 30.1594, '015 306 8500', true, ['24/7 Emergency Unit', 'Malaria & Travel Critical Care', 'Maternity', 'Surgery'], ['trauma_emergency', 'maternity_peds', 'primary_chronic'], undefined, 4.5, 16),
  fac('lp-10', 'Medicross Bendor Polokwane', 'Limpopo', 'Capricorn', 'Bendor, Polokwane', 'Private', 'Clinic', 'Private Family GP & Dental Clinic', '100 Outspan Dr, Bendor, Polokwane, 0699', -23.8926, 29.4932, '015 297 7360', false, ['Walk-In GP', 'Dentistry', 'Chronic Care', 'Minor Procedures'], ['primary_chronic', 'dental_eye'], undefined, 4.4, 15),

  // ==================== MPUMALANGA ====================
  fac('mp-01', 'Rob Ferreira Tertiary Hospital', 'Mpumalanga', 'Ehlanzeni', 'Mbombela (Nelspruit)', 'Public', 'Hospital', 'Public Tertiary Provincial Hospital', 'Corner Piet Retief St & Madiba Dr, Mbombela, 1200', -25.4764, 30.9675, '013 741 6100', true, ['24/7 Tertiary Trauma & ICU', 'Oncology', 'Maternity & NICU', 'Malaria Critical Care'], ['trauma_emergency', 'cardiac_stroke', 'maternity_peds', 'mental_specialist'], 'Lowveld Tertiary Trauma Referral', 4.2, 42),
  fac('mp-02', 'Witbank Tertiary Hospital', 'Mpumalanga', 'Nkangala', 'eMalahleni (Witbank)', 'Public', 'Hospital', 'Public Tertiary Hospital', 'Mandela St, eMalahleni, 1035', -25.8758, 29.2225, '013 653 2000', true, ['24/7 Trauma & Burns Unit', 'ICU', 'High-Risk Maternity', 'Pediatrics', 'Orthopaedics'], ['trauma_emergency', 'cardiac_stroke', 'maternity_peds'], 'Highveld Tertiary Burns & Trauma Hub', 4.1, 45),
  fac('mp-03', 'Themba Regional Hospital', 'Mpumalanga', 'Ehlanzeni', 'Kabokweni / White River', 'Public', 'Hospital', 'Public Regional Hospital', 'Kabokweni Main Rd, Kabokweni, 1245', -25.3342, 31.1422, '013 796 9400', true, ['24/7 Emergency Casualty', 'Maternity', 'General Surgery', 'Pediatrics'], ['trauma_emergency', 'maternity_peds', 'primary_chronic'], undefined, 4.1, 46),
  fac('mp-04', 'Ermelo Regional Hospital', 'Mpumalanga', 'Gert Sibande', 'Ermelo', 'Public', 'Hospital', 'Public Regional Hospital', '1 Joubert St, Ermelo, 2351', -26.5338, 29.9854, '017 811 2031', true, ['24/7 Emergency & Road Trauma', 'Maternity', 'Internal Medicine', 'Surgery'], ['trauma_emergency', 'maternity_peds', 'primary_chronic'], undefined, 4.1, 43),
  fac('mp-05', 'Kanyamazane Community Health Centre', 'Mpumalanga', 'Ehlanzeni', 'Kanyamazane, Mbombela', 'Public', 'Clinic', 'Public 24h CHC', 'Chris Hani Dr, Kanyamazane, 1214', -25.4682, 31.1869, '013 794 0091', true, ['24h Maternity & Primary Emergency', 'Free Primary Care', 'HIV/TB & Chronic Meds'], ['maternity_peds', 'primary_chronic'], undefined, 4.0, 38),
  fac('mp-06', 'KwaGuqa Community Health Centre', 'Mpumalanga', 'Nkangala', 'eMalahleni (Witbank)', 'Public', 'Clinic', 'Public 24h Free CHC', ' Matthew Phosa St, KwaGuqa, eMalahleni, 1073', -25.8691, 29.1558, '013 696 1054', true, ['24h Maternity MOU', 'Free Primary Clinic', 'Child Immunisation', 'Chronic Care'], ['maternity_peds', 'primary_chronic'], undefined, 4.0, 39),
  fac('mp-07', 'Mediclinic Nelspruit', 'Mpumalanga', 'Ehlanzeni', 'Mbombela (Nelspruit)', 'Private', 'Hospital', 'Private Acute Hospital', '1 Louise St, Sonheuwel, Mbombela, 1200', -25.4852, 30.9718, '013 759 0500', true, ['24/7 Emergency & Trauma', 'Cardiac Cath Lab', 'Maternity & NICU', 'Travel Medicine'], ['trauma_emergency', 'cardiac_stroke', 'maternity_peds'], 'Lowveld Private Cardiac & Trauma Hub', 4.6, 15),
  fac('mp-08', 'Life Cosmos Hospital', 'Mpumalanga', 'Nkangala', 'eMalahleni (Witbank)', 'Private', 'Hospital', 'Private Acute Hospital', 'Corner OR Tambo & Beatty Ave, eMalahleni, 1035', -25.8819, 29.2367, '013 653 8000', true, ['24/7 Emergency & Industrial Trauma', 'Cardiology', 'Maternity', 'Neurosurgery'], ['trauma_emergency', 'cardiac_stroke', 'maternity_peds'], undefined, 4.5, 16),
  fac('mp-09', 'Mediclinic Highveld', 'Mpumalanga', 'Gert Sibande', 'Trichardt / Secunda', 'Private', 'Hospital', 'Private Acute Hospital', '112 Barney Molokwane St, Trichardt, Secunda, 2300', -26.4911, 29.2186, '017 638 8000', true, ['24/7 Emergency Centre', 'ICU', 'Maternity', 'Orthopaedics'], ['trauma_emergency', 'maternity_peds', 'primary_chronic'], undefined, 4.4, 17),
  fac('mp-10', 'Medicross Nelspruit Medical & Dental', 'Mpumalanga', 'Ehlanzeni', 'Mbombela', 'Private', 'Clinic', 'Private Walk-In GP & Dental Clinic', '28 Ferreira St, Mbombela, 1200', -25.4791, 30.9806, '013 752 8121', false, ['Walk-In GP', 'Dentistry', 'Radiology', 'Pathology'], ['primary_chronic', 'dental_eye'], undefined, 4.4, 15),

  // ==================== NORTH WEST ====================
  fac('nw-01', 'Job Shimankana Tabane Provincial Hospital', 'North West', 'Bojanala Platinum', 'Rustenburg', 'Public', 'Hospital', 'Public Tertiary Provincial Hospital', 'Corner Bosch & Heystek St, Rustenburg, 0299', -25.6762, 27.2398, '014 590 5100', true, ['24/7 Trauma & Burns', 'ICU', 'Maternity & NICU', 'Orthopaedics'], ['trauma_emergency', 'cardiac_stroke', 'maternity_peds'], 'Bojanala Provincial Trauma Referral', 4.1, 45),
  fac('nw-02', 'Klerksdorp / Tshepong Hospital Complex', 'North West', 'Dr Kenneth Kaunda', 'Klerksdorp (Matlosana)', 'Public', 'Hospital', 'Public Tertiary Hospital Complex', 'Corner Church St & Benji Oliphant Rd, Klerksdorp, 2571', -26.8732, 26.6598, '018 406 4600', true, ['24/7 Trauma & Emergency', 'Cardiology', 'Oncology', 'MDR-TB & Infectious Disease', 'Maternity'], ['trauma_emergency', 'cardiac_stroke', 'maternity_peds', 'mental_specialist'], 'North West Tertiary Referral Complex', 4.3, 40),
  fac('nw-03', 'Mahikeng Provincial Hospital', 'North West', 'Ngaka Modiri Molema', 'Mahikeng (Mmabatho)', 'Public', 'Hospital', 'Public Regional Hospital', 'Sekame Rd, Unit 2, Mmabatho, Mahikeng, 2735', -25.8397, 25.6119, '018 383 6000', true, ['24/7 Emergency Casualty', 'Maternity', 'Pediatrics', 'General Surgery'], ['trauma_emergency', 'maternity_peds', 'primary_chronic'], undefined, 4.1, 44),
  fac('nw-04', 'Potchefstroom Regional Hospital', 'North West', 'Dr Kenneth Kaunda', 'Potchefstroom', 'Public', 'Hospital', 'Public Regional Hospital', 'Corner Chris Hani & Kruis St, Potchefstroom, 2531', -26.7161, 27.0942, '018 293 4400', true, ['24/7 Emergency Unit', 'Maternity', 'Internal Medicine', 'Orthopaedics'], ['trauma_emergency', 'maternity_peds', 'primary_chronic'], undefined, 4.3, 38),
  fac('nw-05', 'Boitekong Community Health Centre', 'North West', 'Bojanala Platinum', 'Boitekong, Rustenburg', 'Public', 'Clinic', 'Public 24h Free CHC', 'R510 Main Rd, Boitekong, Rustenburg, 0309', -25.6054, 27.3081, '014 593 4120', true, ['24h Maternity & Emergency', 'Free Primary Healthcare', 'Chronic Meds', 'HIV/TB'], ['maternity_peds', 'primary_chronic'], undefined, 4.0, 38),
  fac('nw-06', 'Netcare Ferncrest Hospital', 'North West', 'Bojanala Platinum', 'Tlhabane, Rustenburg', 'Private', 'Hospital', 'Private Trauma & Acute Hospital', '3960 Moumo St, Tlhabane, Rustenburg, 0309', -25.6478, 27.2189, '014 568 4399', true, ['24/7 Trauma & Mining Emergency', 'ICU', 'Cardiology', 'Maternity'], ['trauma_emergency', 'cardiac_stroke', 'maternity_peds'], undefined, 4.5, 16),
  fac('nw-07', 'Life Anncron Hospital', 'North West', 'Dr Kenneth Kaunda', 'Wilkoppies, Klerksdorp', 'Private', 'Hospital', 'Private Acute & Cardiac Hospital', '104Acarina St, Wilkoppies, Klerksdorp, 2571', -26.8359, 26.6632, '018 468 0000', true, ['24/7 Emergency Unit', 'Cardiac Cath Lab', 'Maternity & NICU', 'Renal'], ['trauma_emergency', 'cardiac_stroke', 'maternity_peds'], undefined, 4.6, 15),
  fac('nw-08', 'Mediclinic Potchefstroom', 'North West', 'Dr Kenneth Kaunda', 'Potchefstroom', 'Private', 'Hospital', 'Private Acute Hospital', '66 Meyer St, Potchefstroom, 2531', -26.7118, 27.1014, '018 293 7000', true, ['24/7 Emergency Centre', 'Maternity', 'Orthopaedics', 'General Surgery'], ['trauma_emergency', 'maternity_peds', 'primary_chronic'], undefined, 4.6, 15),
  fac('nw-09', 'Medicross Rustenburg Medical & Dental', 'North West', 'Bojanala Platinum', 'Rustenburg', 'Private', 'Clinic', 'Private Walk-In GP & Dental Clinic', '213 Beyers Naude Dr, Rustenburg, 0299', -25.6738, 27.2356, '014 597 9600', false, ['Walk-In GP', 'Dentistry', 'Optometry', 'Chronic Scripts'], ['primary_chronic', 'dental_eye'], undefined, 4.4, 15),

  // ==================== NORTHERN CAPE ====================
  fac('nc-01', 'Robert Mangaliso Sobukwe Hospital (Kimberley Complex)', 'Northern Cape', 'Frances Baard', 'Kimberley', 'Public', 'Hospital', 'Public Tertiary Provincial Hospital', '144 Du Toitspan Rd, Belgravia, Kimberley, 8301', -28.7469, 24.7694, '053 802 9111', true, ['24/7 Provincial Tertiary Trauma', 'ICU', 'Burns', 'Maternity & NICU', 'Oncology'], ['trauma_emergency', 'cardiac_stroke', 'maternity_peds', 'mental_specialist'], 'Northern Cape Tertiary Trauma Referral', 4.2, 42),
  fac('nc-02', 'Dr Harry Surtie Regional Hospital', 'Northern Cape', 'ZF Mgcawu', 'Upington', 'Public', 'Hospital', 'Public Regional Hospital', 'Corner Turner & Upington26 Rd, Progress, Upington, 8801', -28.4426, 21.2335, '054 337 0600', true, ['24/7 Emergency & Road Trauma', 'ICU', 'Maternity', 'General Surgery'], ['trauma_emergency', 'maternity_peds', 'primary_chronic'], undefined, 4.3, 38),
  fac('nc-03', 'Dr Van Niekerk District Hospital', 'Northern Cape', 'Namakwa', 'Springbok', 'Public', 'Hospital', 'Public District Hospital', 'Hospital St, Springbok, 8240', -29.6669, 17.8898, '027 712 2018', true, ['24/7 N7 Corridor Trauma & Casualty', 'Maternity', 'General Inpatient Care'], ['trauma_emergency', 'maternity_peds', 'primary_chronic'], undefined, 4.2, 36),
  fac('nc-04', 'Tshwaragano District Hospital', 'Northern Cape', 'John Taolo Gaetsewe', 'Batlharos, Kuruman', 'Public', 'Hospital', 'Public District Hospital', 'Main Rd, Batlharos, Kuruman, 8460', -27.3925, 23.3322, '053 773 9400', true, ['24/7 Casualty', 'Maternity', 'Primary & District Surgery'], ['trauma_emergency', 'maternity_peds', 'primary_chronic'], undefined, 4.1, 40),
  fac('nc-05', 'Galeshewe Day Hospital & CHC', 'Northern Cape', 'Frances Baard', 'Galeshewe, Kimberley', 'Public', 'Clinic', 'Public 24h Community Health Centre', 'Tlhako Rd, Galeshewe, Kimberley, 8345', -28.7165, 24.7256, '053 872 6000', true, ['24h Maternity & Primary Emergency', 'Free Primary Healthcare', 'HIV/TB & Chronic Meds'], ['maternity_peds', 'primary_chronic'], undefined, 4.1, 37),
  fac('nc-06', 'Mediclinic Gariep', 'Northern Cape', 'Frances Baard', 'Monument Heights, Kimberley', 'Private', 'Hospital', 'Private Acute Hospital', '177 Du Toitspan Rd, Kimberley, 8301', -28.7556, 24.7731, '053 838 1111', true, ['24/7 Emergency & Trauma', 'ICU', 'Maternity & NICU', 'Orthopaedics'], ['trauma_emergency', 'cardiac_stroke', 'maternity_peds'], undefined, 4.6, 15),
  fac('nc-07', 'Lenmed Royal Hospital & Heart Centre', 'Northern Cape', 'Frances Baard', 'Royldene, Kimberley', 'Private', 'Hospital', 'Private Cardiac & Tertiary Hospital', 'Corner Welgevonden & Villiers St, Royldene, Kimberley, 8301', -28.7133, 24.7705, '053 045 0350', true, ['24/7 Emergency & Cardiac Cath Lab', 'Renal Dialysis', 'Oncology', 'ICU'], ['trauma_emergency', 'cardiac_stroke', 'mental_specialist'], 'Northern Cape Cardiac & Stroke Centre', 4.6, 15),
  fac('nc-08', 'Mediclinic Upington', 'Northern Cape', 'ZF Mgcawu', 'Upington', 'Private', 'Hospital', 'Private Acute Hospital', '46 Dr Nelson Mandela Dr, Upington, 8801', -28.4519, 21.2468, '054 338 8900', true, ['24/7 Emergency Unit', 'Maternity', 'General Surgery', 'High Care'], ['trauma_emergency', 'maternity_peds', 'primary_chronic'], undefined, 4.5, 16),
];

// Merge all 70 Gauteng facilities + 86 facilities across the other 8 SA provinces = 156 Nationwide SA Facilities
export const SOUTH_AFRICA_FACILITIES: NationalFacility[] = [
  ...GAUTENG_FACILITIES.map((f) => ({
    ...f,
    province: 'Gauteng' as SouthAfricaProvince,
  })),
  ...OTHER_PROVINCES_FACILITIES,
];
