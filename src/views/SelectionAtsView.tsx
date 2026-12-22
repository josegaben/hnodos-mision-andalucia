import React, { useState } from 'react';
import { Award, CheckCircle2, Edit3, LayoutGrid, List, Plus, Star, UserPlus, X } from 'lucide-react';
import { ApplicantItem, Center, ROLE_CONFIG, useHnodos } from '../context/HnodosContext';
import { CENTER_PALETTE, centerDotStyle, centerPillStyle } from '../utils/centerColors';
import { ObsidianSegmentedControl } from '../components/ObsidianUI';

const STAGES: ApplicantItem['stage'][] = ['Recibida', 'Cribado', 'Evaluación Jurado', 'Entrevista', 'Admitida'];

const weightedScore = (s: ApplicantItem['scores']) =>
  Math.round(s.equipo * 0.3 + s.traccion * 0.25 + s.innovacion * 0.25 + s.impacto * 0.2);

export const SelectionAtsView: React.FC = () => {
  const { role, applicants, centerFilter, addApplicant, editApplicant, scoreApplicant, advanceApplicant, admitApplicant } = useHnodos();
  const [view, setView] = useState<'kanban' | 'table'>('kanban');
  const [selected, setSelected] = useState<ApplicantItem | null>(null);
  const [draftScores, setDraftScores] = useState<ApplicantItem['scores']>({ equipo: 80, traccion: 70, innovacion: 80, impacto: 85 });
  const [editing, setEditing] = useState<ApplicantItem | null>(null);
  const [edName, setEdName] = useState('');
  const [edCenter, setEdCenter] = useState<Center>('Agrotech');
  const [edCity, setEdCity] = useState('');
  const [edProgram, setEdProgram] = useState<ApplicantItem['program']>('Incubación');
  const [edSummary, setEdSummary] = useState('');

  const openEditApplicant = (app: ApplicantItem) => {
    setEditing(app);
    setEdName(app.name);
    setEdCenter(app.center);
    setEdCity(app.city);
    setEdProgram(app.program);
    setEdSummary(app.summary);
  };

  const [newOpen, setNewOpen] = useState(false);
  const [aName, setAName] = useState('');
  const [aCenter, setACenter] = useState<Center>('Agrotech');
  const [aCity, setACity] = useState('');
  const [aProgram, setAProgram] = useState<ApplicantItem['program']>('Incubación');
  const [aSummary, setASummary] = useState('');

  const filtered = centerFilter === 'Todos' ? applicants : applicants.filter((a) => a.center === centerFilter);

  const openScoreModal = (app: ApplicantItem) => {
    setSelected(app);
    setDraftScores(app.scores);
  };

  return (
    <div style={{ display: 'grid', gap: '1.1rem' }}>
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h2 style={{ fontSize: '1.22rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <UserPlus size={20} color="var(--accent)" /> Candidaturas y Selección de Startups
          </h2>
          <p style={{ margin: '0.2rem 0 0', fontSize: '0.81rem', color: 'var(--text-muted)' }}>
            Rúbrica ponderada (Equipo 30%, Tracción 25%, Innovación 25%, Impacto 20%) con admisión en 1 clic a expediente único.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          {ROLE_CONFIG[role].canCreate && (
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setNewOpen(true)}>
              <Plus size={13} /> Nueva Candidatura
            </button>
          )}
          <ObsidianSegmentedControl
            layoutId="ats-view-mode"
            value={view}
            onChange={setView}
            size="xs"
            options={[
              { id: 'kanban', label: 'Kanban', icon: <LayoutGrid size={12} /> },
              { id: 'table', label: 'Ranking Tabla', icon: <List size={12} /> },
            ]}
          />
        </div>
      </div>

      {view === 'kanban' ? (
        <div className="kanban-grid">
          {STAGES.map((stage, sIdx) => {
            const items = filtered.filter((a) => a.stage === stage);
            return (
              <div key={stage} className="kanban-col">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.76rem', fontWeight: 700, padding: '0 0.2rem' }}>
                  <span>{stage}</span>
                  <span className="pill pill-info">{items.length}</span>
                </div>
                {items.map((app) => {
                  const score = weightedScore(app.scores);
                  return (
                    <div key={app.id} className="kanban-card" style={{ borderLeft: `4px solid ${CENTER_PALETTE[app.center].main}` }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 4 }}>
                        <strong style={{ fontSize: '0.84rem' }}>{app.name}</strong>
                        <span className={`pill ${score >= 85 ? 'pill-ok' : score >= 75 ? 'pill-info' : 'pill-warn'}`}>
                          <Star size={10} /> {score}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                        <span className="pill" style={{ ...centerPillStyle(app.center), fontSize: '0.66rem', padding: '0.08rem 0.45rem' }}>
                          <span style={centerDotStyle(app.center, 6)} /> {app.center}
                        </span>
                        <span>{app.city} · {app.program}</span>
                      </div>
                      <p style={{ margin: 0, fontSize: '0.73rem', color: '#334155', lineHeight: 1.38 }}>{app.summary}</p>
                      <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap', marginTop: 2 }}>
                        <button type="button" className="btn btn-sm" style={{ flex: 1, justifyContent: 'center' }} onClick={() => openScoreModal(app)}>
                          Evaluar jurado
                        </button>
                        {ROLE_CONFIG[role].canCreate && (
                          <button type="button" className="btn btn-sm" onClick={() => openEditApplicant(app)} aria-label={`Editar ${app.name}`}>
                            <Edit3 size={12} />
                          </button>
                        )}
                        {stage !== 'Admitida' && sIdx < STAGES.length - 2 && (
                          <button type="button" className="btn btn-dark btn-sm" onClick={() => advanceApplicant(app.id, STAGES[sIdx + 1])}>
                            →
                          </button>
                        )}
                      </div>
                      {stage !== 'Admitida' ? (
                        <button type="button" className="btn btn-primary btn-sm" style={{ justifyContent: 'center' }} onClick={() => admitApplicant(app.id)}>
                          <Award size={12} /> Admitir en Cohorte
                        </button>
                      ) : (
                        <span className="pill pill-ok" style={{ justifyContent: 'center' }}><CheckCircle2 size={11} /> Expediente creado</span>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card table-wrap">
          <table className="table">
            <thead>
              <tr><th>Candidatura</th><th>Centro / Ciudad</th><th>Etapa</th><th>Equipo</th><th>Tracción</th><th>Innov.</th><th>Impacto</th><th>Nota final</th><th>Acción</th></tr>
            </thead>
            <tbody>
              {[...filtered].sort((a, b) => weightedScore(b.scores) - weightedScore(a.scores)).map((app) => (
                <tr key={app.id}>
                  <td><strong>{app.name}</strong><div style={{ fontSize: '0.71rem', color: 'var(--text-muted)' }}>{app.program}</div></td>
                  <td>
                    <span className="pill" style={{ ...centerPillStyle(app.center), fontSize: '0.7rem' }}>
                      <span style={centerDotStyle(app.center, 6)} /> {app.center}
                    </span>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 2 }}>{app.city}</div>
                  </td>
                  <td><span className="pill pill-info">{app.stage}</span></td>
                  <td>{app.scores.equipo}</td>
                  <td>{app.scores.traccion}</td>
                  <td>{app.scores.innovacion}</td>
                  <td>{app.scores.impacto}</td>
                  <td><strong>{weightedScore(app.scores)} / 100</strong></td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.35rem' }}>
                      <button type="button" className="btn btn-sm" onClick={() => openScoreModal(app)}>Rúbrica</button>
                      {ROLE_CONFIG[role].canCreate && (
                        <button type="button" className="btn btn-sm" onClick={() => openEditApplicant(app)}>Editar</button>
                      )}
                      {app.stage !== 'Admitida' && (
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => admitApplicant(app.id)}>Admitir</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {newOpen && (
        <div className="backdrop backdrop-center" onClick={() => setNewOpen(false)}>
          <form
            className="modal"
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              if (!aName.trim()) return;
              addApplicant({ name: aName, center: aCenter, city: aCity, program: aProgram, summary: aSummary });
              setAName(''); setACity(''); setASummary('');
              setNewOpen(false);
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3>Nueva candidatura</h3>
              <button type="button" className="btn btn-sm" onClick={() => setNewOpen(false)}><X size={14} /></button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <input className="input" placeholder="Nombre del proyecto *" value={aName} onChange={(e) => setAName(e.target.value)} required />
              <select className="select" value={aCenter} onChange={(e) => setACenter(e.target.value as Center)}>
                <option>Agrotech</option><option>Logística</option><option>Videojuegos</option><option>Movilidad</option>
              </select>
              <input className="input" placeholder="Ciudad / Provincia" value={aCity} onChange={(e) => setACity(e.target.value)} />
              <select className="select" value={aProgram} onChange={(e) => setAProgram(e.target.value as ApplicantItem['program'])}>
                <option>Incubación</option><option>Aceleración</option><option>Alto Rendimiento</option>
              </select>
            </div>
            <textarea className="textarea" rows={3} placeholder="Resumen del proyecto..." value={aSummary} onChange={(e) => setASummary(e.target.value)} />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn" onClick={() => setNewOpen(false)}>Cancelar</button>
              <button type="submit" className="btn btn-primary">Guardar candidatura</button>
            </div>
          </form>
        </div>
      )}

      {editing && (
        <div className="backdrop backdrop-center" onClick={() => setEditing(null)}>
          <form
            className="modal"
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              if (!edName.trim()) return;
              editApplicant(editing.id, {
                name: edName.trim(),
                center: edCenter,
                city: edCity.trim() || 'Andalucía',
                program: edProgram,
                summary: edSummary.trim(),
              });
              setEditing(null);
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3>Editar candidatura · {editing.name}</h3>
              <button type="button" className="btn btn-sm" onClick={() => setEditing(null)}><X size={14} /></button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <input className="input" required placeholder="Nombre proyecto *" value={edName} onChange={(e) => setEdName(e.target.value)} />
              <select className="select" value={edCenter} onChange={(e) => setEdCenter(e.target.value as Center)}>
                <option>Agrotech</option><option>Logística</option><option>Videojuegos</option><option>Movilidad</option>
              </select>
              <input className="input" placeholder="Ciudad" value={edCity} onChange={(e) => setEdCity(e.target.value)} />
              <select className="select" value={edProgram} onChange={(e) => setEdProgram(e.target.value as ApplicantItem['program'])}>
                <option>Incubación</option><option>Aceleración</option><option>Alto Rendimiento</option>
              </select>
            </div>
            <textarea className="textarea" rows={3} placeholder="Resumen de propuesta" value={edSummary} onChange={(e) => setEdSummary(e.target.value)} />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn" onClick={() => setEditing(null)}>Cancelar</button>
              <button type="submit" className="btn btn-primary">Guardar cambios</button>
            </div>
          </form>
        </div>
      )}

      {selected && (
        <div className="backdrop backdrop-center" onClick={() => setSelected(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span className="pill pill-info">{selected.center} · {selected.program}</span>
                <h3 style={{ marginTop: 6 }}>Rúbrica de Jurado · {selected.name}</h3>
              </div>
              <button type="button" className="btn btn-sm" onClick={() => setSelected(null)}><X size={14} /></button>
            </div>
            {([
              { key: 'equipo', label: 'Equipo fundador (30%)' },
              { key: 'traccion', label: 'Tracción y validación (25%)' },
              { key: 'innovacion', label: 'Innovación y tecnología (25%)' },
              { key: 'impacto', label: 'Impacto en Andalucía (20%)' },
            ] as const).map((c) => (
              <div key={c.key} style={{ display: 'grid', gap: 4 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 600 }}>
                  <span>{c.label}</span>
                  <span className="tabular">{draftScores[c.key]} / 100</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={draftScores[c.key]}
                  onChange={(e) => setDraftScores({ ...draftScores, [c.key]: Number(e.target.value) })}
                />
              </div>
            ))}
            <div className="card-subtle" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 600 }}>Puntuación ponderada final</span>
              <span className="pill pill-ok" style={{ fontSize: '0.88rem' }}>{weightedScore(draftScores)} / 100</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
              <button type="button" className="btn" onClick={() => setSelected(null)}>Cancelar</button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  scoreApplicant(selected.id, draftScores);
                  setSelected(null);
                }}
              >
                Guardar evaluación
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
