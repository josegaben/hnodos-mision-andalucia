import React, { useState } from 'react';
import { Building2, CheckCircle2, Clock, FileText, Globe, Lightbulb, MailCheck, QrCode, RefreshCw, XCircle } from 'lucide-react';
import { Center, RetoItem, useHnodos } from '../context/HnodosContext';
import { CENTER_PALETTE, centerDotStyle, centerPillStyle } from '../utils/centerColors';
import { ObsidianSegmentedControl } from '../components/ObsidianUI';

type OpsTab = 'salas' | 'eventos' | 'plantillas' | 'retos' | 'api';

const CENTERS: Center[] = ['Agrotech', 'Logística', 'Videojuegos', 'Movilidad'];

const TEMPLATES = [
  'Acuerdo de Adhesión E05',
  'Informe de Diagnóstico IRL',
  'Hoja de Ruta del Programa',
  'Modelo 04 Incorporación',
];

export const CenterOpsView: React.FC = () => {
  const {
    startups,
    spaces,
    roomBookings,
    createBooking,
    events,
    checkInAttendee,
    sendEventSurvey,
    generateDocFromTemplate,
    retos,
    updateRetoAppStatus,
    apiOutbox,
    retryOutboxItem,
  } = useHnodos();

  const [tab, setTab] = useState<OpsTab>('salas');
  const [roomCenter, setRoomCenter] = useState<Center>('Agrotech');
  const centerActiveSpaces = spaces.filter((s) => s.center === roomCenter && s.active);
  const [selectedSpaceId, setSelectedSpaceId] = useState<string>(centerActiveSpaces[0]?.id ?? '');
  const selectedSpace = centerActiveSpaces.find((s) => s.id === selectedSpaceId) ?? centerActiveSpaces[0];
  const [roomTableFilter, setRoomTableFilter] = useState<'Todos' | Center>('Todos');
  const [reqType, setReqType] = useState<'Startup del programa' | 'Solicitud web pública' | 'Equipo / Mentor'>('Equipo / Mentor');
  const [requester, setRequester] = useState('AgroSense IoT SL');
  const [date, setDate] = useState('2027-01-12');
  const [slot, setSlot] = useState('12:00 - 13:30');
  const [attendees, setAttendees] = useState(8);

  const [tplStartupId, setTplStartupId] = useState(startups[0]?.id ?? 'ST-01');
  const [tplName, setTplName] = useState(TEMPLATES[0]);
  const [surveyErr, setSurveyErr] = useState<string | null>(null);
  const [selectedPayload, setSelectedPayload] = useState<Record<string, unknown> | null>(null);

  return (
    <div style={{ display: 'grid', gap: '1.1rem' }}>
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem' }}>
        <div>
          <h2 style={{ fontSize: '1.22rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <Building2 size={20} color="var(--movilidad)" /> Operativa de 4 Centros & Puente API
          </h2>
          <p style={{ margin: '0.2rem 0 0', fontSize: '0.81rem', color: 'var(--text-muted)' }}>
            Reservas inteligentes de salas, eventos con check-in QR, plantillas autorellenables, retos e integración explícita HNODOS → PIM.
          </p>
        </div>
        <ObsidianSegmentedControl
          layoutId="ops-tabs"
          value={tab}
          onChange={setTab}
          size="xs"
          options={[
            { id: 'salas', label: 'Espacios y accesos' },
            { id: 'eventos', label: 'Eventos QR' },
            { id: 'plantillas', label: 'Plantillas' },
            { id: 'retos', label: 'Retos' },
            { id: 'api', label: 'API Outbox PIM' },
          ]}
        />
      </div>

      {tab === 'salas' && (
        <div className="card" style={{ display: 'grid', gap: '0.9rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, padding: '0.6rem 0.85rem', borderRadius: 9, background: '#f8fafc', border: '1px solid #e2e8f0', fontSize: '0.78rem', color: '#334155' }}>
            <span>
              <strong>Control de acceso:</strong> la creación de espacios y la aprobación de solicitudes corresponden al <strong>Socio Local</strong>. Aquí la Dirección consulta en directo quién <strong>puede acceder</strong> y quién no.
            </span>
            <span className="mono" style={{ fontSize: '0.72rem', color: '#64748b' }}>
              {spaces.filter((s) => s.active).length} espacios activos en la red
            </span>
          </div>

          <form
            className="card-subtle"
            style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '0.75rem', alignItems: 'end' }}
            onSubmit={(e) => {
              e.preventDefault();
              if (!selectedSpace) return;
              createBooking({
                spaceId: selectedSpace.id,
                room: selectedSpace.name,
                center: roomCenter,
                date,
                slot,
                requester,
                requesterType: reqType,
                attendees,
                capacity: selectedSpace.capacity,
              });
            }}
          >
            <label style={{ display: 'grid', gap: 4, fontSize: '0.72rem', fontWeight: 600 }}>
              Centro
              <select
                className="select"
                style={{ height: 36 }}
                value={roomCenter}
                onChange={(e) => {
                  const nextCenter = e.target.value as Center;
                  setRoomCenter(nextCenter);
                  const list = spaces.filter((s) => s.center === nextCenter && s.active);
                  setSelectedSpaceId(list[0]?.id ?? '');
                }}
              >
                {CENTERS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
            <label style={{ display: 'grid', gap: 4, fontSize: '0.72rem', fontWeight: 600 }}>
              Espacio / Sala
              <select className="select" style={{ height: 36 }} value={selectedSpace?.id ?? ''} onChange={(e) => setSelectedSpaceId(e.target.value)}>
                {centerActiveSpaces.map((sp) => <option key={sp.id} value={sp.id}>{sp.name} ({sp.capacity} p.)</option>)}
              </select>
            </label>
            <label style={{ display: 'grid', gap: 4, fontSize: '0.72rem', fontWeight: 600 }}>
              Origen
              <select className="select" style={{ height: 36 }} value={reqType} onChange={(e) => setReqType(e.target.value as 'Startup del programa' | 'Solicitud web pública' | 'Equipo / Mentor')}>
                <option value="Equipo / Mentor">Equipo / Mentor</option>
                <option value="Startup del programa">Startup del programa</option>
                <option value="Solicitud web pública">Solicitud web pública</option>
              </select>
            </label>
            <label style={{ display: 'grid', gap: 4, fontSize: '0.72rem', fontWeight: 600 }}>
              Solicitante
              <input className="input" style={{ height: 36 }} value={requester} onChange={(e) => setRequester(e.target.value)} />
            </label>
            <label style={{ display: 'grid', gap: 4, fontSize: '0.72rem', fontWeight: 600 }}>
              Fecha
              <input className="input" type="date" style={{ height: 36 }} value={date} onChange={(e) => setDate(e.target.value)} />
            </label>
            <label style={{ display: 'grid', gap: 4, fontSize: '0.72rem', fontWeight: 600 }}>
              Franja
              <input className="input" style={{ height: 36 }} value={slot} onChange={(e) => setSlot(e.target.value)} />
            </label>
            <label style={{ display: 'grid', gap: 4, fontSize: '0.72rem', fontWeight: 600 }}>
              Aforo
              <input className="input" style={{ height: 36 }} type="number" min={1} max={selectedSpace?.capacity ?? 500} value={attendees} onChange={(e) => setAttendees(Number(e.target.value))} />
            </label>
            <button type="submit" className="btn btn-primary" style={{ height: 36, justifyContent: 'center' }}>
              Solicitar al Socio Local
            </button>
          </form>

          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', marginRight: 4 }}>Filtrar por centro:</span>
            <button type="button" className={`btn btn-sm ${roomTableFilter === 'Todos' ? 'btn-dark' : ''}`} onClick={() => setRoomTableFilter('Todos')}>Todos</button>
            {CENTERS.map((c) => (
              <button key={c} type="button" className="btn btn-sm" style={roomTableFilter === c ? centerPillStyle(c) : undefined} onClick={() => setRoomTableFilter(c)}>
                <span style={centerDotStyle(c, 6)} /> {c}
              </button>
            ))}
          </div>

          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Espacio / Centro</th><th>Fecha / Franja</th><th>Solicitante / Origen</th><th>¿Puede acceder?</th><th>Resolución Socio Local</th></tr></thead>
              <tbody>
                {roomBookings.filter((b) => roomTableFilter === 'Todos' || b.center === roomTableFilter).map((b) => (
                  <tr key={b.id}>
                    <td><strong>{b.room}</strong><div style={{ fontSize: '0.71rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 5, marginTop: 2 }}><span className="pill" style={{ ...centerPillStyle(b.center), fontSize: '0.65rem', padding: '0.06rem 0.42rem' }}><span style={centerDotStyle(b.center, 6)} /> {b.center}</span> {b.attendees}/{b.capacity} pers.</div></td>
                    <td>{b.date} · {b.slot}</td>
                    <td>
                      <strong>{b.requester}</strong>
                      <div style={{ fontSize: '0.71rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                        {b.requesterType === 'Solicitud web pública' && <Globe size={11} color="#0284c7" />}
                        {b.requesterType}
                      </div>
                    </td>
                    <td>
                      {b.status === 'Aprobada' && (
                        <span className="pill pill-ok"><CheckCircle2 size={12} /> Sí · Acceso autorizado</span>
                      )}
                      {b.status === 'Pendiente Socio Local' && (
                        <span className="pill pill-warn"><Clock size={12} /> No todavía · Pendiente Socio Local</span>
                      )}
                      {b.status === 'Rechazada' && (
                        <span className="pill pill-ko"><XCircle size={12} /> No · Acceso denegado</span>
                      )}
                    </td>
                    <td style={{ fontSize: '0.75rem', color: '#475569' }}>
                      {b.accessNote || b.note}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'eventos' && (
        <div style={{ display: 'grid', gap: '0.85rem' }}>
          {surveyErr && <div className="pill pill-ko" style={{ borderRadius: 10, padding: '0.6rem 0.85rem', whiteSpace: 'normal' }}>{surveyErr}</div>}
          {events.map((ev) => (
            <div key={ev.id} className="card" style={{ display: 'grid', gap: '0.65rem', borderLeft: `4px solid ${CENTER_PALETTE[ev.center].main}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div>
                  <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                    <span className="pill" style={centerPillStyle(ev.center)}><span style={centerDotStyle(ev.center, 6)} /> {ev.center} · {ev.modality}</span>
                    <span className={`pill ${ev.kind === 'Formación' ? 'pill-info' : 'pill-slate'}`}>{ev.kind}</span>
                  </div>
                  <h3 style={{ fontSize: '1.05rem', marginTop: 5 }}>{ev.title}</h3>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{ev.date} · {ev.location}</div>
                </div>
                {ev.surveySent ? (
                  <span className="pill pill-ok"><MailCheck size={12} /> Encuesta enviada · {ev.surveyAvg}/5</span>
                ) : (
                  <button
                    type="button"
                    className="btn btn-blue btn-sm"
                    onClick={() => {
                      const ok = sendEventSurvey(ev.id);
                      setSurveyErr(ok ? null : `Bloqueado en "${ev.title}": exige al menos 1 asistente con check-in QR validado.`);
                    }}
                  >
                    <MailCheck size={13} /> Enviar encuesta satisfacción
                  </button>
                )}
              </div>
              {ev.attendees.length === 0 ? (
                <div className="card-subtle" style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Sin inscritos con QR todavía.</div>
              ) : (
                <div style={{ display: 'grid', gap: '0.4rem' }}>
                  {ev.attendees.map((a) => (
                    <div key={a.id} className="card-subtle" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem' }}>
                      <div><strong>{a.name}</strong> · {a.profile} · <code className="mono">{a.qr}</code></div>
                      {a.checkedIn ? (
                        <span className="pill pill-ok"><CheckCircle2 size={11} /> Validado QR</span>
                      ) : (
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => { setSurveyErr(null); checkInAttendee(ev.id, a.id); }}>
                          <QrCode size={12} /> Check-in QR
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'plantillas' && (
        <div className="card" style={{ display: 'grid', gridTemplateColumns: '1fr 1.3fr', gap: '1rem' }}>
          <div style={{ display: 'grid', gap: '0.65rem', alignContent: 'start' }}>
            <strong style={{ fontSize: '0.9rem' }}>Emitir documento desde expediente único</strong>
            <select className="select" value={tplStartupId} onChange={(e) => setTplStartupId(e.target.value)}>
              {startups.map((s) => <option key={s.id} value={s.id}>{s.expediente} · {s.name}</option>)}
            </select>
            {TEMPLATES.map((t) => (
              <button key={t} type="button" className={`btn ${tplName === t ? 'btn-dark' : ''}`} style={{ justifyContent: 'flex-start' }} onClick={() => setTplName(t)}>
                <FileText size={14} /> {t}
              </button>
            ))}
          </div>
          <div className="pdf-sheet" style={{ display: 'grid', gap: '0.65rem' }}>
            <img src={`${import.meta.env.BASE_URL}brand/logo_mision_andalucia_color.png`} alt="Misión Andalucía" style={{ height: 28 }} />
            <h3>{tplName}</h3>
            <p style={{ margin: 0, color: '#334155' }}>
              Autorellenado con los datos vivos del expediente <strong>{startups.find((s) => s.id === tplStartupId)?.expediente}</strong> ({startups.find((s) => s.id === tplStartupId)?.name}). Listo para sellado electrónico AutoFirma v1.9.
            </p>
            <button type="button" className="btn btn-primary" style={{ justifySelf: 'end' }} onClick={() => generateDocFromTemplate(tplStartupId, tplName)}>
              Guardar borrador en expediente
            </button>
          </div>
        </div>
      )}

      {tab === 'retos' && (
        <div style={{ display: 'grid', gap: '0.8rem' }}>
          {retos.map((r) => (
            <div key={r.id} className="card" style={{ display: 'grid', gap: '0.6rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                <div>
                  <span className="pill pill-purple">{r.center}</span>{' '}
                  <strong style={{ fontSize: '0.96rem' }}><Lightbulb size={14} style={{ verticalAlign: 'middle' }} /> {r.title}</strong>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Tractora: {r.tractora} · Cierre: {r.deadline}</div>
                </div>
              </div>
              {r.applications.map((app, idx) => (
                <div key={idx} className="card-subtle" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', fontSize: '0.8rem' }}>
                  <div><strong>{app.startup}</strong> — {app.proposal}</div>
                  <select className="select" style={{ width: 'auto', fontSize: '0.74rem', padding: '0.22rem 0.5rem' }} value={app.status} onChange={(e) => updateRetoAppStatus(r.id, idx, e.target.value as RetoItem['applications'][number]['status'])}>
                    <option>Recibida</option><option>En evaluación</option><option>Seleccionada</option><option>Descartada</option>
                  </select>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {tab === 'api' && (
        <div className="card" style={{ display: 'grid', gap: '0.8rem' }}>
          <div className="card-subtle" style={{ fontSize: '0.79rem', color: '#334155' }}>
            <strong>Arquitectura desacoplada real:</strong> HNODOS se comunica con <code>plataformainversion.misionandalucia.es</code> y M365 mediante eventos JSON auditables.
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>ID / Destino</th><th>Evento / Endpoint</th><th>Estado</th><th>Acciones</th></tr></thead>
              <tbody>
                {apiOutbox.map((o) => (
                  <tr key={o.id}>
                    <td><span className="pill pill-info">{o.target}</span><div className="mono" style={{ fontSize: '0.7rem', marginTop: 2 }}>{o.id}</div></td>
                    <td><strong>{o.event}</strong><div className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>{o.endpoint}</div></td>
                    <td><span className={`pill ${o.status === 'Error' ? 'pill-ko' : 'pill-ok'}`}>{o.status}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button type="button" className="btn btn-sm" onClick={() => setSelectedPayload(o.payload)}>Ver JSON</button>
                        {o.status === 'Error' && (
                          <button type="button" className="btn btn-primary btn-sm" onClick={() => retryOutboxItem(o.id)}><RefreshCw size={12} /> Reintentar</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {selectedPayload && (
            <pre className="mono" style={{ background: '#0b101b', color: '#6ee7b7', padding: '0.9rem', borderRadius: 10, fontSize: '0.74rem', overflowX: 'auto', margin: 0 }}>
              {JSON.stringify(selectedPayload, null, 2)}
            </pre>
          )}
        </div>
      )}
    </div>
  );
};
