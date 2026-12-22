import React, { useState } from 'react';
import {
  Bell,
  Building2,
  Calendar,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  Download,
  FileSignature,
  Gift,
  LayoutGrid,
  MessageSquare,
  RefreshCw,
  Rocket,
  UserPlus,
  Video,
} from 'lucide-react';
import { Center, ENCARGO_BUDGET_EUR, useHnodos } from '../context/HnodosContext';
import { openPrintableReport } from '../utils/printReport';
import { CENTER_PALETTE, centerDotStyle, centerPillStyle } from '../utils/centerColors';
import { ObsidianAvatar } from '../components/ObsidianUI';
import { AgendaCalendar } from '../components/AgendaCalendar';

const CENTERS: Center[] = ['Agrotech', 'Logística', 'Videojuegos', 'Movilidad'];

const MONTH_SHORT: Record<string, string> = {
  '01': 'ENE', '02': 'FEB', '03': 'MAR', '04': 'ABR', '05': 'MAY', '06': 'JUN',
  '07': 'JUL', '08': 'AGO', '09': 'SEP', '10': 'OCT', '11': 'NOV', '12': 'DIC',
};

function splitEventDate(raw: string): { day: string; month: string; time: string } {
  const m = raw.match(/(\d{4})-(\d{2})-(\d{2})(?:\s+(\d{2}:\d{2}))?/);
  if (!m) return { day: '—', month: 'FEC', time: raw };
  return { day: m[3], month: MONTH_SHORT[m[2]] ?? m[2], time: m[4] ?? '' };
}

function cornerGlow(hex: string, alpha = 0.28): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) || 66;
  const g = parseInt(clean.slice(2, 4), 16) || 176;
  const b = parseInt(clean.slice(4, 6), 16) || 102;
  return `radial-gradient(circle at 88% 92%, rgba(${r}, ${g}, ${b}, ${alpha}) 0%, rgba(17, 17, 19, 0) 62%), #111113`;
}

type InboxFilter = 'todo' | 'actas' | 'minimos' | 'operativa';

interface ActionItem {
  id: string;
  cat: Exclude<InboxFilter, 'todo'>;
  center: Center;
  title: string;
  meta: string;
  renderActions: () => React.ReactNode;
}

export const CockpitView: React.FC = () => {
  const {
    marcoPrograma,
    convocatoriaFilter,
    role,
    centerFilter,
    setCenterFilter,
    centerConfigs,
    startups,
    actas,
    sessions,
    mentors,
    applicants,
    roomBookings,
    events,
    deliverables,
    apiOutbox,
    validateMentor,
    retryOutboxItem,
    sendSessionReminder,
    registerForEvent,
    setPage,
    notify,
  } = useHnodos();

  const [inboxFilter, setInboxFilter] = useState<InboxFilter>('todo');
  const [evKindFilter, setEvKindFilter] = useState<'Todos' | 'Formación' | 'Evento'>('Todos');
  const [socioViewMode, setSocioViewMode] = useState<'calendario' | 'tarjetas'>('calendario');

  const scopedStartups = startups.filter(
    (s) =>
      (centerFilter === 'Todos' || s.center === centerFilter) &&
      (convocatoriaFilter === 'Todas' || s.convocatoria === convocatoriaFilter)
  );
  const scopedActas = actas.filter(
    (a) =>
      (centerFilter === 'Todos' || a.center === centerFilter) &&
      (convocatoriaFilter === 'Todas' || a.convocatoria === convocatoriaFilter)
  );
  const scopedEvents = events.filter((e) => centerFilter === 'Todos' || e.center === centerFilter);
  const scopedMentors = mentors.filter((m) => centerFilter === 'Todos' || m.center === centerFilter);
  const scopedBookings = roomBookings.filter((r) => centerFilter === 'Todos' || r.center === centerFilter);
  const scopedSessions = sessions.filter((ses) => {
    if (centerFilter === 'Todos') return true;
    const st = startups.find((x) => x.id === ses.startupId);
    return !st || st.center === centerFilter;
  });

  const behindMinimums = scopedStartups.filter(
    (s) => !s.isAlumni && s.minimums.mentoriasDone < Math.max(1, s.minimums.mentoriasReq - 2)
  );
  const pendingActasList = scopedActas.filter((a) => a.lifecycleState !== 'Validada' && a.lifecycleState !== 'Cerrada');
  const totalJobs = scopedStartups.reduce((a, s) => a + s.jobs, 0);
  const mentorRateMap = new Map(mentors.map((m) => [m.name, m.rateEur]));
  const totalSpent = sessions
    .filter((s) => s.billingStatus === 'Facturado' || s.billingStatus === 'Listo facturar')
    .reduce((acc, s) => acc + s.durationHours * (mentorRateMap.get(s.mentorName) ?? 0), 0);
  const spentPct = Math.min(100, Math.round((totalSpent / ENCARGO_BUDGET_EUR) * 100));

  /* ------------------------------------------------------------------------ */
  /*  1. SOCIO LOCAL (AYUNTAMIENTO)                                           */
  /* ------------------------------------------------------------------------ */
  if (role === 'Socio Local (Ayuntamiento)') {
    const scopeLabel = centerFilter === 'Todos' ? 'Red de 4 centros' : `Centro ${centerFilter} · ${centerConfigs[centerFilter].city}`;
    return (
      <div style={{ display: 'grid', gap: '2rem' }}>
        <div className="section-head">
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Impacto territorial</h1>
            <p>{scopeLabel} · Indicadores agregados sin datos personales.</p>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button type="button" className={`btn btn-sm ${centerFilter === 'Todos' ? 'btn-dark' : ''}`} onClick={() => setCenterFilter('Todos')}>Todos</button>
            {CENTERS.map((c) => (
              <button key={c} type="button" className="btn btn-sm" style={centerFilter === c ? centerPillStyle(c) : undefined} onClick={() => setCenterFilter(c)}>
                <span style={centerDotStyle(c, 6)} /> {c}
              </button>
            ))}
          </div>
        </div>

        <div className="clean-metrics-row">
          <div className="clean-metric"><span className="clean-metric-label">Startups activas</span><span className="clean-metric-value">{scopedStartups.length}</span><span className="clean-metric-sub">En seguimiento</span></div>
          <div className="clean-metric"><span className="clean-metric-label">Empleos creados</span><span className="clean-metric-value">+{totalJobs}</span><span className="clean-metric-sub">Puestos cualificados</span></div>
          <div className="clean-metric"><span className="clean-metric-label">Eventos y formaciones</span><span className="clean-metric-value">{scopedEvents.length}</span><span className="clean-metric-sub">Agenda del periodo</span></div>
          <div className="clean-metric"><span className="clean-metric-label">Solicitudes de espacio</span><span className="clean-metric-value">{scopedBookings.filter((b) => b.status === 'Pendiente Socio Local').length}</span><span className="clean-metric-sub">Pendientes de revisar</span></div>
        </div>

        {scopedBookings.filter((b) => b.status === 'Pendiente Socio Local').length > 0 && (
          <div
            style={{
              border: '1px solid #bae6fd',
              background: '#f0f9ff',
              borderRadius: 12,
              padding: '0.85rem 1.1rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.84rem', color: '#0c4a6e' }}>
              <Building2 size={18} color="#0284c7" />
              <span>
                Tienes <strong>{scopedBookings.filter((b) => b.status === 'Pendiente Socio Local').length} solicitud(es) de reserva de espacios</strong> pendiente(s) de aceptación.
              </span>
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setPage('spaces')}>
              Revisar solicitudes <ChevronRight size={13} />
            </button>
          </div>
        )}

        <section style={{ display: 'grid', gap: '0.9rem' }}>
          <div className="section-head" style={{ alignItems: 'center' }}>
            <div>
              <h2>Startups participantes en el programa</h2>
              <p>Relación de empresas vinculadas al centro (sin métricas internas ni progresión)</p>
            </div>
            <span className="mono" style={{ fontSize: '0.74rem', color: '#6e6e73' }}>
              {scopedStartups.length} {scopedStartups.length === 1 ? 'startup' : 'startups'}
            </span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.75rem' }}>
            {scopedStartups.map((st) => (
              <div
                key={st.id}
                style={{
                  border: '1px solid #e5e5e7',
                  borderLeft: `3px solid ${CENTER_PALETTE[st.center].main}`,
                  borderRadius: 11,
                  padding: '0.8rem 0.95rem',
                  background: '#ffffff',
                  display: 'grid',
                  gap: 6,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 6 }}>
                  <strong style={{ fontSize: '0.9rem', color: '#111111' }}>{st.name}</strong>
                  <span className="pill pill-slate" style={{ fontSize: '0.63rem' }}>
                    {st.isAlumni ? 'Alumni' : 'Activa'}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <span className="pill" style={{ ...centerPillStyle(st.center), fontSize: '0.65rem', padding: '0.06rem 0.44rem' }}>
                    <span style={centerDotStyle(st.center, 6)} /> {st.center}
                  </span>
                  <span style={{ fontSize: '0.73rem', color: '#6e6e73' }}>{st.program}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section style={{ display: 'grid', gap: '1rem' }}>
          <div className="section-head" style={{ alignItems: 'center' }}>
            <div>
              <h2>Agenda pública del centro</h2>
              <p>Actividades programadas abiertas al ecosistema (vista agregada sin datos personales)</p>
            </div>
            <div style={{ display: 'inline-flex', gap: 2, padding: 3, borderRadius: 8, background: '#f1f1f3' }}>
              <button
                type="button"
                onClick={() => setSocioViewMode('calendario')}
                style={{
                  border: 'none',
                  borderRadius: 6,
                  padding: '0.26rem 0.58rem',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  cursor: 'pointer',
                  background: socioViewMode === 'calendario' ? '#ffffff' : 'transparent',
                  color: socioViewMode === 'calendario' ? '#111111' : '#6e6e73',
                  boxShadow: socioViewMode === 'calendario' ? '0 1px 2px rgba(0,0,0,0.06)' : undefined,
                }}
              >
                <CalendarDays size={13} /> Calendario
              </button>
              <button
                type="button"
                onClick={() => setSocioViewMode('tarjetas')}
                style={{
                  border: 'none',
                  borderRadius: 6,
                  padding: '0.26rem 0.58rem',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  cursor: 'pointer',
                  background: socioViewMode === 'tarjetas' ? '#ffffff' : 'transparent',
                  color: socioViewMode === 'tarjetas' ? '#111111' : '#6e6e73',
                  boxShadow: socioViewMode === 'tarjetas' ? '0 1px 2px rgba(0,0,0,0.06)' : undefined,
                }}
              >
                <LayoutGrid size={13} /> Tarjetas
              </button>
            </div>
          </div>

          {socioViewMode === 'calendario' ? (
            <AgendaCalendar events={scopedEvents} readOnly />
          ) : (
            <div className="showcase-grid">
              {scopedEvents.slice(0, 6).map((ev) => {
                const dt = splitEventDate(ev.date);
                const hex = CENTER_PALETTE[ev.center].main;
                return (
                  <div key={ev.id} className="showcase-item">
                    <div className="showcase-tile" style={{ background: cornerGlow(hex, 0.34), cursor: 'default' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.7rem', color: 'rgba(255,255,255,0.72)' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          <span style={{ width: 6, height: 6, borderRadius: 999, background: hex }} />
                          {ev.center}
                        </span>
                        <span className="mono">{ev.modality}</span>
                      </div>
                      <div>
                        <div className="tabular" style={{ fontSize: '1.8rem', fontWeight: 700, lineHeight: 1, letterSpacing: '-0.03em' }}>{dt.day} {dt.month}</div>
                        <div className="mono" style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.68)', marginTop: 4 }}>{ev.attendees.length} inscritos · {dt.time}</div>
                      </div>
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.86rem', color: '#111111' }}>{ev.title}</div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: 2 }}>{ev.location}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    );
  }

  /* ------------------------------------------------------------------------ */
  /*  2. INTEGRANTE DE STARTUP — «MI ESPACIO»                                 */
  /* ------------------------------------------------------------------------ */
  const myStartup = startups[0];
  if (role === 'Integrante de Startup' && myStartup) {
    const myDelivs = deliverables.filter((d) => d.startupId === myStartup.id);
    const myPct = Math.round((myDelivs.filter((d) => d.status !== 'Pendiente').length / Math.max(1, myDelivs.length)) * 100);
    const mLeft = Math.max(0, myStartup.minimums.mentoriasReq - myStartup.minimums.mentoriasDone);
    const fLeft = Math.max(0, myStartup.minimums.formacionesReq - myStartup.minimums.formacionesDone);
    const eLeft = Math.max(0, myStartup.minimums.eventosReq - myStartup.minimums.eventosDone);
    const nextSes = sessions.find((s) => s.startupId === myStartup.id && s.status !== 'Finalizada') ?? sessions[0];
    const cTok = CENTER_PALETTE[myStartup.center];

    const centerActivities = events
      .filter((ev) => ev.center === myStartup.center)
      .filter((ev) => evKindFilter === 'Todos' || ev.kind === evKindFilter)
      .sort((a, b) => a.date.localeCompare(b.date));

    return (
      <div style={{ display: 'grid', gap: '2.1rem' }}>
        <div className="section-head" style={{ alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <ObsidianAvatar name={myStartup.name} center={myStartup.center} size={44} />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.73rem', color: 'var(--text-muted)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 600, color: cTok.ink }}>
                  <span style={centerDotStyle(myStartup.center, 6)} /> {myStartup.center}
                </span>
                <span className="mono">{myStartup.expediente}</span>
                <span>· {myStartup.program}</span>
              </div>
              <h1 style={{ fontSize: '1.7rem', fontWeight: 700, lineHeight: 1.12, marginTop: 2 }}>{myStartup.name}</h1>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn" onClick={() => setPage('startups')}>Mi ficha</button>
            <button type="button" className="btn btn-primary" onClick={() => setPage('mentoring')}>Agendar mentoría</button>
          </div>
        </div>

        {/* Franja limpia sin cajas grises */}
        <div className="clean-metrics-row">
          {[
            { label: 'Mentorías 1:1', value: `${myStartup.minimums.mentoriasDone}/${myStartup.minimums.mentoriasReq}`, sub: mLeft === 0 ? 'Completado' : `Falta ${mLeft}`, pct: (myStartup.minimums.mentoriasDone / Math.max(1, myStartup.minimums.mentoriasReq)) * 100, color: cTok.main },
            { label: 'Formaciones', value: `${myStartup.minimums.formacionesDone}/${myStartup.minimums.formacionesReq}`, sub: fLeft === 0 ? 'Completado' : `Falta ${fLeft}`, pct: (myStartup.minimums.formacionesDone / Math.max(1, myStartup.minimums.formacionesReq)) * 100, color: CENTER_PALETTE.Logística.main },
            { label: 'Eventos', value: `${myStartup.minimums.eventosDone}/${myStartup.minimums.eventosReq}`, sub: eLeft === 0 ? 'Completado' : `Falta ${eLeft}`, pct: (myStartup.minimums.eventosDone / Math.max(1, myStartup.minimums.eventosReq)) * 100, color: CENTER_PALETTE.Movilidad.main },
            { label: 'Itinerario guiado', value: `${myPct}%`, sub: `${myDelivs.filter((d) => d.status !== 'Pendiente').length} de ${myDelivs.length} módulos`, pct: myPct, color: '#111111' },
          ].map((m) => (
            <div key={m.label} className="clean-metric">
              <span className="clean-metric-label">{m.label}</span>
              <span className="clean-metric-value">{m.value}</span>
              <div style={{ height: 3, borderRadius: 999, background: '#ececef', overflow: 'hidden', margin: '4px 0 2px', maxWidth: 160 }}>
                <div style={{ width: `${Math.min(100, Math.round(m.pct))}%`, height: '100%', background: m.color }} />
              </div>
              <span className="clean-metric-sub">{m.sub}</span>
            </div>
          ))}
        </div>

        {/* EVENTOS Y FORMACIONES DEL CENTRO — Tarjetas editoriales de alto contraste */}
        <section style={{ display: 'grid', gap: '1.05rem' }}>
          <div className="section-head">
            <div>
              <h2>Eventos y formaciones en {myStartup.center}</h2>
              <p>Actividades de tu centro acreditables directamente en tu programa</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ display: 'flex', gap: 4 }}>
                {(['Todos', 'Formación', 'Evento'] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setEvKindFilter(k)}
                    style={{
                      border: 'none',
                      background: evKindFilter === k ? '#f1f1f3' : 'transparent',
                      color: evKindFilter === k ? '#111111' : '#6e6e73',
                      fontWeight: evKindFilter === k ? 600 : 500,
                      fontSize: '0.76rem',
                      padding: '0.26rem 0.6rem',
                      borderRadius: 7,
                      cursor: 'pointer',
                    }}
                  >
                    {k === 'Todos' ? 'Todos' : k === 'Formación' ? 'Formaciones' : 'Eventos'}
                  </button>
                ))}
              </div>
              <button type="button" className="section-link" onClick={() => setPage('agenda')}>
                Ver todos <ChevronRight size={14} />
              </button>
            </div>
          </div>

          <div className="showcase-grid">
            {centerActivities.map((ev) => {
              const dt = splitEventDate(ev.date);
              const mine = ev.attendees.find((a) => a.name.toLowerCase() === myStartup.name.toLowerCase());
              return (
                <div key={ev.id} className="showcase-item">
                  <div className="showcase-tile" style={{ background: cornerGlow(cTok.main, 0.32), cursor: 'default' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.7rem', color: 'rgba(255,255,255,0.74)' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <span style={{ width: 6, height: 6, borderRadius: 999, background: cTok.main }} />
                        {ev.kind}
                      </span>
                      <span className="mono">{ev.modality}</span>
                    </div>
                    <div>
                      <div className="tabular" style={{ fontSize: '1.85rem', fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1 }}>
                        {dt.day} {dt.month}
                      </div>
                      <div className="mono" style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.68)', marginTop: 4 }}>
                        {dt.time} · {ev.attendees.length}/30 plazas
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'grid', gap: 6 }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.88rem', color: '#111111', lineHeight: 1.32 }}>{ev.title}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>{ev.location}{ev.trainer ? ` · ${ev.trainer}` : ''}</div>
                    </div>
                    <div>
                      {mine ? (
                        <span className="pill pill-ok"><CheckCircle2 size={11} /> Inscrito · {mine.qr}</span>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() =>
                            registerForEvent(ev.id, {
                              name: myStartup.name,
                              email: 'startup@example.com',
                              profile: role,
                              startupId: myStartup.id,
                            })
                          }
                        >
                          Inscribirme
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Dos columnas inferiores limpias */}
        <div className="desk-grid" style={{ borderTop: '1px solid #efefef', paddingTop: '1.7rem' }}>
          <section style={{ display: 'grid', gap: '0.85rem' }}>
            <div className="section-head">
              <h2>Próxima mentoría</h2>
              <button type="button" className="section-link" onClick={() => setPage('mentoring')}>
                Ir a agenda <ChevronRight size={14} />
              </button>
            </div>
            {nextSes ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '0.6rem 0', borderBottom: '1px solid #f0f0f2' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <ObsidianAvatar name={nextSes.mentorName} center={myStartup.center} size={38} />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem', color: '#111111' }}>{nextSes.mentorName}</div>
                    <div className="mono" style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{nextSes.date} · Recordatorio 24h</div>
                  </div>
                </div>
                <button type="button" className="btn btn-sm" onClick={() => setPage('mentoring')}>Abrir sala</button>
              </div>
            ) : (
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>No tienes sesiones programadas.</div>
            )}
          </section>

          <section style={{ display: 'grid', gap: '0.85rem' }}>
            <div className="section-head">
              <h2>Tu espacio</h2>
            </div>
            <div className="directory-index-grid">
              <button type="button" className="directory-index-row" onClick={() => setPage('startups')}>
                <Rocket size={15} color="#52525b" /> <span>Mi ficha</span> <span className="mono" style={{ color: '#96969b', fontSize: '0.74rem' }}>1</span>
              </button>
              <button type="button" className="directory-index-row" onClick={() => setPage('mentoring')}>
                <Video size={15} color="#52525b" /> <span>Sesiones</span> <span className="mono" style={{ color: '#96969b', fontSize: '0.74rem' }}>{sessions.length}</span>
              </button>
              <button type="button" className="directory-index-row" onClick={() => setPage('agenda')}>
                <CalendarDays size={15} color="#52525b" /> <span>Eventos</span> <span className="mono" style={{ color: '#96969b', fontSize: '0.74rem' }}>{centerActivities.length}</span>
              </button>
              <button type="button" className="directory-index-row" onClick={() => setPage('itinerary')}>
                <FileSignature size={15} color="#52525b" /> <span>Itinerario</span> <span className="mono" style={{ color: '#96969b', fontSize: '0.74rem' }}>{myPct}%</span>
              </button>
              <button type="button" className="directory-index-row" onClick={() => setPage('spaces')}>
                <Building2 size={15} color="#52525b" /> <span>Reservar espacio</span> <ChevronRight size={13} color="#96969b" />
              </button>
              <button type="button" className="directory-index-row" onClick={() => setPage('community')}>
                <MessageSquare size={15} color="#52525b" /> <span>Comunidad</span> <ChevronRight size={13} color="#96969b" />
              </button>
              <button type="button" className="directory-index-row" onClick={() => setPage('perks')}>
                <Gift size={15} color="#52525b" /> <span>Ventajas (Perks)</span> <ChevronRight size={13} color="#96969b" />
              </button>
            </div>
          </section>
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------------------ */
  /*  3. MENTOR / FORMADOR                                                    */
  /* ------------------------------------------------------------------------ */
  if (role === 'Mentor / Formador') {
    const activeMentor = mentors[0];
    const mySessions = activeMentor ? sessions.filter((s) => s.mentorName === activeMentor.name) : [];
    const actasToSign = actas.filter(
      (a) =>
        !a.hasSignedEvidence &&
        (a.kind === 'Mentoría' || a.kind === 'Formación') &&
        (!activeMentor || a.center === activeMentor.center)
    );
    const isOwnWorkshop = (ev: typeof events[number]) =>
      Boolean(activeMentor && (ev.trainer ?? '').toLowerCase() === activeMentor.name.toLowerCase());
    const mentorEvents = activeMentor
      ? events
          .filter((ev) => ev.center === activeMentor.center && (ev.kind === 'Evento' || isOwnWorkshop(ev)))
          .sort((a, b) => a.date.localeCompare(b.date))
      : [];

    return (
      <div style={{ display: 'grid', gap: '2.1rem' }}>
        <div className="section-head" style={{ alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 13 }}>
            <ObsidianAvatar name={activeMentor?.name ?? 'Mentor'} center={activeMentor?.center ?? 'Agrotech'} size={44} />
            <div>
              <h1 style={{ fontSize: '1.7rem', fontWeight: 700 }}>Hola, {activeMentor?.name ?? 'Mentor'}</h1>
              <p>{mySessions.filter((s) => s.status !== 'Finalizada').length} sesiones próximas · {actasToSign.length} actas por firmar</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn" onClick={() => setPage('mentoring')}>Mi disponibilidad</button>
            <button type="button" className="btn btn-primary" onClick={() => setPage('actas')}>Firmar actas ({actasToSign.length})</button>
          </div>
        </div>

        <div className="desk-grid">
          <section style={{ display: 'grid', gap: '0.6rem' }}>
            <div className="section-head"><h2>Mis sesiones programadas</h2><button type="button" className="section-link" onClick={() => setPage('mentoring')}>Ver todas <ChevronRight size={14} /></button></div>
            {mySessions.slice(0, 5).map((ses) => {
              const st = startups.find((x) => x.id === ses.startupId);
              return (
                <div key={ses.id} className="inbox-row">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <ObsidianAvatar name={ses.startupName} center={st?.center ?? 'Agrotech'} size={32} />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.84rem' }}>{ses.startupName}</div>
                      <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{ses.date} · {ses.status}</div>
                    </div>
                  </div>
                  <button type="button" className="btn btn-sm" onClick={() => setPage('mentoring')}>Abrir</button>
                </div>
              );
            })}
          </section>

          <section style={{ display: 'grid', gap: '0.6rem' }}>
            <div className="section-head"><h2>Mis actas pendientes</h2><button type="button" className="section-link" onClick={() => setPage('actas')}>Ver todas <ChevronRight size={14} /></button></div>
            {actasToSign.length === 0 ? (
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', padding: '0.6rem 0' }}>Todo firmado al día.</div>
            ) : (
              actasToSign.map((ac) => (
                <div key={ac.id} className="inbox-row">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={centerDotStyle(ac.center, 7)} />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.83rem' }}>{ac.title}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{ac.startupName}</div>
                    </div>
                  </div>
                  <button type="button" className="btn btn-sm" onClick={() => setPage('actas')}>Firmar</button>
                </div>
              ))
            )}
          </section>
        </div>

        {activeMentor && (
          <section style={{ display: 'grid', gap: '1rem', borderTop: '1px solid #efefef', paddingTop: '1.7rem' }}>
            <div className="section-head">
              <div>
                <h2>Tus formaciones y eventos en {activeMentor.center}</h2>
                <p>Lo que impartes y próximos eventos por si quieres asistir</p>
              </div>
              <button type="button" className="section-link" onClick={() => setPage('agenda')}>Ver calendario <ChevronRight size={14} /></button>
            </div>
            <div className="showcase-grid">
              {mentorEvents.map((ev) => {
                const dt = splitEventDate(ev.date);
                const hex = CENTER_PALETTE[ev.center].main;
                const own = isOwnWorkshop(ev);
                const mine = ev.attendees.find((a) => a.name.toLowerCase() === activeMentor.name.toLowerCase());
                return (
                  <div key={ev.id} className="showcase-item">
                    <div className="showcase-tile" style={{ background: cornerGlow(hex, 0.32), cursor: 'default' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'rgba(255,255,255,0.74)' }}>
                        <span>{own ? 'Impartes tú' : ev.kind}</span><span className="mono">{ev.modality}</span>
                      </div>
                      <div className="tabular" style={{ fontSize: '1.8rem', fontWeight: 700, lineHeight: 1 }}>{dt.day} {dt.month}</div>
                    </div>
                    <div style={{ display: 'grid', gap: 5 }}>
                      <strong style={{ fontSize: '0.86rem' }}>{ev.title}</strong>
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{ev.location}</div>
                      {own ? (
                        <span className="pill pill-info" style={{ justifySelf: 'start' }}>Impartes tú</span>
                      ) : mine ? (
                        <span className="pill pill-ok" style={{ justifySelf: 'start' }}><CheckCircle2 size={11} /> Confirmado</span>
                      ) : (
                        <button type="button" className="btn btn-sm" style={{ justifySelf: 'start' }} onClick={() => registerForEvent(ev.id, { name: activeMentor.name, email: 'mentor@example.com', profile: role })}>
                          Confirmar asistencia
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    );
  }

  /* ------------------------------------------------------------------------ */
  /*  4. DIRECCIÓN / ADMIN / DIRECTOR DE CENTRO — EDITORIAL 21st.dev          */
  /* ------------------------------------------------------------------------ */
  const actionItems: ActionItem[] = [
    ...scopedBookings
      .filter((b) => b.status === 'Pendiente Socio Local')
      .map((b) => ({
        id: `bk-${b.id}`,
        cat: 'operativa' as const,
        center: b.center,
        title: `Acceso pendiente: ${b.room}`,
        meta: `${b.requester} (${b.requesterType}) · Pendiente Socio Local`,
        renderActions: () => (
          <button type="button" className="btn btn-sm" onClick={() => setPage('ops')}>
            Ver acceso
          </button>
        ),
      })),
    ...scopedMentors
      .filter((m) => m.validationStatus !== 'Validado')
      .map((m) => ({
        id: `mn-${m.id}`,
        cat: 'operativa' as const,
        center: m.center,
        title: `Validar mentor: ${m.name}`,
        meta: `${m.center} · documentación pendiente`,
        renderActions: () => (
          <button type="button" className="btn btn-primary btn-sm" onClick={() => validateMentor(m.id, 'Validado')}><Check size={12} /> Validar</button>
        ),
      })),
    ...apiOutbox
      .filter((o) => o.status === 'Error')
      .map((o) => ({
        id: `api-${o.id}`,
        cat: 'operativa' as const,
        center: 'Agrotech' as Center,
        title: 'Error de sincronización API',
        meta: `${o.event} · ${o.target}`,
        renderActions: () => (
          <button type="button" className="btn btn-sm" onClick={() => retryOutboxItem(o.id)}>
            <RefreshCw size={12} /> Reintentar
          </button>
        ),
      })),
    ...pendingActasList.map((a) => ({
      id: `ac-${a.id}`,
      cat: 'actas' as const,
      center: a.center,
      title: a.title,
      meta: `${a.startupName} · ${!a.hasInAppForm ? 'Falta formulario' : 'Pendiente firma'}`,
      renderActions: () => (
        <button type="button" className="btn btn-sm" onClick={() => setPage('actas')}>Abrir acta</button>
      ),
    })),
    ...behindMinimums.map((s) => ({
      id: `min-${s.id}`,
      cat: 'minimos' as const,
      center: s.center,
      title: `${s.name} · retraso en mínimos`,
      meta: `Mentorías ${s.minimums.mentoriasDone}/${s.minimums.mentoriasReq}`,
      renderActions: () => (
        <button type="button" className="btn btn-sm" onClick={() => setPage('startups')}>Gestionar</button>
      ),
    })),
    ...scopedStartups
      .filter((s) => s.mentor === 'Sin asignar')
      .map((s) => ({
        id: `nom-${s.id}`,
        cat: 'minimos' as const,
        center: s.center,
        title: `Asignar mentor a ${s.name}`,
        meta: `${s.center} · ${s.program}`,
        renderActions: () => (
          <button type="button" className="btn btn-sm" onClick={() => setPage('mentoring')}>Asignar</button>
        ),
      })),
  ];

  const visibleActions = inboxFilter === 'todo' ? actionItems : actionItems.filter((it) => it.cat === inboxFilter);

  const downloadBriefing = () => {
    openPrintableReport(
      `Resumen operativo — ${marcoPrograma}`,
      `Ámbito: ${centerFilter === 'Todos' ? 'Red de 4 centros' : centerFilter} · ${convocatoriaFilter === 'Todas' ? 'Todas las convocatorias' : convocatoriaFilter}`,
      [
        { label: 'Startups activas', value: String(scopedStartups.length) },
        { label: 'Con retraso en mínimos', value: String(behindMinimums.length) },
        { label: 'Actas por cerrar', value: String(pendingActasList.length) },
        { label: 'Presupuesto ejecutado', value: `${spentPct}%` },
      ],
      [{ heading: 'Acciones prioritarias', items: actionItems.slice(0, 8).map((a) => `${a.title} — ${a.meta}`) }],
      () => notify('Resumen listo para imprimir o guardar como PDF.')
    );
  };

  return (
    <div style={{ display: 'grid', gap: '2.2rem' }}>
      {/* Cabecera editorial */}
      <div className="section-head" style={{ alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.78rem', fontWeight: 700, letterSpacing: '-0.035em', lineHeight: 1.1 }}>
            {centerFilter === 'Todos' ? 'Resumen operativo' : `Centro ${centerFilter}`}
          </h1>
          <p>
            Lunes, 21 dic 2026 · {centerFilter === 'Todos' ? marcoPrograma : centerConfigs[centerFilter].city}
            {convocatoriaFilter !== 'Todas' ? ` · ${convocatoriaFilter}` : ''}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            type="button"
            className="btn btn-sm"
            style={{ background: centerFilter === 'Todos' ? '#111111' : '#ffffff', color: centerFilter === 'Todos' ? '#ffffff' : '#3f3f46', borderColor: centerFilter === 'Todos' ? '#111111' : '#e4e4e7' }}
            onClick={() => setCenterFilter('Todos')}
          >
            Todos
          </button>
          {CENTERS.map((c) => (
            <button
              key={c}
              type="button"
              className="btn btn-sm"
              style={centerFilter === c ? centerPillStyle(c) : undefined}
              onClick={() => setCenterFilter(c)}
            >
              <span style={centerDotStyle(c, 6)} /> {c}
            </button>
          ))}
          <button type="button" className="btn btn-sm" onClick={downloadBriefing}>
            <Download size={12} /> PDF
          </button>
        </div>
      </div>

      {/* 4 métricas limpias sin cajas grises */}
      <div className="clean-metrics-row">
        <div className="clean-metric">
          <span className="clean-metric-label">Startups activas</span>
          <span className="clean-metric-value">{scopedStartups.length}</span>
          <span className="clean-metric-sub">{scopedStartups.filter((s) => s.isAlumni).length} Alumni · {scopedStartups.filter((s) => s.exportedToPim).length} derivadas</span>
        </div>
        <div className="clean-metric">
          <span className="clean-metric-label">Sesiones registradas</span>
          <span className="clean-metric-value">{scopedSessions.length}</span>
          <span className="clean-metric-sub">{scopedMentors.filter((m) => m.validationStatus === 'Validado').length} mentores validados</span>
        </div>
        <div className="clean-metric">
          <span className="clean-metric-label">Actas por cerrar</span>
          <span className="clean-metric-value">{pendingActasList.length}</span>
          <span className="clean-metric-sub">{behindMinimums.length} startup(s) con retraso</span>
        </div>
        <div className="clean-metric">
          <span className="clean-metric-label">Presupuesto ejecutado</span>
          <span className="clean-metric-value">{totalSpent.toLocaleString('es-ES')} €</span>
          <span className="clean-metric-sub">{spentPct}% de {(ENCARGO_BUDGET_EUR / 1000).toFixed(0)}k €</span>
        </div>
      </div>

      {/* RED DE 4 CENTROS — Tarjetas showcase de alto contraste con acento oficial */}
      <section style={{ display: 'grid', gap: '1.05rem' }}>
        <div className="section-head">
          <div>
            <h2>Red de centros</h2>
            <p>Pulsa un centro para filtrar la actividad operativa</p>
          </div>
          <button type="button" className="section-link" onClick={() => setPage('startups')}>
            Ver startups <ChevronRight size={14} />
          </button>
        </div>

        <div className="showcase-grid-4">
          {CENTERS.map((c) => {
            const tok = CENTER_PALETTE[c];
            const cStartups = startups.filter((s) => s.center === c);
            const cEvents = events.filter((e) => e.center === c);
            const done = cStartups.reduce((a, s) => a + s.minimums.mentoriasDone, 0);
            const req = Math.max(1, cStartups.reduce((a, s) => a + s.minimums.mentoriasReq, 0));
            const pct = Math.min(100, Math.round((done / req) * 100));
            const selected = centerFilter === c;
            return (
              <div key={c} className="showcase-item">
                <button
                  type="button"
                  className="showcase-tile"
                  onClick={() => setCenterFilter(selected ? 'Todos' : c)}
                  style={{
                    background: cornerGlow(tok.main, selected ? 0.42 : 0.28),
                    borderColor: selected ? tok.main : '#1e1e22',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.72rem', fontWeight: 600, color: 'rgba(255,255,255,0.82)' }}>
                      <span style={{ width: 7, height: 7, borderRadius: 999, background: tok.main }} />
                      {c}
                    </span>
                    <span className="mono" style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.62)' }}>{pct}%</span>
                  </div>

                  <div style={{ width: '100%' }}>
                    <div className="tabular" style={{ fontSize: '1.9rem', fontWeight: 700, lineHeight: 1, letterSpacing: '-0.03em' }}>
                      {cStartups.length}
                    </div>
                    <div style={{ fontSize: '0.71rem', color: 'rgba(255,255,255,0.66)', marginTop: 4 }}>
                      startups · {cEvents.length} actividades
                    </div>
                    <div style={{ height: 3, borderRadius: 999, background: 'rgba(255,255,255,0.14)', marginTop: 10, overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: tok.main }} />
                    </div>
                  </div>
                </button>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.84rem', color: '#111111' }}>{tok.city}</div>
                  <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
                    {selected ? 'Filtro activo · pulsar para quitar' : `${done}/${req} mentorías completadas`}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* BLOQUE INFERIOR 2 COLUMNAS: BANDEJA LIMPIA + ÍNDICE ESTILO 21st.dev */}
      <div className="desk-grid" style={{ borderTop: '1px solid #efefef', paddingTop: '1.8rem' }}>
        <section style={{ display: 'grid', gap: '0.7rem' }}>
          <div className="section-head">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <h2>Requiere tu acción</h2>
              <span className="mono" style={{ fontSize: '0.75rem', color: '#96969b' }}>{actionItems.length}</span>
            </div>
            <div style={{ display: 'flex', gap: 3 }}>
              {([
                { id: 'todo', label: 'Todo' },
                { id: 'actas', label: 'Actas' },
                { id: 'minimos', label: 'Mínimos' },
                { id: 'operativa', label: 'Operativa' },
              ] as { id: InboxFilter; label: string }[]).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setInboxFilter(t.id)}
                  style={{
                    border: 'none',
                    background: inboxFilter === t.id ? '#f1f1f3' : 'transparent',
                    color: inboxFilter === t.id ? '#111111' : '#6e6e73',
                    fontWeight: inboxFilter === t.id ? 600 : 500,
                    fontSize: '0.74rem',
                    padding: '0.24rem 0.56rem',
                    borderRadius: 7,
                    cursor: 'pointer',
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {visibleActions.length === 0 ? (
            <div style={{ padding: '1.5rem 0', fontSize: '0.82rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <CheckCircle2 size={16} color="#42B066" /> Todo al día en esta categoría.
            </div>
          ) : (
            <div>
              {visibleActions.map((item) => (
                <div key={item.id} className="inbox-row">
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, minWidth: 0 }}>
                    <span style={{ ...centerDotStyle(item.center, 7), marginTop: 7 }} title={item.center} />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 500, fontSize: '0.83rem', color: '#111111' }}>{item.title}</div>
                      <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>{item.meta}</div>
                    </div>
                  </div>
                  <div style={{ flexShrink: 0 }}>{item.renderActions()}</div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section style={{ display: 'grid', gap: '1.5rem' }}>
          <div style={{ display: 'grid', gap: '0.65rem' }}>
            <div className="section-head">
              <h2>Módulos HNODOS</h2>
            </div>
            <div className="directory-index-grid">
              <button type="button" className="directory-index-row" onClick={() => setPage('startups')}>
                <Rocket size={15} color="#52525b" /> <span>Startups</span> <span className="mono" style={{ color: '#96969b', fontSize: '0.74rem' }}>{startups.length}</span>
              </button>
              <button type="button" className="directory-index-row" onClick={() => setPage('mentoring')}>
                <Video size={15} color="#52525b" /> <span>Mentorías</span> <span className="mono" style={{ color: '#96969b', fontSize: '0.74rem' }}>{sessions.length}</span>
              </button>
              <button type="button" className="directory-index-row" onClick={() => setPage('agenda')}>
                <CalendarDays size={15} color="#52525b" /> <span>Eventos</span> <span className="mono" style={{ color: '#96969b', fontSize: '0.74rem' }}>{events.length}</span>
              </button>
              <button type="button" className="directory-index-row" onClick={() => setPage('actas')}>
                <FileSignature size={15} color="#52525b" /> <span>Actas</span> <span className="mono" style={{ color: '#96969b', fontSize: '0.74rem' }}>{actas.length}</span>
              </button>
              <button type="button" className="directory-index-row" onClick={() => setPage('ats')}>
                <UserPlus size={15} color="#52525b" /> <span>Candidaturas</span> <span className="mono" style={{ color: '#96969b', fontSize: '0.74rem' }}>{applicants.length}</span>
              </button>
              <button type="button" className="directory-index-row" onClick={() => setPage('ops')}>
                <Building2 size={15} color="#52525b" /> <span>Salas</span> <span className="mono" style={{ color: '#96969b', fontSize: '0.74rem' }}>{roomBookings.length}</span>
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gap: '0.5rem', borderTop: '1px solid #f0f0f2', paddingTop: '1.2rem' }}>
            <div className="section-head">
              <h2 style={{ fontSize: '0.96rem', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Calendar size={14} color="#52525b" /> Próximas citas
              </h2>
              <button type="button" className="section-link" onClick={() => setPage('agenda')}>
                Ver agenda <ChevronRight size={14} />
              </button>
            </div>
            {scopedSessions.filter((s) => s.status !== 'Finalizada').slice(0, 2).map((ses) => {
              const st = startups.find((x) => x.id === ses.startupId);
              return (
                <div key={ses.id} className="inbox-row">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
                    <span style={{ ...centerDotStyle(st?.center ?? 'Agrotech', 7) }} />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 500, fontSize: '0.81rem' }}>{ses.startupName}</div>
                      <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{ses.date} · {ses.mentorName}</div>
                    </div>
                  </div>
                  <button type="button" className="btn btn-sm" onClick={() => sendSessionReminder(ses.id)} title="Avisar">
                    <Bell size={11} /> Avisar
                  </button>
                </div>
              );
            })}
            {scopedEvents.slice().sort((a, b) => a.date.localeCompare(b.date)).slice(0, 2).map((ev) => (
              <div key={ev.id} className="inbox-row">
                <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
                  <span style={centerDotStyle(ev.center, 7)} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 500, fontSize: '0.81rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ev.title}</div>
                    <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{ev.date} · {ev.kind}</div>
                  </div>
                </div>
                <button type="button" className="btn btn-sm" onClick={() => setPage('agenda')}>Ver</button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
