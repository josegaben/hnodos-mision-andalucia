import React, { useId, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  MapPin,
  Minus,
  User,
} from 'lucide-react';
import type { Center, EventItem } from '../context/HnodosContext';
import { CENTER_PALETTE, centerDotStyle, centerPillStyle } from '../utils/centerColors';

export const OBSIDIAN_EASE = [0.22, 1, 0.36, 1] as const;
export const OBSIDIAN_SPRING = { type: 'spring' as const, stiffness: 520, damping: 42, mass: 0.6 };

/* -------------------------------------------------------------------------- */
/*  ObsidianAvatar — Monograma circular tintado con color oficial del centro  */
/* -------------------------------------------------------------------------- */

function getInitials(name: string): string {
  const parts = name
    .replace(/\(.*?\)/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'MA';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export const ObsidianAvatar: React.FC<{
  name: string;
  center?: Center;
  size?: number;
  tone?: 'center' | 'dark' | 'neutral';
}> = ({ name, center, size = 34, tone = 'center' }) => {
  const tok = center ? CENTER_PALETTE[center] : null;
  const bg =
    tone === 'dark'
      ? '#161616'
      : tone === 'neutral' || !tok
      ? '#f1f1f3'
      : tok.soft;
  const fg =
    tone === 'dark'
      ? '#ffffff'
      : tone === 'neutral' || !tok
      ? '#3f3f46'
      : tok.ink;
  const bd =
    tone === 'dark'
      ? '#161616'
      : tone === 'neutral' || !tok
      ? '#e2e2e6'
      : tok.border;

  return (
    <span
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        borderRadius: 999,
        background: bg,
        color: fg,
        border: `1px solid ${bd}`,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: Math.max(10, Math.round(size * 0.34)),
        fontWeight: 700,
        letterSpacing: '-0.02em',
        flexShrink: 0,
        userSelect: 'none',
      }}
    >
      {getInitials(name)}
    </span>
  );
};

/* -------------------------------------------------------------------------- */
/*  ObsidianSegmentedControl — Control segmentado con pill deslizante layoutId */
/* -------------------------------------------------------------------------- */

export interface SegmentedOption<T extends string> {
  id: T;
  label: string;
  count?: number;
  icon?: React.ReactNode;
}

export function ObsidianSegmentedControl<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  size = 'sm',
  ariaLabel,
}: {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (next: T) => void;
  layoutId: string;
  size?: 'xs' | 'sm';
  ariaLabel?: string;
}) {
  const reduced = useReducedMotion();
  const padY = size === 'xs' ? '0.24rem' : '0.32rem';
  const padX = size === 'xs' ? '0.58rem' : '0.72rem';
  const fontSize = size === 'xs' ? '0.72rem' : '0.76rem';

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 2,
        background: '#f1f1f3',
        border: '1px solid #e7e7e7',
        borderRadius: 10,
        padding: 3,
        flexWrap: 'wrap',
      }}
    >
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.id)}
            style={{
              position: 'relative',
              border: 'none',
              background: 'transparent',
              padding: `${padY} ${padX}`,
              borderRadius: 7,
              fontSize,
              fontWeight: active ? 600 : 500,
              color: active ? '#161616' : '#5c5c5c',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              whiteSpace: 'nowrap',
              transition: 'color 140ms ease',
            }}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={reduced ? { duration: 0 } : OBSIDIAN_SPRING}
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: 7,
                  background: '#ffffff',
                  border: '1px solid rgba(0, 0, 0, 0.06)',
                  boxShadow: '0 1px 2px rgba(0, 0, 0, 0.06)',
                  zIndex: 0,
                }}
              />
            )}
            <span style={{ position: 'relative', zIndex: 1, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              {opt.icon}
              {opt.label}
              {opt.count !== undefined && (
                <span
                  className="tabular"
                  style={{
                    fontSize: '0.66rem',
                    fontWeight: 600,
                    color: active ? '#161616' : '#71717a',
                    background: active ? '#f1f1f3' : 'rgba(0,0,0,0.05)',
                    padding: '0.02rem 0.36rem',
                    borderRadius: 999,
                  }}
                >
                  {opt.count}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  ObsidianKpiCard — Tarjeta anidada #f7f7f8 con sparkline de área suave     */
/* -------------------------------------------------------------------------- */

function buildSmoothPath(pts: { x: number; y: number }[]): string {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1];
    const curr = pts[i];
    const cx = ((prev.x + curr.x) / 2).toFixed(1);
    d += ` C ${cx} ${prev.y.toFixed(1)}, ${cx} ${curr.y.toFixed(1)}, ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`;
  }
  return d;
}

export const ObsidianKpiCard: React.FC<{
  label: string;
  value: string | number;
  icon: React.ReactNode;
  delta?: string;
  deltaTone?: 'up' | 'down' | 'warn' | 'neutral';
  series?: number[];
  color?: string;
  subtitle?: string;
  showArrow?: boolean;
  onClick?: () => void;
}> = ({
  label,
  value,
  icon,
  delta,
  deltaTone = 'up',
  series = [4, 6, 5, 8, 7, 10, 12],
  color = '#2563eb',
  subtitle,
  showArrow = true,
  onClick,
}) => {
  const gradId = useId().replace(/:/g, '');
  const w = 240;
  const h = 42;
  const max = Math.max(...series, 1);
  const min = Math.min(...series, 0);
  const span = Math.max(1, max - min);
  const pts = series.map((v, i) => ({
    x: (i / Math.max(1, series.length - 1)) * (w - 8) + 2,
    y: h - 5 - ((v - min) / span) * (h - 14),
  }));
  const lineD = buildSmoothPath(pts);
  const areaD = `${lineD} L ${pts[pts.length - 1]?.x.toFixed(1) ?? w} ${h} L ${pts[0]?.x.toFixed(1) ?? 0} ${h} Z`;
  const lastPt = pts[pts.length - 1];

  const badgeColors =
    deltaTone === 'up'
      ? { bg: 'rgba(34, 197, 94, 0.12)', fg: '#15803d', icon: <ArrowUpRight size={11} /> }
      : deltaTone === 'down'
      ? { bg: 'rgba(239, 68, 68, 0.1)', fg: '#b91c1c', icon: <ArrowDownRight size={11} /> }
      : deltaTone === 'warn'
      ? { bg: 'rgba(245, 158, 11, 0.14)', fg: '#92400e', icon: <Minus size={11} /> }
      : { bg: 'rgba(0, 0, 0, 0.05)', fg: '#52525b', icon: null };

  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } } : undefined}
      className="obsidian-kpi-card"
      style={{ cursor: onClick ? 'pointer' : 'default' }}
    >
      <div style={{ padding: '0.85rem 0.95rem 0.35rem', display: 'grid', gap: 6 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, color: '#5c5c5c', fontSize: '0.76rem', fontWeight: 500 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
            <span style={{ display: 'inline-flex', color: '#71717a', flexShrink: 0 }}>{icon}</span>
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{label}</span>
          </span>
          {onClick && showArrow && (
            <span
              aria-hidden="true"
              style={{
                width: 22,
                height: 22,
                borderRadius: 999,
                border: '1px solid #e4e4e7',
                background: '#ffffff',
                color: '#52525b',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <ArrowUpRight size={12} />
            </span>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
          <span
            className="tabular"
            style={{
              fontSize: '1.62rem',
              fontWeight: 700,
              letterSpacing: '-0.035em',
              color: '#161616',
              lineHeight: 1.08,
            }}
          >
            {value}
          </span>
          {delta && (
            <span
              className="tabular"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 2,
                padding: '0.16rem 0.44rem',
                borderRadius: 999,
                fontSize: '0.67rem',
                fontWeight: 600,
                background: badgeColors.bg,
                color: badgeColors.fg,
                whiteSpace: 'nowrap',
              }}
            >
              {badgeColors.icon}
              {delta}
            </span>
          )}
        </div>
        {subtitle && (
          <div style={{ fontSize: '0.69rem', color: '#71717a', lineHeight: 1.25 }}>{subtitle}</div>
        )}
      </div>

      <svg
        viewBox={`0 0 ${w} ${h}`}
        preserveAspectRatio="none"
        style={{ width: '100%', height: 38, display: 'block', marginTop: 2 }}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.24" />
            <stop offset="100%" stopColor={color} stopOpacity="0.01" />
          </linearGradient>
        </defs>
        <path d={areaD} fill={`url(#${gradId})`} />
        <path d={lineD} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        {lastPt && (
          <circle cx={lastPt.x} cy={lastPt.y} r="3" fill={color} stroke="#f7f7f8" strokeWidth="1.5" />
        )}
      </svg>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  ObsidianStackedChart — Barras apiladas por centro con sibling-dimming     */
/* -------------------------------------------------------------------------- */

export interface StackedBarPoint {
  label: string;
  values: Record<Center, number>;
}

const CENTER_ORDER: Center[] = ['Agrotech', 'Logística', 'Videojuegos', 'Movilidad'];

export const ObsidianStackedChart: React.FC<{
  title: string;
  subtitle?: string;
  data: StackedBarPoint[];
  unit?: string;
  height?: number;
  activeCenter?: 'Todos' | Center;
}> = ({ title, subtitle, data, unit = 'acts.', height = 178, activeCenter = 'Todos' }) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const visibleCenters = activeCenter === 'Todos' ? CENTER_ORDER : [activeCenter];
  const maxTotal = Math.max(
    4,
    ...data.map((d) => visibleCenters.reduce((acc, c) => acc + (d.values[c] ?? 0), 0))
  );
  const yMid = Math.ceil(maxTotal / 2);

  return (
    <div className="obsidian-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', height: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <div style={{ fontSize: '0.86rem', fontWeight: 600, color: '#161616', letterSpacing: '-0.015em' }}>{title}</div>
          {subtitle && <div style={{ fontSize: '0.72rem', color: '#71717a', marginTop: 2 }}>{subtitle}</div>}
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          {visibleCenters.map((c) => (
            <span key={c} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.71rem', color: '#5c5c5c', fontWeight: 500 }}>
              <span style={{ width: 8, height: 8, borderRadius: 3, background: CENTER_PALETTE[c].main, display: 'inline-block' }} />
              {c}
            </span>
          ))}
        </div>
      </div>

      <div style={{ position: 'relative', display: 'grid', gridTemplateColumns: '28px 1fr', gap: 8, alignItems: 'end', flex: 1 }}>
        {/* Eje Y */}
        <div style={{ height, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', alignItems: 'flex-end', fontSize: '0.67rem', color: '#8c8c94', paddingBottom: 1 }} className="mono tabular">
          <span>{maxTotal}</span>
          <span>{yMid}</span>
          <span>0</span>
        </div>

        {/* Lienzo de barras */}
        <div style={{ position: 'relative', height, display: 'grid', gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))`, gap: 10, alignItems: 'end' }}>
          {/* Rejilla horizontal sutil */}
          <div aria-hidden="true" style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', pointerEvents: 'none' }}>
            <div style={{ borderTop: '1px dashed #e7e7e7' }} />
            <div style={{ borderTop: '1px dashed #e7e7e7' }} />
            <div style={{ borderTop: '1px solid #e7e7e7' }} />
          </div>

          {data.map((pt, idx) => {
            const total = visibleCenters.reduce((acc, c) => acc + (pt.values[c] ?? 0), 0);
            const isHovered = hoverIdx === idx;
            const dimmed = hoverIdx !== null && !isHovered;
            return (
              <div
                key={pt.label}
                onMouseEnter={() => setHoverIdx(idx)}
                onMouseLeave={() => setHoverIdx(null)}
                onFocus={() => setHoverIdx(idx)}
                onBlur={() => setHoverIdx(null)}
                tabIndex={0}
                style={{
                  position: 'relative',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'flex-end',
                  alignItems: 'center',
                  cursor: 'pointer',
                  opacity: dimmed ? 0.34 : 1,
                  transition: 'opacity 150ms ease-out',
                  outline: 'none',
                  zIndex: isHovered ? 5 : 1,
                }}
              >
                {isHovered && (
                  <div
                    role="tooltip"
                    style={{
                      position: 'absolute',
                      bottom: `min(calc(${Math.round((total / maxTotal) * 100)}% + 10px), calc(100% - 88px))`,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      background: '#161616',
                      color: '#ffffff',
                      borderRadius: 9,
                      padding: '0.45rem 0.62rem',
                      fontSize: '0.68rem',
                      whiteSpace: 'nowrap',
                      boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
                      pointerEvents: 'none',
                      display: 'grid',
                      gap: 3,
                      zIndex: 20,
                    }}
                  >
                    <div style={{ fontWeight: 700, borderBottom: '1px solid rgba(255,255,255,0.14)', paddingBottom: 2 }}>
                      {pt.label} · {total} {unit}
                    </div>
                    {visibleCenters.map((c) => (
                      <div key={c} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: '#e4e4e7' }}>
                          <span style={{ width: 6, height: 6, borderRadius: 2, background: CENTER_PALETTE[c].main }} />
                          {c}
                        </span>
                        <span className="mono tabular" style={{ fontWeight: 600 }}>{pt.values[c] ?? 0}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div
                  style={{
                    width: '100%',
                    maxWidth: 46,
                    height: `${Math.max(4, Math.round((total / maxTotal) * 100))}%`,
                    display: 'flex',
                    flexDirection: 'column-reverse',
                    gap: 2,
                    transform: isHovered ? 'scaleY(1.03)' : 'scaleY(1)',
                    transformOrigin: 'bottom center',
                    transition: 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  {visibleCenters.map((c) => {
                    const val = pt.values[c] ?? 0;
                    if (val <= 0) return null;
                    const segPct = (val / Math.max(1, total)) * 100;
                    return (
                      <div
                        key={c}
                        style={{
                          height: `${segPct}%`,
                          minHeight: 5,
                          borderRadius: 4,
                          background: CENTER_PALETTE[c].main,
                        }}
                      />
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Etiquetas del eje X */}
      <div style={{ display: 'grid', gridTemplateColumns: '28px 1fr', gap: 8, marginTop: -8 }}>
        <span />
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))`, gap: 10 }}>
          {data.map((pt, idx) => (
            <span
              key={pt.label}
              className="mono"
              style={{
                textAlign: 'center',
                fontSize: '0.67rem',
                color: hoverIdx === idx ? '#161616' : '#8c8c94',
                fontWeight: hoverIdx === idx ? 600 : 400,
              }}
            >
              {pt.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  ObsidianStatusStrip — Tira de 28 barras con sibling-dimming               */
/* -------------------------------------------------------------------------- */

export interface StatusBarDay {
  date: string;
  status: 'ok' | 'warn' | 'alert';
  label: string;
  metric: string;
}

export const ObsidianStatusStrip: React.FC<{
  title: string;
  uptimeText: string;
  summaryRight: string;
  days: StatusBarDay[];
}> = ({ title, uptimeText, summaryRight, days }) => {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const colorFor = (st: StatusBarDay['status']) =>
    st === 'ok' ? '#22c55e' : st === 'warn' ? '#f2c035' : '#ef4444';

  return (
    <div className="obsidian-panel" style={{ display: 'grid', gap: '0.65rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 7, height: 7, borderRadius: 999, background: '#22c55e', boxShadow: '0 0 0 3px rgba(34,197,94,0.16)' }} />
          <strong style={{ fontSize: '0.84rem', color: '#161616', letterSpacing: '-0.01em' }}>{title}</strong>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.72rem', color: '#5c5c5c' }}>
          <span className="mono tabular" style={{ fontWeight: 600, color: '#15803d' }}>{uptimeText}</span>
          <span style={{ color: '#d4d4d8' }}>|</span>
          <span>{summaryRight}</span>
        </div>
      </div>

      <div style={{ position: 'relative', display: 'grid', gridTemplateColumns: `repeat(${days.length}, minmax(0, 1fr))`, gap: 4, alignItems: 'center', paddingTop: 2 }}>
        {days.map((d, idx) => {
          const isHover = activeIdx === idx;
          const dim = activeIdx !== null && !isHover;
          return (
            <button
              key={d.date}
              type="button"
              onMouseEnter={() => setActiveIdx(idx)}
              onMouseLeave={() => setActiveIdx(null)}
              onFocus={() => setActiveIdx(idx)}
              onBlur={() => setActiveIdx(null)}
              aria-label={`${d.date}: ${d.label}`}
              style={{
                position: 'relative',
                height: 28,
                padding: 0,
                border: 'none',
                borderRadius: 3,
                background: colorFor(d.status),
                cursor: 'pointer',
                opacity: dim ? 0.3 : 1,
                transform: isHover ? 'scaleY(1.16)' : 'scaleY(1)',
                transition: 'opacity 140ms ease-out, transform 140ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              {isHover && (
                <div
                  role="tooltip"
                  style={{
                    position: 'absolute',
                    bottom: 'calc(100% + 9px)',
                    left: idx > days.length - 6 ? 'auto' : idx < 4 ? '0' : '50%',
                    right: idx > days.length - 6 ? '0' : 'auto',
                    transform: idx > days.length - 6 || idx < 4 ? 'none' : 'translateX(-50%)',
                    background: '#161616',
                    color: '#ffffff',
                    padding: '0.35rem 0.56rem',
                    borderRadius: 7,
                    fontSize: '0.67rem',
                    whiteSpace: 'nowrap',
                    boxShadow: '0 8px 20px rgba(0,0,0,0.2)',
                    zIndex: 25,
                    pointerEvents: 'none',
                    textAlign: 'left',
                  }}
                >
                  <div className="mono" style={{ fontWeight: 700 }}>{d.date} · {d.label}</div>
                  <div style={{ color: '#d4d4d8', marginTop: 1 }}>{d.metric}</div>
                </div>
              )}
            </button>
          );
        })}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.68rem', color: '#8c8c94' }}>
        <span className="mono">{days[0]?.date ?? 'Hace 28 días'}</span>
        <span style={{ flex: 1, height: 1, background: '#ececee' }} />
        <span>Operativa y sincronización en vivo</span>
        <span style={{ flex: 1, height: 1, background: '#ececee' }} />
        <span className="mono">{days[days.length - 1]?.date ?? 'Hoy'}</span>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  ObsidianProgressRow — Fila estilo Top Contributors                        */
/* -------------------------------------------------------------------------- */

export const ObsidianProgressRow: React.FC<{
  name: string;
  subtitle?: string;
  center: Center;
  rightLabel: string;
  progressPct: number;
  leftBadge?: { label: string; tone: 'ok' | 'warn' | 'ko' | 'info' };
  secondaryText?: string;
  icon?: React.ReactNode;
  onClick?: () => void;
}> = ({ name, subtitle, center, rightLabel, progressPct, leftBadge, secondaryText, icon, onClick }) => {
  const clamped = Math.max(0, Math.min(100, Math.round(progressPct)));
  const tok = CENTER_PALETTE[center];
  const col = tok.main;
  const badgeStyle =
    leftBadge?.tone === 'ok'
      ? { background: '#eaf7ee', color: '#1f6e3a' }
      : leftBadge?.tone === 'ko'
      ? { background: '#fef2f2', color: '#b91c1c' }
      : leftBadge?.tone === 'warn'
      ? { background: '#fef8e6', color: '#8a6400' }
      : { background: '#e6f6fc', color: '#006b8f' };

  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } } : undefined}
      className="obsidian-progress-row"
      style={{ cursor: onClick ? 'pointer' : 'default' }}
    >
      {icon ? (
        <span
          style={{
            width: 34,
            height: 34,
            borderRadius: 10,
            background: tok.soft,
            color: tok.ink,
            border: `1px solid ${tok.border}`,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          {icon}
        </span>
      ) : (
        <ObsidianAvatar name={name} center={center} size={34} />
      )}
      <div style={{ flex: 1, minWidth: 0, display: 'grid', gap: 4 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
          <div style={{ minWidth: 0, display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <strong style={{ fontSize: '0.82rem', color: '#161616', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {name}
            </strong>
            {subtitle && (
              <span style={{ fontSize: '0.69rem', color: '#8c8c94', whiteSpace: 'nowrap' }}>{subtitle}</span>
            )}
          </div>
          <span className="tabular mono" style={{ fontSize: '0.73rem', color: '#5c5c5c', fontWeight: 600, whiteSpace: 'nowrap' }}>
            {rightLabel}
          </span>
        </div>

        <div style={{ height: 5, borderRadius: 999, background: '#e9e9ec', overflow: 'hidden' }}>
          <div
            style={{
              width: `${clamped}%`,
              height: '100%',
              borderRadius: 999,
              background: col,
              transition: 'width 320ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginTop: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            {leftBadge && (
              <span
                className="tabular"
                style={{
                  ...badgeStyle,
                  fontSize: '0.65rem',
                  fontWeight: 600,
                  padding: '0.06rem 0.42rem',
                  borderRadius: 5,
                }}
              >
                {leftBadge.label}
              </span>
            )}
            <span style={{ fontSize: '0.67rem', color: '#8c8c94' }}>{center}</span>
          </div>
          {secondaryText && (
            <span className="tabular" style={{ fontSize: '0.68rem', color: '#71717a' }}>{secondaryText}</span>
          )}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  ObsidianEventCard — Tarjeta visual rica de Eventos y Formaciones          */
/* -------------------------------------------------------------------------- */

const MONTH_SHORT: Record<string, string> = {
  '01': 'ENE',
  '02': 'FEB',
  '03': 'MAR',
  '04': 'ABR',
  '05': 'MAY',
  '06': 'JUN',
  '07': 'JUL',
  '08': 'AGO',
  '09': 'SEP',
  '10': 'OCT',
  '11': 'NOV',
  '12': 'DIC',
};

function parseEventDate(raw: string): { day: string; month: string; time: string } {
  const m = raw.match(/(\d{4})-(\d{2})-(\d{2})(?:\s+(\d{2}:\d{2}))?/);
  if (!m) return { day: '—', month: 'FEC', time: raw };
  return {
    day: m[3],
    month: MONTH_SHORT[m[2]] ?? m[2],
    time: m[4] ?? '',
  };
}

export const ObsidianEventCard: React.FC<{
  event: EventItem;
  capacity?: number;
  registeredQr?: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
}> = ({
  event,
  capacity = 30,
  registeredQr,
  actionLabel = 'Inscribirme',
  onAction,
  secondaryLabel,
  onSecondary,
}) => {
  const tok = CENTER_PALETTE[event.center];
  const dt = parseEventDate(event.date);
  const fillPct = Math.min(100, Math.round((event.attendees.length / Math.max(1, capacity)) * 100));

  return (
    <div className="obsidian-event-card">
      <div style={{ display: 'flex', gap: 13, alignItems: 'flex-start' }}>
        {/* Bloque visual de calendario */}
        <div
          style={{
            width: 54,
            minWidth: 54,
            borderRadius: 12,
            background: tok.soft,
            border: `1px solid ${tok.border}`,
            padding: '0.45rem 0.25rem',
            textAlign: 'center',
            display: 'grid',
            gap: 1,
            flexShrink: 0,
          }}
        >
          <span style={{ fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.06em', color: tok.ink }}>
            {dt.month}
          </span>
          <span className="tabular" style={{ fontSize: '1.28rem', fontWeight: 800, lineHeight: 1.05, color: '#161616' }}>
            {dt.day}
          </span>
          {dt.time && (
            <span className="mono" style={{ fontSize: '0.6rem', color: tok.ink, fontWeight: 600 }}>
              {dt.time}
            </span>
          )}
        </div>

        {/* Contenido */}
        <div style={{ flex: 1, minWidth: 0, display: 'grid', gap: 5 }}>
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', alignItems: 'center' }}>
            <span className="pill" style={{ ...centerPillStyle(event.center), fontSize: '0.64rem', padding: '0.08rem 0.44rem' }}>
              <span style={centerDotStyle(event.center, 5)} /> {event.center}
            </span>
            <span
              className="pill"
              style={{
                fontSize: '0.64rem',
                padding: '0.08rem 0.44rem',
                background: event.kind === 'Formación' ? '#eef2ff' : '#f1f1f3',
                color: event.kind === 'Formación' ? '#3730a3' : '#3f3f46',
                border: `1px solid ${event.kind === 'Formación' ? '#c7d2fe' : '#e4e4e7'}`,
              }}
            >
              {event.kind}
            </span>
            <span className="mono" style={{ fontSize: '0.64rem', color: '#8c8c94' }}>
              {event.modality}
            </span>
          </div>

          <strong style={{ fontSize: '0.88rem', color: '#161616', lineHeight: 1.3 }}>
            {event.title}
          </strong>

          {event.description && (
            <p style={{ margin: 0, fontSize: '0.75rem', color: '#5c5c5c', lineHeight: 1.42 }}>
              {event.description}
            </p>
          )}

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', fontSize: '0.71rem', color: '#71717a', marginTop: 1 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <MapPin size={11} /> {event.location}
            </span>
            {event.trainer && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <User size={11} /> {event.trainer}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Pie con barra visual de plazas y acción */}
      <div
        style={{
          marginTop: 'auto',
          paddingTop: '0.65rem',
          borderTop: '1px solid #ececee',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'grid', gap: 3, minWidth: 120, flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', color: '#71717a' }}>
            <span className="tabular">
              <strong style={{ color: '#161616' }}>{event.attendees.length}</strong>/{capacity} plazas
            </span>
            <span className="mono">{fillPct}%</span>
          </div>
          <div style={{ height: 4, borderRadius: 999, background: '#e9e9ec', overflow: 'hidden' }}>
            <div style={{ width: `${fillPct}%`, height: '100%', background: tok.main, borderRadius: 999 }} />
          </div>
        </div>

        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          {registeredQr ? (
            <span className="pill pill-ok" style={{ fontSize: '0.69rem' }}>
              <CheckCircle2 size={12} /> Inscrito · <span className="mono">{registeredQr}</span>
            </span>
          ) : (
            onAction && (
              <button type="button" className="btn btn-primary btn-sm" onClick={onAction}>
                {actionLabel}
              </button>
            )
          )}
          {secondaryLabel && onSecondary && (
            <button type="button" className="btn btn-sm" onClick={onSecondary}>
              {secondaryLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
