import React from 'react';
import { BarChart3, Building2, Clock, HeartHandshake, ShieldCheck } from 'lucide-react';
import { EnrichedFacility } from './GautengHealthcareMap';
import { SA_PROVINCES } from '../data/southAfricaFacilities';

interface GautengAnalyticsPanelProps {
  facilities: EnrichedFacility[];
}

export const GautengAnalyticsPanel: React.FC<GautengAnalyticsPanelProps> = ({ facilities }) => {
  const pubHosp = facilities.filter((f) => f.sector === 'Public' && f.type === 'Hospital').length;
  const pubClin = facilities.filter((f) => f.sector === 'Public' && f.type === 'Clinic').length;
  const privHosp = facilities.filter((f) => f.sector === 'Private' && f.type === 'Hospital').length;
  const privClin = facilities.filter((f) => f.sector === 'Private' && f.type === 'Clinic').length;
  const total = Math.max(1, facilities.length);

  const open24hCount = facilities.filter((f) => f.emergency24h).length;
  const freeCareCount = facilities.filter((f) => f.freePrimaryCare).length;

  const provinceStats = SA_PROVINCES.map((prov) => {
    const inProv = facilities.filter((f) => f.province === prov);
    return {
      province: prov,
      publicCount: inProv.filter((f) => f.sector === 'Public').length,
      privateCount: inProv.filter((f) => f.sector === 'Private').length,
      total: inProv.length,
    };
  });

  const maxProvTotal = Math.max(1, ...provinceStats.map((r) => r.total));

  const segments = [
    { label: 'Public Hospitals', count: pubHosp, color: '#ef4444' },
    { label: 'Public Free Clinics', count: pubClin, color: '#fb7185' },
    { label: 'Private Hospitals', count: privHosp, color: '#f59e0b' },
    { label: 'Private Clinics', count: privClin, color: '#c084fc' },
  ];

  let cumulative = 0;
  const radius = 54;
  const circumference = 2 * Math.PI * radius;

  return (
    <section className="analytics-panel">
      <div className="analytics-header">
        <div>
          <h2 className="section-heading">
            <BarChart3 size={20} className="text-ruby" /> South Africa National Healthcare Coverage Intelligence
          </h2>
          <p className="section-sub">
            Live breakdown of matched Public &amp; Private Hospitals and Clinics across all 9 South African Provinces
          </p>
        </div>
        <div className="analytics-kpi-badges">
          <span className="kpi-pill">
            <Clock size={14} /> {open24hCount} Open 24/7 Emergency
          </span>
          <span className="kpi-pill kpi-free">
            <HeartHandshake size={14} /> {freeCareCount} 100% Free Primary Care
          </span>
        </div>
      </div>

      <div className="analytics-cards-grid">
        <div className="analytics-box">
          <h3 className="box-title">
            <Building2 size={16} /> Public vs Private · Hospitals &amp; Clinics
          </h3>
          <div className="donut-layout">
            <svg viewBox="0 0 140 140" className="donut-svg">
              <circle cx="70" cy="70" r={radius} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="16" />
              {segments.map((seg) => {
                const frac = seg.count / total;
                const dash = frac * circumference;
                const offset = -cumulative * circumference;
                cumulative += frac;
                return (
                  <circle
                    key={seg.label}
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="16"
                    strokeDasharray={`${dash} ${circumference - dash}`}
                    strokeDashoffset={offset}
                    transform="rotate(-90 70 70)"
                    style={{ transition: 'stroke-dasharray 0.6s ease, stroke-dashoffset 0.6s ease' }}
                  />
                );
              })}
              <text x="70" y="66" textAnchor="middle" fill="#fff" fontSize="22" fontWeight="800">
                {facilities.length}
              </text>
              <text x="70" y="83" textAnchor="middle" fill="#fda4af" fontSize="9.5" fontWeight="600">
                SA FACILITIES
              </text>
            </svg>

            <div className="donut-legend">
              {segments.map((seg) => (
                <div key={seg.label} className="donut-legend-row">
                  <span className="donut-dot" style={{ background: seg.color }} />
                  <span className="donut-lbl">{seg.label}</span>
                  <strong className="donut-val">{seg.count}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="analytics-box">
          <h3 className="box-title">
            <ShieldCheck size={16} /> All 9 South African Provinces (Public vs Private)
          </h3>
          <div className="region-bars-list">
            {provinceStats.map((r) => {
              const pubPct = (r.publicCount / maxProvTotal) * 100;
              const privPct = (r.privateCount / maxProvTotal) * 100;
              return (
                <div key={r.province} className="region-bar-item">
                  <div className="region-bar-top">
                    <span className="region-name">{r.province}</span>
                    <span className="region-counts">
                      {r.publicCount} Public · {r.privateCount} Private ({r.total})
                    </span>
                  </div>
                  <div className="region-bar-track">
                    <div
                      className="region-bar-fill fill-public"
                      style={{ width: `${pubPct}%` }}
                      title={`${r.publicCount} Public`}
                    />
                    <div
                      className="region-bar-fill fill-private"
                      style={{ width: `${privPct}%` }}
                      title={`${r.privateCount} Private`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
