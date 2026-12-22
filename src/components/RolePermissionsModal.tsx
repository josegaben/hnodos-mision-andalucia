import React from 'react';
import { CheckCircle2, Shield, X } from 'lucide-react';
import { HgnPage, HgnRole, ROLE_CONFIG, useHnodos } from '../context/HnodosContext';

const ALL_ROLES: HgnRole[] = [
  'Super Admin',
  'Director de Proyecto',
  'Director de Nodo',
  'Mentor / Formador',
  'Integrante de Startup',
  'Socio Local (Ayuntamiento)',
];

const PAGE_NAMES: Record<HgnPage, string> = {
  cockpit: 'Escritorio',
  startups: 'Startups',
  mentoring: 'Mentorías',
  agenda: 'Eventos y Formaciones',
  spaces: 'Espacios',
  itinerary: 'Itinerario',
  actas: 'Actas',
  ats: 'Candidaturas',
  ops: 'Centros',
  community: 'Comunidad',
  perks: 'Ventajas (Perks)',
  settings: 'Configuración',
};

export const RolePermissionsModal: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const { role, setRole } = useHnodos();

  if (!open) return null;

  return (
    <div className="backdrop backdrop-center" onClick={onClose}>
      <div className="modal" style={{ width: 'min(920px, 95vw)', maxHeight: '88vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <div>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <Shield size={18} color="#059669" /> Qué ve y puede hacer cada rol
            </h3>
            <div style={{ fontSize: '0.77rem', color: 'var(--text-muted)' }}>
              El menú lateral, los botones de alta y la edición de datos cambian en directo según el rol elegido.
            </div>
          </div>
          <button type="button" className="btn btn-sm" onClick={onClose} aria-label="Cerrar permisos"><X size={14} /></button>
        </div>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Rol</th>
                <th>Pantallas visibles</th>
                <th>Añadir / Editar</th>
                <th>Firma / Valida</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {ALL_ROLES.map((r) => {
                const cfg = ROLE_CONFIG[r];
                const isActive = role === r;
                return (
                  <tr key={r} style={{ background: isActive ? '#ecfdf5' : undefined }}>
                    <td>
                      <strong style={{ fontSize: '0.8rem' }}>{r}</strong>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', maxWidth: 220 }}>{cfg.shortSummary}</div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', maxWidth: 230 }}>
                        {cfg.allowedPages.map((p) => (
                          <span key={p} className="pill pill-slate" style={{ fontSize: '0.64rem' }}>{PAGE_NAMES[p]}</span>
                        ))}
                      </div>
                    </td>
                    <td style={{ fontSize: '0.75rem' }}>
                      {cfg.canCreate ? <span className="pill pill-ok">Añade y edita</span> : <span className="pill pill-slate">Solo consulta</span>}
                    </td>
                    <td style={{ fontSize: '0.74rem' }}>
                      <div style={{ display: 'grid', gap: 3 }}>
                        {cfg.canSignActas && <span className="pill pill-info" style={{ fontSize: '0.64rem', justifySelf: 'start' }}>Firma actas</span>}
                        {cfg.canValidateActas && <span className="pill pill-purple" style={{ fontSize: '0.64rem', justifySelf: 'start' }}>Valida actas</span>}
                        {!cfg.canSignActas && !cfg.canValidateActas && <span style={{ color: 'var(--text-muted)' }}>—</span>}
                      </div>
                    </td>
                    <td>
                      {isActive ? (
                        <span className="pill pill-ok"><CheckCircle2 size={11} /> Rol activo</span>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-dark btn-sm"
                          onClick={() => {
                            setRole(r);
                            onClose();
                          }}
                        >
                          Probar este rol
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
