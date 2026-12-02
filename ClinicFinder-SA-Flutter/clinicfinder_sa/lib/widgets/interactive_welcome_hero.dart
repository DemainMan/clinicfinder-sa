import 'dart:math' as math;
import 'package:flutter/material.dart';

class InteractiveWelcomeHero extends StatefulWidget {
  final VoidCallback onLocateMe;
  final VoidCallback onEmergencySos;
  final String locationLabel;

  const InteractiveWelcomeHero({
    super.key,
    required this.onLocateMe,
    required this.onEmergencySos,
    required this.locationLabel,
  });

  @override
  State<InteractiveWelcomeHero> createState() => _InteractiveWelcomeHeroState();
}

class _InteractiveWelcomeHeroState extends State<InteractiveWelcomeHero>
    with TickerProviderStateMixin {
  late final AnimationController _ecgController;
  late final AnimationController _strobeController;

  double _tiltX = 0;
  double _tiltY = 0;
  bool _highAlertSiren = false;
  int _crewGreetingIdx = 0;

  static const _crewMessages = [
    'Sawubona · Dumelang! Tap our ambulance lightbar, tilt the graphic, or lock onto your Gauteng GPS.',
    'Public & Private Hospitals and Free Primary Clinics across Gauteng are ranked by real-time GPS distance.',
    'Life-threatening emergency? Tap 24/7 SOS to dial 112 / 10177 with your exact Gauteng coordinates.',
  ];

  @override
  void initState() {
    super.initState();
    _ecgController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 2200),
    )..repeat();
    _strobeController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 520),
    )..repeat(reverse: true);
  }

  @override
  void dispose() {
    _ecgController.dispose();
    _strobeController.dispose();
    super.dispose();
  }

  void _updateTilt(Offset localPosition, Size size) {
    final dx = (localPosition.dx / size.width) - 0.5;
    final dy = (localPosition.dy / size.height) - 0.5;
    setState(() {
      _tiltY = (dx * 0.22).clamp(-0.14, 0.14);
      _tiltX = (-dy * 0.18).clamp(-0.12, 0.12);
    });
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.fromLTRB(16, 12, 16, 8),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          colors: [Color(0xFF2E0813), Color(0xFF150308)],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        borderRadius: BorderRadius.circular(22),
        border: Border.all(color: const Color(0xFFFF3B5C).withValues(alpha: 0.45)),
        boxShadow: const [
          BoxShadow(
            color: Color(0x66800020),
            blurRadius: 28,
            offset: Offset(0, 12),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Interactive 3D Motion Ambulance & Welcoming Emergency Workers Stage
          LayoutBuilder(
            builder: (context, constraints) {
              final cardSize = Size(constraints.maxWidth, 250);
              return GestureDetector(
                onPanUpdate: (d) => _updateTilt(d.localPosition, cardSize),
                onPanEnd: (_) => setState(() {
                  _tiltX = 0;
                  _tiltY = 0;
                }),
                onTap: () => setState(() {
                  _crewGreetingIdx =
                      (_crewGreetingIdx + 1) % _crewMessages.length;
                }),
                child: MouseRegion(
                  onHover: (e) => _updateTilt(e.localPosition, cardSize),
                  onExit: (_) => setState(() {
                    _tiltX = 0;
                    _tiltY = 0;
                  }),
                  child: Transform(
                    alignment: Alignment.center,
                    transform: Matrix4.identity()
                      ..setEntry(3, 2, 0.001)
                      ..rotateX(_tiltX)
                      ..rotateY(_tiltY),
                    child: ClipRRect(
                      borderRadius: BorderRadius.circular(18),
                      child: SizedBox(
                        height: 250,
                        width: double.infinity,
                        child: Stack(
                          fit: StackFit.expand,
                          children: [
                            Image.asset(
                              'assets/images/hero-emergency-welcome.jpg',
                              fit: BoxFit.cover,
                              alignment: const Alignment(0, -0.35),
                            ),
                            // Dark Red & Maroon Vignette
                            Container(
                              decoration: const BoxDecoration(
                                gradient: LinearGradient(
                                  begin: Alignment.topCenter,
                                  end: Alignment.bottomCenter,
                                  colors: [
                                    Color(0x331A0309),
                                    Color(0x111A0309),
                                    Color(0xEE120206),
                                  ],
                                ),
                              ),
                            ),
                            // Animated Flashing Ambulance Lightbar Beacons
                            AnimatedBuilder(
                              animation: _strobeController,
                              builder: (context, _) {
                                final v = _strobeController.value;
                                return Positioned(
                                  top: 16,
                                  right: 70,
                                  child: GestureDetector(
                                    onTap: () => setState(
                                        () => _highAlertSiren = !_highAlertSiren),
                                    child: Container(
                                      width: 96,
                                      height: 36,
                                      decoration: BoxDecoration(
                                        shape: BoxShape.circle,
                                        boxShadow: [
                                          BoxShadow(
                                            color: const Color(0xFFFF2A55)
                                                .withValues(
                                                    alpha: _highAlertSiren
                                                        ? 0.92
                                                        : 0.35 + v * 0.55),
                                            blurRadius:
                                                _highAlertSiren ? 36 : 22,
                                            spreadRadius:
                                                _highAlertSiren ? 12 : 5,
                                          ),
                                        ],
                                      ),
                                    ),
                                  ),
                                );
                              },
                            ),
                            // Interactive Hotspot: Gauteng GPS Radar
                            Positioned(
                              top: 12,
                              left: 12,
                              child: ActionChip(
                                backgroundColor: const Color(0xCC24040C),
                                side: const BorderSide(color: Color(0xFFFF4D6D)),
                                avatar: const Icon(Icons.my_location,
                                    size: 15, color: Color(0xFFFF4D6D)),
                                label: Text(
                                  widget.locationLabel,
                                  style: const TextStyle(
                                      color: Colors.white,
                                      fontSize: 11,
                                      fontWeight: FontWeight.bold),
                                ),
                                onPressed: widget.onLocateMe,
                              ),
                            ),
                            // Interactive Hotspot: Toggle Siren / SOS
                            Positioned(
                              top: 12,
                              right: 12,
                              child: ActionChip(
                                backgroundColor: _highAlertSiren
                                    ? const Color(0xFFDC2626)
                                    : const Color(0xCC3B0714),
                                side: const BorderSide(color: Color(0xFFFDA4AF)),
                                avatar: const Icon(Icons.emergency_share,
                                    size: 15, color: Colors.white),
                                label: Text(
                                  _highAlertSiren ? 'SIREN ON · SOS' : '24/7 EMS',
                                  style: const TextStyle(
                                      color: Colors.white,
                                      fontSize: 11,
                                      fontWeight: FontWeight.w800),
                                ),
                                onPressed: () {
                                  setState(
                                      () => _highAlertSiren = !_highAlertSiren);
                                  widget.onEmergencySos();
                                },
                              ),
                            ),
                            // Bottom Live Animated ECG Waveform
                            Positioned(
                              left: 0,
                              right: 0,
                              bottom: 0,
                              height: 54,
                              child: AnimatedBuilder(
                                animation: _ecgController,
                                builder: (context, _) => CustomPaint(
                                  painter: _EcgWavePainter(
                                    progress: _ecgController.value,
                                    boost: _highAlertSiren,
                                  ),
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ),
                ),
              );
            },
          ),
          const SizedBox(height: 14),
          const Text(
            'Gauteng Public & Private Healthcare GPS',
            style: TextStyle(
              color: Colors.white,
              fontSize: 20,
              fontWeight: FontWeight.w900,
            ),
          ),
          const SizedBox(height: 6),
          Text(
            _crewMessages[_crewGreetingIdx],
            style: const TextStyle(
              color: Color(0xFFFECDD3),
              fontSize: 13,
              height: 1.4,
            ),
          ),
        ],
      ),
    );
  }
}

class _EcgWavePainter extends CustomPainter {
  final double progress;
  final bool boost;

  _EcgWavePainter({required this.progress, required this.boost});

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = boost ? const Color(0xFFFF2A55) : const Color(0xFFF43F5E)
      ..strokeWidth = boost ? 2.6 : 2.0
      ..style = PaintingStyle.stroke;

    final path = Path();
    final midY = size.height * 0.62;
    final shift = progress * 160.0;

    for (double x = 0; x <= size.width; x += 2) {
      final cycle = (x + shift) % 160.0;
      double dy = 0;
      if (cycle > 45 && cycle < 53) {
        dy = -5 * math.sin(((cycle - 45) / 8) * math.pi);
      } else if (cycle >= 58 && cycle < 66) {
        dy = -(boost ? 26 : 19) * math.sin(((cycle - 58) / 8) * math.pi);
      } else if (cycle >= 66 && cycle < 73) {
        dy = 9 * math.sin(((cycle - 66) / 7) * math.pi);
      } else if (cycle >= 84 && cycle < 100) {
        dy = -7 * math.sin(((cycle - 84) / 16) * math.pi);
      }
      if (x == 0) {
        path.moveTo(x, midY + dy);
      } else {
        path.lineTo(x, midY + dy);
      }
    }
    canvas.drawPath(path, paint);
  }

  @override
  bool shouldRepaint(covariant _EcgWavePainter oldDelegate) =>
      oldDelegate.progress != progress || oldDelegate.boost != boost;
}
