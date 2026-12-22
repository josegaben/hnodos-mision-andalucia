import React, { useEffect, useMemo, useState } from 'react';
import { CalendarDays, CheckCircle2, ChevronLeft, ChevronRight, Clock, MapPin, User } from 'lucide-react';
import { Center, EventItem } from '../context/HnodosContext';
import { CENTER_PALETTE, centerDotStyle, centerPillStyle } from '../utils/centerColors';

const WEEKDAY_HEADERS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'] as const;
const MONTH_NAMES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
] as const;
const CENTERS: Center[] = ['Agrotech', 'Logística', 'Videojuegos', 'Movilidad'];

interface ParsedEvent {
  event: EventItem;
  year: number;
  month: number; // 0-indexed
  day: number;
  dateKey: string; // YYYY-MM-DD
  time: string;
}

function parseEvent(ev: EventItem): ParsedEvent | null {
  const m = ev.date.match(/(\d{4})-(\d{2})-(\d{2})(?:\s+(\d{2}:\d{2}))?/);
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]) - 1;
  const day = Number(m[3]);
  return {
    event: ev,
    year,
    month,
    day,
    dateKey: `${m[1]}-${m[2]}-${m[3]}`,
    time: m[4] ?? '',
  };
}

function formatReadableDate(p: ParsedEvent): string {
  return `${p.day} de ${MONTH_NAMES[p.month]} de ${p.year}${p.time ? ` · ${p.time}` : ''}`;
}

export interface AgendaCalendarProps {
  events: EventItem[];
  readOnly?: boolean;
  highlightTrainerName?: string;
  isRegistered?: (ev: EventItem) => { qr: string } | undefined;
  onRegister?: (ev: EventItem) => void;
}

export const AgendaCalendar: React.FC<AgendaCalendarProps> = ({
  events,
  readOnly = false,
  highlightTrainerName,
  isRegistered,
  onRegister,
}) => {
  const parsedEvents = useMemo(
    () =>
      events
        .map(parseEvent)
        .filter((x): x is ParsedEvent => x !== null)
        .sort((a, b) => a.event.date.localeCompare(b.event.date)),
    [events]
  );

  const firstEventYM = useMemo(() => {
    if (parsedEvents.length === 0) return { year: 2027, month: 0 };
    return { year: parsedEvents[0].year, month: parsedEvents[0].month };
  }, [parsedEvents]);

  const [viewYM, setViewYM] = useState<{ year: number; month: number }>(firstEventYM);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(parsedEvents[0]?.event.id ?? null);

  // Sync month/selection when filter changes drastically
  const visibleMonthParsed = useMemo(
    () => parsedEvents.filter((p) => p.year === viewYM.year && p.month === viewYM.month),
    [parsedEvents, viewYM]
  );

  useEffect(() => {
    if (selectedEventId && parsedEvents.some((p) => p.event.id === selectedEventId)) {
      return;
    }
    setSelectedEventId(visibleMonthParsed[0]?.event.id ?? parsedEvents[0]?.event.id ?? null);
  }, [parsedEvents, visibleMonthParsed, selectedEventId]);

  const byDateKey = useMemo(() => {
    const map = new Map<string, ParsedEvent[]>();
    for (const p of parsedEvents) {
      const list = map.get(p.dateKey) ?? [];
      list.push(p);
      map.set(p.dateKey, list);
    }
    return map;
  }, [parsedEvents]);

  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewYM.year, viewYM.month, 1);
    const startOffset = (firstDay.getDay() + 6) % 7; // Monday = 0
    const daysInMonth = new Date(viewYM.year, viewYM.month + 1, 0).getDate();
    const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

    const cells: { dateKey: string; day: number; inMonth: boolean; items: ParsedEvent[] }[] = [];
    for (let i = 0; i < totalCells; i++) {
      const d = new Date(viewYM.year, viewYM.month, 1 - startOffset + i);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const dayNum = String(d.getDate()).padStart(2, '0');
      const key = `${y}-${m}-${dayNum}`;
      cells.push({
        dateKey: key,
        day: d.getDate(),
        inMonth: d.getMonth() === viewYM.month && d.getFullYear() === viewYM.year,
        items: byDateKey.get(key) ?? [],
      });
    }
    return cells;
  }, [viewYM, byDateKey]);

  const shiftMonth = (delta: number) => {
    setViewYM((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

  const selectedParsed = useMemo(() => {
    if (!selectedEventId) return null;
    return parsedEvents.find((p) => p.event.id === selectedEventId) ?? null;
  }, [parsedEvents, selectedEventId]);

  const isOwnWorkshop = (ev: EventItem) =>
    Boolean(
      highlightTrainerName &&
      (ev.trainer ?? '').toLowerCase() === highlightTrainerName.toLowerCase()
    );

  const presentCenters = useMemo(() => {
    const set = new Set(events.map((e) => e.center));
    return CENTERS.filter((c) => set.has(c));
  }, [events]);

  return (
    <div style={{ display: 'grid', gap: '1.1rem' }}>
      {/* Calendar shell */}
      <div
        style={{
          background: '#ffffff',
          border: '1px solid #e5e5e7',
          borderRadius: 14,
          overflow: 'hidden',
        }}
      >
        {/* Header bar */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
            padding: '0.85rem 1.05rem',
            borderBottom: '1px solid #e5e5e7',
            background: '#ffffff',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <CalendarDays size={16} color="#111111" />
            <strong style={{ fontSize: '0.96rem', color: '#111111', letterSpacing: '-0.02em' }}>
              {MONTH_NAMES[viewYM.month]} {viewYM.year}
            </strong>
            <span className="mono" style={{ fontSize: '0.72rem', color: '#78787d' }}>
              {visibleMonthParsed.length} {visibleMonthParsed.length === 1 ? 'actividad' : 'actividades'}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            {presentCenters.length > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                {presentCenters.map((c) => (
                  <span
                    key={c}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      fontSize: '0.71rem',
                      color: '#52525b',
                      fontWeight: 500,
                    }}
                  >
                    <span style={centerDotStyle(c, 7)} /> {c}
                  </span>
                ))}
              </div>
            )}

            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <button
                type="button"
                className="btn btn-sm"
                aria-label="Mes anterior"
                style={{ padding: '0.25rem 0.45rem' }}
                onClick={() => shiftMonth(-1)}
              >
                <ChevronLeft size={14} />
              </button>
              <button
                type="button"
                className="btn btn-sm"
                aria-label="Mes siguiente"
                style={{ padding: '0.25rem 0.45rem' }}
                onClick={() => shiftMonth(1)}
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Weekday header */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
            borderBottom: '1px solid #ececef',
            background: '#fafafa',
          }}
        >
          {WEEKDAY_HEADERS.map((wd) => (
            <div
              key={wd}
              style={{
                padding: '0.45rem 0.55rem',
                fontSize: '0.71rem',
                fontWeight: 600,
                color: '#71717a',
                textTransform: 'uppercase',
                letterSpacing: '0.03em',
                borderRight: wd !== 'Dom' ? '1px solid #f0f0f2' : undefined,
              }}
            >
              {wd}
            </div>
          ))}
        </div>

        {/* Month grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
          }}
        >
          {calendarCells.map((cell, idx) => {
            const isLastCol = (idx + 1) % 7 === 0;
            const isLastRow = idx >= calendarCells.length - 7;
            return (
              <div
                key={cell.dateKey}
                style={{
                  minHeight: 98,
                  padding: '0.42rem 0.44rem',
                  background: cell.inMonth ? '#ffffff' : '#fafafa',
                  borderRight: !isLastCol ? '1px solid #ececef' : undefined,
                  borderBottom: !isLastRow ? '1px solid #ececef' : undefined,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                  minWidth: 0,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span
                    className="tabular"
                    style={{
                      fontSize: '0.73rem',
                      fontWeight: cell.items.length > 0 ? 700 : 500,
                      color: cell.inMonth ? (cell.items.length > 0 ? '#111111' : '#52525b') : '#b4b4ba',
                    }}
                  >
                    {cell.day}
                  </span>
                </div>

                <div style={{ display: 'grid', gap: 3 }}>
                  {cell.items.map((p) => {
                    const ev = p.event;
                    const tok = CENTER_PALETTE[ev.center];
                    const selected = selectedEventId === ev.id;
                    const own = isOwnWorkshop(ev);
                    return (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={() => setSelectedEventId(ev.id)}
                        title={`${p.time} · ${ev.title}`}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          border: `1px solid ${selected ? tok.main : tok.border}`,
                          background: tok.soft,
                          color: tok.ink,
                          borderRadius: 6,
                          padding: '0.24rem 0.36rem',
                          fontSize: '0.67rem',
                          lineHeight: 1.28,
                          cursor: 'pointer',
                          display: 'grid',
                          gap: 1,
                          boxShadow: selected ? `0 0 0 1px ${tok.main}` : undefined,
                          overflow: 'hidden',
                        }}
                      >
                        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 4 }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 700 }}>
                            <span style={centerDotStyle(ev.center, 5)} />
                            <span className="mono">{p.time}</span>
                          </span>
                          {own && (
                            <span style={{ fontSize: '0.58rem', fontWeight: 700, letterSpacing: '0.01em', opacity: 0.9 }}>
                              Impartes
                            </span>
                          )}
                        </span>
                        <span
                          style={{
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            fontWeight: 600,
                          }}
                        >
                          {ev.title}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Empty month helper */}
      {visibleMonthParsed.length === 0 && parsedEvents.length > 0 && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 10,
            padding: '0.85rem 1.05rem',
            border: '1px solid #e5e5e7',
            borderRadius: 12,
            background: '#fafafa',
            fontSize: '0.8rem',
            color: '#52525b',
          }}
        >
          <span>No hay actividades programadas en {MONTH_NAMES[viewYM.month]} {viewYM.year}.</span>
          <button type="button" className="btn btn-sm" onClick={() => setViewYM(firstEventYM)}>
            Ir a {MONTH_NAMES[firstEventYM.month]} {firstEventYM.year}
          </button>
        </div>
      )}

      {/* Selected event detail bar */}
      {selectedParsed && (() => {
        const ev = selectedParsed.event;
        const tok = CENTER_PALETTE[ev.center];
        const own = isOwnWorkshop(ev);
        const reg = isRegistered?.(ev);
        return (
          <div
            style={{
              background: '#ffffff',
              border: '1px solid #e5e5e7',
              borderLeft: `4px solid ${tok.main}`,
              borderRadius: 12,
              padding: '1rem 1.15rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              flexWrap: 'wrap',
              gap: 16,
            }}
          >
            <div style={{ display: 'grid', gap: 6, flex: 1, minWidth: 260 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <span className="pill" style={centerPillStyle(ev.center)}>
                  <span style={centerDotStyle(ev.center, 6)} /> {ev.center}
                </span>
                <span className={`pill ${own ? 'pill-info' : 'pill-slate'}`}>
                  {own ? 'Impartes tú' : ev.kind}
                </span>
                <span className="pill pill-slate">{ev.modality}</span>
              </div>
              <strong style={{ fontSize: '0.98rem', color: '#111111', letterSpacing: '-0.015em' }}>
                {ev.title}
              </strong>
              {ev.description && (
                <p style={{ margin: 0, fontSize: '0.8rem', color: '#5c5c5c', lineHeight: 1.48 }}>
                  {ev.description}
                </p>
              )}
              <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', fontSize: '0.75rem', color: '#6e6e73', marginTop: 2 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Clock size={12} /> {formatReadableDate(selectedParsed)}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <MapPin size={12} /> {ev.location}
                </span>
                {!readOnly && ev.trainer && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <User size={12} /> {ev.trainer}
                  </span>
                )}
              </div>
            </div>

            <div style={{ display: 'grid', gap: 8, justifyItems: 'end', alignContent: 'center' }}>
              <span className="mono" style={{ fontSize: '0.76rem', color: '#52525b', fontWeight: 600 }}>
                {readOnly ? `${ev.attendees.length} inscritos` : `${ev.attendees.length}/30 plazas`}
              </span>
              {!readOnly && (
                own ? (
                  <span className="pill pill-info">Impartes tú</span>
                ) : reg ? (
                  <span className="pill pill-ok"><CheckCircle2 size={11} /> Inscrito · {reg.qr}</span>
                ) : onRegister ? (
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => onRegister(ev)}>
                    {highlightTrainerName ? 'Confirmar asistencia' : 'Inscribirme'}
                  </button>
                ) : null
              )}
            </div>
          </div>
        );
      })()}
    </div>
  );
};
