import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  Ambulance,
  CheckCircle2,
  Compass,
  HeartPulse,
  PhoneCall,
  Radio,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  Volume2,
} from 'lucide-react';
import { TRIAGE_OPTIONS, TriageCategory } from '../data/gautengFacilities';

interface InteractiveWelcomeHeroProps {
  activeTriage: TriageCategory | null;
  onSelectTriage: (triage: TriageCategory | null) => void;
  onLocateMe: () => void;
  onOpenEmergencyModal: () => void;
  onJumpNearestEmergency: () => void;
  userLocationLabel: string;
  totalPublicCount: number;
  totalPrivateCount: number;
  nearestFacilityName: string;
  nearestDistanceKm: number;
}

type BeaconMode = 'welcome' | 'dispatch' | 'radar';

const CREW_MESSAGES = [
  {
    speaker: 'SA Paramedic Crew · Public EMS & Private Response',
    greeting: 'Sawubona · Molo · Dumelang · Goeiedag · Welcome!',
    message:
      'Search any town, township, suburb, or city across all 9 South African provinces — we instantly pinpoint the closest Public & Private Hospitals and Clinics.',
  },
  {
    speaker: 'Lead Triage Paramedic · Ndlovu',
    greeting: 'Nationwide Public & Private Care Ready 24/7',
    message:
      'From Cape Town, Durban, and Gqeberha to Johannesburg, Polokwane, Bloemfontein, Mbombela, Rustenburg & Kimberley — compare Free Clinics and Private ERs in one tap.',
  },
  {
    speaker: 'Critical Care Medic · Naidoo',
    greeting: 'Every Second Counts Anywhere in Mzansi',
    message:
      'In a life-threatening emergency, tap our Ambulance Beacon or dial 112 / 10177 immediately — we lock onto your exact South African GPS coordinates.',
  },
];

export const InteractiveWelcomeHero: React.FC<InteractiveWelcomeHeroProps> = ({
  activeTriage,
  onSelectTriage,
  onLocateMe,
  onOpenEmergencyModal,
  onJumpNearestEmergency,
  userLocationLabel,
  totalPublicCount,
  totalPrivateCount,
  nearestFacilityName,
  nearestDistanceKm,
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [tilt, setTilt] = useState({ rx: 0, ry: 0, spotX: 55, spotY: 38 });
  const [isHovered, setIsHovered] = useState(false);
  const [beaconMode, setBeaconMode] = useState<BeaconMode>('welcome');
  const [crewMessageIdx, setCrewMessageIdx] = useState(0);
  const [activeHotspot, setActiveHotspot] = useState<'crew' | 'ambulance' | 'skyline' | null>('crew');
  const [pulseWaveBoost, setPulseWaveBoost] = useState(false);
  const [heartRate, setHeartRate] = useState(76);

  useEffect(() => {
    const base = beaconMode === 'dispatch' ? 112 : beaconMode === 'radar' ? 92 : isHovered ? 84 : 74;
    setHeartRate(base);
  }, [beaconMode, isHovered]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let phase = 0;

    const particles = Array.from({ length: 18 }, (_, i) => ({
      x: (i / 18) * 900,
      y: 20 + Math.random() * 65,
      size: 2.5 + Math.random() * 3.5,
      speedY: 0.25 + Math.random() * 0.45,
      alpha: 0.25 + Math.random() * 0.5,
    }));

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      for (const p of particles) {
        p.y -= p.speedY * (beaconMode === 'dispatch' ? 1.8 : 1);
        if (p.y < 6) p.y = h - 6;
        ctx.save();
        ctx.strokeStyle = `rgba(255, 92, 122, ${p.alpha})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(p.x - p.size, p.y);
        ctx.lineTo(p.x + p.size, p.y);
        ctx.moveTo(p.x, p.y - p.size);
        ctx.lineTo(p.x, p.y + p.size);
        ctx.stroke();
        ctx.restore();
      }

      const speed = beaconMode === 'dispatch' ? 4.8 : isHovered || pulseWaveBoost ? 3.4 : 2.2;
      phase = (phase + speed) % 180;

      ctx.save();
      ctx.beginPath();
      const midY = h * 0.64;

      for (let x = 0; x < w; x += 2) {
        const cycle = (x + phase * 2.2) % 180;
        let yOffset = 0;
        if (cycle > 40 && cycle < 50) {
          yOffset = -5 * Math.sin(((cycle - 40) / 10) * Math.PI);
        } else if (cycle >= 56 && cycle < 61) {
          yOffset = 6;
        } else if (cycle >= 61 && cycle < 69) {
          const amp = beaconMode === 'dispatch' || pulseWaveBoost ? 32 : 24;
          yOffset = -amp * Math.sin(((cycle - 61) / 8) * Math.PI);
        } else if (cycle >= 69 && cycle < 76) {
          yOffset = 11 * Math.sin(((cycle - 69) / 7) * Math.PI);
        } else if (cycle >= 88 && cycle < 106) {
          yOffset = -8 * Math.sin(((cycle - 88) / 18) * Math.PI);
        }

        const py = midY + yOffset;
        if (x === 0) ctx.moveTo(x, py);
        else ctx.lineTo(x, py);
      }

      const grad = ctx.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, 'rgba(128, 0, 32, 0.15)');
      grad.addColorStop(0.25, 'rgba(220, 38, 38, 0.85)');
      grad.addColorStop(0.6, 'rgba(255, 77, 109, 1)');
      grad.addColorStop(1, 'rgba(177, 18, 38, 0.25)');

      ctx.strokeStyle = grad;
      ctx.lineWidth = beaconMode === 'dispatch' ? 2.8 : 2.2;
      ctx.shadowColor = '#ff2a55';
      ctx.shadowBlur = 12;
      ctx.stroke();
      ctx.restore();

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [beaconMode, isHovered, pulseWaveBoost]);

  const handlePointerMove = (clientX: number, clientY: number) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (clientX - rect.left) / rect.width;
    const py = (clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * 11;
    const rx = (0.5 - py) * 9;
    setTilt({
      rx: Math.max(-6, Math.min(6, rx)),
      ry: Math.max(-7, Math.min(7, ry)),
      spotX: Math.round(px * 100),
      spotY: Math.round(py * 100),
    });
  };

  const triggerManualPulse = () => {
    setPulseWaveBoost(true);
    setCrewMessageIdx((prev) => (prev + 1) % CREW_MESSAGES.length);
    setTimeout(() => setPulseWaveBoost(false), 1400);
  };

  const currentCrewMsg = CREW_MESSAGES[crewMessageIdx];

  return (
    <section className="hero-shell">
      <div className="hero-grid">
        <div className="hero-copy-col">
          <div className="hero-pill-row">
            <span className="live-status-pill">
              <span className="pulse-dot" />
              ALL 9 SA PROVINCES · PUBLIC &amp; PRIVATE GPS
            </span>
            <span className="free-badge-pill">100% FREE · iOS · ANDROID · WEB</span>
          </div>

          <h1 className="hero-headline">
            South Africa Emergency &amp; Healthcare{' '}
            <span className="text-crimson-glow">Command Locator</span>
          </h1>

          <p className="hero-subtext">
            Search any town, township, suburb, or city across <strong>all 9 Provinces of South Africa</strong> to
            instantly find your <strong>closest Public or Private Area, Hospital, and Clinic</strong> with live GPS
            distance, drive time, and 24/7 casualty triage.
          </p>

          <div
            className={`crew-speech-card ${pulseWaveBoost ? 'speech-boost' : ''}`}
            onClick={triggerManualPulse}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && triggerManualPulse()}
            title="Click to cycle paramedic crew guidance"
          >
            <div className="crew-speech-avatar">
              <Stethoscope size={20} />
            </div>
            <div className="crew-speech-body">
              <div className="crew-speech-header">
                <span className="crew-speaker-tag">{currentCrewMsg.speaker}</span>
                <span className="crew-tap-hint">
                  <Volume2 size={12} /> Tap to talk ({crewMessageIdx + 1}/{CREW_MESSAGES.length})
                </span>
              </div>
              <div className="crew-greeting">{currentCrewMsg.greeting}</div>
              <p className="crew-message">{currentCrewMsg.message}</p>
            </div>
          </div>

          <div className="hero-cta-row">
            <button type="button" className="btn-emergency-primary" onClick={onJumpNearestEmergency}>
              <Ambulance size={19} />
              <span>
                Nearest 24/7 Hospital ({nearestDistanceKm.toFixed(1)} km)
              </span>
            </button>
            <button type="button" className="btn-maroon-glass" onClick={onLocateMe}>
              <Compass size={18} />
              <span>Lock My SA GPS</span>
            </button>
            <button type="button" className="btn-siren-outline" onClick={onOpenEmergencyModal}>
              <PhoneCall size={17} />
              <span>112 / 10177 EMS</span>
            </button>
          </div>

          <div className="hero-stats-strip">
            <div className="stat-chip">
              <span className="stat-num">{totalPublicCount}</span>
              <span className="stat-lbl">SA Public Hospitals &amp; Free Clinics</span>
            </div>
            <div className="stat-divider" />
            <div className="stat-chip">
              <span className="stat-num">{totalPrivateCount}</span>
              <span className="stat-lbl">SA Private Hospitals &amp; Day Clinics</span>
            </div>
            <div className="stat-divider" />
            <div className="stat-chip">
              <span className="stat-num stat-truncate">{nearestFacilityName}</span>
              <span className="stat-lbl">Closest to {userLocationLabel}</span>
            </div>
          </div>
        </div>

        <div className="hero-visual-col">
          <div
            ref={cardRef}
            className={`interactive-graphic-stage mode-${beaconMode} ${pulseWaveBoost ? 'stage-pulse-ring' : ''}`}
            onMouseEnter={() => setIsHovered(true)}
            onMouseMove={(e) => handlePointerMove(e.clientX, e.clientY)}
            onMouseLeave={() => {
              setIsHovered(false);
              setTilt({ rx: 0, ry: 0, spotX: 55, spotY: 38 });
            }}
            onTouchMove={(e) => {
              if (e.touches[0]) handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
            }}
            style={{
              transform: `perspective(1100px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            }}
          >
            <img
              src={`${import.meta.env.BASE_URL}images/hero-emergency-welcome.jpg`}
              alt="South African emergency medical workers and ambulance welcoming patients across South Africa"
              className="hero-crew-photo"
              style={{
                transform: `scale(${isHovered ? 1.045 : 1.02}) translate(${-tilt.ry * 1.1}px, ${tilt.rx * 1.1}px)`,
              }}
            />

            <div
              className="graphic-cursor-spotlight"
              style={{
                background: `radial-gradient(circle 240px at ${tilt.spotX}% ${tilt.spotY}%, rgba(255, 56, 92, 0.28), rgba(128, 0, 32, 0.14) 48%, transparent 75%)`,
              }}
            />

            <div className="graphic-maroon-vignette" />

            <button
              type="button"
              className="ambulance-roof-beacon-trigger"
              onClick={() =>
                setBeaconMode((m) => (m === 'dispatch' ? 'welcome' : 'dispatch'))
              }
              title="Click ambulance roof lightbar to toggle Emergency Strobe!"
              aria-label="Toggle Ambulance Emergency Strobe Lights"
            >
              <span className="beacon-flare beacon-blue" />
              <span className="beacon-flare beacon-red-left" />
              <span className="beacon-flare beacon-red-right" />
              <span className="beacon-sweep-beam" />
            </button>

            <div className="ambulance-grille-strobe" aria-hidden="true" />

            {beaconMode === 'radar' && (
              <div className="gauteng-radar-overlay" aria-hidden="true">
                <div className="radar-sweep-cone" />
                <div className="radar-ring r1" />
                <div className="radar-ring r2" />
                <div className="radar-ring r3" />
              </div>
            )}

            <button
              type="button"
              className={`graphic-hotspot hotspot-skyline ${activeHotspot === 'skyline' ? 'active' : ''}`}
              onClick={() => {
                setActiveHotspot('skyline');
                setBeaconMode('radar');
                onLocateMe();
              }}
              style={{
                transform: `translate(${tilt.ry * 1.4}px, ${-tilt.rx * 1.4}px)`,
              }}
            >
              <span className="hotspot-ping" />
              <Radio size={14} />
              <span className="hotspot-label">SA National · GPS Radar</span>
            </button>

            <button
              type="button"
              className={`graphic-hotspot hotspot-ambulance ${activeHotspot === 'ambulance' ? 'active' : ''}`}
              onClick={() => {
                setActiveHotspot('ambulance');
                setBeaconMode('dispatch');
                onOpenEmergencyModal();
              }}
              style={{
                transform: `translate(${tilt.ry * 1.6}px, ${-tilt.rx * 1.6}px)`,
              }}
            >
              <span className="hotspot-ping hotspot-ping-fast" />
              <ShieldAlert size={14} />
              <span className="hotspot-label">24/7 Ambulance · Tap for EMS</span>
            </button>

            <button
              type="button"
              className={`graphic-hotspot hotspot-crew ${activeHotspot === 'crew' ? 'active' : ''}`}
              onClick={() => {
                setActiveHotspot('crew');
                triggerManualPulse();
              }}
              style={{
                transform: `translate(${tilt.ry * 1.8}px, ${-tilt.rx * 1.8}px)`,
              }}
            >
              <span className="hotspot-ping" />
              <HeartPulse size={14} />
              <span className="hotspot-label">Welcome Crew · Tap to Interact</span>
            </button>

            <div
              className="graphic-telemetry-hud"
              style={{
                transform: `translate(${tilt.ry * 1.2}px, ${-tilt.rx * 1.2}px)`,
              }}
            >
              <Activity size={15} className="telemetry-icon-spin" />
              <div>
                <div className="telemetry-bpm">{heartRate} BPM · 9 PROVINCES</div>
                <div className="telemetry-sub">{userLocationLabel}</div>
              </div>
            </div>

            <div
              className="ecg-canvas-bar"
              onClick={triggerManualPulse}
              title="Interactive Vital Wave — Click to send a pulse!"
            >
              <canvas ref={canvasRef} width={760} height={74} className="ecg-canvas" />
              <div className="ecg-caption-row">
                <span className="ecg-tag">
                  <Sparkles size={12} /> Interactive 3D Motion Graphic · Hover, Tilt or Tap Hotspots
                </span>
                <div className="beacon-mode-switcher" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    className={`mode-mini-btn ${beaconMode === 'welcome' ? 'active' : ''}`}
                    onClick={() => setBeaconMode('welcome')}
                  >
                    Welcome Glow
                  </button>
                  <button
                    type="button"
                    className={`mode-mini-btn ${beaconMode === 'dispatch' ? 'active' : ''}`}
                    onClick={() => setBeaconMode('dispatch')}
                  >
                    Siren Strobe
                  </button>
                  <button
                    type="button"
                    className={`mode-mini-btn ${beaconMode === 'radar' ? 'active' : ''}`}
                    onClick={() => setBeaconMode('radar')}
                  >
                    GPS Radar
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="triage-strip-card">
        <div className="triage-strip-header">
          <div className="triage-title-group">
            <HeartPulse size={18} className="text-ruby" />
            <span className="triage-strip-title">
              Need Medical Attention Anywhere in South Africa? Pick a Symptom &amp; Auto-Rank Closest Public &amp; Private Care:
            </span>
          </div>
          {activeTriage && (
            <button
              type="button"
              className="triage-clear-btn"
              onClick={() => onSelectTriage(null)}
            >
              Show All Services
            </button>
          )}
        </div>

        <div className="triage-chips-grid">
          {TRIAGE_OPTIONS.map((opt) => {
            const selected = activeTriage === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                className={`triage-option-card ${selected ? 'selected' : ''} ${opt.urgent ? 'urgent-border' : ''}`}
                onClick={() => onSelectTriage(selected ? null : opt.id)}
              >
                <div className="triage-opt-top">
                  <span className="triage-opt-label">{opt.label}</span>
                  {selected ? (
                    <CheckCircle2 size={15} className="text-ruby" />
                  ) : opt.urgent ? (
                    <span className="urgent-dot-tag">24/7</span>
                  ) : null}
                </div>
                <span className="triage-opt-sub">{opt.subtitle}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
