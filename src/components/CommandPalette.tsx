import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { HgnPage, ROLE_CONFIG, useHnodos } from '../context/HnodosContext';

export const CommandPalette: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const { role, startups, applicants, mentors, events, setPage } = useHnodos();
  const [q, setQ] = useState('');

  useEffect(() => { if (open) setQ(''); }, [open]);

  const allowed = ROLE_CONFIG[role].allowedPages;
  const isMentor = role === 'Mentor / Formador';
  const myMentor = mentors[0];
  const results = useMemo(() => {
    const visibleEvents = isMentor && myMentor
      ? events.filter((e) => e.center === myMentor.center && (e.kind === 'Evento' || (e.trainer ?? '').toLowerCase() === myMentor.name.toLowerCase()))
      : events;
    const all: { id: string; group: string; title: string; subtitle: string; page: HgnPage }[] = [
      { id: 'p-1', group: 'Vistas', title: 'Escritorio & Alertas', subtitle: 'Indicadores, mapa territorial y alertas tempranas', page: 'cockpit' as HgnPage },
      { id: 'p-2', group: 'Vistas', title: 'Candidaturas y Selección', subtitle: 'Postulaciones, rúbrica ponderada y admisión', page: 'ats' as HgnPage },
      { id: 'p-3', group: 'Vistas', title: 'Itinerario, OKRs & Pitch Coach', subtitle: '6 módulos guiados, objetivos y jurado Demo Day', page: 'itinerary' as HgnPage },
      { id: 'p-4', group: 'Vistas', title: 'Operativa de Centros', subtitle: 'Control de acceso a espacios, eventos, plantillas y retos', page: 'ops' as HgnPage },
      { id: 'p-5', group: 'Vistas', title: 'Espacios y Solicitudes', subtitle: 'Reserva de espacios y autorización del Socio Local', page: 'spaces' as HgnPage },
      { id: 'p-6', group: 'Vistas', title: 'Comunidad', subtitle: 'Publicaciones, logros y red entre startups', page: 'community' as HgnPage },
      { id: 'p-7', group: 'Vistas', title: 'Ventajas (Perks)', subtitle: 'Descuentos y créditos tecnológicos del programa', page: 'perks' as HgnPage },
      ...startups.map((s) => ({ id: `st-${s.id}`, group: 'Startups', title: `${s.expediente} · ${s.name}`, subtitle: `${s.center} · ${s.health} · IRL ${s.irl}`, page: 'startups' as HgnPage })),
      ...applicants.map((a) => ({ id: `ap-${a.id}`, group: 'Candidaturas', title: a.name, subtitle: `${a.center} · ${a.stage}`, page: 'ats' as HgnPage })),
      ...(!isMentor ? mentors.map((m) => ({ id: `mn-${m.id}`, group: 'Mentores', title: m.name, subtitle: `${m.type} · ${m.center}`, page: 'mentoring' as HgnPage })) : []),
      ...visibleEvents.map((e) => ({ id: `ev-${e.id}`, group: 'Eventos', title: e.title, subtitle: `${e.date} · ${e.center}`, page: 'agenda' as HgnPage })),
    ];
    const filtered = all.filter((it) => allowed.includes(it.page));
    const query = q.trim().toLowerCase();
    return (query ? filtered.filter((x) => `${x.title} ${x.subtitle} ${x.group}`.toLowerCase().includes(query)) : filtered).slice(0, 10);
  }, [q, startups, applicants, mentors, events, allowed, isMentor, myMentor]);

  if (!open) return null;
  return (
    <div className="cmd-backdrop" onClick={onClose}>
      <div className="cmd-box" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0.75rem 1rem', borderBottom: '1px solid var(--border)' }}>
          <Search size={16} color="#64748b" />
          <input
            autoFocus
            className="input"
            style={{ border: 'none', fontSize: '0.9rem', outline: 'none' }}
            placeholder="Buscar expediente, startup, mentor, candidatura o vista..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
              if (e.key === 'Enter' && results[0]) { setPage(results[0].page); onClose(); }
            }}
          />
          <button type="button" className="btn btn-sm" onClick={onClose}><X size={13} /></button>
        </div>
        <div style={{ maxHeight: 360, overflowY: 'auto' }}>
          {results.map((r) => (
            <button key={r.id} type="button" className="cmd-item" onClick={() => { setPage(r.page); onClose(); }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.84rem' }}>{r.title}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}><strong style={{ color: '#059669' }}>{r.group}</strong> · {r.subtitle}</div>
              </div>
              <ArrowRight size={13} color="#94a3b8" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
