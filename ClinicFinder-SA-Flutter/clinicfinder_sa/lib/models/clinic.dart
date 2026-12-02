import 'package:equatable/equatable.dart';

enum HealthcareSector { publicSector, privateSector }

enum FacilityKind { hospital, clinic }

class Clinic extends Equatable {
  final String id;
  final String name;
  final String province;
  final HealthcareSector sector;
  final FacilityKind kind;
  final String subType;
  final String region;
  final String city;
  final String address;
  final double latitude;
  final double longitude;
  final String phone;
  final bool emergency24h;
  final String openHours;
  final bool freePrimaryCare;
  final bool medicalAidAccepted;
  final String costSummary;
  final String? traumaLevel;
  final List<String> services;
  final List<String> triageTags;
  final double rating;
  final int waitEstimateMins;

  const Clinic({
    required this.id,
    required this.name,
    required this.province,
    required this.sector,
    required this.kind,
    required this.subType,
    required this.region,
    required this.city,
    required this.address,
    required this.latitude,
    required this.longitude,
    required this.phone,
    required this.emergency24h,
    required this.openHours,
    required this.freePrimaryCare,
    required this.medicalAidAccepted,
    required this.costSummary,
    this.traumaLevel,
    required this.services,
    required this.triageTags,
    required this.rating,
    required this.waitEstimateMins,
  });

  String get sectorLabel =>
      sector == HealthcareSector.publicSector ? 'Public' : 'Private';

  String get kindLabel =>
      kind == FacilityKind.hospital ? 'Hospital' : 'Clinic';

  Map<String, dynamic> toJson() => {
        'id': id,
        'name': name,
        'province': province,
        'sector': sector.name,
        'kind': kind.name,
        'subType': subType,
        'region': region,
        'city': city,
        'address': address,
        'latitude': latitude,
        'longitude': longitude,
        'phone': phone,
        'emergency24h': emergency24h,
        'openHours': openHours,
        'freePrimaryCare': freePrimaryCare,
        'medicalAidAccepted': medicalAidAccepted,
        'costSummary': costSummary,
        'traumaLevel': traumaLevel,
        'services': services,
        'triageTags': triageTags,
        'rating': rating,
        'waitEstimateMins': waitEstimateMins,
      };

  factory Clinic.fromJson(Map<String, dynamic> json) => Clinic(
        id: json['id'] as String,
        name: json['name'] as String,
        province: json['province'] as String? ?? 'Gauteng',
        sector: json['sector'] == 'privateSector'
            ? HealthcareSector.privateSector
            : HealthcareSector.publicSector,
        kind: json['kind'] == 'hospital'
            ? FacilityKind.hospital
            : FacilityKind.clinic,
        subType: json['subType'] as String? ?? 'Healthcare Facility',
        region: json['region'] as String? ?? 'South Africa',
        city: json['city'] as String? ?? 'South Africa',
        address: json['address'] as String? ?? '',
        latitude: (json['latitude'] as num).toDouble(),
        longitude: (json['longitude'] as num).toDouble(),
        phone: json['phone'] as String? ?? '112',
        emergency24h: json['emergency24h'] as bool? ?? false,
        openHours: json['openHours'] as String? ?? 'Open Daily',
        freePrimaryCare: json['freePrimaryCare'] as bool? ?? false,
        medicalAidAccepted: json['medicalAidAccepted'] as bool? ?? true,
        costSummary: json['costSummary'] as String? ?? '',
        traumaLevel: json['traumaLevel'] as String?,
        services: List<String>.from(json['services'] as List? ?? const []),
        triageTags: List<String>.from(json['triageTags'] as List? ?? const []),
        rating: (json['rating'] as num?)?.toDouble() ?? 4.2,
        waitEstimateMins: json['waitEstimateMins'] as int? ?? 25,
      );

  @override
  List<Object?> get props => [id, name, province, sector, kind, latitude, longitude];
}
