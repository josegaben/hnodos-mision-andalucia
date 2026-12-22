import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileCheck2,
  FileEdit,
  FileSignature,
  FileText,
  FolderOpen,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { ActaItem, ActaLifecycleState, Center, ROLE_CONFIG, useHnodos } from '../context/HnodosContext';
import { CENTER_PALETTE, centerDotStyle, centerPillStyle } from '../utils/centerColors';
import { MilestoneTimeline } from '../components/TwentyFirstUI';

const LIFECYCLE: ActaLifecycleState[] = ['Planificada', 'Confirmada', 'Ejecutada', 'Validada', 'Cerrada'];
const CENTERS: Center[] = ['Agrotech', 'Logística', 'Videojuegos', 'Movilidad'];

interface DocRow {
  id: string;
  title: string;
  category: 'Acta / Informe' | 'Información Startup' | 'Expediente Mentor';
  entity: string;
  center: Center;
  date: string;
  status: string;
  ok: boolean;
  onPreview?: () => void;
}

export const ActasFirmaView: React.FC = () => {
  const {
    actas,
    startups,
    mentors,
    role,
    centerFilter,
    setCenterFilter,
    convocatoriaFilter,
    signActa,
    saveInAppActaForm,
    markPdfPreviewed,
    advanceActaLifecycle,
    addSubsanacion,
    notify,
  } = useHnodos();

  const [mainTab, setMainTab] = useState<'actas' | 'docs'>('actas');
  const [query, setQuery] = useState('');
  const [actaFilter, setActaFilter] = useState<'todas' | 'pendientes' | 'subsanacion'>('todas');
  const [docCatFilter, setDocCatFilter] = useState<'Todas' | DocRow['category']>('Todas');

  const [detailActaId, setDetailActaId] = useState<string | null>(null);
  const [formActa, setFormActa] = useState<ActaItem | null>(null);
  const [formAgreements, setFormAgreements] = useState('');
  const [formAnexo, setFormAnexo] = useState('');

  const [signing, setSigning] = useState<ActaItem | null>(null);
  const [isSub, setIsSub] = useState(true);
  const [justif, setJustif] = useState('');
  const [nifMode, setNifMode] = useState<'ok' | 'mismatch'>('ok');
  const [signErr, setSignErr] = useState<string | null>(null);

  const [subsActa, setSubsActa] = useState<ActaItem | null>(null);
  const [subsReason, setSubsReason] = useState('');
  const [pdfActa, setPdfActa] = useState<ActaItem | null>(null);
  const [gateErr, setGateErr] = useState<string | null>(null);

  const canValidate = ROLE_CONFIG[role].canValidateActas;
  const isMentor = role === 'Mentor / Formador';
  const myMentor = isMentor ? (mentors[0] ?? null) : null;
  const myMentorCenter = myMentor?.center ?? null;

  const baseScoped = useMemo(
    () =>
      actas.filter((a) => {
        if (isMentor) {
          if (myMentorCenter && a.center !== myMentorCenter) return false;
          if (a.kind !== 'Mentoría' && a.kind !== 'Formación') return false;
        }
        if (centerFilter !== 'Todos' && a.center !== centerFilter) return false;
        if (convocatoriaFilter !== 'Todas' && a.convocatoria !== convocatoriaFilter) return false;
        if (query.trim()) {
          const hay = `${a.id} ${a.title} ${a.startupName} ${a.kind} ${a.center}`.toLowerCase();
          if (!hay.includes(query.trim().toLowerCase())) return false;
        }
        return true;
      }),
    [actas, isMentor, myMentorCenter, centerFilter, convocatoriaFilter, query]
  );

  const scoped = baseScoped.filter((a) => {
    if (actaFilter === 'pendientes') return a.lifecycleState !== 'Validada' && a.lifecycleState !== 'Cerrada';
    if (actaFilter === 'subsanacion') return a.subsanaciones.length > 0;
    return true;
  });

  const detailActa = detailActaId ? actas.find((a) => a.id === detailActaId) ?? null : null;

  const allDocs = useMemo<DocRow[]>(() => {
    const mentorDocsOnly: DocRow[] = myMentor
      ? [
          {
            id: `${myMentor.id}-CV`,
            title: myMentor.cvFile,
            category: 'Expediente Mentor',
            entity: myMentor.name,
            center: myMentor.center,
            date: '2026',
            status: myMentor.validationStatus,
            ok: myMentor.validationStatus === 'Validado',
          },
          {
            id: `${myMentor.id}-ANX`,
            title: `${myMentor.titulacion} · ${myMentor.anexoValidacion}`,
            category: 'Expediente Mentor',
            entity: myMentor.name,
            center: myMentor.center,
            date: '2026',
            status: myMentor.validationStatus,
            ok: myMentor.validationStatus === 'Validado',
          },
        ]
      : [];

    if (isMentor) {
      return mentorDocsOnly.filter((doc) => {
        if (query.trim()) {
          const hay = `${doc.id} ${doc.title} ${doc.entity} ${doc.category} ${doc.center}`.toLowerCase();
          if (!hay.includes(query.trim().toLowerCase())) return false;
        }
        return true;
      });
    }

    const fromActas: DocRow[] = actas.map((a) => ({
      id: a.id,
      title: a.title,
      category: 'Acta / Informe',
      entity: a.startupName,
      center: a.center,
      date: a.createdAt,
      status: a.lifecycleState,
      ok: a.lifecycleState === 'Validada' || a.lifecycleState === 'Cerrada',
      onPreview: () => {
        markPdfPreviewed(a.id);
        setPdfActa(a);
      },
    }));

    const fromStartups: DocRow[] = startups.flatMap((s) => [
      {
        id: s.expediente,
        title: `Ficha de información · ${s.name} (CIF ${s.cif} · IRL ${s.irl}/9 · MRR ${s.mrr.toLocaleString('es-ES')} €)`,
        category: 'Información Startup' as const,
        entity: `${s.program} · ${s.convocatoria}`,
        center: s.center,
        date: s.incorporationDate,
        status: s.isAlumni ? 'Alumni' : s.docsSigned ? 'Activa · Verificada' : 'Activa',
        ok: s.docsSigned,
      },
      ...s.generatedDocs.map((d) => ({
        id: d.id,
        title: d.templateName,
        category: 'Información Startup' as const,
        entity: `${s.expediente} · ${s.name}`,
        center: s.center,
        date: d.createdAt,
        status: d.signed ? 'Firmado' : 'Borrador',
        ok: d.signed,
      })),
    ]);

    const fromMentors: DocRow[] = mentors.flatMap((m) => [
      {
        id: `${m.id}-CV`,
        title: m.cvFile,
        category: 'Expediente Mentor',
        entity: m.name,
        center: m.center,
        date: '2026',
        status: m.validationStatus,
        ok: m.validationStatus === 'Validado',
      },
      {
        id: `${m.id}-ANX`,
        title: `${m.titulacion} · ${m.anexoValidacion}`,
        category: 'Expediente Mentor',
        entity: m.name,
        center: m.center,
        date: '2026',
        status: m.validationStatus,
        ok: m.validationStatus === 'Validado',
      },
    ]);

    return [...fromActas, ...fromStartups, ...fromMentors].filter((doc) => {
      if (centerFilter !== 'Todos' && doc.center !== centerFilter) return false;
      if (docCatFilter !== 'Todas' && doc.category !== docCatFilter) return false;
      if (query.trim()) {
        const hay = `${doc.id} ${doc.title} ${doc.entity} ${doc.category} ${doc.center}`.toLowerCase();
        if (!hay.includes(query.trim().toLowerCase())) return false;
      }
      return true;
    });
  }, [actas, startups, mentors, isMentor, myMentor, centerFilter, docCatFilter, query, markPdfPreviewed]);

  return (
    <div style={{ display: 'grid', gap: '1.2rem' }}>
      {/* Cabecera editorial limpia */}
      <div style={{ display: 'grid', gap: '0.9rem', borderBottom: '1px solid #f0f0f2', paddingBottom: '1rem' }}>
        <div className="section-head" style={{ alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: '1.68rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 9 }}>
              <FileSignature size={22} color="#111111" /> {isMentor ? 'Mis Actas y Mi Documentación' : 'Actas y Documentación'}
            </h1>
            <p>
              {isMentor
                ? 'Firma electrónica de tus actas de mentoría y formación, y acceso a tu expediente de mentor.'
                : canValidate
                ? 'Repositorio completo de actas, acuerdos, evidencias de mentores y validación centralizada.'
                : 'Consulta de actas, anexos, documentación del centro y firma electrónica.'}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {canValidate && <span className="pill pill-info">Validación habilitada</span>}
            <span className="pill pill-ok"><ShieldCheck size={12} /> Firma electrónica activa</span>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'inline-flex', gap: 3, padding: 3, borderRadius: 9, background: '#f1f1f3' }}>
            <button
              type="button"
              onClick={() => setMainTab('actas')}
              style={{
                border: 'none',
                borderRadius: 7,
                padding: '0.3rem 0.72rem',
                fontSize: '0.77rem',
                fontWeight: 600,
                cursor: 'pointer',
                background: mainTab === 'actas' ? '#ffffff' : 'transparent',
                color: mainTab === 'actas' ? '#111111' : '#6e6e73',
                boxShadow: mainTab === 'actas' ? '0 1px 2px rgba(0,0,0,0.06)' : undefined,
              }}
            >
              {isMentor ? `Mis actas (${baseScoped.length})` : `Actas de actividad (${baseScoped.length})`}
            </button>
            <button
              type="button"
              onClick={() => setMainTab('docs')}
              style={{
                border: 'none',
                borderRadius: 7,
                padding: '0.3rem 0.72rem',
                fontSize: '0.77rem',
                fontWeight: 600,
                cursor: 'pointer',
                background: mainTab === 'docs' ? '#ffffff' : 'transparent',
                color: mainTab === 'docs' ? '#111111' : '#6e6e73',
                boxShadow: mainTab === 'docs' ? '0 1px 2px rgba(0,0,0,0.06)' : undefined,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
              }}
            >
              <FolderOpen size={13} /> {isMentor ? `Mi documentación (${allDocs.length})` : `Toda la documentación (${allDocs.length})`}
            </button>
          </div>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative' }}>
              <Search size={13} color="#78787d" style={{ position: 'absolute', left: 9, top: '50%', transform: 'translateY(-50%)' }} />
              <input
                className="input"
                style={{ paddingLeft: 28, width: 220, height: 32, fontSize: '0.76rem' }}
                placeholder="Buscar acta, startup o documento..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            {!isMentor && (
              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={`btn btn-sm ${centerFilter === 'Todos' ? 'btn-dark' : ''}`}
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
              </div>
            )}
          </div>
        </div>
      </div>

      {gateErr && (
        <div className="pill pill-ko" style={{ borderRadius: 10, padding: '0.65rem 0.9rem', whiteSpace: 'normal' }}>
          <AlertTriangle size={14} /> {gateErr}
        </div>
      )}

      {/* TAB 1: TABLA MAESTRA LIMPIA DE ACTAS */}
      {mainTab === 'actas' && (
        <div className="card" style={{ display: 'grid', gap: '0.85rem', padding: '0.9rem 1rem' }}>
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
            {([
              { id: 'todas', label: `Todas (${baseScoped.length})` },
              { id: 'pendientes', label: `Pendientes de validar (${baseScoped.filter((a) => a.lifecycleState !== 'Validada' && a.lifecycleState !== 'Cerrada').length})` },
              { id: 'subsanacion', label: `Con subsanación (${baseScoped.filter((a) => a.subsanaciones.length > 0).length})` },
            ] as const).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActaFilter(t.id)}
                style={{
                  border: 'none',
                  background: actaFilter === t.id ? '#f1f1f3' : 'transparent',
                  color: actaFilter === t.id ? '#111111' : '#6e6e73',
                  fontWeight: actaFilter === t.id ? 600 : 500,
                  fontSize: '0.76rem',
                  padding: '0.26rem 0.62rem',
                  borderRadius: 7,
                  cursor: 'pointer',
                }}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Código / Tipo</th>
                  <th>Actividad y Startup</th>
                  <th>Centro</th>
                  <th>Evidencias</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {scoped.map((a) => (
                  <tr
                    key={a.id}
                    onClick={() => setDetailActaId(a.id)}
                    style={{ cursor: 'pointer' }}
                  >
                    <td>
                      <div className="mono" style={{ fontWeight: 700, fontSize: '0.74rem' }}>{a.id}</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{a.kind} · {a.createdAt}</div>
                    </td>
                    <td>
                      <strong style={{ fontSize: '0.84rem', color: '#111111' }}>{a.title}</strong>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{a.startupName}</div>
                      {a.subsanaciones.length > 0 && (
                        <div style={{ fontSize: '0.7rem', color: 'var(--danger)', marginTop: 2 }}>
                          <AlertTriangle size={11} style={{ verticalAlign: 'middle' }} /> {a.subsanaciones[0].reason}
                        </div>
                      )}
                    </td>
                    <td>
                      <span className="pill" style={centerPillStyle(a.center)}>
                        <span style={centerDotStyle(a.center, 6)} /> {a.center}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                        <span className={`pill ${a.hasInAppForm ? 'pill-ok' : 'pill-warn'}`} style={{ fontSize: '0.62rem' }}>Form</span>
                        <span className={`pill ${a.hasPdfPreviewed ? 'pill-ok' : 'pill-slate'}`} style={{ fontSize: '0.62rem' }}>PDF</span>
                        <span className={`pill ${a.hasSignedEvidence ? 'pill-ok' : 'pill-warn'}`} style={{ fontSize: '0.62rem' }}>Firma</span>
                      </div>
                    </td>
                    <td>
                      <span className={`pill ${a.lifecycleState === 'Validada' || a.lifecycleState === 'Cerrada' ? 'pill-ok' : a.subsanaciones.length > 0 ? 'pill-ko' : 'pill-info'}`}>
                        {a.lifecycleState}
                      </span>
                    </td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                        <button type="button" className="btn btn-sm" onClick={() => setDetailActaId(a.id)}>
                          Detalle
                        </button>
                        {!a.hasSignedEvidence && (
                          <button type="button" className="btn btn-blue btn-sm" onClick={() => { setSigning(a); setSignErr(null); setJustif(''); setNifMode('ok'); }}>
                            Firmar
                          </button>
                        )}
                        {canValidate && a.lifecycleState !== 'Validada' && a.lifecycleState !== 'Cerrada' && (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => {
                              const res = advanceActaLifecycle(a.id, 'Validada');
                              setGateErr(res.ok ? null : (res.reason ?? 'Faltan evidencias obligatorias para validar.'));
                            }}
                          >
                            <CheckCircle2 size={12} /> Validar
                          </button>
                        )}
                        {canValidate && (
                          <button type="button" className="btn btn-sm" onClick={() => { setSubsActa(a); setSubsReason(''); }}>
                            Subsanar
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {scoped.length === 0 && (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '1.5rem' }}>
                      No hay actas con los filtros seleccionados.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: TODA LA DOCUMENTACIÓN DEL PROGRAMA */}
      {mainTab === 'docs' && (
        <div className="card" style={{ display: 'grid', gap: '0.85rem', padding: '0.9rem 1rem' }}>
          {!isMentor && (
            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
              {(['Todas', 'Acta / Informe', 'Información Startup', 'Expediente Mentor'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setDocCatFilter(cat)}
                  style={{
                    border: 'none',
                    background: docCatFilter === cat ? '#f1f1f3' : 'transparent',
                    color: docCatFilter === cat ? '#111111' : '#6e6e73',
                    fontWeight: docCatFilter === cat ? 600 : 500,
                    fontSize: '0.76rem',
                    padding: '0.26rem 0.62rem',
                    borderRadius: 7,
                    cursor: 'pointer',
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Documento</th>
                  <th>Categoría</th>
                  <th>Entidad / Persona</th>
                  <th>Centro</th>
                  <th>Estado</th>
                  <th>Acceso</th>
                </tr>
              </thead>
              <tbody>
                {allDocs.map((d) => (
                  <tr key={d.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                        <FileText size={14} color="#52525b" />
                        <div>
                          <strong style={{ fontSize: '0.82rem', color: '#111111' }}>{d.title}</strong>
                          <div className="mono" style={{ fontSize: '0.67rem', color: 'var(--text-muted)' }}>{d.id} · {d.date}</div>
                        </div>
                      </div>
                    </td>
                    <td><span className="pill pill-slate" style={{ fontSize: '0.67rem' }}>{d.category}</span></td>
                    <td style={{ fontSize: '0.79rem', color: '#3f3f46' }}>{d.entity}</td>
                    <td>
                      <span className="pill" style={centerPillStyle(d.center)}>
                        <span style={centerDotStyle(d.center, 6)} /> {d.center}
                      </span>
                    </td>
                    <td><span className={`pill ${d.ok ? 'pill-ok' : 'pill-warn'}`} style={{ fontSize: '0.66rem' }}>{d.status}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: 5 }}>
                        {d.onPreview ? (
                          <button type="button" className="btn btn-sm" onClick={d.onPreview}>
                            <FileCheck2 size={12} /> Ver PDF
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-sm"
                            onClick={() => notify(`Descargando "${d.title}"...`)}
                          >
                            <Download size={12} /> Descargar
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* DRAWER / MODAL DE DETALLE DEL ACTA */}
      {detailActa && (
        <div className="backdrop backdrop-center" onClick={() => setDetailActaId(null)}>
          <div
            className="modal"
            style={{ width: 'min(760px, 95vw)', maxHeight: '90vh', overflowY: 'auto', borderTop: `4px solid ${CENTER_PALETTE[detailActa.center].main}` }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
              <div>
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 6 }}>
                  <span className="pill pill-info">{detailActa.kind}</span>
                  <span className="pill pill-slate mono">{detailActa.id}</span>
                  <span className="pill" style={centerPillStyle(detailActa.center)}>
                    <span style={centerDotStyle(detailActa.center, 6)} /> {detailActa.center} · {detailActa.convocatoria}
                  </span>
                </div>
                <h3 style={{ fontSize: '1.18rem' }}>{detailActa.title}</h3>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>
                  {detailActa.startupName} · {detailActa.anexoSummary}
                </div>
              </div>
              <button type="button" className="btn btn-sm" onClick={() => setDetailActaId(null)} aria-label="Cerrar detalle"><X size={14} /></button>
            </div>

            {/* Stepper 5 estados */}
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', background: '#fafafa', border: '1px solid #ececef', padding: '0.6rem 0.75rem', borderRadius: 10 }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', marginRight: 4 }}>Estado:</span>
              {LIFECYCLE.map((st, idx) => {
                const curIdx = LIFECYCLE.indexOf(detailActa.lifecycleState);
                const active = st === detailActa.lifecycleState;
                const done = idx < curIdx;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      const res = advanceActaLifecycle(detailActa.id, st);
                      setGateErr(res.ok ? null : (res.reason ?? 'Bloqueado'));
                    }}
                    className={`btn btn-sm ${active ? 'btn-dark' : done ? 'btn-primary' : ''}`}
                    style={{ fontSize: '0.71rem', padding: '0.2rem 0.55rem' }}
                  >
                    {done && <CheckCircle2 size={11} />} {st}
                  </button>
                );
              })}
            </div>

            <div className="card-subtle" style={{ whiteSpace: 'pre-line', fontSize: '0.8rem', lineHeight: 1.5 }}>
              <strong>Acuerdos:</strong>{'\n'}{detailActa.agreements}
            </div>

            <MilestoneTimeline
              defaultOpen
              entries={[
                { id: `${detailActa.id}-1`, label: 'Registro de actividad', timestamp: 'Día 1', detail: `${detailActa.kind} · ${detailActa.startupName} (${detailActa.center})`, status: 'ok' },
                { id: `${detailActa.id}-2`, label: 'Formulario de acta + anexo', timestamp: detailActa.hasInAppForm ? 'Completado' : 'Pendiente', detail: detailActa.hasInAppForm ? detailActa.anexoSummary : 'Falta rellenar el formulario integrado.', status: detailActa.hasInAppForm ? 'ok' : 'warn' },
                { id: `${detailActa.id}-3`, label: 'Previsualización PDF obligatoria', timestamp: detailActa.hasPdfPreviewed ? 'Verificado' : 'Pendiente', detail: detailActa.hasPdfPreviewed ? 'Documento revisado antes de firma.' : 'Abre la vista previa PDF antes de validar.', status: detailActa.hasPdfPreviewed ? 'ok' : 'pending' },
                { id: `${detailActa.id}-4`, label: 'Firma electrónica (AutoFirma)', timestamp: detailActa.hasSignedEvidence ? 'Firmada' : 'En espera', detail: detailActa.hasSignedEvidence ? (detailActa.firmante ?? 'Firmante verificado') : 'Pendiente de firma CAdES/SHA512.', status: detailActa.hasSignedEvidence ? 'ok' : 'current' },
                { id: `${detailActa.id}-5`, label: detailActa.subsanaciones.length > 0 ? 'Subsanación solicitada' : 'Validación y cierre', timestamp: detailActa.lifecycleState === 'Validada' || detailActa.lifecycleState === 'Cerrada' ? 'Cerrada' : detailActa.subsanaciones.length > 0 ? 'Atención' : 'Próximo', detail: detailActa.subsanaciones.length > 0 ? detailActa.subsanaciones[0].reason : `Estado actual: ${detailActa.lifecycleState}`, status: detailActa.subsanaciones.length > 0 ? 'warn' : detailActa.lifecycleState === 'Validada' || detailActa.lifecycleState === 'Cerrada' ? 'ok' : 'pending' },
              ]}
            />

            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6, borderTop: '1px solid #f0f0f2', paddingTop: '0.75rem' }}>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-sm" onClick={() => { setFormActa(detailActa); setFormAgreements(detailActa.agreements); setFormAnexo(detailActa.anexoSummary); setGateErr(null); }}>
                  <FileEdit size={12} /> Rellenar Acta + Anexo
                </button>
                <button type="button" className="btn btn-sm" onClick={() => { markPdfPreviewed(detailActa.id); setPdfActa(detailActa); }}>
                  <FileCheck2 size={12} /> Previsualizar PDF
                </button>
                {!detailActa.hasSignedEvidence && (
                  <button type="button" className="btn btn-blue btn-sm" onClick={() => { setSigning(detailActa); setSignErr(null); setJustif(''); setNifMode('ok'); }}>
                    Firmar AutoFirma
                  </button>
                )}
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                {canValidate && (
                  <button type="button" className="btn btn-sm" onClick={() => { setSubsActa(detailActa); setSubsReason(''); }}>
                    Subsanar
                  </button>
                )}
                {canValidate && detailActa.lifecycleState !== 'Validada' && detailActa.lifecycleState !== 'Cerrada' && (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      const res = advanceActaLifecycle(detailActa.id, 'Validada');
                      setGateErr(res.ok ? null : (res.reason ?? 'Faltan evidencias obligatorias para validar.'));
                    }}
                  >
                    <CheckCircle2 size={12} /> Validar acta
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FORMULARIO INTEGRADO ACTA + ANEXO */}
      {formActa && (
        <div className="backdrop backdrop-center" onClick={() => setFormActa(null)}>
          <form
            className="modal"
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              saveInAppActaForm(formActa.id, formAgreements, formAnexo);
              setFormActa(null);
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3>Formulario integrado · {formActa.id}</h3>
              <button type="button" className="btn btn-sm" onClick={() => setFormActa(null)}><X size={14} /></button>
            </div>
            <label style={{ fontSize: '0.74rem', fontWeight: 700 }}>Acuerdos y resumen de la actividad *</label>
            <textarea className="textarea" required rows={4} value={formAgreements} onChange={(e) => setFormAgreements(e.target.value)} />
            <label style={{ fontSize: '0.74rem', fontWeight: 700 }}>Anexo integrado (asistencia, evidencias, conclusiones) *</label>
            <textarea className="textarea" required rows={2} value={formAnexo} onChange={(e) => setFormAnexo(e.target.value)} />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn" onClick={() => setFormActa(null)}>Cancelar</button>
              <button type="submit" className="btn btn-primary">Guardar Acta + Anexo</button>
            </div>
          </form>
        </div>
      )}

      {signing && (
        <div className="backdrop backdrop-center" onClick={() => setSigning(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="pill pill-info">AutoFirma v1.9.0 · CAdES SHA512</span>
              <button type="button" className="btn btn-sm" onClick={() => setSigning(null)}><X size={14} /></button>
            </div>
            <h3>Firmar documento · {signing.id}</h3>
            <label style={{ display: 'flex', gap: 6, fontSize: '0.82rem' }}>
              <input type="checkbox" checked={isSub} onChange={(e) => setIsSub(e.target.checked)} /> Firma por sustitución
            </label>
            <div className="card-subtle" style={{ display: 'grid', gap: 5, fontSize: '0.8rem' }}>
              <label><input type="radio" checked={nifMode === 'ok'} onChange={() => setNifMode('ok')} /> NIF coincide con usuario autenticado</label>
              <label><input type="radio" checked={nifMode === 'mismatch'} onChange={() => setNifMode('mismatch')} /> Simular discrepancia de NIF</label>
            </div>
            {isSub && <textarea className="textarea" rows={2} placeholder="Justificación obligatoria..." value={justif} onChange={(e) => setJustif(e.target.value)} />}
            {signErr && <div className="pill pill-ko">{signErr}</div>}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn" onClick={() => setSigning(null)}>Cancelar</button>
              <button type="button" className="btn btn-blue" onClick={() => {
                if (nifMode === 'mismatch') { setSignErr('Bloqueado: el NIF no coincide.'); return; }
                if (isSub && !justif.trim()) { setSignErr('Justificación obligatoria.'); return; }
                signActa(signing.id, role, isSub ? justif.trim() : 'Titular autorizado');
                setSigning(null);
                setGateErr(null);
              }}>Ejecutar firma</button>
            </div>
          </div>
        </div>
      )}

      {subsActa && (
        <div className="backdrop backdrop-center" onClick={() => setSubsActa(null)}>
          <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={(e) => { e.preventDefault(); if (!subsReason.trim()) return; addSubsanacion(subsActa.id, role, subsReason.trim()); setSubsActa(null); }}>
            <h3>Registrar subsanación · {subsActa.id}</h3>
            <textarea className="textarea" required rows={3} placeholder="Motivo visible para todos los perfiles..." value={subsReason} onChange={(e) => setSubsReason(e.target.value)} />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn" onClick={() => setSubsActa(null)}>Cancelar</button>
              <button type="submit" className="btn btn-danger">Enviar a subsanación</button>
            </div>
          </form>
        </div>
      )}

      {pdfActa && (
        <div className="backdrop backdrop-center" onClick={() => setPdfActa(null)}>
          <div className="modal" style={{ width: 'min(620px, 95vw)' }} onClick={(e) => e.stopPropagation()}>
            <div className="pdf-sheet" style={{ display: 'grid', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #0b101b', paddingBottom: 8 }}>
                <img src={`${import.meta.env.BASE_URL}brand/logo_mision_andalucia_color.png`} alt="Misión Andalucía" style={{ height: 28 }} />
                <span className="pill pill-ok">Previsualización verificada</span>
              </div>
              <h3>{pdfActa.title}</h3>
              <div style={{ fontSize: '0.79rem' }}><strong>Anexo:</strong> {pdfActa.anexoSummary}</div>
              <div className="card-subtle" style={{ whiteSpace: 'pre-line' }}>{pdfActa.agreements}</div>
              {pdfActa.pdfHash && <div className="mono" style={{ fontSize: '0.72rem', color: '#059669' }}>{pdfActa.firmante} · {pdfActa.pdfHash}</div>}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}><button type="button" className="btn btn-dark" onClick={() => setPdfActa(null)}>Cerrar</button></div>
          </div>
        </div>
      )}
    </div>
  );
};
