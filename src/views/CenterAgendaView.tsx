import React, { useState } from 'react';
import { CalendarDays, CheckCircle2, LayoutGrid, MapPin, Plus, User, X } from 'lucide-react';
import { Center, EventItem, ROLE_CONFIG, useHnodos } from '../context/HnodosContext';
import { CENTER_PALETTE, centerDotStyle, centerPillStyle } from '../utils/centerColors';
import { AgendaCalendar } from '../components/AgendaCalendar';

type KindFilter = 'Todos' | 'Formación' | 'Evento' | 'Imparto';

const MONTH_SHORT: Record<string, string> = {
  '01': 'ENE', '02': 'FEB', '03': 'MAR', '04': 'ABR', '05': 'MAY', '06': 'JUN',
  '07': 'JUL', '08': 'AGO', '09': 'SEP', '10': 'OCT', '11': 'NOV', '12': 'DIC',
};

function splitEventDate(raw: string): { day: string; month: string; time: string } {
  const m = raw.match(/(\d{4})-(\d{2})-(\d{2})(?:\s+(\d{2}:\d{2}))?/);
  if (!m) return { day: '—', month: 'FEC', time: raw };
  return { day: m[3], month: MONTH_SHORT[m[2]] ?? m[2], time: m[4] ?? '' };
}

function cornerGlow(hex: string): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) || 66;
  const g = parseInt(clean.slice(2, 4), 16) || 176;
  const b = parseInt(clean.slice(4, 6), 16) || 102;
  return `radial-gradient(circle at 88% 92%, rgba(${r}, ${g}, ${b}, 0.34) 0%, rgba(17, 17, 19, 0) 62%), #111113`;
}

export const CenterAgendaView: React.FC = () => {
  const { role, centerFilter, events, startups, mentors, registerForEvent, createEvent } = useHnodos();
  const perms = ROLE_CONFIG[role];
  const isStartup = role === 'Integrante de Startup';
  const isMentor = role === 'Mentor / Formador';

  const myStartup = startups[0];
  const myMentor = mentors[0];
  const userCenter: Center | null = isStartup ? (myStartup?.center ?? 'Agrotech') : isMentor ? (myMentor?.center ?? 'Agrotech') : null;
  const userName = isStartup ? (myStartup?.name ?? 'Startup') : isMentor ? (myMentor?.name ?? 'Mentor') : role;
  const userEmail = isStartup ? 'startup@example.com' : isMentor ? 'mentor@example.com' : 'equipo@example.com';

  const [onlyMyCenter, setOnlyMyCenter] = useState(Boolean(userCenter));
  const [kindFilter, setKindFilter] = useState<KindFilter>('Todos');
  const [viewMode, setViewMode] = useState<'calendario' | 'tarjetas'>('calendario');
  const [newOpen, setNewOpen] = useState(false);

  const [kind, setKind] = useState<EventItem['kind']>('Formación');
  const [title, setTitle] = useState('');
  const [center, setCenter] = useState<Center>(centerFilter === 'Todos' ? (userCenter ?? 'Agrotech') : centerFilter);
  const [modality, setModality] = useState<EventItem['modality']>('Híbrida');
  const [date, setDate] = useState('2027-02-04 10:30');
  const [location, setLocation] = useState('');
  const [trainer, setTrainer] = useState('');
  const [description, setDescription] = useState('');

  const isOwnWorkshop = (ev: EventItem) =>
    Boolean(isMentor && myMentor && (ev.trainer ?? '').toLowerCase() === myMentor.name.toLowerCase());

  const scopedBase = events.filter((ev) => {
    if (isMentor && myMentor) {
      if (onlyMyCenter && ev.center !== myMentor.center) return false;
      return ev.kind === 'Evento' || isOwnWorkshop(ev);
    }
    if (userCenter && onlyMyCenter) return ev.center === userCenter;
    if (!userCenter && centerFilter !== 'Todos') return ev.center === centerFilter;
    return true;
  });

  const filtered = scopedBase
    .filter((ev) => {
      if (kindFilter === 'Todos') return true;
      if (kindFilter === 'Imparto') return isOwnWorkshop(ev);
      return ev.kind === kindFilter;
    })
    .sort((a, b) => a.date.localeCompare(b.date));

  const isRegistered = (ev: EventItem) =>
    ev.attendees.find((a) => a.name.toLowerCase() === userName.toLowerCase() || a.email.toLowerCase() === userEmail.toLowerCase());

  const handleRegister = (ev: EventItem) =>
    registerForEvent(ev.id, {
      name: userName,
      email: userEmail,
      profile: role,
      startupId: isStartup ? myStartup?.id : undefined,
    });

  const ownCount = scopedBase.filter(isOwnWorkshop).length;
  const eventsCount = scopedBase.filter((e) => e.kind === 'Evento').length;

  const filterTabs: { id: KindFilter; label: string }[] = isMentor
    ? [
        { id: 'Todos', label: `Todos (${scopedBase.length})` },
        { id: 'Imparto', label: `Imparto yo (${ownCount})` },
        { id: 'Evento', label: `Eventos para asistir (${eventsCount})` },
      ]
    : [
        { id: 'Todos', label: `Todos (${scopedBase.length})` },
        { id: 'Formación', label: `Formaciones (${scopedBase.filter((e) => e.kind === 'Formación').length})` },
        { id: 'Evento', label: `Eventos (${eventsCount})` },
      ];

  return (
    <div style={{ display: 'grid', gap: '1.8rem' }}>
      <div className="section-head" style={{ alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.7rem', fontWeight: 700 }}>
            {isMentor ? 'Eventos y mis talleres' : 'Eventos y formaciones'}
          </h1>
          <p>
            {isMentor
              ? `Lo que impartes y eventos de tu centro (${userCenter}) por si deseas asistir.`
              : userCenter && onlyMyCenter
              ? `Actividades de tu centro (${userCenter}).`
              : 'Calendario de talleres, formaciones y encuentros de la red.'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ display: 'inline-flex', gap: 2, padding: 3, borderRadius: 8, background: '#f1f1f3' }}>
            <button
              type="button"
              onClick={() => setViewMode('calendario')}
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
                background: viewMode === 'calendario' ? '#ffffff' : 'transparent',
                color: viewMode === 'calendario' ? '#111111' : '#6e6e73',
                boxShadow: viewMode === 'calendario' ? '0 1px 2px rgba(0,0,0,0.06)' : undefined,
              }}
            >
              <CalendarDays size={13} /> Calendario
            </button>
            <button
              type="button"
              onClick={() => setViewMode('tarjetas')}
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
                background: viewMode === 'tarjetas' ? '#ffffff' : 'transparent',
                color: viewMode === 'tarjetas' ? '#111111' : '#6e6e73',
                boxShadow: viewMode === 'tarjetas' ? '0 1px 2px rgba(0,0,0,0.06)' : undefined,
              }}
            >
              <LayoutGrid size={13} /> Tarjetas
            </button>
          </div>
          {userCenter && (
            <button
              type="button"
              className="btn btn-sm"
              style={onlyMyCenter ? centerPillStyle(userCenter) : undefined}
              onClick={() => setOnlyMyCenter((v) => !v)}
            >
              {onlyMyCenter ? <><span style={centerDotStyle(userCenter, 6)} /> Solo {userCenter}</> : 'Ver todos los centros'}
            </button>
          )}
          {perms.canCreate && (
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setNewOpen(true)}>
              <Plus size={13} /> Nueva actividad
            </button>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 4, borderBottom: '1px solid #f0f0f2', paddingBottom: '0.6rem', flexWrap: 'wrap' }}>
        {filterTabs.map((k) => (
          <button
            key={k.id}
            type="button"
            onClick={() => setKindFilter(k.id)}
            style={{
              border: 'none',
              background: kindFilter === k.id ? '#f1f1f3' : 'transparent',
              color: kindFilter === k.id ? '#111111' : '#6e6e73',
              fontWeight: kindFilter === k.id ? 600 : 500,
              fontSize: '0.78rem',
              padding: '0.28rem 0.68rem',
              borderRadius: 7,
              cursor: 'pointer',
            }}
          >
            {k.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div style={{ padding: '2rem 0', fontSize: '0.84rem', color: 'var(--text-muted)' }}>No hay actividades con este filtro.</div>
      ) : viewMode === 'calendario' ? (
        <AgendaCalendar
          events={filtered}
          highlightTrainerName={isMentor ? myMentor?.name : undefined}
          isRegistered={isRegistered}
          onRegister={handleRegister}
        />
      ) : (
        <div className="showcase-grid">
          {filtered.map((ev) => {
            const dt = splitEventDate(ev.date);
            const tok = CENTER_PALETTE[ev.center];
            const own = isOwnWorkshop(ev);
            const mine = isRegistered(ev);
            return (
              <div key={ev.id} className="showcase-item">
                <div className="showcase-tile" style={{ background: cornerGlow(tok.main), cursor: 'default' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.7rem', color: 'rgba(255,255,255,0.74)' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ width: 6, height: 6, borderRadius: 999, background: tok.main }} />
                      {ev.center} · {own ? 'Impartes tú' : ev.kind}
                    </span>
                    <span className="mono">{ev.modality}</span>
                  </div>
                  <div>
                    <div className="tabular" style={{ fontSize: '1.85rem', fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1 }}>
                      {dt.day} {dt.month}
                    </div>
                    <div className="mono" style={{ fontSize: '0.71rem', color: 'rgba(255,255,255,0.68)', marginTop: 4 }}>
                      {dt.time} · {ev.attendees.length}/30 plazas
                    </div>
                  </div>
                </div>

                <div style={{ display: 'grid', gap: 5 }}>
                  <strong style={{ fontSize: '0.89rem', color: '#111111', lineHeight: 1.3 }}>{ev.title}</strong>
                  {ev.description && (
                    <p style={{ margin: 0, fontSize: '0.76rem', color: '#5c5c5c', lineHeight: 1.44 }}>{ev.description}</p>
                  )}
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', fontSize: '0.71rem', color: 'var(--text-muted)' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><MapPin size={11} /> {ev.location}</span>
                    {ev.trainer && <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><User size={11} /> {ev.trainer}</span>}
                  </div>
                  <div style={{ marginTop: 3 }}>
                    {own ? (
                      <span className="pill pill-info">Impartes tú</span>
                    ) : mine ? (
                      <span className="pill pill-ok"><CheckCircle2 size={11} /> Inscrito · {mine.qr}</span>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => handleRegister(ev)}
                      >
                        {isMentor ? 'Confirmar asistencia' : 'Inscribirme'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {newOpen && (
        <div className="backdrop backdrop-center" onClick={() => setNewOpen(false)}>
          <form
            className="modal"
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              if (!title.trim()) return;
              createEvent({ kind, title, center, modality, date, location, trainer, description });
              setTitle('');
              setLocation('');
              setTrainer('');
              setDescription('');
              setNewOpen(false);
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3>Nuevo evento o formación</h3>
              <button type="button" className="btn btn-sm" onClick={() => setNewOpen(false)}><X size={14} /></button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <label style={{ display: 'grid', gap: 3, fontSize: '0.74rem', fontWeight: 600 }}>
                Tipo
                <select className="select" value={kind} onChange={(e) => setKind(e.target.value as EventItem['kind'])}>
                  <option>Formación</option><option>Evento</option>
                </select>
              </label>
              <label style={{ display: 'grid', gap: 3, fontSize: '0.74rem', fontWeight: 600 }}>
                Centro
                <select className="select" value={center} onChange={(e) => setCenter(e.target.value as Center)}>
                  <option>Agrotech</option><option>Logística</option><option>Videojuegos</option><option>Movilidad</option>
                </select>
              </label>
              <label style={{ display: 'grid', gap: 3, fontSize: '0.74rem', fontWeight: 600, gridColumn: '1 / -1' }}>
                Título *
                <input className="input" required placeholder="Ej. Taller de ventas B2B" value={title} onChange={(e) => setTitle(e.target.value)} />
              </label>
              <label style={{ display: 'grid', gap: 3, fontSize: '0.74rem', fontWeight: 600 }}>
                Fecha y hora
                <input className="input mono" value={date} onChange={(e) => setDate(e.target.value)} />
              </label>
              <label style={{ display: 'grid', gap: 3, fontSize: '0.74rem', fontWeight: 600 }}>
                Modalidad
                <select className="select" value={modality} onChange={(e) => setModality(e.target.value as EventItem['modality'])}>
                  <option>Híbrida</option><option>Presencial</option><option>Virtual</option>
                </select>
              </label>
              <label style={{ display: 'grid', gap: 3, fontSize: '0.74rem', fontWeight: 600 }}>
                Ubicación / enlace
                <input className="input" placeholder="Sala o aula virtual" value={location} onChange={(e) => setLocation(e.target.value)} />
              </label>
              <label style={{ display: 'grid', gap: 3, fontSize: '0.74rem', fontWeight: 600 }}>
                Formador / ponente
                <input className="input" placeholder="Nombre" value={trainer} onChange={(e) => setTrainer(e.target.value)} />
              </label>
            </div>
            <label style={{ display: 'grid', gap: 3, fontSize: '0.74rem', fontWeight: 600 }}>
              Descripción breve
              <textarea className="textarea" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
            </label>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn" onClick={() => setNewOpen(false)}>Cancelar</button>
              <button type="submit" className="btn btn-primary">Publicar actividad</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
