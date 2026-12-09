import 'package:fl_chart/fl_chart.dart';
import 'package:flutter/material.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:geolocator/geolocator.dart';
import 'package:latlong2/latlong.dart';
import 'package:url_launcher/url_launcher.dart';

import '../config/env_config.dart';
import '../models/clinic.dart';
import '../providers/clinic_provider.dart';
import '../widgets/interactive_welcome_hero.dart';
import '../widgets/offline_banner.dart';
import 'detail_screen.dart';
import 'favourites_screen.dart';

class HomeScreen extends ConsumerStatefulWidget {
  const HomeScreen({super.key});

  @override
  ConsumerState<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends ConsumerState<HomeScreen> {
  bool _showMap = true;
  final TextEditingController _searchCtrl = TextEditingController();

  @override
  void dispose() {
    _searchCtrl.dispose();
    super.dispose();
  }

  void _openEmergencySheet(BuildContext context, ClinicState state) {
    showModalBottomSheet(
      context: context,
      backgroundColor: const Color(0xFF23050E),
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (_) => Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              '24/7 South Africa Emergency Ambulance Dispatch',
              style: TextStyle(
                color: Colors.white,
                fontSize: 18,
                fontWeight: FontWeight.w900,
              ),
            ),
            const SizedBox(height: 6),
            Text(
              'Your SA GPS: ${state.userLat.toStringAsFixed(4)}, ${state.userLng.toStringAsFixed(4)} (${state.locationLabel})',
              style: const TextStyle(color: Color(0xFFFDA4AF), fontSize: 12.5),
            ),
            const SizedBox(height: 14),
            _hotlineTile('SA All-Network Emergency (Free)', '112'),
            _hotlineTile('National Public Ambulance EMS (9 Provinces)', '10177'),
            _hotlineTile('SAPS Emergency Response', '10111'),
            _hotlineTile('Netcare 911 Nationwide EMS', '082911'),
            _hotlineTile('ER24 Nationwide Paramedics', '084124'),
          ],
        ),
      ),
    );
  }

  Widget _hotlineTile(String label, String phone) {
    return ListTile(
      contentPadding: EdgeInsets.zero,
      title: Text(label,
          style: const TextStyle(
              color: Colors.white, fontWeight: FontWeight.w700, fontSize: 14)),
      trailing: FilledButton.icon(
        style: FilledButton.styleFrom(
          backgroundColor: const Color(0xFFDC2626),
        ),
        onPressed: () => launchUrl(Uri.parse('tel:$phone')),
        icon: const Icon(Icons.call, size: 16),
        label: Text(phone),
      ),
    );
  }

  Widget _closestMiniCard(
      BuildContext context, String label, ClinicWithDistance? entry, ClinicState state) {
    if (entry == null) return const SizedBox.shrink();
    return Expanded(
      child: InkWell(
        onTap: () {
          Navigator.of(context).push(
            MaterialPageRoute(
              builder: (_) => DetailScreen(
                item: entry,
                userLat: state.userLat,
                userLng: state.userLng,
              ),
            ),
          );
        },
        child: Container(
          padding: const EdgeInsets.all(10),
          decoration: BoxDecoration(
            color: const Color(0xFF1A0309),
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: const Color(0xFF9F1239)),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(label,
                  style: const TextStyle(
                      color: Color(0xFFFDA4AF),
                      fontSize: 10,
                      fontWeight: FontWeight.w800)),
              const SizedBox(height: 4),
              Text(
                entry.clinic.name,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: const TextStyle(
                    color: Colors.white,
                    fontSize: 12.5,
                    fontWeight: FontWeight.w800),
              ),
              Text(
                '${entry.distanceKm.toStringAsFixed(1)} km · ${entry.clinic.province}',
                style: const TextStyle(color: Color(0xFFFF4D6D), fontSize: 11),
              ),
            ],
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final state = ref.watch(clinicProvider);
    final notifier = ref.read(clinicProvider.notifier);
    final items = state.filteredSorted;

    final pubCount = items
        .where((i) => i.clinic.sector == HealthcareSector.publicSector)
        .length;
    final privCount = items
        .where((i) => i.clinic.sector == HealthcareSector.privateSector)
        .length;

    return Scaffold(
      appBar: AppBar(
        backgroundColor: const Color(0xFF180409),
        title: const Text(
          'ClinicFinder South Africa',
          style: TextStyle(fontWeight: FontWeight.w900),
        ),
        actions: [
          IconButton(
            tooltip: 'Saved Favourites',
            icon: Badge(
              label: Text('${state.favouriteIds.length}'),
              child: const Icon(Icons.favorite_rounded, color: Color(0xFFFF4D6D)),
            ),
            onPressed: () {
              Navigator.of(context).push(
                MaterialPageRoute(builder: (_) => const FavouritesScreen()),
              );
            },
          ),
          IconButton(
            tooltip: '24/7 Emergency SOS',
            icon: const Icon(Icons.emergency_rounded, color: Color(0xFFEF4444)),
            onPressed: () => _openEmergencySheet(context, state),
          ),
        ],
      ),
      body: CustomScrollView(
        slivers: [
          SliverToBoxAdapter(
            child: OfflineBanner(
              isOffline: state.isOffline,
              cachedCount: state.allClinics.length,
            ),
          ),
          SliverToBoxAdapter(
            child: InteractiveWelcomeHero(
              locationLabel: state.locationLabel,
              onLocateMe: notifier.locateUserInSouthAfrica,
              onEmergencySos: () => _openEmergencySheet(context, state),
            ),
          ),
          // Closest SA Area + Closest Public/Private Hospital & Clinic Spotlight
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Closest Healthcare Hub: ${state.closestArea.name} (${state.closestArea.province})',
                    style: const TextStyle(
                        color: Colors.white,
                        fontWeight: FontWeight.w800,
                        fontSize: 13.5),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    state.locationStatus == LocationStatus.locked && state.accuracyMeters != null
                        ? '${state.locationLabel} · GPS accuracy ±${state.accuracyMeters! >= 1000 ? '${(state.accuracyMeters! / 1000).toStringAsFixed(1)} km' : '${state.accuracyMeters!.round()} m'}'
                        : state.locationLabel,
                    style: const TextStyle(color: Color(0xFFFDA4AF), fontSize: 12),
                  ),
                  if (state.locationStatus == LocationStatus.locating)
                    const Padding(
                      padding: EdgeInsets.only(top: 8),
                      child: LinearProgressIndicator(minHeight: 2, color: Color(0xFFFF4D6D)),
                    ),
                  if (state.locationMessage != null &&
                      state.locationStatus != LocationStatus.locked &&
                      state.locationStatus != LocationStatus.idle)
                    Container(
                      margin: const EdgeInsets.only(top: 8),
                      padding: const EdgeInsets.all(10),
                      decoration: BoxDecoration(
                        color: const Color(0xFF3A0A16),
                        borderRadius: BorderRadius.circular(10),
                        border: Border.all(color: const Color(0xFF9F1239)),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            state.locationMessage!,
                            style: const TextStyle(color: Color(0xFFFFE4E6), fontSize: 12.5),
                          ),
                          const SizedBox(height: 8),
                          Wrap(
                            spacing: 8,
                            runSpacing: 8,
                            children: [
                              if (state.locationStatus == LocationStatus.serviceDisabled)
                                OutlinedButton(
                                  onPressed: () => Geolocator.openLocationSettings(),
                                  child: const Text('Open location settings'),
                                ),
                              if (state.locationStatus == LocationStatus.deniedForever)
                                OutlinedButton(
                                  onPressed: () => Geolocator.openAppSettings(),
                                  child: const Text('Open app settings'),
                                ),
                              if (state.locationStatus == LocationStatus.denied ||
                                  state.locationStatus == LocationStatus.failed ||
                                  state.locationStatus == LocationStatus.outsideSouthAfrica)
                                OutlinedButton(
                                  onPressed: notifier.locateUserInSouthAfrica,
                                  child: const Text('Try again'),
                                ),
                            ],
                          ),
                        ],
                      ),
                    ),
                  const SizedBox(height: 8),
                  Row(
                    children: [
                      _closestMiniCard(context, 'CLOSEST PUBLIC HOSP',
                          state.closestPublicHospital, state),
                      const SizedBox(width: 8),
                      _closestMiniCard(context, 'CLOSEST PUBLIC CLINIC',
                          state.closestPublicClinic, state),
                    ],
                  ),
                  const SizedBox(height: 8),
                  Row(
                    children: [
                      _closestMiniCard(context, 'CLOSEST PRIVATE HOSP',
                          state.closestPrivateHospital, state),
                      const SizedBox(width: 8),
                      _closestMiniCard(context, 'CLOSEST PRIVATE CLINIC',
                          state.closestPrivateClinic, state),
                    ],
                  ),
                ],
              ),
            ),
          ),
          // Search Any SA Area / Town / Hospital / Clinic
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
              child: Column(
                children: [
                  TextField(
                    controller: _searchCtrl,
                    style: const TextStyle(color: Colors.white),
                    decoration: InputDecoration(
                      hintText:
                          'Search any SA town, suburb, hospital or clinic (e.g. Durban, Cape Town, Soweto)...',
                      hintStyle: const TextStyle(color: Color(0xFFC28695)),
                      prefixIcon:
                          const Icon(Icons.search, color: Color(0xFFFB7185)),
                      suffixIcon: IconButton(
                        tooltip: 'Jump to SA Town/Area',
                        icon: const Icon(Icons.my_location,
                            color: Color(0xFFFF4D6D)),
                        onPressed: () =>
                            notifier.searchAndJumpToSaArea(_searchCtrl.text),
                      ),
                      filled: true,
                      fillColor: const Color(0xFF24050E),
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(14),
                        borderSide:
                            const BorderSide(color: Color(0xFF800020)),
                      ),
                    ),
                    onChanged: notifier.setSearchQuery,
                    onSubmitted: notifier.searchAndJumpToSaArea,
                  ),
                  const SizedBox(height: 10),
                  SingleChildScrollView(
                    scrollDirection: Axis.horizontal,
                    child: Row(
                      children: [
                        ChoiceChip(
                          label: const Text('All Sectors'),
                          selected: state.sectorFilter == null,
                          onSelected: (_) => notifier.setSectorFilter(null),
                        ),
                        const SizedBox(width: 6),
                        ChoiceChip(
                          label: const Text('Public (Gov)'),
                          selected: state.sectorFilter ==
                              HealthcareSector.publicSector,
                          onSelected: (_) => notifier
                              .setSectorFilter(HealthcareSector.publicSector),
                        ),
                        const SizedBox(width: 6),
                        ChoiceChip(
                          label: const Text('Private'),
                          selected: state.sectorFilter ==
                              HealthcareSector.privateSector,
                          onSelected: (_) => notifier
                              .setSectorFilter(HealthcareSector.privateSector),
                        ),
                        const SizedBox(width: 10),
                        ChoiceChip(
                          label: const Text('Hospitals'),
                          selected: state.kindFilter == FacilityKind.hospital,
                          onSelected: (v) => notifier.setKindFilter(
                              v ? FacilityKind.hospital : null),
                        ),
                        const SizedBox(width: 6),
                        ChoiceChip(
                          label: const Text('Clinics'),
                          selected: state.kindFilter == FacilityKind.clinic,
                          onSelected: (v) => notifier
                              .setKindFilter(v ? FacilityKind.clinic : null),
                        ),
                        const SizedBox(width: 8),
                        DropdownButton<String>(
                          dropdownColor: const Color(0xFF24050E),
                          value: state.provinceFilter,
                          items: const [
                            DropdownMenuItem(
                                value: 'All', child: Text('All 9 Provinces')),
                            DropdownMenuItem(
                                value: 'Gauteng', child: Text('Gauteng')),
                            DropdownMenuItem(
                                value: 'Western Cape',
                                child: Text('Western Cape')),
                            DropdownMenuItem(
                                value: 'KwaZulu-Natal',
                                child: Text('KwaZulu-Natal')),
                            DropdownMenuItem(
                                value: 'Eastern Cape',
                                child: Text('Eastern Cape')),
                            DropdownMenuItem(
                                value: 'Free State', child: Text('Free State')),
                            DropdownMenuItem(
                                value: 'Limpopo', child: Text('Limpopo')),
                            DropdownMenuItem(
                                value: 'Mpumalanga', child: Text('Mpumalanga')),
                            DropdownMenuItem(
                                value: 'North West', child: Text('North West')),
                            DropdownMenuItem(
                                value: 'Northern Cape',
                                child: Text('Northern Cape')),
                          ],
                          onChanged: (v) {
                            if (v != null) notifier.setProvinceFilter(v);
                          },
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
          if (_showMap)
            SliverToBoxAdapter(
              child: Container(
                height: 280,
                margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
                clipBehavior: Clip.antiAlias,
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(18),
                  border: Border.all(color: const Color(0xFF9F1239)),
                ),
                child: FlutterMap(
                  options: MapOptions(
                    initialCenter: LatLng(state.userLat, state.userLng),
                    initialZoom: 9.8,
                    onTap: (_, point) {
                      notifier.setPresetLocation(
                        point.latitude,
                        point.longitude,
                        'Pinned SA GPS (${point.latitude.toStringAsFixed(3)}, ${point.longitude.toStringAsFixed(3)})',
                      );
                    },
                  ),
                  children: [
                    TileLayer(
                      urlTemplate: EnvConfig.osmTileUrl,
                      userAgentPackageName: 'za.org.clinicfinder.national',
                    ),
                    MarkerLayer(
                      markers: [
                        Marker(
                          point: LatLng(state.userLat, state.userLng),
                          width: 40,
                          height: 40,
                          child: const Icon(Icons.person_pin_circle,
                              color: Color(0xFFFF2A55), size: 38),
                        ),
                        ...items.take(160).map(
                              (entry) => Marker(
                                point: LatLng(entry.clinic.latitude,
                                    entry.clinic.longitude),
                                width: 32,
                                height: 32,
                                child: GestureDetector(
                                  onTap: () {
                                    Navigator.of(context).push(
                                      MaterialPageRoute(
                                        builder: (_) => DetailScreen(
                                            item: entry,
                                            userLat: state.userLat,
                                            userLng: state.userLng),
                                      ),
                                    );
                                  },
                                  child: CircleAvatar(
                                    backgroundColor: entry.clinic.sector ==
                                            HealthcareSector.publicSector
                                        ? const Color(0xFFDC2626)
                                        : const Color(0xFFD97706),
                                    child: Text(
                                      entry.clinic.kind == FacilityKind.hospital
                                          ? 'H'
                                          : 'C',
                                      style: const TextStyle(
                                          color: Colors.white,
                                          fontSize: 11,
                                          fontWeight: FontWeight.w900),
                                    ),
                                  ),
                                ),
                              ),
                            ),
                      ],
                    ),
                  ],
                ),
              ),
            ),
          SliverToBoxAdapter(
            child: Container(
              margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: const Color(0xFF21050D),
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: const Color(0xFF800020)),
              ),
              child: Row(
                children: [
                  SizedBox(
                    width: 68,
                    height: 68,
                    child: PieChart(
                      PieChartData(
                        sectionsSpace: 2,
                        centerSpaceRadius: 14,
                        sections: [
                          PieChartSectionData(
                            value: pubCount.toDouble(),
                            color: const Color(0xFFEF4444),
                            title: '$pubCount',
                            radius: 17,
                            titleStyle: const TextStyle(
                                fontSize: 10,
                                fontWeight: FontWeight.bold,
                                color: Colors.white),
                          ),
                          PieChartSectionData(
                            value: privCount.toDouble(),
                            color: const Color(0xFFF59E0B),
                            title: '$privCount',
                            radius: 17,
                            titleStyle: const TextStyle(
                                fontSize: 10,
                                fontWeight: FontWeight.bold,
                                color: Colors.white),
                          ),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(width: 14),
                  Expanded(
                    child: Text(
                      'Nationwide SA Coverage: $pubCount Public Hospitals & Free Clinics + $privCount Private Hospitals & Clinics ranked closest to ${state.locationLabel}.',
                      style: const TextStyle(
                          color: Color(0xFFFECDD3), fontSize: 12.5),
                    ),
                  ),
                ],
              ),
            ),
          ),
          SliverList.builder(
            itemCount: items.length,
            itemBuilder: (context, index) {
              final entry = items[index];
              final c = entry.clinic;
              final isFav = state.favouriteIds.contains(c.id);
              return Card(
                color: const Color(0xFF260610),
                margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(16),
                  side: BorderSide(
                    color: c.sector == HealthcareSector.publicSector
                        ? const Color(0xFFE11D48)
                        : const Color(0xFFD97706),
                  ),
                ),
                child: ListTile(
                  contentPadding:
                      const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
                  title: Text(
                    c.name,
                    style: const TextStyle(
                        color: Colors.white, fontWeight: FontWeight.w800),
                  ),
                  subtitle: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const SizedBox(height: 4),
                      Text(
                        '${c.sectorLabel} ${c.kindLabel} · ${c.city} (${c.province})',
                        style: const TextStyle(
                            color: Color(0xFFFDA4AF), fontSize: 12.5),
                      ),
                      const SizedBox(height: 3),
                      Text(
                        '${entry.distanceKm.toStringAsFixed(1)} km away (~${entry.estimatedDriveMins} min drive) · ${c.openHours}',
                        style: const TextStyle(
                            color: Color(0xFFC28695), fontSize: 12),
                      ),
                    ],
                  ),
                  trailing: IconButton(
                    icon: Icon(
                      isFav ? Icons.favorite : Icons.favorite_border,
                      color: const Color(0xFFFF4D6D),
                    ),
                    onPressed: () => notifier.toggleFavourite(c.id),
                  ),
                  onTap: () {
                    Navigator.of(context).push(
                      MaterialPageRoute(
                        builder: (_) => DetailScreen(
                          item: entry,
                          userLat: state.userLat,
                          userLng: state.userLng,
                        ),
                      ),
                    );
                  },
                ),
              );
            },
          ),
        ],
      ),
    );
  }
}
