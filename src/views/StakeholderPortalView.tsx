import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  ChevronRight,
  FileCheck2,
  Landmark,
  Rocket,
  ShieldCheck,
  Video,
} from 'lucide-react';
import { Center, HgnRole } from '../context/HnodosContext';
import { CENTER_PALETTE } from '../utils/centerColors';
import { PublicSpaceBookingModal } from '../components/PublicSpaceBookingModal';

interface PortalCard {
  id: string;
  role: HgnRole;
  title: string;
  accent: string;
  badge: string;
  summary: string;
  cta: string;
  icon: React.ReactNode;
  defaultCenter?: 'Todos' | Center;
}

const PORTAL_CARDS: PortalCard[] = [
  {
    id: 'startup',
    role: 'Integrante de Startup',
    title: 'Startup / Emprendedor',
    accent: '#42B066',
    badge: 'Mi proyecto',
    summary: 'Consulta tus mínimos, agenda mentorías, apúntate a eventos y formaciones de tu centro y firma actas.',
    cta: 'Entrar como Startup',
    icon: <Rocket size={20} color="#ffffff" />,
  },
  {
    id: 'mentor',
    role: 'Mentor / Formador',
    title: 'Mentor / Formador',
    accent: '#00AADD',
    badge: 'Mi agenda',
    summary: 'Gestiona tu disponibilidad, tus startups asignadas, videollamadas con transcripción y tus actas.',
    cta: 'Entrar como Mentor',
    icon: <Video size={20} color="#ffffff" />,
  },
  {
    id: 'director-nodo',
    role: 'Director de Nodo',
    title: 'Director de Centro (Nodo)',
    accent: '#B557B5',
    badge: 'Su sede',
    summary: 'Gestiona altas, mínimos, mentores, control de acceso a espacios, agenda y firma por sustitución en tu centro.',
    cta: 'Entrar como Director de Centro',
    icon: <Building2 size={20} color="#ffffff" />,
    defaultCenter: 'Movilidad',
  },
  {
    id: 'director-proyecto',
    role: 'Director de Proyecto',
    title: 'Dirección de Proyecto',
    accent: '#F2C035',
    badge: '4 centros · Valida actas',
    summary: 'Supervisa los 4 centros, dashboard de mentorías, validación de actas y documentación, ventajas y presupuesto.',
    cta: 'Entrar como Dirección de Proyecto',
    icon: <FileCheck2 size={20} color="#ffffff" />,
    defaultCenter: 'Todos',
  },
  {
    id: 'socio-local',
    role: 'Socio Local (Ayuntamiento)',
    title: 'Socio Local (Ayuntamiento)',
    accent: '#00AADD',
    badge: '0-PII · Solo tu centro',
    summary: 'Startups participantes de tu centro (sin progresión), agenda pública, creación de espacios y aprobación de reservas.',
    cta: 'Entrar como Socio Local',
    icon: <Landmark size={20} color="#ffffff" />,
    defaultCenter: 'Agrotech',
  },
];

function cornerGlow(hex: string): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) || 66;
  const g = parseInt(clean.slice(2, 4), 16) || 176;
  const b = parseInt(clean.slice(4, 6), 16) || 102;
  return `radial-gradient(circle at 86% 90%, rgba(${r}, ${g}, ${b}, 0.34) 0%, rgba(17, 17, 19, 0) 62%), #111113`;
}

export const StakeholderPortalView: React.FC<{
  onSelectRole: (role: HgnRole, defaultCenter?: 'Todos' | Center) => void;
  onOpenPermissions?: () => void;
}> = ({ onSelectRole, onOpenPermissions }) => {
  const [publicSpaceOpen, setPublicSpaceOpen] = useState(false);
  return (
    <div style={{ minHeight: '100vh', background: '#ffffff', display: 'flex', flexDirection: 'column' }}>
      <div className="mision-stripe" />

      <header style={{ borderBottom: '1px solid #f0f0f2', background: '#ffffff' }}>
        <div style={{ maxWidth: 1120, margin: '0 auto', padding: '0.85rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <img src={`${import.meta.env.BASE_URL}brand/logo_mision_andalucia_color.png`} alt="Misión Andalucía · Agencia Digital de Andalucía · Junta de Andalucía" style={{ height: 30, width: 'auto' }} />
            <span style={{ color: '#e2e2e6' }}>|</span>
            <span style={{ fontWeight: 700, fontSize: '0.88rem', color: '#111111', letterSpacing: '-0.02em' }}>HNODOS</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setPublicSpaceOpen(true)}
            >
              <Building2 size={13} /> Solicitar espacio (público)
            </button>
            <button
              type="button"
              onClick={() => onSelectRole('Super Admin', 'Todos')}
              style={{
                border: '1px solid #e4e4e7',
                background: '#fafafa',
                color: '#52525b',
                borderRadius: 999,
                padding: '0.26rem 0.7rem',
                fontSize: '0.73rem',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                cursor: 'pointer',
              }}
              title="Solo configuración de plataforma"
            >
              <ShieldCheck size={12} /> Super Admin
            </button>
            {onOpenPermissions && (
              <button type="button" className="section-link" onClick={onOpenPermissions}>
                Matriz de permisos <ChevronRight size={14} />
              </button>
            )}
          </div>
        </div>
      </header>

      <main style={{ maxWidth: 1120, width: '100%', margin: '0 auto', padding: '2.6rem 2rem 3rem', display: 'grid', gap: '2.2rem', flex: 1, alignContent: 'start' }}>
        <div style={{ display: 'grid', gap: '0.55rem', maxWidth: 640 }}>
          <h1 style={{ fontSize: '2.1rem', fontWeight: 700, letterSpacing: '-0.035em', lineHeight: 1.1, color: '#111111' }}>
            Selecciona tu perfil de acceso
          </h1>
          <p style={{ margin: 0, fontSize: '0.92rem', color: '#6e6e73', lineHeight: 1.55 }}>
            Cada rol accede directamente a su espacio de trabajo dentro de la Red Andaluza de Centros de Emprendimiento Digital.
          </p>
        </div>

        <div className="showcase-grid">
          {PORTAL_CARDS.map((card) => (
            <div key={card.id} className="showcase-item" style={{ gap: '0.72rem' }}>
              <button
                type="button"
                className="showcase-tile"
                onClick={() => onSelectRole(card.role, card.defaultCenter)}
                style={{ background: cornerGlow(card.accent), minHeight: 126 }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>{card.icon}</span>
                  <span className="mono" style={{ fontSize: '0.67rem', color: 'rgba(255,255,255,0.68)' }}>{card.badge}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', width: '100%' }}>
                  <strong style={{ fontSize: '1.02rem', color: '#ffffff', letterSpacing: '-0.02em' }}>{card.title}</strong>
                  <ArrowRight size={15} color="rgba(255,255,255,0.72)" />
                </div>
              </button>

              <p style={{ margin: 0, fontSize: '0.79rem', color: '#5c5c5c', lineHeight: 1.48, minHeight: 38 }}>
                {card.summary}
              </p>

              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => onSelectRole(card.role, card.defaultCenter)}
                >
                  {card.cta}
                </button>
              </div>
            </div>
          ))}
        </div>

        <div style={{ border: '1px solid #e5e5e7', borderRadius: 12, padding: '1rem 1.25rem', background: '#fafafa', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <strong style={{ fontSize: '0.92rem', color: '#111111' }}>¿Quieres solicitar un espacio en uno de los 4 centros?</strong>
            <div style={{ fontSize: '0.78rem', color: '#6e6e73', marginTop: 2 }}>
              Cualquier persona o entidad puede enviar una solicitud desde la web. El Socio Local del centro acepta o rechaza el acceso.
            </div>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setPublicSpaceOpen(true)}>
            Abrir formulario público de reserva <ArrowRight size={13} />
          </button>
        </div>

        <div style={{ borderTop: '1px solid #f0f0f2', paddingTop: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap', fontSize: '0.75rem', color: '#6e6e73' }}>
            {(['Agrotech', 'Logística', 'Videojuegos', 'Movilidad'] as Center[]).map((c) => (
              <span key={c} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 6, height: 6, borderRadius: 999, background: CENTER_PALETTE[c].main }} />
                {c} · {CENTER_PALETTE[c].city}
              </span>
            ))}
          </div>
          <img src={`${import.meta.env.BASE_URL}brand/logo_mision_andalucia_color.png`} alt="Misión Andalucía · Agencia Digital de Andalucía · Junta de Andalucía" style={{ height: 26, width: 'auto' }} />
        </div>
      </main>
      <PublicSpaceBookingModal open={publicSpaceOpen} onClose={() => setPublicSpaceOpen(false)} />
    </div>
  );
};
