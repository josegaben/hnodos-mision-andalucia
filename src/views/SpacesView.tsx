import React, { useState } from 'react';
import {
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Globe,
  Plus,
  Send,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react';
import { Center, RoomBooking, useHnodos } from '../context/HnodosContext';
import { CENTER_PALETTE, centerDotStyle, centerPillStyle } from '../utils/centerColors';
import { ObsidianSegmentedControl } from '../components/ObsidianUI';

const CENTERS: Center[] = ['Agrotech', 'Logística', 'Videojuegos', 'Movilidad'];

export const SpacesView: React.FC = () => {
  const {
    role,
    centerFilter,
    startups,
    spaces,
    addSpace,
    toggleSpaceActive,
    toggleSpacePublic,
    roomBookings,
    createBooking,
    resolveBooking,
  } = useHnodos();

  const isSocioLocal = role === 'Socio Local (Ayuntamiento)';
  const myStartup = startups[0];

  /* ---- Estado Socio Local ---- */
  const [socioTab, setSocioTab] = useState<'solicitudes' | 'espacios'>('solicitudes');
  const [statusFilter, setStatusFilter] = useState<'Todas' | RoomBooking['status']>('Todas');
  const [localCenterFilter, setLocalCenterFilter] = useState<'Todos' | Center>(centerFilter);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  const [createOpen, setCreateOpen] = useState(false);
  const [spName, setSpName] = useState('');
  const [spCenter, setSpCenter] = useState<Center>(centerFilter === 'Todos' ? 'Agrotech' : centerFilter);
  const [spCapacity, setSpCapacity] = useState(20);
  const [spEquip, setSpEquip] = useState('');
  const [spPublic, setSpPublic] = useState(true);

  /* ---- Estado Startup (formulario de reserva) ---- */
  const defaultStartupCenter: Center = myStartup?.center ?? 'Agrotech';
  const [stCenter, setStCenter] = useState<Center>(defaultStartupCenter);
  const startupSpaces = spaces.filter((s) => s.center === stCenter && s.active);
  const [stSpaceId, setStSpaceId] = useState<string>(startupSpaces[0]?.id ?? '');
  const selectedStSpace = startupSpaces.find((s) => s.id === stSpaceId) ?? startupSpaces[0];
  const [stDate, setStDate] = useState('2027-01-15');
  const [stSlot, setStSlot] = useState('10:00 - 11:30');
  const [stAttendees, setStAttendees] = useState(6);
  const [stPurpose, setStPurpose] = useState('');
  const [stError, setStError] = useState<string | null>(null);

  if (isSocioLocal) {
    const pendingCount = roomBookings.filter(
      (b) => b.status === 'Pendiente Socio Local' && (localCenterFilter === 'Todos' || b.center === localCenterFilter)
    ).length;

    const visibleBookings = roomBookings.filter((b) => {
      if (localCenterFilter !== 'Todos' && b.center !== localCenterFilter) return false;
      if (statusFilter !== 'Todas' && b.status !== statusFilter) return false;
      return true;
    });

    const visibleSpaces = spaces.filter((s) => localCenterFilter === 'Todos' || s.center === localCenterFilter);

    return (
      <div style={{ display: 'grid', gap: '1.4rem' }}>
        <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <h2 style={{ fontSize: '1.24rem', display: 'flex', alignItems: 'center', gap: '0.45rem', margin: 0 }}>
              <Building2 size={20} color="#00AADD" /> Espacios y Solicitudes de Reserva
            </h2>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.81rem', color: 'var(--text-muted)' }}>
              Crea los espacios disponibles de cada sede y acepta o rechaza las solicitudes enviadas por startups y desde la web pública.
            </p>
          </div>
          <ObsidianSegmentedControl
            layoutId="socio-spaces-tabs"
            value={socioTab}
            onChange={setSocioTab}
            size="xs"
            options={[
              { id: 'solicitudes', label: 'Solicitudes de reserva', count: pendingCount },
              { id: 'espacios', label: 'Crear y gestionar espacios', count: visibleSpaces.length },
            ]}
          />
        </div>

        {/* Filtro por centro */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            <button type="button" className={`btn btn-sm ${localCenterFilter === 'Todos' ? 'btn-dark' : ''}`} onClick={() => setLocalCenterFilter('Todos')}>Todos los centros</button>
            {CENTERS.map((c) => (
              <button key={c} type="button" className="btn btn-sm" style={localCenterFilter === c ? centerPillStyle(c) : undefined} onClick={() => setLocalCenterFilter(c)}>
                <span style={centerDotStyle(c, 6)} /> {c}
              </button>
            ))}
          </div>
          {socioTab === 'espacios' && (
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setCreateOpen(true)}>
              <Plus size={13} /> Crear espacio
            </button>
          )}
        </div>

        {socioTab === 'solicitudes' ? (
          <div style={{ display: 'grid', gap: '0.9rem' }}>
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
              {(['Todas', 'Pendiente Socio Local', 'Aprobada', 'Rechazada'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`btn btn-sm ${statusFilter === st ? 'btn-dark' : ''}`}
                >
                  {st === 'Pendiente Socio Local' ? 'Pendientes' : st === 'Aprobada' ? 'Aprobadas' : st === 'Rechazada' ? 'Rechazadas' : 'Todas'}
                </button>
              ))}
            </div>

            {visibleBookings.length === 0 ? (
              <div className="card" style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                No hay solicitudes con este filtro.
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '0.75rem' }}>
                {visibleBookings.map((b) => (
                  <div
                    key={b.id}
                    className="card"
                    style={{
                      display: 'grid',
                      gap: '0.7rem',
                      borderLeft: `4px solid ${CENTER_PALETTE[b.center].main}`,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
                      <div style={{ display: 'grid', gap: 4 }}>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                          <span className="pill" style={centerPillStyle(b.center)}>
                            <span style={centerDotStyle(b.center, 6)} /> {b.center}
                          </span>
                          <span className={`pill ${b.requesterType === 'Solicitud web pública' ? 'pill-info' : 'pill-slate'}`}>
                            {b.requesterType === 'Solicitud web pública' ? <><Globe size={11} /> Solicitud web pública</> : b.requesterType}
                          </span>
                          <span className="mono" style={{ fontSize: '0.71rem', color: 'var(--text-muted)' }}>{b.id}</span>
                        </div>
                        <h3 style={{ fontSize: '1.02rem', margin: 0 }}>{b.requester}</h3>
                        <div style={{ fontSize: '0.78rem', color: '#334155' }}>
                          <strong>{b.room}</strong> · {b.date} · {b.slot} · {b.attendees}/{b.capacity} personas
                          {b.requesterEmail ? ` · ${b.requesterEmail}` : ''}
                        </div>
                        {b.purpose && (
                          <div style={{ fontSize: '0.77rem', color: 'var(--text-muted)' }}>
                            <strong>Motivo:</strong> {b.purpose}
                          </div>
                        )}
                      </div>

                      <div>
                        <span
                          className={`pill ${
                            b.status === 'Aprobada'
                              ? 'pill-ok'
                              : b.status === 'Rechazada'
                              ? 'pill-ko'
                              : 'pill-warn'
                          }`}
                        >
                          {b.status === 'Aprobada' && <CheckCircle2 size={12} />}
                          {b.status === 'Rechazada' && <XCircle size={12} />}
                          {b.status === 'Pendiente Socio Local' && <Clock size={12} />}
                          {b.accessStatus}
                        </span>
                      </div>
                    </div>

                    {b.status === 'Pendiente Socio Local' ? (
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', paddingTop: 6, borderTop: '1px solid #f0f0f2' }}>
                        <input
                          className="input"
                          style={{ flex: 1, minWidth: 220, height: 34 }}
                          placeholder="Nota opcional de acceso o conserjería para el solicitante y el Director..."
                          value={noteDrafts[b.id] ?? ''}
                          onChange={(e) => setNoteDrafts((prev) => ({ ...prev, [b.id]: e.target.value }))}
                        />
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          style={{ height: 34 }}
                          onClick={() => resolveBooking(b.id, 'Aprobada', noteDrafts[b.id])}
                        >
                          <Check size={13} /> Aprobar acceso
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          style={{ height: 34 }}
                          onClick={() => resolveBooking(b.id, 'Rechazada', noteDrafts[b.id])}
                        >
                          <X size={13} /> Rechazar
                        </button>
                      </div>
                    ) : (
                      <div className="card-subtle" style={{ fontSize: '0.76rem', color: '#334155', display: 'flex', alignItems: 'center', gap: 8 }}>
                        <ShieldCheck size={14} color={b.status === 'Aprobada' ? '#1F6E3A' : '#dc2626'} />
                        <span>
                          <strong>{b.decidedBy ?? 'Socio Local'}:</strong> {b.accessNote || b.note}
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '0.85rem' }}>
            {visibleSpaces.map((sp) => (
              <div
                key={sp.id}
                className="card"
                style={{
                  display: 'grid',
                  gap: '0.65rem',
                  borderTop: `3px solid ${CENTER_PALETTE[sp.center].main}`,
                  opacity: sp.active ? 1 : 0.65,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                  <div>
                    <span className="pill" style={centerPillStyle(sp.center)}>
                      <span style={centerDotStyle(sp.center, 6)} /> {sp.center}
                    </span>
                    <h3 style={{ fontSize: '0.98rem', margin: '6px 0 2px' }}>{sp.name}</h3>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      Aforo: <strong>{sp.capacity} personas</strong> · {sp.createdBy}
                    </div>
                  </div>
                  <span className={`pill ${sp.active ? 'pill-ok' : 'pill-slate'}`}>
                    {sp.active ? 'Activo' : 'Inactivo'}
                  </span>
                </div>

                <div style={{ fontSize: '0.76rem', color: '#52525b' }}>{sp.equipment}</div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, paddingTop: 8, borderTop: '1px solid #f0f0f2', flexWrap: 'wrap' }}>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.73rem', fontWeight: 600, cursor: 'pointer' }}>
                    <input type="checkbox" checked={sp.active} onChange={() => toggleSpaceActive(sp.id)} />
                    Activo
                  </label>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.73rem', fontWeight: 600, cursor: 'pointer' }}>
                    <input type="checkbox" checked={sp.publicAllowed} onChange={() => toggleSpacePublic(sp.id)} />
                    Abierto a web pública
                  </label>
                </div>
              </div>
            ))}
          </div>
        )}

        {createOpen && (
          <div className="backdrop backdrop-center" onClick={() => setCreateOpen(false)}>
            <form
              className="modal"
              style={{ width: 'min(520px, 94vw)' }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={(e) => {
                e.preventDefault();
                if (!spName.trim() || !spEquip.trim()) return;
                addSpace({
                  name: spName.trim(),
                  center: spCenter,
                  capacity: Math.max(1, spCapacity),
                  equipment: spEquip.trim(),
                  publicAllowed: spPublic,
                  active: true,
                });
                setSpName('');
                setSpEquip('');
                setSpCapacity(20);
                setSpPublic(true);
                setCreateOpen(false);
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0 }}>Crear nuevo espacio</h3>
                <button type="button" className="btn btn-sm" onClick={() => setCreateOpen(false)}>
                  <X size={14} />
                </button>
              </div>
              <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                El espacio aparecerá al instante en el formulario público, en el portal de startups y en el control de acceso de Dirección.
              </p>

              <label style={{ display: 'grid', gap: 4, fontSize: '0.74rem', fontWeight: 600 }}>
                Nombre del espacio *
                <input className="input" required placeholder="Ej. Sala Polivalente Norte" value={spName} onChange={(e) => setSpName(e.target.value)} />
              </label>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px', gap: '0.7rem' }}>
                <label style={{ display: 'grid', gap: 4, fontSize: '0.74rem', fontWeight: 600 }}>
                  Centro *
                  <select className="select" value={spCenter} onChange={(e) => setSpCenter(e.target.value as Center)}>
                    {CENTERS.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </label>
                <label style={{ display: 'grid', gap: 4, fontSize: '0.74rem', fontWeight: 600 }}>
                  Aforo *
                  <input className="input" type="number" min={1} max={500} required value={spCapacity} onChange={(e) => setSpCapacity(Number(e.target.value))} />
                </label>
              </div>

              <label style={{ display: 'grid', gap: 4, fontSize: '0.74rem', fontWeight: 600 }}>
                Equipamiento *
                <input className="input" required placeholder="Ej. Pantalla 75'', videoconferencia, climatización" value={spEquip} onChange={(e) => setSpEquip(e.target.value)} />
              </label>

              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer' }}>
                <input type="checkbox" checked={spPublic} onChange={(e) => setSpPublic(e.target.checked)} />
                Abierto a solicitudes desde la web pública
              </label>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button type="button" className="btn" onClick={() => setCreateOpen(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary">Guardar espacio</button>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  }

  /* ---- VISTA INTEGRANTE DE STARTUP ---- */
  const myBookings = roomBookings.filter(
    (b) => myStartup && b.requester.toLowerCase() === myStartup.name.toLowerCase()
  );

  const handleStartupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStSpace || !myStartup) {
      setStError('No hay espacios activos disponibles en este centro.');
      return;
    }
    if (!stPurpose.trim()) {
      setStError('Indica brevemente el motivo de la reserva.');
      return;
    }
    if (stAttendees < 1 || stAttendees > selectedStSpace.capacity) {
      setStError(`El aforo debe estar entre 1 y ${selectedStSpace.capacity} personas.`);
      return;
    }
    setStError(null);
    createBooking({
      spaceId: selectedStSpace.id,
      room: selectedStSpace.name,
      center: stCenter,
      date: stDate,
      slot: stSlot,
      requester: myStartup.name,
      requesterEmail: 'startup@example.com',
      requesterType: 'Startup del programa',
      purpose: stPurpose.trim(),
      attendees: stAttendees,
      capacity: selectedStSpace.capacity,
    });
    setStPurpose('');
  };

  return (
    <div style={{ display: 'grid', gap: '1.4rem' }}>
      <div className="card">
        <h2 style={{ fontSize: '1.22rem', display: 'flex', alignItems: 'center', gap: '0.45rem', margin: 0 }}>
          <Building2 size={20} color="#42B066" /> Reservar espacio en el centro
        </h2>
        <p style={{ margin: '0.2rem 0 0', fontSize: '0.81rem', color: 'var(--text-muted)' }}>
          Envía tu solicitud de sala o espacio mediante el formulario. El <strong>Socio Local</strong> gestiona y confirma el acceso.
        </p>
      </div>

      <form className="card" style={{ display: 'grid', gap: '0.85rem' }} onSubmit={handleStartupSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem' }}>
          <label style={{ display: 'grid', gap: 4, fontSize: '0.74rem', fontWeight: 600 }}>
            Centro
            <select
              className="select"
              value={stCenter}
              onChange={(e) => {
                const next = e.target.value as Center;
                setStCenter(next);
                const list = spaces.filter((s) => s.center === next && s.active);
                setStSpaceId(list[0]?.id ?? '');
                setStError(null);
              }}
            >
              {CENTERS.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
          <label style={{ display: 'grid', gap: 4, fontSize: '0.74rem', fontWeight: 600 }}>
            Espacio / Sala
            <select
              className="select"
              value={selectedStSpace?.id ?? ''}
              onChange={(e) => setStSpaceId(e.target.value)}
            >
              {startupSpaces.map((sp) => (
                <option key={sp.id} value={sp.id}>{sp.name} (máx. {sp.capacity} pers.)</option>
              ))}
            </select>
          </label>
          <label style={{ display: 'grid', gap: 4, fontSize: '0.74rem', fontWeight: 600 }}>
            Solicitante
            <input className="input" value={myStartup?.name ?? 'Startup'} readOnly style={{ background: '#f8fafc' }} />
          </label>
        </div>

        {selectedStSpace && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', padding: '0.5rem 0.75rem', borderRadius: 8, background: '#fafafa', border: '1px solid #f0f0f2', fontSize: '0.74rem', color: '#52525b' }}>
            <span className="pill" style={centerPillStyle(stCenter)}>
              <span style={centerDotStyle(stCenter, 6)} /> {stCenter}
            </span>
            <span><strong>Aforo:</strong> {selectedStSpace.capacity} pers. · <strong>Equipamiento:</strong> {selectedStSpace.equipment}</span>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 120px', gap: '0.75rem' }}>
          <label style={{ display: 'grid', gap: 4, fontSize: '0.74rem', fontWeight: 600 }}>
            Fecha *
            <input className="input" type="date" required value={stDate} onChange={(e) => setStDate(e.target.value)} />
          </label>
          <label style={{ display: 'grid', gap: 4, fontSize: '0.74rem', fontWeight: 600 }}>
            Franja horaria *
            <input className="input" required value={stSlot} onChange={(e) => setStSlot(e.target.value)} />
          </label>
          <label style={{ display: 'grid', gap: 4, fontSize: '0.74rem', fontWeight: 600 }}>
            Asistentes *
            <input className="input" type="number" min={1} max={selectedStSpace?.capacity ?? 100} required value={stAttendees} onChange={(e) => setStAttendees(Number(e.target.value))} />
          </label>
        </div>

        <label style={{ display: 'grid', gap: 4, fontSize: '0.74rem', fontWeight: 600 }}>
          Motivo / reunión *
          <textarea
            className="textarea"
            rows={2}
            required
            placeholder="Describe el uso previsto del espacio..."
            value={stPurpose}
            onChange={(e) => setStPurpose(e.target.value)}
          />
        </label>

        {stError && (
          <div className="pill pill-ko" style={{ borderRadius: 8, padding: '0.5rem 0.75rem', whiteSpace: 'normal' }}>
            {stError}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-primary">
            <Send size={13} /> Enviar solicitud al Socio Local
          </button>
        </div>
      </form>

      <div className="card" style={{ display: 'grid', gap: '0.75rem' }}>
        <h3 style={{ fontSize: '0.98rem', margin: 0 }}>Mis solicitudes de espacio</h3>
        {myBookings.length === 0 ? (
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Aún no has enviado ninguna solicitud.</div>
        ) : (
          <div style={{ display: 'grid', gap: '0.6rem' }}>
            {myBookings.map((b) => (
              <div
                key={b.id}
                className="card-subtle"
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}
              >
                <div style={{ display: 'grid', gap: 3 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <strong>{b.room}</strong>
                    <span className="pill" style={centerPillStyle(b.center)}>
                      <span style={centerDotStyle(b.center, 6)} /> {b.center}
                    </span>
                    <span className="mono" style={{ fontSize: '0.71rem', color: 'var(--text-muted)' }}>{b.date} · {b.slot}</span>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#52525b' }}>
                    {b.purpose || 'Uso de sala'} · {b.attendees}/{b.capacity} personas
                  </div>
                  {b.accessNote && (
                    <div style={{ fontSize: '0.73rem', color: b.status === 'Aprobada' ? '#1F6E3A' : '#dc2626' }}>
                      <strong>Socio Local:</strong> {b.accessNote}
                    </div>
                  )}
                </div>
                <span className={`pill ${b.status === 'Aprobada' ? 'pill-ok' : b.status === 'Rechazada' ? 'pill-ko' : 'pill-warn'}`}>
                  {b.status === 'Aprobada' ? 'Acceso autorizado' : b.status === 'Rechazada' ? 'Acceso denegado' : 'Pendiente Socio Local'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
