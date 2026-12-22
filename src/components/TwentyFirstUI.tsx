import React, { useId, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowUpRight,
  CalendarPlus,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Minus,
  Video,
} from 'lucide-react';
import type { Center } from '../context/HnodosContext';
import { CENTER_PALETTE } from '../utils/centerColors';
import { OBSIDIAN_EASE, OBSIDIAN_SPRING, ObsidianAvatar } from './ObsidianUI';
import { ProgressRing } from './Charts';

/* -------------------------------------------------------------------------- */
/*  1. HeroAccentKpiCard (patrón Fernly @codeandchill · 21st.dev)             */
/* -------------------------------------------------------------------------- */

function hexToRgbTuple(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [66, 176, 102];
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function darkenHex(hex: string, factor = 0.72): string {
  const [r, g, b] = hexToRgbTuple(hex);
  const c = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${c(r * factor)}${c(g * factor)}${c(b * factor)}`;
}

export const HeroAccentKpiCard: React.FC<{
  label: string;
  value: string | number;
  icon: React.ReactNode;
  delta?: string;
  subtitle?: string;
  center?: 'Todos' | Center;
  series?: number[];
  onClick?: () => void;
}> = ({
  label,
  value,
  icon,
  delta,
  subtitle,
  center = 'Todos',
  series = [2, 3, 3, 4, 5, 5, 6],
  onClick,
}) => {
  const gradId = useId().replace(/:/g, '');
  const baseHex = center === 'Todos' ? '#42B066' : CENTER_PALETTE[center].main;
  const isYellow = baseHex.toUpperCase() === '#F2C035';
  const darkStart = isYellow ? '#E8B321' : darkenHex(baseHex, 0.56);
  const fg = isYellow ? '#1C1C1C' : '#FFFFFF';
  const fgMuted = isYellow ? 'rgba(28,28,28,0.74)' : 'rgba(255,255,255,0.82)';
  const pillBg = isYellow ? 'rgba(28,28,28,0.12)' : 'rgba(255,255,255,0.18)';
  const circleBg = isYellow ? 'rgba(28,28,28,0.1)' : 'rgba(255,255,255,0.18)';
  const strokeCol = isYellow ? '#1C1C1C' : '#FFFFFF';

  const w = 240;
  const h = 42;
  const max = Math.max(...series, 1);
  const min = Math.min(...series, 0);
  const span = Math.max(1, max - min);
  const pts = series.map((v, i) => ({
    x: (i / Math.max(1, series.length - 1)) * (w - 8) + 2,
    y: h - 5 - ((v - min) / span) * (h - 14),
  }));
  let lineD = pts.length ? `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}` : '';
  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1];
    const curr = pts[i];
    const cx = ((prev.x + curr.x) / 2).toFixed(1);
    lineD += ` C ${cx} ${prev.y.toFixed(1)}, ${cx} ${curr.y.toFixed(1)}, ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`;
  }
  const areaD = `${lineD} L ${pts[pts.length - 1]?.x.toFixed(1) ?? w} ${h} L ${pts[0]?.x.toFixed(1) ?? 0} ${h} Z`;
  const last = pts[pts.length - 1];

  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } } : undefined}
      style={{
        background: `linear-gradient(145deg, ${darkStart} 0%, ${baseHex} 100%)`,
        color: fg,
        borderRadius: 14,
        border: `1px solid ${isYellow ? '#d9a71c' : 'rgba(255,255,255,0.14)'}`,
        boxShadow: '0 8px 20px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.2)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 160ms ease',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-1.5px)';
        e.currentTarget.style.boxShadow = '0 12px 26px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.24)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 8px 20px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.2)';
      }}
    >
      <div style={{ padding: '0.85rem 0.95rem 0.3rem', display: 'grid', gap: 5 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.76rem', fontWeight: 600, color: fgMuted }}>
            {icon}
            {label}
          </span>
          {onClick && (
            <span
              aria-hidden="true"
              style={{
                width: 24,
                height: 24,
                borderRadius: 999,
                background: circleBg,
                color: fg,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <ArrowUpRight size={13} />
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
          <span className="tabular" style={{ fontSize: '1.78rem', fontWeight: 700, letterSpacing: '-0.038em', lineHeight: 1.05, color: fg }}>
            {value}
          </span>
          {delta && (
            <span
              className="tabular"
              style={{
                background: pillBg,
                color: fg,
                borderRadius: 999,
                padding: '0.16rem 0.46rem',
                fontSize: '0.67rem',
                fontWeight: 600,
                whiteSpace: 'nowrap',
              }}
            >
              {delta}
            </span>
          )}
        </div>

        {subtitle && (
          <div style={{ fontSize: '0.69rem', color: fgMuted, lineHeight: 1.25 }}>{subtitle}</div>
        )}
      </div>

      <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ width: '100%', height: 34, display: 'block', marginTop: 2 }} aria-hidden="true">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={strokeCol} stopOpacity="0.26" />
            <stop offset="100%" stopColor={strokeCol} stopOpacity="0.0" />
          </linearGradient>
        </defs>
        <path d={areaD} fill={`url(#${gradId})`} />
        <path d={lineD} fill="none" stroke={strokeCol} strokeWidth="2" strokeOpacity="0.88" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        {last && <circle cx={last.x} cy={last.y} r="3" fill={strokeCol} />}
      </svg>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  2. SemiDonutGauge (patrón Fernly Project Progress · 21st.dev)             */
/* -------------------------------------------------------------------------- */

export const SemiDonutGauge: React.FC<{
  completed: number;
  inProgress: number;
  pending: number;
  centerLabel?: string;
  caption?: string;
}> = ({ completed, inProgress, pending, centerLabel, caption = 'Cumplimiento global' }) => {
  const hatchId = useId().replace(/:/g, '');
  const total = Math.max(1, completed + inProgress + pending);
  const donePct = Math.round((completed / total) * 100);
  const r = 64;
  const cx = 90;
  const cy = 84;
  const halfC = Math.PI * r;
  const segDone = (completed / total) * halfC;
  const segProg = (inProgress / total) * halfC;
  const segPend = Math.max(0, halfC - segDone - segProg);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <svg viewBox="0 0 180 96" style={{ width: '100%', maxWidth: 196, overflow: 'visible' }} aria-label={caption}>
        <defs>
          <pattern id={hatchId} width="6" height="6" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
            <rect width="6" height="6" fill="#ececee" />
            <line x1="0" y1="0" x2="0" y2="6" stroke="#c8c8cf" strokeWidth="2" />
          </pattern>
        </defs>

        {/* Pista pendiente con rayado diagonal */}
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke={`url(#${hatchId})`}
          strokeWidth="18"
          strokeLinecap="round"
        />

        {/* Segmento en curso */}
        {segProg > 0 && (
          <path
            d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
            fill="none"
            stroke="#00AADD"
            strokeWidth="18"
            strokeLinecap="round"
            strokeDasharray={`${(segDone + segProg).toFixed(1)} ${halfC.toFixed(1)}`}
          />
        )}

        {/* Segmento completado */}
        {segDone > 0 && (
          <path
            d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
            fill="none"
            stroke="#42B066"
            strokeWidth="18"
            strokeLinecap="round"
            strokeDasharray={`${segDone.toFixed(1)} ${halfC.toFixed(1)}`}
          />
        )}

        <text x={cx} y={cy - 18} textAnchor="middle" fill="#161616" fontSize="24" fontWeight="700" style={{ fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.03em' }}>
          {centerLabel ?? `${donePct}%`}
        </text>
        <text x={cx} y={cy - 1} textAnchor="middle" fill="#71717a" fontSize="9.5" fontWeight="500">
          {caption}
        </text>
      </svg>

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center', fontSize: '0.68rem', color: '#5c5c5c' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <span style={{ width: 8, height: 8, borderRadius: 999, background: '#42B066' }} />
          Hecho <strong className="tabular" style={{ color: '#161616' }}>{completed}</strong>
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <span style={{ width: 8, height: 8, borderRadius: 999, background: '#00AADD' }} />
          En curso <strong className="tabular" style={{ color: '#161616' }}>{inProgress}</strong>
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <span style={{ width: 8, height: 8, borderRadius: 999, background: '#d4d4d8' }} />
          Pend. <strong className="tabular" style={{ color: '#161616' }}>{Math.max(0, Math.round((segPend / halfC) * total))}</strong>
        </span>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  3. GlowMenu (patrón Glow Menu @spoonyvu · 21st.dev)                       */
/* -------------------------------------------------------------------------- */

export interface GlowMenuOption<T extends string> {
  id: T;
  label: string;
  color: string;
  softBg: string;
  ink: string;
}

export function GlowMenu<T extends string>({
  options,
  value,
  onChange,
  layoutId = 'glow-menu',
}: {
  options: GlowMenuOption<T>[];
  value: T;
  onChange: (next: T) => void;
  layoutId?: string;
}) {
  const reduced = useReducedMotion();
  const [hoveredId, setHoveredId] = useState<T | null>(null);

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 3,
        flexWrap: 'wrap',
        background: '#ffffff',
        border: '1px solid #e7e7e7',
        borderRadius: 12,
        padding: 4,
        boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
      }}
    >
      {options.map((opt) => {
        const active = opt.id === value;
        const hovered = opt.id === hoveredId;
        const [r, g, b] = hexToRgbTuple(opt.color);
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            onMouseEnter={() => setHoveredId(opt.id)}
            onMouseLeave={() => setHoveredId(null)}
            style={{
              position: 'relative',
              border: 'none',
              background: 'transparent',
              borderRadius: 8,
              padding: '0.32rem 0.72rem',
              fontSize: '0.75rem',
              fontWeight: active ? 600 : 500,
              color: active ? '#161616' : '#5c5c5c',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              overflow: 'hidden',
              transition: 'color 140ms ease',
            }}
          >
            {/* Aura radial sutil recortada */}
            {(hovered || active) && (
              <span
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: `radial-gradient(circle at 50% 60%, rgba(${r}, ${g}, ${b}, ${active ? 0.16 : 0.11}) 0%, transparent 72%)`,
                  pointerEvents: 'none',
                  zIndex: 0,
                }}
              />
            )}
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={reduced ? { duration: 0 } : OBSIDIAN_SPRING}
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: 8,
                  border: `1px solid rgba(${r}, ${g}, ${b}, 0.36)`,
                  background: `rgba(${r}, ${g}, ${b}, 0.08)`,
                  zIndex: 0,
                }}
              />
            )}
            <span style={{ position: 'relative', zIndex: 1, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: 999,
                  background: opt.color,
                  boxShadow: active ? `0 0 0 3px rgba(${r}, ${g}, ${b}, 0.22)` : 'none',
                  transition: 'box-shadow 150ms ease',
                }}
              />
              {opt.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  4. PerforatedBookingTicket (patrón Open Slot Booking · 21st.dev)          */
/* -------------------------------------------------------------------------- */

function downloadIcsFile(params: { title: string; description: string; dateLabel: string; location: string }) {
  const now = new Date();
  const start = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000);
  start.setHours(10, 0, 0, 0);
  const end = new Date(start.getTime() + 60 * 60 * 1000);
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Mision Andalucia//HNODOS//ES',
    'BEGIN:VEVENT',
    `UID:hnodos-${Date.now()}@misionandalucia.es`,
    `DTSTAMP:${fmt(now)}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${params.title}`,
    `DESCRIPTION:${params.description} (${params.dateLabel})`,
    `LOCATION:${params.location}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `mentoria-hnodos.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export const PerforatedBookingTicket: React.FC<{
  code: string;
  mentorName: string;
  startupName: string;
  center: Center;
  dateLabel: string;
  onOpenSessions?: () => void;
  onReschedule?: () => void;
}> = ({ code, mentorName, startupName, center, dateLabel, onOpenSessions, onReschedule }) => {
  const tok = CENTER_PALETTE[center];

  return (
    <div
      style={{
        position: 'relative',
        background: '#ffffff',
        border: `1px solid ${tok.border}`,
        borderRadius: 14,
        boxShadow: '0 8px 24px rgba(0,0,0,0.06)',
        overflow: 'hidden',
      }}
    >
      <div style={{ background: tok.soft, padding: '0.78rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 22, height: 22, borderRadius: 999, background: '#42B066', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
            <Check size={13} />
          </span>
          <strong style={{ fontSize: '0.84rem', color: '#161616' }}>Mentoría reservada</strong>
        </div>
        <span className="mono" style={{ fontSize: '0.68rem', color: tok.ink, fontWeight: 700, background: '#ffffff', padding: '0.12rem 0.48rem', borderRadius: 999, border: `1px solid ${tok.border}` }}>
          {code}
        </span>
      </div>

      {/* Línea perforada con muescas laterales */}
      <div style={{ position: 'relative', height: 14, display: 'flex', alignItems: 'center', background: '#ffffff' }}>
        <span style={{ position: 'absolute', left: -8, width: 16, height: 16, borderRadius: 999, background: '#ffffff', border: `1px solid ${tok.border}` }} />
        <div style={{ flex: 1, margin: '0 14px', borderTop: `1.5px dashed ${tok.border}` }} />
        <span style={{ position: 'absolute', right: -8, width: 16, height: 16, borderRadius: 999, background: '#ffffff', border: `1px solid ${tok.border}` }} />
      </div>

      <div style={{ padding: '0.35rem 1rem 0.9rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <ObsidianAvatar name={mentorName} center={center} size={36} />
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#161616' }}>
              {mentorName} <span style={{ color: '#8c8c94', fontWeight: 400 }}>↔</span> {startupName}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.72rem', color: '#5c5c5c', marginTop: 2 }}>
              <span className="mono" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Clock size={11} /> {dateLabel}
              </span>
              <span>· Recordatorio 24h activo</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {onReschedule && (
            <button type="button" className="btn btn-sm" onClick={onReschedule}>
              Cambiar reserva
            </button>
          )}
          <button
            type="button"
            className="btn btn-sm"
            onClick={() =>
              downloadIcsFile({
                title: `Mentoría HNODOS: ${startupName} & ${mentorName}`,
                description: `Sesión 1:1 en centro ${center} (${code})`,
                dateLabel,
                location: 'Sala virtual HNODOS',
              })
            }
          >
            <CalendarPlus size={13} /> Descargar .ics
          </button>
          {onOpenSessions && (
            <button type="button" className="btn btn-primary btn-sm" onClick={onOpenSessions}>
              <Video size={13} /> Ver sesión
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  5. MilestoneTimeline (patrón Incident Status Timeline · 21st.dev)         */
/* -------------------------------------------------------------------------- */

export interface TimelineEntry {
  id: string;
  label: string;
  timestamp: string;
  detail: string;
  status: 'ok' | 'current' | 'warn' | 'pending';
}

export const MilestoneTimeline: React.FC<{
  title?: string;
  entries: TimelineEntry[];
  defaultOpen?: boolean;
}> = ({ title = 'Trazabilidad y auditoría del acta', entries, defaultOpen = false }) => {
  const [open, setOpen] = useState(defaultOpen);

  const dotColor = (s: TimelineEntry['status']) =>
    s === 'ok' ? '#42B066' : s === 'current' ? '#00AADD' : s === 'warn' ? '#F2C035' : '#d4d4d8';

  return (
    <div style={{ border: '1px solid #ececee', borderRadius: 10, background: '#fafafa', overflow: 'hidden' }}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        style={{
          width: '100%',
          border: 'none',
          background: 'transparent',
          padding: '0.52rem 0.78rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer',
          fontSize: '0.74rem',
          fontWeight: 600,
          color: '#3f3f46',
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
          <span style={{ width: 7, height: 7, borderRadius: 999, background: entries.some((e) => e.status === 'warn') ? '#F2C035' : '#42B066' }} />
          {title}
          <span className="mono" style={{ fontSize: '0.67rem', color: '#8c8c94', fontWeight: 500 }}>
            ({entries.filter((e) => e.status === 'ok').length}/{entries.length} hitos)
          </span>
        </span>
        {open ? <ChevronUp size={14} color="#71717a" /> : <ChevronDown size={14} color="#71717a" />}
      </button>

      {open && (
        <div style={{ padding: '0.2rem 0.9rem 0.8rem', borderTop: '1px solid #ececee', display: 'grid', gap: 0 }}>
          {entries.map((item, idx) => {
            const isLast = idx === entries.length - 1;
            const col = dotColor(item.status);
            return (
              <div key={item.id} style={{ display: 'grid', gridTemplateColumns: '16px 1fr auto', gap: 10, alignItems: 'start' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%' }}>
                  <span
                    style={{
                      width: 9,
                      height: 9,
                      borderRadius: 999,
                      background: col,
                      marginTop: 11,
                      boxShadow: item.status === 'current' ? '0 0 0 3px rgba(0,170,221,0.22)' : 'none',
                      flexShrink: 0,
                    }}
                  />
                  {!isLast && <span style={{ width: 1, flex: 1, minHeight: 16, background: '#e2e2e6', marginTop: 3 }} />}
                </div>
                <div style={{ padding: '0.45rem 0 0.35rem' }}>
                  <div style={{ fontSize: '0.76rem', fontWeight: 600, color: item.status === 'pending' ? '#71717a' : '#161616' }}>
                    {item.label}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: '#71717a' }}>{item.detail}</div>
                </div>
                <span className="mono" style={{ fontSize: '0.65rem', color: '#8c8c94', paddingTop: 9, whiteSpace: 'nowrap' }}>
                  {item.timestamp}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  6. RadialMetricCard (patrón Stats cards w/ circular progress · 21st.dev)  */
/* -------------------------------------------------------------------------- */

export const RadialMetricCard: React.FC<{
  label: string;
  valueText: string;
  subtitle: string;
  pct: number;
  color: string;
  onClick?: () => void;
}> = ({ label, valueText, subtitle, pct, color, onClick }) => (
  <div
    onClick={onClick}
    role={onClick ? 'button' : undefined}
    tabIndex={onClick ? 0 : undefined}
    style={{
      background: '#f7f7f8',
      border: '1px solid #ececee',
      borderRadius: 12,
      padding: '0.75rem 0.9rem',
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      cursor: onClick ? 'pointer' : 'default',
      transition: 'border-color 150ms ease, background 150ms ease',
    }}
  >
    <ProgressRing value={pct} size={58} stroke={6} color={color} />
    <div style={{ minWidth: 0, flex: 1 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '0.7rem', fontWeight: 500, color: '#5c5c5c' }}>{label}</span>
        {onClick && <ArrowUpRight size={13} color="#71717a" />}
      </div>
      <div className="tabular" style={{ fontSize: '1.18rem', fontWeight: 700, color: '#161616', letterSpacing: '-0.025em', lineHeight: 1.2 }}>
        {valueText}
      </div>
      <div style={{ fontSize: '0.67rem', color: '#71717a' }}>{subtitle}</div>
    </div>
  </div>
);

/* -------------------------------------------------------------------------- */
/*  7. FloatingQuickDock (patrón Floating Dock @manuarora700 · 21st.dev)      */
/* -------------------------------------------------------------------------- */

export interface DockAction {
  id: string;
  label: string;
  icon: React.ReactNode;
  active?: boolean;
  accent?: string;
  dividerBefore?: boolean;
  onClick: () => void;
}

export const FloatingQuickDock: React.FC<{ actions: DockAction[] }> = ({ actions }) => {
  const reduced = useReducedMotion();
  const [hovered, setHovered] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState(false);

  if (collapsed) {
    return (
      <div style={{ margin: '0.2rem auto 1.25rem', width: 'fit-content', zIndex: 20 }}>
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          aria-label="Mostrar barra rápida"
          style={{
            border: '1px solid #e7e7e7',
            background: 'rgba(255,255,255,0.94)',
            backdropFilter: 'blur(12px)',
            color: '#161616',
            borderRadius: 999,
            padding: '0.32rem 0.78rem',
            fontSize: '0.71rem',
            fontWeight: 600,
            boxShadow: '0 6px 18px rgba(0,0,0,0.08)',
            cursor: 'pointer',
          }}
        >
          Accesos rápidos
        </button>
      </div>
    );
  }

  return (
    <motion.nav
      aria-label="Accesos rápidos"
      initial={reduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduced ? 0 : 0.2, ease: OBSIDIAN_EASE }}
      style={{
        position: 'relative',
        margin: '0.2rem auto 1.35rem',
        width: 'fit-content',
        zIndex: 20,
        display: 'flex',
        alignItems: 'center',
        gap: 4,
        padding: '5px 7px',
        borderRadius: 16,
        background: 'rgba(255, 255, 255, 0.94)',
        backdropFilter: 'blur(14px)',
        border: '1px solid #e7e7e7',
        boxShadow: '0 10px 28px rgba(0, 0, 0, 0.09), inset 0 1px 0 rgba(255, 255, 255, 0.9)',
      }}
    >
      {actions.map((act) => {
        const isHov = hovered === act.id;
        return (
          <React.Fragment key={act.id}>
            {act.dividerBefore && (
              <span aria-hidden="true" style={{ width: 1, height: 22, background: '#e4e4e7', margin: '0 2px' }} />
            )}
            <motion.button
              type="button"
              onClick={act.onClick}
              onMouseEnter={() => setHovered(act.id)}
              onMouseLeave={() => setHovered(null)}
              whileHover={reduced ? undefined : { scale: 1.14, y: -3 }}
              whileTap={reduced ? undefined : { scale: 0.95 }}
              transition={OBSIDIAN_SPRING}
              aria-label={act.label}
              style={{
                position: 'relative',
                width: 36,
                height: 36,
                borderRadius: 11,
                border: act.active ? '1px solid #d4d4d8' : '1px solid transparent',
                background: act.accent ? act.accent : act.active ? '#f1f1f3' : 'transparent',
                color: act.accent ? '#ffffff' : act.active ? '#161616' : '#52525b',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              {act.icon}
              {act.active && !act.accent && (
                <span
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    bottom: 2,
                    width: 4,
                    height: 4,
                    borderRadius: 999,
                    background: '#161616',
                  }}
                />
              )}
              {isHov && (
                <span
                  role="tooltip"
                  style={{
                    position: 'absolute',
                    bottom: 'calc(100% + 9px)',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    background: '#161616',
                    color: '#ffffff',
                    padding: '0.2rem 0.5rem',
                    borderRadius: 6,
                    fontSize: '0.67rem',
                    fontWeight: 600,
                    whiteSpace: 'nowrap',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                    pointerEvents: 'none',
                  }}
                >
                  {act.label}
                </span>
              )}
            </motion.button>
          </React.Fragment>
        );
      })}

      <span aria-hidden="true" style={{ width: 1, height: 22, background: '#e4e4e7', margin: '0 2px' }} />
      <button
        type="button"
        onClick={() => setCollapsed(true)}
        aria-label="Minimizar barra rápida"
        title="Minimizar barra rápida"
        style={{
          width: 24,
          height: 30,
          borderRadius: 8,
          border: 'none',
          background: 'transparent',
          color: '#8c8c94',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
        }}
      >
        <Minus size={12} />
      </button>
    </motion.nav>
  );
};
