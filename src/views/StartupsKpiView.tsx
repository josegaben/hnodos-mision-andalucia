import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRightLeft,
  CheckCircle2,
  Download,
  Edit3,
  FileSignature,
  GraduationCap,
  LayoutGrid,
  List,
  Plus,
  Rocket,
  Send,
  TrendingUp,
  X,
} from 'lucide-react';
import { MiniSparkline } from '../components/Charts';
import { Center, ConvocatoriaOpt, ROLE_CONFIG, StartupItem, useHnodos } from '../context/HnodosContext';
import { downloadCsv } from '../utils/exportCsv';
import { CENTER_PALETTE, centerDotStyle, centerPillStyle } from '../utils/centerColors';
import { ObsidianAvatar, ObsidianSegmentedControl } from '../components/ObsidianUI';
import { RadialMetricCard } from '../components/TwentyFirstUI';

const MiniBar: React.FC<{ label: string; done: number; req: number; color: string }> = ({ label, done, req, color }) => {
  const pct = Math.min(100, Math.round((done / Math.max(1, req)) * 100));
  const left = Math.max(0, req - done);
  return (
    <div style={{ display: 'grid', gap: 4, fontSize: '0.76rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <strong>{label}</strong>
        <span className="tabular" style={{ color: 'var(--text-muted)' }}>
          Lleva <strong style={{ color: 'var(--text)' }}>{done}/{req}</strong> · le queda(n) <strong>{left}</strong>
        </span>
      </div>
      <div style={{ height: 6, background: '#e9e9ec', borderRadius: 999, overflow: 'hidden' }}>
        <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: 999, transition: 'width 280ms cubic-bezier(0.22, 1, 0.36, 1)' }} />
      </div>
    </div>
  );
};

export const StartupsKpiView: React.FC = () => {
  const {
    role,
    startups,
    mentors,
    convocatorias,
    centerFilter,
    setCenterFilter,
    convocatoriaFilter,
    createStartup,
    updateStartup,
    editStartupSelf,
    promoteToAlumni,
    submitKpiCheckin,
    deriveStartup,
    exportStartupToPimApi,
    signGeneratedDoc,
    notify,
  } = useHnodos();

  const perms = ROLE_CONFIG[role];
  const isStartupRole = role === 'Integrante de Startup';
  const scoped = isStartupRole
    ? startups.slice(0, 1)
    : startups.filter(
        (s) =>
          (centerFilter === 'Todos' || s.center === centerFilter) &&
          (convocatoriaFilter === 'Todas' || s.convocatoria === convocatoriaFilter)
      );
  const [selectedId, setSelectedId] = useState(scoped[0]?.id ?? startups[0]?.id ?? 'ST-01');
  const active = isStartupRole ? startups[0] : (startups.find((s) => s.id === selectedId) ?? scoped[0] ?? startups[0]);

  const [editOpen, setEditOpen] = useState(false);
  const [eName, setEName] = useState('');
  const [eCif, setECif] = useState('');
  const [eCenter, setECenter] = useState<Center>('Agrotech');
  const [eProgram, setEProgram] = useState<StartupItem['program']>('Aceleración');
  const [eConv, setEConv] = useState<Exclude<ConvocatoriaOpt, 'Todas'>>('2026 · 2ª (Activa)');
  const [eDate, setEDate] = useState('');
  const [eMentor, setEMentor] = useState('');
  const [eIrl, setEIrl] = useState(5);
  const [eMrr, setEMrr] = useState(0);
  const [eJobs, setEJobs] = useState(0);
  const [eErr, setEErr] = useState<string | null>(null);
  const [selfOpen, setSelfOpen] = useState(false);
  const [sName, setSName] = useState('');
  const [sMrr, setSMrr] = useState(0);
  const [sJobs, setSJobs] = useState(0);
  const [sRunway, setSRunway] = useState(12);
  const [sNewFounder, setSNewFounder] = useState('');
  const [sNewRole, setSNewRole] = useState('Co-founder');

  const openSelfEdit = () => {
    setSName(active.name);
    setSMrr(active.mrr);
    setSJobs(active.jobs);
    setSRunway(active.kpiHistory[active.kpiHistory.length - 1]?.runwayMonths ?? 12);
    setSNewFounder('');
    setSNewRole('Co-founder');
    setSelfOpen(true);
  };

  const openEditModal = () => {
    setEName(active.name);
    setECif(active.cif);
    setECenter(active.center);
    setEProgram(active.program);
    setEConv(active.convocatoria);
    setEDate(active.incorporationDate);
    setEMentor(active.mentor);
    setEIrl(active.irl);
    setEMrr(active.mrr);
    setEJobs(active.jobs);
    setEErr(null);
    setEditOpen(true);
  };

  const [tab, setTab] = useState<'resumen' | 'kpi' | 'docs'>('resumen');
  const [listMode, setListMode] = useState<'tabla' | 'centro'>('tabla');
  const ALL_CENTERS: Center[] = ['Agrotech', 'Logística', 'Videojuegos', 'Movilidad'];
  const [month, setMonth] = useState('Ene');
  const [mrr, setMrr] = useState(active.mrr + 2500);
  const [users, setUsers] = useState(110);
  const [jobs, setJobs] = useState(active.jobs + 1);
  const [runway, setRunway] = useState(10);

  // Modal nueva startup (Centro primero -> Programa obligatorio -> Fundadores -> CIF único -> DNI si firma/cobra)
  const [createOpen, setCreateOpen] = useState(false);
  const [cCenter, setCCenter] = useState<Center>('Movilidad');
  const [cProgram, setCProgram] = useState<StartupItem['program'] | ''>('Aceleración');
  const [cConv, setCConv] = useState<Exclude<ConvocatoriaOpt, 'Todas'>>('2027 · 3ª (Nueva)');
  const [cName, setCName] = useState('');
  const [cCif, setCCif] = useState('');
  const [cIncDate, setCIncDate] = useState('21/12/2026');
  const [cFounder, setCFounder] = useState('');
  const [cFounderRole, setCFounderRole] = useState('CEO');
  const [cSigns, setCSigns] = useState(true);
  const [cDni, setCDni] = useState('');
  const [createErr, setCreateErr] = useState<string | null>(null);

  const [deriveOpen, setDeriveOpen] = useState(false);
  const [deriveDest, setDeriveDest] = useState<'Aceleración' | 'Alto Rendimiento' | 'Inversión (PIM)' | 'Innovación Abierta'>('Aceleración');
  const [deriveAccion, setDeriveAccion] = useState<'Añadir a programa' | 'Derivar'>('Añadir a programa');
  const [deriveMotivo, setDeriveMotivo] = useState('');

  const exportJustification = () => {
    downloadCsv(
      `paquete_justificacion_${convocatoriaFilter === 'Todas' ? 'todas' : convocatoriaFilter.slice(0, 4)}.csv`,
      ['Expediente', 'CIF', 'Startup', 'Convocatoria', 'Centro', 'Programa', 'Fecha Adhesión', 'Fundadores', 'Mentorías', 'Formaciones', 'Eventos', 'Alumni', 'IRL', 'En PIM'],
      scoped.map((s) => [
        s.expediente,
        s.cif,
        s.name,
        s.convocatoria,
        s.center,
        s.program,
        s.incorporationDate,
        s.founders.map((f) => `${f.name} (${f.role})`).join(' | '),
        `${s.minimums.mentoriasDone}/${s.minimums.mentoriasReq}`,
        `${s.minimums.formacionesDone}/${s.minimums.formacionesReq}`,
        `${s.minimums.eventosDone}/${s.minimums.eventosReq}`,
        s.isAlumni ? 'Sí' : 'No',
        s.irl,
        s.exportedToPim ? 'Sí' : 'No',
      ])
    );
    notify('Paquete de justificación filtrado descargado en CSV (listo para cuadro de mando).');
  };

  return (
    <div style={{ display: 'grid', gap: '1.1rem' }}>
      <div className="card" style={{ display: 'grid', gap: '0.85rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.55rem' }}>
          <div>
            <h2 style={{ fontSize: '1.22rem', display: 'flex', alignItems: 'center', gap: 7 }}>
              <Rocket size={20} color="var(--accent)" /> Startups y Seguimiento
            </h2>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Directorio de startups, seguimiento de objetivos y documentación.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {!perms.canEditStartups && !isStartupRole && (
              <span className="pill pill-slate">Modo consulta ({role})</span>
            )}
            {!isStartupRole && (
              <button type="button" className="btn btn-sm" onClick={exportJustification}>
                <Download size={13} /> Paquete Justificación (CSV)
              </button>
            )}
            {perms.canCreate && (
              <button type="button" className="btn btn-primary btn-sm" onClick={() => { setCreateOpen(true); setCreateErr(null); }}>
                <Plus size={13} /> Nueva Startup
              </button>
            )}
          </div>
        </div>

        {!isStartupRole && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, paddingTop: 4, borderTop: '1px solid #f0f0f2' }}>
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', alignItems: 'center' }}>
              <button
                type="button"
                className={`btn btn-sm ${centerFilter === 'Todos' ? 'btn-dark' : ''}`}
                onClick={() => setCenterFilter('Todos')}
              >
                Todos ({startups.length})
              </button>
              {ALL_CENTERS.map((c) => {
                const count = startups.filter((s) => s.center === c).length;
                return (
                  <button
                    key={c}
                    type="button"
                    className="btn btn-sm"
                    style={centerFilter === c ? centerPillStyle(c) : undefined}
                    onClick={() => setCenterFilter(c)}
                  >
                    <span style={centerDotStyle(c, 6)} /> {c} ({count})
                  </button>
                );
              })}
            </div>
            <div style={{ display: 'inline-flex', gap: 2, padding: 3, borderRadius: 8, background: '#f1f1f3' }}>
              <button
                type="button"
                onClick={() => setListMode('tabla')}
                style={{
                  border: 'none',
                  borderRadius: 6,
                  padding: '0.24rem 0.56rem',
                  fontSize: '0.74rem',
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  cursor: 'pointer',
                  background: listMode === 'tabla' ? '#ffffff' : 'transparent',
                  color: listMode === 'tabla' ? '#111111' : '#6e6e73',
                }}
              >
                <List size={12} /> Tabla
              </button>
              <button
                type="button"
                onClick={() => setListMode('centro')}
                style={{
                  border: 'none',
                  borderRadius: 6,
                  padding: '0.24rem 0.56rem',
                  fontSize: '0.74rem',
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  cursor: 'pointer',
                  background: listMode === 'centro' ? '#ffffff' : 'transparent',
                  color: listMode === 'centro' ? '#111111' : '#6e6e73',
                }}
              >
                <LayoutGrid size={12} /> Por centro
              </button>
            </div>
          </div>
        )}

        {!isStartupRole && listMode === 'centro' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '0.85rem' }}>
            {ALL_CENTERS.filter((c) => centerFilter === 'Todos' || centerFilter === c).map((c) => {
              const items = scoped.filter((s) => s.center === c);
              const tok = CENTER_PALETTE[c];
              return (
                <div
                  key={c}
                  style={{
                    border: '1px solid #e5e5e7',
                    borderTop: `3px solid ${tok.main}`,
                    borderRadius: 12,
                    padding: '0.8rem',
                    display: 'grid',
                    gap: 8,
                    background: '#fafafa',
                    alignContent: 'start',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: '0.86rem', color: '#111111' }}>
                      <span style={centerDotStyle(c, 8)} /> {c}
                    </span>
                    <span className="mono" style={{ fontSize: '0.72rem', color: '#6e6e73' }}>{items.length}</span>
                  </div>
                  {items.length === 0 ? (
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Sin startups en esta convocatoria.</div>
                  ) : (
                    items.map((st) => {
                      const mPct = Math.min(100, Math.round((st.minimums.mentoriasDone / Math.max(1, st.minimums.mentoriasReq)) * 100));
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => { setSelectedId(st.id); setMrr(st.mrr + 2000); setJobs(st.jobs + 1); }}
                          style={{
                            textAlign: 'left',
                            background: active.id === st.id ? tok.soft : '#ffffff',
                            border: active.id === st.id ? `1.5px solid ${tok.main}` : '1px solid #e5e5e7',
                            borderRadius: 9,
                            padding: '0.6rem 0.7rem',
                            display: 'grid',
                            gap: 5,
                            cursor: 'pointer',
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                            <strong style={{ fontSize: '0.82rem', color: '#111111' }}>{st.name}</strong>
                            <span className="mono" style={{ fontSize: '0.65rem', color: '#6e6e73' }}>IRL {st.irl}</span>
                          </div>
                          <div style={{ fontSize: '0.7rem', color: '#6e6e73' }}>{st.program} · Mentor: {st.mentor}</div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', color: '#3f3f46' }}>
                            <span>Mentorías {st.minimums.mentoriasDone}/{st.minimums.mentoriasReq}</span>
                            <strong>{mPct}%</strong>
                          </div>
                          <div style={{ height: 4, borderRadius: 999, background: '#ececef', overflow: 'hidden' }}>
                            <div style={{ width: `${mPct}%`, height: '100%', background: tok.main }} />
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              );
            })}
          </div>
        )}

        {!isStartupRole && listMode === 'tabla' && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>Expediente / CIF</th><th>Startup</th><th>Centro / Conv.</th><th>Tendencia MRR</th><th>Mentorías</th><th>Estado</th><th>PIM API</th></tr>
            </thead>
            <tbody>
              {scoped.map((st) => {
                const behind = !st.isAlumni && st.minimums.mentoriasDone < st.minimums.mentoriasReq * 0.6;
                const mPct = Math.min(100, Math.round((st.minimums.mentoriasDone / Math.max(1, st.minimums.mentoriasReq)) * 100));
                const kpiSeries = st.kpiHistory.length >= 2 ? st.kpiHistory.map((k) => k.mrr) : [Math.max(0, st.mrr * 0.7), st.mrr];
                const firstMrr = kpiSeries[0] || 1;
                const lastMrr = kpiSeries[kpiSeries.length - 1] || 0;
                const growthPct = firstMrr > 0 ? Math.round(((lastMrr - firstMrr) / firstMrr) * 100) : 0;
                return (
                  <tr
                    key={st.id}
                    onClick={() => { setSelectedId(st.id); setMrr(st.mrr + 2000); setJobs(st.jobs + 1); }}
                    style={{ cursor: 'pointer', background: active.id === st.id ? 'var(--surface-tile)' : undefined }}
                  >
                    <td><div className="mono" style={{ fontWeight: 600, fontSize: '0.75rem' }}>{st.expediente}</div><div className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>{st.cif}</div></td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                        <ObsidianAvatar name={st.name} center={st.center} size={30} />
                        <div><strong>{st.name}</strong><div style={{ fontSize: '0.71rem', color: 'var(--text-muted)' }}>{st.program} · Mentor: {st.mentor}</div></div>
                      </div>
                    </td>
                    <td>
                      <span className="pill" style={{ ...centerPillStyle(st.center), fontSize: '0.69rem' }}>
                        <span style={centerDotStyle(st.center, 6)} /> {st.center}
                      </span>
                      <div style={{ fontSize: '0.69rem', color: 'var(--text-muted)', marginTop: 2 }}>{st.convocatoria}</div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <MiniSparkline values={kpiSeries} color={CENTER_PALETTE[st.center].main} width={68} height={24} />
                        <span className={`pill ${growthPct >= 0 ? 'pill-ok' : 'pill-ko'}`} style={{ fontSize: '0.64rem', padding: '0.08rem 0.38rem' }}>
                          {growthPct >= 0 ? `+${growthPct}%` : `${growthPct}%`}
                        </span>
                      </div>
                    </td>
                    <td style={{ minWidth: 112 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', marginBottom: 3 }}>
                        <strong>{st.minimums.mentoriasDone}/{st.minimums.mentoriasReq}</strong>
                        <span className="mono" style={{ fontSize: '0.66rem', color: 'var(--text-soft)' }}>{mPct}%</span>
                      </div>
                      <div style={{ height: 4, borderRadius: 999, background: '#e9e9ec', overflow: 'hidden' }}>
                        <div style={{ width: `${mPct}%`, height: '100%', background: CENTER_PALETTE[st.center].main }} />
                      </div>
                    </td>
                    <td>
                      {st.isAlumni ? <span className="pill pill-purple">Alumni</span> : behind ? <span className="pill pill-ko">Retraso</span> : <span className="pill pill-ok">{st.health}</span>}
                    </td>
                    <td onClick={(e) => e.stopPropagation()}>
                      {st.exportedToPim ? (
                        <span className="pill pill-ok"><CheckCircle2 size={11} /> En PIM</span>
                      ) : (
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => exportStartupToPimApi(st.id)}>
                          <Send size={11} /> Pasar a PIM
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        )}
      </div>

      {/* FICHA ÚNICA */}
      <div className="card" style={{ display: 'grid', gap: '0.9rem', borderTop: `3px solid ${CENTER_PALETTE[active.center].main}` }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <ObsidianAvatar name={active.name} center={active.center} size={42} />
            <div>
              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                <span className="pill" style={centerPillStyle(active.center)}><span style={centerDotStyle(active.center, 6)} /> {active.center}</span>
                <span className="pill pill-info mono">{active.expediente}</span>
                <span className="pill pill-slate mono">CIF {active.cif}</span>
                <span className="pill pill-slate">{active.program}</span>
                <span className="pill pill-slate">{active.convocatoria}</span>
                {Array.from(new Set(active.derivaciones.map((d) => d.destino))).map((dest) => (
                  <span key={dest} className="pill pill-ok" style={{ fontSize: '0.67rem' }}>+ {dest}</span>
                ))}
                {active.isAlumni && <span className="pill pill-purple"><GraduationCap size={11} /> Red Alumni</span>}
              </div>
              <h3 style={{ fontSize: '1.22rem', marginTop: 5 }}>{active.name}</h3>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            {perms.canEditStartups && (
              <button type="button" className="btn btn-primary btn-sm" onClick={openEditModal}>
                <Edit3 size={13} /> Editar datos
              </button>
            )}
            {isStartupRole && (
              <button type="button" className="btn btn-primary btn-sm" onClick={openSelfEdit}>
                <Edit3 size={13} /> Editar mis datos
              </button>
            )}
            {perms.canEditStartups && !active.isAlumni && (
              <button type="button" className="btn btn-sm" onClick={() => promoteToAlumni(active.id)}>
                <GraduationCap size={13} /> Pasar a Alumni
              </button>
            )}
            {perms.canEditStartups && (
              <button type="button" className="btn btn-sm" onClick={() => setDeriveOpen(true)}><ArrowRightLeft size={13} /> Añadir / Derivar</button>
            )}
            <ObsidianSegmentedControl
              layoutId="startup-detail-tabs"
              value={tab}
              onChange={setTab}
              size="xs"
              options={[
                { id: 'resumen', label: 'Resumen & Mínimos' },
                { id: 'kpi', label: 'KPIs & Salud' },
                { id: 'docs', label: `Docs & Firma (${active.generatedDocs.length})` },
              ]}
            />
          </div>
        </div>

        {tab === 'resumen' && (
          <div style={{ display: 'grid', gap: '0.9rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.7rem' }}>
              <RadialMetricCard
                label="Mínimos globales"
                valueText={`${active.minimums.mentoriasDone + active.minimums.formacionesDone + active.minimums.eventosDone}/${active.minimums.mentoriasReq + active.minimums.formacionesReq + active.minimums.eventosReq}`}
                subtitle="Mentorías, form. y eventos"
                pct={Math.round(
                  ((active.minimums.mentoriasDone + active.minimums.formacionesDone + active.minimums.eventosDone) /
                    Math.max(1, active.minimums.mentoriasReq + active.minimums.formacionesReq + active.minimums.eventosReq)) *
                    100
                )}
                color={CENTER_PALETTE[active.center].main}
              />
              <RadialMetricCard
                label="Madurez inversora (IRL)"
                valueText={`IRL ${active.irl}/9`}
                subtitle={active.irl >= 7 ? 'Listo para ronda' : 'En consolidación'}
                pct={Math.round((active.irl / 9) * 100)}
                color={CENTER_PALETTE.Logística.main}
              />
              <RadialMetricCard
                label="Runway estimado"
                valueText={`${active.kpiHistory[active.kpiHistory.length - 1]?.runwayMonths ?? 12} meses`}
                subtitle={`MRR ${active.mrr.toLocaleString('es-ES')} € · ${active.jobs} emp.`}
                pct={Math.min(100, Math.round(((active.kpiHistory[active.kpiHistory.length - 1]?.runwayMonths ?? 12) / 18) * 100))}
                color={CENTER_PALETTE.Movilidad.main}
              />
            </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.15fr 1fr', gap: '1rem' }}>
            <div className="card-subtle" style={{ display: 'grid', gap: '0.75rem' }}>
              <strong style={{ fontSize: '0.9rem' }}>Progreso frente a mínimos del programa ({active.program})</strong>
              <MiniBar label="Mentorías 1:1" done={active.minimums.mentoriasDone} req={active.minimums.mentoriasReq} color={CENTER_PALETTE.Agrotech.main} />
              <MiniBar label="Formaciones" done={active.minimums.formacionesDone} req={active.minimums.formacionesReq} color={CENTER_PALETTE.Logística.main} />
              <MiniBar label="Eventos" done={active.minimums.eventosDone} req={active.minimums.eventosReq} color={CENTER_PALETTE.Movilidad.main} />
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: '0.78rem', paddingTop: 4 }}>
                <strong>Fecha incorporación (= firma adhesión):</strong> {active.incorporationDate}
              </div>
            </div>

            <div className="card-subtle" style={{ display: 'grid', gap: '0.55rem', alignContent: 'start' }}>
              <strong style={{ fontSize: '0.9rem' }}>Fundadores y personas reales vinculadas</strong>
              {active.founders.map((f, idx) => (
                <div key={idx} style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 8, padding: '0.5rem 0.7rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.79rem' }}>
                  <div>
                    <strong>{f.name}</strong> · {f.role}
                    <div style={{ fontSize: '0.71rem', color: 'var(--text-muted)' }}>
                      {f.signsOrBills ? `DNI obligatorio (firma/cobra): ${f.dni || 'Pendiente'}` : 'DNI opcional (no firma ni cobra)'}
                    </div>
                  </div>
                  <span className={`pill ${f.signsOrBills ? 'pill-info' : 'pill-slate'}`}>{f.signsOrBills ? 'Firmante' : 'Equipo'}</span>
                </div>
              ))}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 90px', gap: 8, marginTop: 4 }}>
                <select className="select" value={active.program} onChange={(e) => updateStartup(active.id, { program: e.target.value as StartupItem['program'] })}>
                  <option>Incubación</option><option>Aceleración</option><option>Alto Rendimiento</option>
                </select>
                <input className="input" type="number" min={1} max={9} value={active.irl} onChange={(e) => updateStartup(active.id, { irl: Math.min(9, Math.max(1, Number(e.target.value) || 1)) })} title="Nivel IRL" />
              </div>
            </div>
          </div>
          </div>
        )}

        {tab === 'kpi' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 1fr', gap: '1rem' }}>
            <div className="card-subtle" style={{ display: 'grid', gap: '0.65rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: '0.88rem' }}><TrendingUp size={14} color="#10b981" style={{ verticalAlign: 'middle' }} /> Evolución MRR</strong>
                <MiniSparkline values={active.kpiHistory.map((k) => k.mrr)} color="#10b981" width={140} height={34} />
              </div>
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Mes</th><th>MRR</th><th>Usuarios</th><th>Empleos</th><th>Runway</th></tr></thead>
                  <tbody>
                    {active.kpiHistory.map((k, i) => (
                      <tr key={i}><td><strong>{k.month}</strong></td><td>{k.mrr.toLocaleString('es-ES')} €</td><td>{k.users}</td><td>{k.jobs}</td><td><span className={`pill ${k.runwayMonths < 4 ? 'pill-ko' : k.runwayMonths < 7 ? 'pill-warn' : 'pill-ok'}`}>{k.runwayMonths} m</span></td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <form className="card-subtle" style={{ display: 'grid', gap: 8, alignContent: 'start' }} onSubmit={(e) => { e.preventDefault(); submitKpiCheckin(active.id, { month, mrr, users, jobs, runwayMonths: runway }); }}>
              <strong style={{ fontSize: '0.88rem' }}>Check-in KPI rápido</strong>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                <input className="input" value={month} onChange={(e) => setMonth(e.target.value)} placeholder="Mes" />
                <input className="input" type="number" value={mrr} onChange={(e) => setMrr(Number(e.target.value))} placeholder="MRR €" />
                <input className="input" type="number" value={users} onChange={(e) => setUsers(Number(e.target.value))} placeholder="Usuarios" />
                <input className="input" type="number" value={jobs} onChange={(e) => setJobs(Number(e.target.value))} placeholder="Empleos" />
                <input className="input" style={{ gridColumn: '1 / -1' }} type="number" value={runway} onChange={(e) => setRunway(Number(e.target.value))} placeholder="Runway meses" />
              </div>
              <button type="submit" className="btn btn-primary">Guardar Check-in</button>
            </form>
          </div>
        )}

        {tab === 'docs' && (
          <div style={{ display: 'grid', gap: 8 }}>
            {active.generatedDocs.length === 0 ? (
              <div className="card-subtle" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Sin documentos extra aún: toda la información básica vive en esta ficha única.</div>
            ) : (
              active.generatedDocs.map((gd) => (
                <div key={gd.id} className="card-subtle" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                  <div><strong>{gd.templateName}</strong><div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{gd.createdAt} · {gd.preview}</div></div>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <span className={`pill ${gd.signed ? 'pill-ok' : 'pill-info'}`}>{gd.signed ? 'Firmado AutoFirma' : 'Borrador'}</span>
                    {!gd.signed && <button type="button" className="btn btn-blue btn-sm" onClick={() => signGeneratedDoc(active.id, gd.id)}><FileSignature size={12} /> Firmar</button>}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* MODAL ALTA STARTUP — REGLAS NACHO MARTÍN */}
      {createOpen && (
        <div className="backdrop backdrop-center" onClick={() => setCreateOpen(false)}>
          <form
            className="modal"
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              const res = createStartup({
                center: cCenter,
                program: (cProgram || 'Aceleración') as StartupItem['program'],
                convocatoria: cConv,
                name: cName,
                cif: cCif,
                incorporationDate: cIncDate,
                founderName: cFounder,
                founderRole: cFounderRole,
                founderDni: cDni,
                signsOrBills: cSigns,
              });
              if (!res.ok) {
                setCreateErr(res.reason ?? 'Error al crear.');
                return;
              }
              setCName('');
              setCCif('');
              setCFounder('');
              setCDni('');
              setCreateOpen(false);
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3>Alta rápida (Ficha Única anti-duplicados)</h3>
              <button type="button" className="btn btn-sm" onClick={() => setCreateOpen(false)}><X size={14} /></button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <div>
                <label style={{ fontSize: '0.72rem', fontWeight: 700 }}>1. Centro primero *</label>
                <select className="select" value={cCenter} onChange={(e) => setCCenter(e.target.value as Center)}>
                  <option>Agrotech</option><option>Logística</option><option>Videojuegos</option><option>Movilidad</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: '0.72rem', fontWeight: 700 }}>2. Programa obligatorio *</label>
                <select className="select" required value={cProgram} onChange={(e) => setCProgram(e.target.value as StartupItem['program'])}>
                  <option value="">Selecciona programa...</option>
                  <option value="Incubación">Incubación</option>
                  <option value="Aceleración">Aceleración</option>
                  <option value="Alto Rendimiento">Alto Rendimiento</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: '0.72rem', fontWeight: 700 }}>Convocatoria configurable *</label>
                <select className="select" value={cConv} onChange={(e) => setCConv(e.target.value as Exclude<ConvocatoriaOpt, 'Todas'>)}>
                  {convocatorias.map((cv) => <option key={cv}>{cv}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: '0.72rem', fontWeight: 700 }}>Fecha adhesión (= incorporación) *</label>
                <input className="input" required value={cIncDate} onChange={(e) => setCIncDate(e.target.value)} />
              </div>
              <input className="input" required placeholder="Nombre startup *" value={cName} onChange={(e) => setCName(e.target.value)} />
              <input className="input mono" required placeholder="CIF único (ej. B12345678) *" value={cCif} onChange={(e) => setCCif(e.target.value)} />
            </div>
            <div className="card-subtle" style={{ display: 'grid', gap: 6 }}>
              <strong style={{ fontSize: '0.79rem' }}>Fundador obligatorio</strong>
              <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 0.8fr', gap: 6 }}>
                <input className="input" required placeholder="Nombre y apellidos *" value={cFounder} onChange={(e) => setCFounder(e.target.value)} />
                <input className="input" placeholder="Rol (CEO...)" value={cFounderRole} onChange={(e) => setCFounderRole(e.target.value)} />
              </div>
              <label style={{ display: 'flex', gap: 6, fontSize: '0.78rem' }}>
                <input type="checkbox" checked={cSigns} onChange={(e) => setCSigns(e.target.checked)} />
                Firma o cobra (exige DNI obligatorio; si no, queda opcional)
              </label>
              <input className="input mono" placeholder={cSigns ? 'DNI obligatorio *' : 'DNI (opcional)'} value={cDni} onChange={(e) => setCDni(e.target.value)} />
            </div>
            {createErr && <div className="pill pill-ko" style={{ borderRadius: 8, padding: '0.45rem 0.7rem', whiteSpace: 'normal' }}><AlertTriangle size={13} /> {createErr}</div>}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn" onClick={() => setCreateOpen(false)}>Cancelar</button>
              <button type="submit" className="btn btn-primary">Crear Ficha Única</button>
            </div>
          </form>
        </div>
      )}

      {editOpen && (
        <div className="backdrop backdrop-center" onClick={() => setEditOpen(false)}>
          <form
            className="modal"
            style={{ width: 'min(580px, 95vw)' }}
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              const res = updateStartup(active.id, {
                name: eName.trim(),
                cif: eCif,
                center: eCenter,
                program: eProgram,
                convocatoria: eConv,
                incorporationDate: eDate,
                mentor: eMentor,
                irl: eIrl,
                mrr: eMrr,
                jobs: eJobs,
              });
              if (!res.ok) { setEErr(res.reason ?? 'Revisa los datos.'); return; }
              setEditOpen(false);
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3>Editar ficha única · {active.expediente}</h3>
              <button type="button" className="btn btn-sm" onClick={() => setEditOpen(false)} aria-label="Cerrar edición"><X size={14} /></button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <label style={{ display: 'grid', gap: 3, fontSize: '0.73rem', fontWeight: 700 }}>
                Nombre
                <input className="input" aria-label="Editar nombre startup" value={eName} onChange={(e) => setEName(e.target.value)} required />
              </label>
              <label style={{ display: 'grid', gap: 3, fontSize: '0.73rem', fontWeight: 700 }}>
                CIF único
                <input className="input mono" value={eCif} onChange={(e) => setECif(e.target.value)} required />
              </label>
              <label style={{ display: 'grid', gap: 3, fontSize: '0.73rem', fontWeight: 700 }}>
                Centro
                <select className="select" value={eCenter} onChange={(e) => setECenter(e.target.value as Center)}>
                  <option>Agrotech</option><option>Logística</option><option>Videojuegos</option><option>Movilidad</option>
                </select>
              </label>
              <label style={{ display: 'grid', gap: 3, fontSize: '0.73rem', fontWeight: 700 }}>
                Programa
                <select className="select" value={eProgram} onChange={(e) => setEProgram(e.target.value as StartupItem['program'])}>
                  <option>Incubación</option><option>Aceleración</option><option>Alto Rendimiento</option>
                </select>
              </label>
              <label style={{ display: 'grid', gap: 3, fontSize: '0.73rem', fontWeight: 700 }}>
                Convocatoria
                <select className="select" value={eConv} onChange={(e) => setEConv(e.target.value as Exclude<ConvocatoriaOpt, 'Todas'>)}>
                  {convocatorias.map((cv) => <option key={cv}>{cv}</option>)}
                </select>
              </label>
              <label style={{ display: 'grid', gap: 3, fontSize: '0.73rem', fontWeight: 700 }}>
                Fecha adhesión
                <input className="input" value={eDate} onChange={(e) => setEDate(e.target.value)} />
              </label>
              <label style={{ display: 'grid', gap: 3, fontSize: '0.73rem', fontWeight: 700 }}>
                Mentor principal
                <select className="select" value={eMentor} onChange={(e) => setEMentor(e.target.value)}>
                  <option value="Sin asignar">Sin asignar</option>
                  {mentors.map((m) => <option key={m.id} value={m.name}>{m.name}</option>)}
                </select>
              </label>
              <label style={{ display: 'grid', gap: 3, fontSize: '0.73rem', fontWeight: 700 }}>
                IRL (1–9)
                <input className="input tabular" type="number" min={1} max={9} value={eIrl} onChange={(e) => setEIrl(Number(e.target.value))} />
              </label>
              <label style={{ display: 'grid', gap: 3, fontSize: '0.73rem', fontWeight: 700 }}>
                MRR (€)
                <input className="input tabular" type="number" min={0} step={1} value={eMrr} onChange={(e) => setEMrr(Number(e.target.value))} />
              </label>
              <label style={{ display: 'grid', gap: 3, fontSize: '0.73rem', fontWeight: 700 }}>
                Empleos
                <input className="input tabular" type="number" min={0} value={eJobs} onChange={(e) => setEJobs(Number(e.target.value))} />
              </label>
            </div>
            {eErr && <div className="pill pill-ko" style={{ borderRadius: 8, padding: '0.45rem 0.7rem', whiteSpace: 'normal' }}><AlertTriangle size={13} /> {eErr}</div>}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn" onClick={() => setEditOpen(false)}>Cancelar</button>
              <button type="submit" className="btn btn-primary">Guardar cambios</button>
            </div>
          </form>
        </div>
      )}

      {selfOpen && (
        <div className="backdrop backdrop-center" onClick={() => setSelfOpen(false)}>
          <form
            className="modal"
            style={{ width: 'min(520px, 95vw)' }}
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              const nextFounders = sNewFounder.trim()
                ? [...active.founders, { name: sNewFounder.trim(), role: sNewRole.trim() || 'Equipo', signsOrBills: false }]
                : active.founders;
              editStartupSelf(active.id, {
                name: sName.trim() || active.name,
                mrr: sMrr,
                jobs: sJobs,
                runwayMonths: sRunway,
                founders: nextFounders,
              });
              setSelfOpen(false);
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3>Editar mis datos · {active.expediente}</h3>
              <button type="button" className="btn btn-sm" onClick={() => setSelfOpen(false)} aria-label="Cerrar"><X size={14} /></button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <label style={{ display: 'grid', gap: 3, fontSize: '0.73rem', fontWeight: 700, gridColumn: '1 / -1' }}>
                Nombre comercial
                <input className="input" value={sName} onChange={(e) => setSName(e.target.value)} required />
              </label>
              <label style={{ display: 'grid', gap: 3, fontSize: '0.73rem', fontWeight: 700 }}>
                MRR actual (€)
                <input className="input tabular" type="number" min={0} step={1} value={sMrr} onChange={(e) => setSMrr(Number(e.target.value))} />
              </label>
              <label style={{ display: 'grid', gap: 3, fontSize: '0.73rem', fontWeight: 700 }}>
                Empleos actuales
                <input className="input tabular" type="number" min={0} step={1} value={sJobs} onChange={(e) => setSJobs(Number(e.target.value))} />
              </label>
              <label style={{ display: 'grid', gap: 3, fontSize: '0.73rem', fontWeight: 700, gridColumn: '1 / -1' }}>
                Runway estimado (meses)
                <input className="input tabular" type="number" min={0} step={1} value={sRunway} onChange={(e) => setSRunway(Number(e.target.value))} />
              </label>
            </div>
            <div className="card-subtle" style={{ display: 'grid', gap: 6 }}>
              <strong style={{ fontSize: '0.78rem' }}>Añadir integrante al equipo (opcional)</strong>
              <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 0.8fr', gap: 6 }}>
                <input className="input" placeholder="Nombre y apellidos" value={sNewFounder} onChange={(e) => setSNewFounder(e.target.value)} />
                <input className="input" placeholder="Rol (CTO, COO...)" value={sNewRole} onChange={(e) => setSNewRole(e.target.value)} />
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn" onClick={() => setSelfOpen(false)}>Cancelar</button>
              <button type="submit" className="btn btn-primary">Guardar mis datos</button>
            </div>
          </form>
        </div>
      )}

      {deriveOpen && (
        <div className="backdrop backdrop-center" onClick={() => setDeriveOpen(false)}>
          <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={(e) => { e.preventDefault(); if (!deriveMotivo.trim()) return; deriveStartup(active.id, deriveDest, deriveMotivo.trim(), deriveAccion); setDeriveMotivo(''); setDeriveOpen(false); }}>
            <h3>Añadir a programa o derivar · {active.name}</h3>
            <label style={{ display: 'grid', gap: 4, fontSize: '0.74rem', fontWeight: 600 }}>
              Acción
              <div style={{ display: 'flex', gap: 6 }}>
                {(['Añadir a programa', 'Derivar'] as const).map((ac) => (
                  <button
                    key={ac}
                    type="button"
                    className={`btn btn-sm ${deriveAccion === ac ? 'btn-dark' : ''}`}
                    onClick={() => setDeriveAccion(ac)}
                  >
                    {ac}
                  </button>
                ))}
              </div>
            </label>
            <label style={{ display: 'grid', gap: 4, fontSize: '0.74rem', fontWeight: 600 }}>
              Programa / destino
              <select className="select" value={deriveDest} onChange={(e) => setDeriveDest(e.target.value as 'Aceleración' | 'Alto Rendimiento' | 'Inversión (PIM)' | 'Innovación Abierta')}>
                <option value="Aceleración">Programa de Aceleración</option>
                <option value="Alto Rendimiento">Alto Rendimiento</option>
                <option value="Inversión (PIM)">Inversión (PIM) — vía API REST</option>
                <option value="Innovación Abierta">Innovación Abierta</option>
              </select>
            </label>
            <label style={{ display: 'grid', gap: 4, fontSize: '0.74rem', fontWeight: 600 }}>
              Motivo / notas
              <textarea className="textarea" rows={3} required placeholder="Indica el motivo o alcance..." value={deriveMotivo} onChange={(e) => setDeriveMotivo(e.target.value)} />
            </label>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn" onClick={() => setDeriveOpen(false)}>Cancelar</button>
              <button type="submit" className="btn btn-primary">{deriveAccion === 'Derivar' ? 'Confirmar derivación' : 'Añadir al programa'}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
