import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BellRing,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Edit3,
  Plus,
  ShieldCheck,
  Sparkles,
  Star,
  UserCheck,
  Users,
  Video,
  Wallet,
  X,
} from 'lucide-react';
import {
  Center,
  ENCARGO_BUDGET_EUR,
  MentorItem,
  MentoringSession,
  ROLE_CONFIG,
  WEEK_DAYS,
  WEEK_SLOTS,
  useHnodos,
} from '../context/HnodosContext';
import { CENTER_PALETTE, centerDotStyle, centerPillStyle } from '../utils/centerColors';
import { ObsidianAvatar, ObsidianSegmentedControl } from '../components/ObsidianUI';
import { PerforatedBookingTicket } from '../components/TwentyFirstUI';

type MentoringTab = 'dashboard' | 'calendario' | 'sesiones' | 'validacion';

export const MentoringVideoView: React.FC = () => {
  const {
    role,
    startups,
    mentors,
    persons,
    sessions,
    centerFilter,
    addMentorPerson,
    updateMentor,
    assignMentor,
    validateMentor,
    toggleCalendarSync,
    toggleAvailabilitySlot,
    bookSession,
    rescheduleSession,
    markLateNoShowSession,
    sendSessionReminder,
    toggleSessionAutoReminder,
    approveSessionBilling,
    finishSessionAndCreateActa,
    rateSession,
  } = useHnodos();

  const perms = ROLE_CONFIG[role];
  const isMentor = role === 'Mentor / Formador';
  const isStartup = role === 'Integrante de Startup';
  const isDirectorOrAdmin = role === 'Director de Proyecto' || role === 'Super Admin';
  const myMentor = mentors[0];

  const [tab, setTab] = useState<MentoringTab>(isDirectorOrAdmin ? 'dashboard' : 'calendario');
  const [selectedStartupId, setSelectedStartupId] = useState(startups[0]?.id ?? 'ST-01');
  const [selectedMentorId, setSelectedMentorId] = useState(mentors[0]?.id ?? 'MEN-1');
  const [editAvailMode, setEditAvailMode] = useState(false);
  const [mentorMode, setMentorMode] = useState<'edit' | 'book'>('edit');

  useEffect(() => {
    if (!perms.canManageMentors && (tab === 'validacion' || tab === 'dashboard')) {
      setTab('calendario');
    } else if (isDirectorOrAdmin) {
      setTab('dashboard');
    }
  }, [role, perms.canManageMentors, isDirectorOrAdmin]);

  const [newMentorOpen, setNewMentorOpen] = useState(false);
  const [mName, setMName] = useState('');
  const [mEmail, setMEmail] = useState('');
  const [mCenter, setMCenter] = useState<Center>('Agrotech');
  const [mSpec, setMSpec] = useState('');
  const [mType, setMType] = useState<MentorItem['type']>('Externo de pago');
  const [mRate, setMRate] = useState(90);
  const [mTit, setMTit] = useState('');
  const [mDni, setMDni] = useState('');
  const [mPreValidated, setMPreValidated] = useState(isDirectorOrAdmin);
  const [mErr, setMErr] = useState<string | null>(null);

  const [rescheduleTarget, setRescheduleTarget] = useState<MentoringSession | null>(null);
  const [rescheduleHoursSim, setRescheduleHoursSim] = useState<number>(36);
  const [rescheduleErr, setRescheduleErr] = useState<string | null>(null);

  const openRescheduleModal = (ses: MentoringSession) => {
    setRescheduleTarget(ses);
    setRescheduleHoursSim(ses.hoursUntilSession ?? 36);
    setRescheduleErr(null);
  };

  const [editingMentor, setEditingMentor] = useState<MentorItem | null>(null);
  const [emSpec, setEmSpec] = useState('');
  const [emRate, setEmRate] = useState(0);
  const [emTit, setEmTit] = useState('');
  const [emDni, setEmDni] = useState('');

  const [liveSession, setLiveSession] = useState<MentoringSession | null>(null);
  const [transcript, setTranscript] = useState('');
  const [agreements, setAgreements] = useState('1. Actualizar check-in KPI mensual.\n2. Preparar evidencia de piloto para PIM.');
  const [showBusyHatched, setShowBusyHatched] = useState(true);
  const [lastTicket, setLastTicket] = useState<{ code: string; mentorName: string; startupName: string; center: Center; dateLabel: string } | null>({
    code: 'HN-SES-01',
    mentorName: mentors[0]?.name ?? 'Elena Morales',
    startupName: startups[0]?.name ?? 'AgroSense IoT SL',
    center: startups[0]?.center ?? 'Agrotech',
    dateLabel: sessions[0]?.date ?? 'Lun 09:30',
  });

  const scopedMentors = centerFilter === 'Todos' ? mentors : mentors.filter((m) => m.center === centerFilter);
  const myAssignedStartups = myMentor
    ? startups.filter((s) => s.mentor === myMentor.name)
    : [];
  const mentorActiveStartup =
    myAssignedStartups.find((s) => s.id === selectedStartupId) ?? myAssignedStartups[0] ?? startups[0];

  const visibleSessions = isMentor && myMentor
    ? sessions.filter((s) => s.mentorName === myMentor.name)
    : isStartup && startups[0]
    ? sessions.filter((s) => s.startupId === startups[0].id)
    : sessions;

  const activeStartup = startups.find((s) => s.id === selectedStartupId) ?? startups[0];
  const activeMentor = isMentor && myMentor
    ? myMentor
    : mentors.find((m) => m.id === selectedMentorId) ?? mentors[0];

  const mentorRateMap = new Map(mentors.map((m) => [m.name, m.rateEur]));
  const totalBudgetUsed = sessions
    .filter((s) => s.billingStatus === 'Facturado' || s.billingStatus === 'Listo facturar')
    .reduce((acc, s) => acc + s.durationHours * (mentorRateMap.get(s.mentorName) ?? 0), 0);

  const mLeft = Math.max(0, activeStartup.minimums.mentoriasReq - activeStartup.minimums.mentoriasDone);

  const openCall = (ses: MentoringSession) => {
    setLiveSession(ses);
    setTranscript(ses.liveTranscriptLines.join('\n'));
  };

  return (
    <div style={{ display: 'grid', gap: '1.1rem' }}>
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ fontSize: '1.22rem', display: 'flex', alignItems: 'center', gap: 7 }}>
            <Video size={20} color="var(--logistica)" /> {isMentor ? 'Mi Agenda, Disponibilidad y Sesiones' : 'Mentorías, Calendarios & Transcripción en Vivo'}
          </h2>
          <p style={{ margin: '0.2rem 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            {isMentor
              ? 'Gestiona tu disponibilidad semanal, tus startups asignadas y tus sesiones con transcripción directa.'
              : 'Sincronización Google/Outlook, agenda visual de huecos, recordatorios automáticos, videollamada con acta directa y control de presupuesto.'}
          </p>
        </div>
        <ObsidianSegmentedControl
          layoutId="mentoring-tabs"
          value={tab}
          onChange={setTab}
          size="xs"
          options={[
            ...(isDirectorOrAdmin
              ? [{ id: 'dashboard' as const, label: 'Dashboard y Status' }]
              : []),
            { id: 'calendario', label: isMentor ? 'Mi Calendario y Disponibilidad' : 'Calendario & Disponibilidad' },
            { id: 'sesiones', label: isMentor || isStartup ? `Mis Sesiones (${visibleSessions.length})` : `Sesiones & Llamada (${visibleSessions.length})` },
            ...(perms.canManageMentors
              ? [{ id: 'validacion' as const, label: 'Mentores & Presupuesto' }]
              : []),
          ]}
        />
      </div>

      {tab === 'dashboard' && isDirectorOrAdmin && (() => {
        const totalHoursUsed = mentors.reduce((a, m) => a + m.hoursUsed, 0);
        const totalHoursMax = Math.max(1, mentors.reduce((a, m) => a + m.hoursMax, 0));
        const validatedCount = mentors.filter((m) => m.validationStatus === 'Validado').length;
        const rankedMentors = [...mentors]
          .map((m) => ({
            mentor: m,
            sesCount: sessions.filter((s) => s.mentorName === m.name).length,
          }))
          .sort((a, b) => b.mentor.hoursUsed - a.mentor.hoursUsed || b.sesCount - a.sesCount);
        const rankedStartups = [...startups].sort(
          (a, b) =>
            b.minimums.mentoriasDone / Math.max(1, b.minimums.mentoriasReq) -
            a.minimums.mentoriasDone / Math.max(1, a.minimums.mentoriasReq)
        );
        return (
          <div style={{ display: 'grid', gap: '1rem' }}>
            <div className="clean-metrics-row">
              <div className="clean-metric">
                <span className="clean-metric-label">Sesiones registradas</span>
                <span className="clean-metric-value">{sessions.length}</span>
                <span className="clean-metric-sub">{sessions.filter((s) => s.status !== 'Finalizada').length} próximas / en curso</span>
              </div>
              <div className="clean-metric">
                <span className="clean-metric-label">Horas impartidas</span>
                <span className="clean-metric-value">{totalHoursUsed} / {totalHoursMax} h</span>
                <span className="clean-metric-sub">{Math.round((totalHoursUsed / totalHoursMax) * 100)}% de bolsa consumida</span>
              </div>
              <div className="clean-metric">
                <span className="clean-metric-label">Mentores validados</span>
                <span className="clean-metric-value">{validatedCount} / {mentors.length}</span>
                <span className="clean-metric-sub">{mentors.length - validatedCount} pendiente(s) de revisar</span>
              </div>
              <div className="clean-metric">
                <span className="clean-metric-label">Presupuesto ejecutado</span>
                <span className="clean-metric-value">{totalBudgetUsed.toLocaleString('es-ES')} €</span>
                <span className="clean-metric-sub">de {(ENCARGO_BUDGET_EUR / 1000).toFixed(0)}k € encargo</span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1rem' }}>
              {/* Mentores más activos */}
              <div className="card" style={{ display: 'grid', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h3 style={{ fontSize: '0.98rem', color: '#111111' }}>Mentores más activos</h3>
                    <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>Ranking por horas consumidas y sesiones registradas</div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      setMErr(null);
                      setMPreValidated(true);
                      setNewMentorOpen(true);
                    }}
                  >
                    <Plus size={12} /> Añadir mentor validado
                  </button>
                </div>

                {rankedMentors.map(({ mentor: m, sesCount }) => {
                  const pct = Math.min(100, Math.round((m.hoursUsed / Math.max(1, m.hoursMax)) * 100));
                  const tok = CENTER_PALETTE[m.center];
                  return (
                    <div key={m.id} style={{ display: 'grid', gap: 5, padding: '0.55rem 0', borderBottom: '1px solid #f0f0f2' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <ObsidianAvatar name={m.name} center={m.center} size={30} />
                          <div>
                            <strong style={{ fontSize: '0.84rem', color: '#111111' }}>{m.name}</strong>
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{m.center} · {sesCount} sesión(es)</div>
                          </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span className="mono" style={{ fontSize: '0.72rem', color: '#3f3f46', fontWeight: 600 }}>{m.hoursUsed}/{m.hoursMax} h</span>
                          <span className={`pill ${m.validationStatus === 'Validado' ? 'pill-ok' : 'pill-warn'}`} style={{ fontSize: '0.62rem' }}>
                            {m.validationStatus}
                          </span>
                        </div>
                      </div>
                      <div style={{ height: 5, borderRadius: 999, background: '#ececef', overflow: 'hidden' }}>
                        <div style={{ width: `${pct}%`, height: '100%', background: tok.main }} />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Startups más activas */}
              <div className="card" style={{ display: 'grid', gap: 10 }}>
                <div>
                  <h3 style={{ fontSize: '0.98rem', color: '#111111' }}>Startups más activas y alertas</h3>
                  <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>Progreso de mentorías respecto a mínimos del programa</div>
                </div>

                {rankedStartups.map((st) => {
                  const pct = Math.min(100, Math.round((st.minimums.mentoriasDone / Math.max(1, st.minimums.mentoriasReq)) * 100));
                  const tok = CENTER_PALETTE[st.center];
                  const statusLabel = st.minimums.mentoriasDone >= st.minimums.mentoriasReq ? 'Al día' : pct >= 50 ? 'Activa' : 'Retraso';
                  const pillCls = statusLabel === 'Al día' ? 'pill-ok' : statusLabel === 'Activa' ? 'pill-info' : 'pill-ko';
                  return (
                    <div key={st.id} style={{ display: 'grid', gap: 5, padding: '0.55rem 0', borderBottom: '1px solid #f0f0f2' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <ObsidianAvatar name={st.name} center={st.center} size={30} />
                          <div>
                            <strong style={{ fontSize: '0.84rem', color: '#111111' }}>{st.name}</strong>
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{st.center} · Mentor: {st.mentor}</div>
                          </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span className="mono" style={{ fontSize: '0.72rem', color: '#3f3f46', fontWeight: 600 }}>
                            {st.minimums.mentoriasDone}/{st.minimums.mentoriasReq}
                          </span>
                          <span className={`pill ${pillCls}`} style={{ fontSize: '0.62rem' }}>{statusLabel}</span>
                        </div>
                      </div>
                      <div style={{ height: 5, borderRadius: 999, background: '#ececef', overflow: 'hidden' }}>
                        <div style={{ width: `${pct}%`, height: '100%', background: tok.main }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="card-subtle" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <span style={{ fontSize: '0.78rem', color: '#3f3f46' }}>
                <strong>Regla de cambios:</strong> solo se permite cambiar una reserva con mínimo <strong>24 horas de antelación</strong>; si no, cuenta como realizada.
              </span>
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" className="btn btn-sm" onClick={() => setTab('sesiones')}>Ver sesiones y cambios</button>
                <button type="button" className="btn btn-sm" onClick={() => setTab('validacion')}>Gestionar mentores</button>
              </div>
            </div>
          </div>
        );
      })()}

      {tab === 'calendario' && isMentor && myMentor && (
        <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '1rem', alignItems: 'start' }}>
          {/* Columna izquierda: solo mis startups asignadas + mi bolsa de horas */}
          <div style={{ display: 'grid', gap: '1rem' }}>
            <div className="card" style={{ display: 'grid', gap: 10, padding: '0.95rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: '0.84rem', color: '#111111' }}>Mis startups asignadas</strong>
                <span className="mono" style={{ fontSize: '0.72rem', color: '#78787d' }}>{myAssignedStartups.length}</span>
              </div>

              {myAssignedStartups.length === 0 ? (
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', padding: '0.4rem 0' }}>
                  No tienes startups asignadas todavía.
                </div>
              ) : (
                myAssignedStartups.map((st) => {
                  const tok = CENTER_PALETTE[st.center];
                  const selected = mentorActiveStartup?.id === st.id;
                  const pct = Math.min(100, Math.round((st.minimums.mentoriasDone / Math.max(1, st.minimums.mentoriasReq)) * 100));
                  const left = Math.max(0, st.minimums.mentoriasReq - st.minimums.mentoriasDone);
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setSelectedStartupId(st.id)}
                      style={{
                        textAlign: 'left',
                        padding: '0.75rem',
                        borderRadius: 10,
                        border: selected ? `1.5px solid ${tok.main}` : '1px solid var(--border)',
                        borderLeft: `4px solid ${tok.main}`,
                        background: selected ? tok.soft : '#ffffff',
                        cursor: 'pointer',
                        display: 'grid',
                        gap: 6,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                        <strong style={{ fontSize: '0.86rem', color: '#111111' }}>{st.name}</strong>
                        <span className="mono" style={{ fontSize: '0.67rem', color: tok.ink, fontWeight: 700 }}>IRL {st.irl}</span>
                      </div>
                      <div style={{ fontSize: '0.71rem', color: 'var(--text-muted)', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <span className="mono">{st.expediente}</span>
                        <span>· {st.program}</span>
                      </div>
                      <div style={{ display: 'grid', gap: 3 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: '#52525b' }}>
                          <span>Mentorías {st.minimums.mentoriasDone}/{st.minimums.mentoriasReq}</span>
                          <strong>{left === 0 ? 'Completado' : `Falta${left === 1 ? '' : 'n'} ${left}`}</strong>
                        </div>
                        <div style={{ height: 4, borderRadius: 999, background: '#ececef', overflow: 'hidden' }}>
                          <div style={{ width: `${pct}%`, height: '100%', background: tok.main }} />
                        </div>
                      </div>
                      <div style={{ fontSize: '0.68rem', color: '#78787d' }}>Último check-in: {st.lastCheckin}</div>
                    </button>
                  );
                })
              )}
            </div>

            <div className="card" style={{ display: 'grid', gap: 10, padding: '0.95rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: '0.84rem', color: '#111111' }}>Mi bolsa de horas</strong>
                <span className={`pill ${myMentor.validationStatus === 'Validado' ? 'pill-ok' : 'pill-warn'}`} style={{ fontSize: '0.62rem' }}>
                  {myMentor.validationStatus}
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                <span className="tabular" style={{ fontSize: '1.35rem', fontWeight: 700, color: '#111111' }}>
                  {myMentor.hoursUsed} / {myMentor.hoursMax} h
                </span>
                <span className="mono" style={{ fontSize: '0.72rem', color: '#78787d' }}>
                  {Math.max(0, myMentor.hoursMax - myMentor.hoursUsed)} h libres
                </span>
              </div>
              <div style={{ height: 5, borderRadius: 999, background: '#ececef', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${Math.min(100, Math.round((myMentor.hoursUsed / Math.max(1, myMentor.hoursMax)) * 100))}%`,
                    height: '100%',
                    background: CENTER_PALETTE[myMentor.center].main,
                  }}
                />
              </div>
              <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', lineHeight: 1.45 }}>
                {myMentor.specialty}
              </div>
            </div>
          </div>

          {/* Columna derecha: mi calendario semanal */}
          <div className="card" style={{ display: 'grid', gap: '0.9rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <ObsidianAvatar name={myMentor.name} center={myMentor.center} size={40} />
                <div>
                  <h3 style={{ fontSize: '1.08rem', color: '#111111' }}>{myMentor.name}</h3>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {myMentor.center} · Mi disponibilidad y calendario semanal
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button type="button" className={`btn btn-sm ${myMentor.calendarConnected.google ? 'btn-primary' : ''}`} onClick={() => toggleCalendarSync(myMentor.id, 'google')}>
                  <CalendarCheck2 size={12} /> Google {myMentor.calendarConnected.google ? 'conectado' : 'conectar'}
                </button>
                <button type="button" className={`btn btn-sm ${myMentor.calendarConnected.m365 ? 'btn-blue' : ''}`} onClick={() => toggleCalendarSync(myMentor.id, 'm365')}>
                  <CalendarCheck2 size={12} /> Outlook M365 {myMentor.calendarConnected.m365 ? 'conectado' : 'conectar'}
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, padding: '0.55rem 0.7rem', background: '#fafafa', border: '1px solid #ececef', borderRadius: 10 }}>
              <div style={{ display: 'inline-flex', gap: 4, background: '#ececef', padding: 3, borderRadius: 8 }}>
                <button
                  type="button"
                  onClick={() => setMentorMode('edit')}
                  style={{
                    border: 'none',
                    borderRadius: 6,
                    padding: '0.3rem 0.65rem',
                    fontSize: '0.74rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    background: mentorMode === 'edit' ? '#ffffff' : 'transparent',
                    color: mentorMode === 'edit' ? '#111111' : '#6e6e73',
                    boxShadow: mentorMode === 'edit' ? '0 1px 2px rgba(0,0,0,0.06)' : undefined,
                  }}
                >
                  Editar mi disponibilidad
                </button>
                <button
                  type="button"
                  onClick={() => setMentorMode('book')}
                  disabled={!mentorActiveStartup}
                  style={{
                    border: 'none',
                    borderRadius: 6,
                    padding: '0.3rem 0.65rem',
                    fontSize: '0.74rem',
                    fontWeight: 600,
                    cursor: mentorActiveStartup ? 'pointer' : 'not-allowed',
                    background: mentorMode === 'book' ? '#ffffff' : 'transparent',
                    color: mentorMode === 'book' ? '#111111' : '#6e6e73',
                    boxShadow: mentorMode === 'book' ? '0 1px 2px rgba(0,0,0,0.06)' : undefined,
                  }}
                >
                  Agendar con {mentorActiveStartup?.name ?? 'startup'}
                </button>
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.74rem', cursor: 'pointer', fontWeight: 500, color: 'var(--text-muted)' }}>
                <input type="checkbox" checked={showBusyHatched} onChange={(e) => setShowBusyHatched(e.target.checked)} />
                Rayar huecos ocupados
              </label>
            </div>

            <div className="card-subtle" style={{ fontSize: '0.75rem', color: '#334155' }}>
              {mentorMode === 'edit'
                ? 'Haz clic en cualquier franja libre o bloqueada para actualizar tu disponibilidad. Las sesiones ya reservadas muestran la startup.'
                : `Haz clic en una franja disponible para agendar sesión con ${mentorActiveStartup?.name ?? 'tu startup'} (recordatorio automático 24h antes).`}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
              {WEEK_DAYS.map((day) => (
                <div key={day} style={{ display: 'grid', gap: 6 }}>
                  <div style={{ textAlign: 'center', fontWeight: 700, fontSize: '0.78rem', padding: '0.35rem', background: '#f1f5f9', borderRadius: 8 }}>{day}</div>
                  {WEEK_SLOTS.map((slot) => {
                    const key = `${day} ${slot}`;
                    const open = !!myMentor.availability[key];
                    const bookedSession = visibleSessions.find((s) => s.date === key && s.status !== 'Finalizada');
                    if (bookedSession) {
                      const stCenter = bookedSession.center;
                      const tok = CENTER_PALETTE[stCenter];
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => openCall(bookedSession)}
                          style={{
                            border: `1.5px solid ${tok.main}`,
                            background: tok.soft,
                            color: tok.ink,
                            borderRadius: 9,
                            padding: '0.45rem 0.35rem',
                            fontSize: '0.69rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'grid',
                            gap: 2,
                            textAlign: 'center',
                          }}
                          title="Abrir sesión con transcripción"
                        >
                          <span className="mono">{slot}</span>
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {bookedSession.startupName}
                          </span>
                        </button>
                      );
                    }
                    return (
                      <button
                        key={key}
                        type="button"
                        className={!open && showBusyHatched ? 'hatched-slot' : undefined}
                        onClick={() => {
                          if (mentorMode === 'edit') {
                            toggleAvailabilitySlot(myMentor.id, key);
                          } else if (open && mentorActiveStartup) {
                            bookSession(mentorActiveStartup.id, myMentor.name, key);
                            setLastTicket({
                              code: `HN-${Math.floor(100 + Math.random() * 899)}`,
                              mentorName: myMentor.name,
                              startupName: mentorActiveStartup.name,
                              center: mentorActiveStartup.center,
                              dateLabel: key,
                            });
                          }
                        }}
                        style={{
                          border: open ? '1.5px solid #42B066' : '1px dashed #cbd5e1',
                          background: open ? '#eaf7ee' : '#f8fafc',
                          color: open ? '#1F6E3A' : '#8c8c94',
                          borderRadius: 9,
                          padding: '0.52rem 0.35rem',
                          fontSize: '0.73rem',
                          fontWeight: 700,
                          cursor: mentorMode === 'edit' || open ? 'pointer' : 'not-allowed',
                        }}
                      >
                        {slot} {open ? (mentorMode === 'edit' ? 'Disponible ✓' : 'Agendar') : 'Bloqueado'}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>

            {lastTicket && lastTicket.mentorName === myMentor.name && (
              <PerforatedBookingTicket
                code={lastTicket.code}
                mentorName={lastTicket.mentorName}
                startupName={lastTicket.startupName}
                center={lastTicket.center}
                dateLabel={lastTicket.dateLabel}
                onOpenSessions={() => setTab('sesiones')}
                onReschedule={() => {
                  const target = sessions.find((s) => s.mentorName === lastTicket.mentorName && s.status !== 'Finalizada') ?? sessions[0];
                  if (target) openRescheduleModal(target);
                }}
              />
            )}
          </div>
        </div>
      )}

      {tab === 'calendario' && !isMentor && (
        <div style={{ display: 'grid', gap: '1rem' }}>
          <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.76rem', fontWeight: 700 }}>Startup que agenda:</span>
              <select className="select" style={{ width: 215 }} value={activeStartup.id} onChange={(e) => setSelectedStartupId(e.target.value)}>
                {startups.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.minimums.mentoriasDone}/{s.minimums.mentoriasReq})</option>)}
              </select>
              <span className={`pill ${mLeft === 0 ? 'pill-ok' : 'pill-info'}`}>
                Lleva {activeStartup.minimums.mentoriasDone}/{activeStartup.minimums.mentoriasReq} · le quedan {mLeft}
              </span>
            </div>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.76rem', cursor: 'pointer', fontWeight: 500, color: 'var(--text-muted)' }}>
                <input type="checkbox" checked={showBusyHatched} onChange={(e) => setShowBusyHatched(e.target.checked)} />
                Rayar huecos ocupados
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', cursor: 'pointer', fontWeight: 600 }}>
                <input type="checkbox" checked={editAvailMode} onChange={(e) => setEditAvailMode(e.target.checked)} />
                Modo mentor: editar disponibilidad
              </label>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '1rem', alignItems: 'start' }}>
            {/* LISTA MENTORES + SYNC CALENDARIOS */}
            <div className="card" style={{ display: 'grid', gap: 8, padding: '0.85rem' }}>
              <strong style={{ fontSize: '0.82rem', padding: '0 0.25rem' }}>Selecciona mentor</strong>
              {scopedMentors.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedMentorId(m.id)}
                  style={{
                    textAlign: 'left',
                    padding: '0.65rem 0.75rem',
                    borderRadius: 10,
                    border: activeMentor.id === m.id ? `1.5px solid ${CENTER_PALETTE[m.center].main}` : '1px solid var(--border)',
                    borderLeft: `4px solid ${CENTER_PALETTE[m.center].main}`,
                    background: activeMentor.id === m.id ? CENTER_PALETTE[m.center].soft : '#fff',
                    cursor: 'pointer',
                    display: 'grid',
                    gap: 4,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong style={{ fontSize: '0.83rem' }}>{m.name}</strong>
                    <span className={`pill ${m.validationStatus === 'Validado' ? 'pill-ok' : 'pill-warn'}`} style={{ fontSize: '0.62rem' }}>{m.validationStatus}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.71rem', color: 'var(--text-muted)' }}>
                    <span className="pill" style={{ ...centerPillStyle(m.center), fontSize: '0.64rem', padding: '0.05rem 0.42rem' }}>
                      <span style={centerDotStyle(m.center, 6)} /> {m.center}
                    </span>
                    <span>{m.hoursUsed}/{m.hoursMax} h</span>
                  </div>
                </button>
              ))}
            </div>

            {/* MATRIZ VISUAL DE DISPONIBILIDAD */}
            <div className="card" style={{ display: 'grid', gap: '0.85rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <ObsidianAvatar name={activeMentor.name} center={activeMentor.center} size={40} />
                  <div>
                    <h3 style={{ fontSize: '1.08rem' }}>{activeMentor.name}</h3>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{activeMentor.specialty}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <button type="button" className={`btn btn-sm ${activeMentor.calendarConnected.google ? 'btn-primary' : ''}`} onClick={() => toggleCalendarSync(activeMentor.id, 'google')}>
                    <CalendarCheck2 size={12} /> Google {activeMentor.calendarConnected.google ? 'conectado' : 'conectar'}
                  </button>
                  <button type="button" className={`btn btn-sm ${activeMentor.calendarConnected.m365 ? 'btn-blue' : ''}`} onClick={() => toggleCalendarSync(activeMentor.id, 'm365')}>
                    <CalendarCheck2 size={12} /> Outlook M365 {activeMentor.calendarConnected.m365 ? 'conectado' : 'conectar'}
                  </button>
                  <button type="button" className="btn btn-dark btn-sm" onClick={() => assignMentor(activeStartup.id, activeMentor.id)}>
                    Asignar titular
                  </button>
                </div>
              </div>

              <div className="card-subtle" style={{ fontSize: '0.75rem', color: '#334155' }}>
                {editAvailMode
                  ? 'Modo edición activo: haz clic en cualquier franja para abrir o bloquear disponibilidad.'
                  : 'Haz clic en cualquier franja verde para reservar mentoría al instante con recordatorio automático 24h antes.'}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
                {WEEK_DAYS.map((day) => (
                  <div key={day} style={{ display: 'grid', gap: 6 }}>
                    <div style={{ textAlign: 'center', fontWeight: 700, fontSize: '0.78rem', padding: '0.35rem', background: '#f1f5f9', borderRadius: 8 }}>{day}</div>
                    {WEEK_SLOTS.map((slot) => {
                      const key = `${day} ${slot}`;
                      const open = !!activeMentor.availability[key];
                      return (
                        <button
                          key={key}
                          type="button"
                          className={!open && showBusyHatched ? 'hatched-slot' : undefined}
                          onClick={() => {
                            if (editAvailMode) {
                              toggleAvailabilitySlot(activeMentor.id, key);
                            } else if (open) {
                              bookSession(activeStartup.id, activeMentor.name, key);
                              setLastTicket({
                                code: `HN-${Math.floor(100 + Math.random() * 899)}`,
                                mentorName: activeMentor.name,
                                startupName: activeStartup.name,
                                center: activeStartup.center,
                                dateLabel: key,
                              });
                            }
                          }}
                          style={{
                            border: open ? '1.5px solid #42B066' : '1px dashed #cbd5e1',
                            background: open ? '#eaf7ee' : '#f8fafc',
                            color: open ? '#1F6E3A' : '#8c8c94',
                            borderRadius: 9,
                            padding: '0.52rem 0.35rem',
                            fontSize: '0.76rem',
                            fontWeight: 700,
                            cursor: editAvailMode || open ? 'pointer' : 'not-allowed',
                          }}
                        >
                          {slot} {open ? (editAvailMode ? '✓' : 'Reservar') : 'Ocup.'}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>

              {lastTicket && (
                <PerforatedBookingTicket
                  code={lastTicket.code}
                  mentorName={lastTicket.mentorName}
                  startupName={lastTicket.startupName}
                  center={lastTicket.center}
                  dateLabel={lastTicket.dateLabel}
                  onOpenSessions={() => setTab('sesiones')}
                  onReschedule={() => {
                    const target = sessions.find((s) => s.startupName === lastTicket.startupName && s.status !== 'Finalizada') ?? sessions[0];
                    if (target) openRescheduleModal(target);
                  }}
                />
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'sesiones' && (
        <div className="card table-wrap">
          <table className="table">
            <thead><tr><th>Startup / Mentor</th><th>Fecha</th><th>Duración</th><th>Recordatorio</th><th>Estado</th><th>NPS</th><th>Acción</th></tr></thead>
            <tbody>
              {visibleSessions.map((ses) => (
                <tr key={ses.id}>
                  <td>
                    <strong>{ses.startupName}</strong>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{ses.mentorName} · {ses.center}</div>
                    {ses.rescheduleNote && (
                      <div style={{ fontSize: '0.68rem', color: '#8A6400', marginTop: 2 }}>{ses.rescheduleNote}</div>
                    )}
                  </td>
                  <td>{ses.date}</td>
                  <td>{ses.durationHours} h</td>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'flex-start' }}>
                      <label style={{ display: 'flex', gap: 4, fontSize: '0.72rem' }}>
                        <input type="checkbox" checked={ses.reminderAuto24h} onChange={() => toggleSessionAutoReminder(ses.id)} /> Auto 24h
                      </label>
                      {ses.reminderSentAt ? (
                        <span className="pill pill-ok" style={{ fontSize: '0.64rem' }}>Enviado {ses.reminderSentAt}</span>
                      ) : (
                        <button type="button" className="btn btn-sm" style={{ padding: '0.18rem 0.45rem', fontSize: '0.69rem' }} onClick={() => sendSessionReminder(ses.id)}>
                          <BellRing size={11} /> Enviar recordatorio ahora
                        </button>
                      )}
                    </div>
                  </td>
                  <td><span className={`pill ${ses.status === 'Finalizada' ? 'pill-ok' : ses.status === 'En curso' ? 'pill-info' : 'pill-warn'}`}>{ses.status}</span></td>
                  <td>
                    {ses.nps ? <span className="pill pill-ok"><Star size={11} /> {ses.nps}/10</span> : ses.status === 'Finalizada' ? (
                      <div style={{ display: 'flex', gap: 3 }}>{[8, 9, 10].map((v) => <button key={v} type="button" className="btn btn-sm" style={{ padding: '0.15rem 0.38rem' }} onClick={() => rateSession(ses.id, v)}>{v}</button>)}</div>
                    ) : '—'}
                  </td>
                  <td>
                    {ses.status === 'Finalizada' ? (
                      <span className="pill pill-ok"><CheckCircle2 size={11} /> {ses.actaId ? `Acta ${ses.actaId}` : 'Realizada'}</span>
                    ) : (
                      <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                        <button type="button" className="btn btn-sm" onClick={() => openRescheduleModal(ses)}>
                          <Clock size={12} /> Cambiar reserva
                        </button>
                        <button type="button" className="btn btn-blue btn-sm" onClick={() => openCall(ses)}>
                          <Video size={13} /> Llamada + Transcripción
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'validacion' && (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {/* PRESUPUESTO ENCARGO */}
          <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <strong style={{ fontSize: '0.98rem', display: 'flex', alignItems: 'center', gap: 6 }}><Wallet size={16} color="#10b981" /> Facturación de Mentorías & Presupuesto del Encargo</strong>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Ejecutado / listo para facturar: <strong>{totalBudgetUsed.toLocaleString('es-ES')} €</strong> de {ENCARGO_BUDGET_EUR.toLocaleString('es-ES')} €</div>
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {sessions.filter((s) => s.billingStatus === 'Listo facturar').map((s) => (
                <button key={s.id} type="button" className="btn btn-primary btn-sm" onClick={() => approveSessionBilling(s.id)}>
                  Facturar {s.startupName} ({s.durationHours}h)
                </button>
              ))}
            </div>
          </div>

          {/* VALIDACIÓN DE MENTORES */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem', flexWrap: 'wrap', gap: 8 }}>
              <h3 style={{ fontSize: '1rem', display: 'flex', alignItems: 'center', gap: 6 }}><ShieldCheck size={16} color="#0284c7" /> Validación de Mentores y Formadores (CV, titulación, anexo y DNI)</h3>
              {perms.canManageMentors && (
                <button type="button" className="btn btn-primary btn-sm" onClick={() => { setMErr(null); setNewMentorOpen(true); }}>
                  <Plus size={13} /> Nuevo Mentor / Persona
                </button>
              )}
            </div>
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Mentor / Tipo</th><th>Documentación</th><th>DNI (firma/cobra)</th><th>Estado</th><th>Acción</th></tr></thead>
                <tbody>
                  {mentors.map((m) => (
                    <tr key={m.id}>
                      <td><strong>{m.name}</strong><div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{m.type} · {m.rateEur ? `${m.rateEur} €/h` : 'Incluido'} · {m.center}</div></td>
                      <td style={{ fontSize: '0.75rem' }}>{m.cvFile}<div style={{ color: 'var(--text-muted)' }}>{m.titulacion} · {m.anexoValidacion}</div></td>
                      <td className="mono" style={{ fontSize: '0.75rem' }}>{m.dni}</td>
                      <td><span className={`pill ${m.validationStatus === 'Validado' ? 'pill-ok' : m.validationStatus === 'Rechazado' ? 'pill-ko' : 'pill-warn'}`}>{m.validationStatus}</span></td>
                      <td>
                        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                          {perms.canManageMentors && (
                            <button
                              type="button"
                              className="btn btn-sm"
                              onClick={() => {
                                setEditingMentor(m);
                                setEmSpec(m.specialty);
                                setEmRate(m.rateEur);
                                setEmTit(m.titulacion);
                                setEmDni(m.dni);
                              }}
                            >
                              <Edit3 size={11} /> Editar
                            </button>
                          )}
                          <button type="button" className="btn btn-primary btn-sm" onClick={() => validateMentor(m.id, 'Validado')}>Validar</button>
                          <button type="button" className="btn btn-danger btn-sm" onClick={() => validateMentor(m.id, 'Rechazado')}>Rechazar</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* PERSONAS REALES MULTI-ROL / MULTI-CENTRO */}
          <div className="card">
            <h3 style={{ fontSize: '1rem', marginBottom: '0.65rem', display: 'flex', alignItems: 'center', gap: 6 }}><UserCheck size={16} color="#6d28d9" /> Personas Reales (sin duplicados multi-rol / multi-centro)</h3>
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Persona</th><th>Roles simultáneos</th><th>Startups vinculadas</th><th>Política DNI</th></tr></thead>
                <tbody>
                  {persons.map((p) => (
                    <tr key={p.id}>
                      <td><strong>{p.name}</strong><div style={{ fontSize: '0.71rem', color: 'var(--text-muted)' }}>{p.email}</div></td>
                      <td><div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>{p.roles.map((r, i) => <span key={i} className="pill pill-info">{r.role} ({r.scope})</span>)}</div></td>
                      <td>{p.startupsLinked.length ? p.startupsLinked.join(', ') : '—'}</td>
                      <td style={{ fontSize: '0.75rem' }}>{p.dni ? <><strong className="mono">{p.dni}</strong> · {p.dniRequiredReason}</> : <span className="pill pill-slate">Opcional ({p.dniRequiredReason})</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {newMentorOpen && (
        <div className="backdrop backdrop-center" onClick={() => setNewMentorOpen(false)}>
          <form
            className="modal"
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              const res = addMentorPerson({
                name: mName,
                email: mEmail,
                center: mCenter,
                specialty: mSpec,
                type: mType,
                rateEur: mType === 'Externo de pago' ? mRate : 0,
                titulacion: mTit,
                dni: mDni,
                initialValidationStatus: mPreValidated ? 'Validado' : 'Pendiente',
              });
              if (!res.ok) { setMErr(res.reason ?? 'Revisa los datos.'); return; }
              setMName(''); setMEmail(''); setMSpec(''); setMTit(''); setMDni('');
              setNewMentorOpen(false);
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3>Nuevo mentor / persona</h3>
              <button type="button" className="btn btn-sm" onClick={() => setNewMentorOpen(false)}><X size={14} /></button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <input className="input" placeholder="Nombre completo *" value={mName} onChange={(e) => setMName(e.target.value)} required />
              <input className="input" type="email" placeholder="Correo (@example.com) *" value={mEmail} onChange={(e) => setMEmail(e.target.value)} required />
              <select className="select" value={mCenter} onChange={(e) => setMCenter(e.target.value as Center)}>
                <option>Agrotech</option><option>Logística</option><option>Videojuegos</option><option>Movilidad</option>
              </select>
              <select className="select" value={mType} onChange={(e) => setMType(e.target.value as MentorItem['type'])}>
                <option>Externo de pago</option><option>PwC</option><option>Pro bono</option>
              </select>
              <input className="input" placeholder="Especialidad" value={mSpec} onChange={(e) => setMSpec(e.target.value)} />
              <input className="input" placeholder="Titulación" value={mTit} onChange={(e) => setMTit(e.target.value)} />
              {mType === 'Externo de pago' && (
                <input className="input tabular" type="number" min={0} step={1} placeholder="Tarifa €/h" value={mRate} onChange={(e) => setMRate(Number(e.target.value))} />
              )}
              <input className="input mono" placeholder={mType === 'Externo de pago' && mRate > 0 ? 'DNI obligatorio *' : 'DNI (opcional)'} value={mDni} onChange={(e) => setMDni(e.target.value)} />
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer', padding: '0.45rem 0.6rem', background: '#f8fafc', borderRadius: 8, border: '1px solid #e4e4e7' }}>
              <input type="checkbox" checked={mPreValidated} onChange={(e) => setMPreValidated(e.target.checked)} />
              Validado previamente (listo para asignar a startups)
            </label>
            {mErr && <div className="pill pill-ko">{mErr}</div>}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn" onClick={() => setNewMentorOpen(false)}>Cancelar</button>
              <button type="submit" className="btn btn-primary">Guardar mentor</button>
            </div>
          </form>
        </div>
      )}

      {editingMentor && (
        <div className="backdrop backdrop-center" onClick={() => setEditingMentor(null)}>
          <form
            className="modal"
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              updateMentor(editingMentor.id, { specialty: emSpec, rateEur: emRate, titulacion: emTit, dni: emDni });
              setEditingMentor(null);
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3>Editar mentor · {editingMentor.name}</h3>
              <button type="button" className="btn btn-sm" onClick={() => setEditingMentor(null)}><X size={14} /></button>
            </div>
            <label style={{ display: 'grid', gap: 3, fontSize: '0.75rem', fontWeight: 700 }}>
              Especialidad
              <input className="input" value={emSpec} onChange={(e) => setEmSpec(e.target.value)} />
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <label style={{ display: 'grid', gap: 3, fontSize: '0.75rem', fontWeight: 700 }}>
                Tarifa (€/hora)
                <input className="input tabular" type="number" min={0} step={1} value={emRate} onChange={(e) => setEmRate(Number(e.target.value))} />
              </label>
              <label style={{ display: 'grid', gap: 3, fontSize: '0.75rem', fontWeight: 700 }}>
                DNI
                <input className="input mono" value={emDni} onChange={(e) => setEmDni(e.target.value)} />
              </label>
            </div>
            <label style={{ display: 'grid', gap: 3, fontSize: '0.75rem', fontWeight: 700 }}>
              Titulación
              <input className="input" value={emTit} onChange={(e) => setEmTit(e.target.value)} />
            </label>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn" onClick={() => setEditingMentor(null)}>Cancelar</button>
              <button type="submit" className="btn btn-primary">Guardar cambios</button>
            </div>
          </form>
        </div>
      )}

      {rescheduleTarget && (() => {
        const mentorForRes = mentors.find((m) => m.name === rescheduleTarget.mentorName) ?? mentors[0];
        const canChange = rescheduleHoursSim >= 24;
        return (
          <div className="backdrop backdrop-center" onClick={() => setRescheduleTarget(null)}>
            <div className="modal" style={{ width: 'min(560px, 95vw)' }} onClick={(e) => e.stopPropagation()}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <span className="pill pill-info">Política de cambios · 24 h</span>
                  <h3 style={{ marginTop: 4 }}>Cambiar reserva · {rescheduleTarget.startupName}</h3>
                </div>
                <button type="button" className="btn btn-sm" onClick={() => setRescheduleTarget(null)}><X size={14} /></button>
              </div>

              <div className="card-subtle" style={{ fontSize: '0.78rem', color: '#334155', lineHeight: 1.48 }}>
                Solo se puede cambiar una reserva con un <strong>mínimo de 24 horas de antelación</strong>. Si no se realiza a tiempo, la sesión <strong>cuenta como realizada</strong> en el cupo de la startup.
              </div>

              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                <span style={{ fontSize: '0.74rem', fontWeight: 700 }}>Antelación de la sesión ({rescheduleTarget.date}):</span>
                <button
                  type="button"
                  className={`btn btn-sm ${canChange ? 'btn-primary' : ''}`}
                  onClick={() => { setRescheduleHoursSim(36); setRescheduleErr(null); }}
                >
                  36 h (≥ 24 h · Permitido)
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${!canChange ? 'btn-danger' : ''}`}
                  onClick={() => { setRescheduleHoursSim(8); setRescheduleErr(null); }}
                >
                  8 h (&lt; 24 h · Bloqueado)
                </button>
              </div>

              {canChange && mentorForRes ? (
                <div style={{ display: 'grid', gap: 6 }}>
                  <div style={{ fontSize: '0.76rem', fontWeight: 700 }}>Selecciona una nueva franja libre de {mentorForRes.name}:</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>
                    {WEEK_DAYS.map((day) => (
                      <div key={day} style={{ display: 'grid', gap: 4 }}>
                        <div style={{ textAlign: 'center', fontWeight: 700, fontSize: '0.72rem', padding: '0.2rem', background: '#f1f5f9', borderRadius: 6 }}>{day}</div>
                        {WEEK_SLOTS.map((slot) => {
                          const key = `${day} ${slot}`;
                          const open = !!mentorForRes.availability[key] && key !== rescheduleTarget.date;
                          return (
                            <button
                              key={key}
                              type="button"
                              disabled={!open}
                              onClick={() => {
                                const res = rescheduleSession(rescheduleTarget.id, key, rescheduleHoursSim);
                                if (!res.ok) { setRescheduleErr(res.reason ?? 'No permitido'); return; }
                                setLastTicket({
                                  code: `HN-${rescheduleTarget.id}`,
                                  mentorName: rescheduleTarget.mentorName,
                                  startupName: rescheduleTarget.startupName,
                                  center: rescheduleTarget.center,
                                  dateLabel: key,
                                });
                                setRescheduleTarget(null);
                              }}
                              style={{
                                border: open ? '1px solid #42B066' : '1px dashed #d4d4d8',
                                background: open ? '#EAF7EE' : '#fafafa',
                                color: open ? '#1F6E3A' : '#a1a1aa',
                                borderRadius: 6,
                                padding: '0.32rem 0.2rem',
                                fontSize: '0.69rem',
                                fontWeight: 700,
                                cursor: open ? 'pointer' : 'not-allowed',
                              }}
                            >
                              {slot}
                            </button>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div style={{ display: 'grid', gap: 8 }}>
                  <div className="pill pill-ko" style={{ borderRadius: 9, padding: '0.6rem 0.85rem', whiteSpace: 'normal', alignItems: 'flex-start' }}>
                    <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: 1 }} />
                    <span>Cambio bloqueado: quedan menos de 24 h ({rescheduleHoursSim} h). Si no se asiste o se cancela ahora, la sesión cuenta como realizada.</span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-danger"
                    style={{ justifyContent: 'center' }}
                    onClick={() => {
                      markLateNoShowSession(rescheduleTarget.id);
                      setRescheduleTarget(null);
                    }}
                  >
                    Confirmar cancelación tardía (cuenta como realizada)
                  </button>
                </div>
              )}

              {rescheduleErr && <div className="pill pill-ko">{rescheduleErr}</div>}

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-sm" onClick={() => setRescheduleTarget(null)}>Cerrar</button>
              </div>
            </div>
          </div>
        );
      })()}

      {liveSession && (
        <div className="backdrop backdrop-center" onClick={() => setLiveSession(null)}>
          <div className="modal" style={{ width: 'min(700px, 95vw)' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span className="pill pill-info">Sala Teams integrada · Transcripción en vivo</span>
                <h3 style={{ marginTop: 4 }}>{liveSession.startupName} ↔ {liveSession.mentorName}</h3>
              </div>
              <button type="button" className="btn btn-sm" onClick={() => setLiveSession(null)}><X size={14} /></button>
            </div>
            <div className="video-stage">
              <div className="video-tile"><Video size={26} color="#38bdf8" /><strong>{liveSession.mentorName}</strong><span className="pill pill-ok">HD · Grabando</span></div>
              <div className="video-tile"><Users size={26} color="#10b981" /><strong>{liveSession.startupName}</strong><span className="pill pill-info">Transcribiendo</span></div>
            </div>
            <div>
              <label style={{ fontSize: '0.74rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 5 }}><Sparkles size={13} color="#2563eb" /> Transcripción directa de la llamada</label>
              <textarea className="textarea mono" rows={3} value={transcript} onChange={(e) => setTranscript(e.target.value)} style={{ marginTop: 4, fontSize: '0.74rem' }} />
            </div>
            <div>
              <label style={{ fontSize: '0.74rem', fontWeight: 700 }}>Acuerdos y próximos pasos del acta</label>
              <textarea className="textarea" rows={2} value={agreements} onChange={(e) => setAgreements(e.target.value)} style={{ marginTop: 4 }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn" onClick={() => setLiveSession(null)}>Minimizar</button>
              <button type="button" className="btn btn-primary" onClick={() => { finishSessionAndCreateActa(liveSession.id, transcript, agreements); setLiveSession(null); }}>
                Finalizar → crear Acta y sumar mínimo (+1)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
