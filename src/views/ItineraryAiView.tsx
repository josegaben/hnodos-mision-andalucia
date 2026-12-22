import React, { useEffect, useState } from 'react';
import { Bot, CheckCircle2, Plus, Sparkles, Target, Trophy } from 'lucide-react';
import { ProgressRing } from '../components/Charts';
import { ObsidianSegmentedControl } from '../components/ObsidianUI';
import { useHnodos } from '../context/HnodosContext';

interface PitchEvalResult {
  total: number;
  axes: { label: string; score: number }[];
  questions: { q: string; tip: string }[];
}

export const ItineraryAiView: React.FC = () => {
  const { startups, deliverables, centerFilter, saveCanvas, runAiMentorCopilot, approveDeliverable, okrs, updateOkrProgress, addOkr } = useHnodos();
  const scopedStartups = centerFilter === 'Todos' ? startups : startups.filter((s) => s.center === centerFilter);
  const [tab, setTab] = useState<'itinerary' | 'okrs'>('itinerary');
  const [startupId, setStartupId] = useState(scopedStartups[0]?.id ?? startups[0]?.id ?? 'ST-01');
  const activeStartup = startups.find((s) => s.id === startupId) ?? startups[0];
  const stDelivs = deliverables.filter((d) => d.startupId === activeStartup.id).sort((a, b) => a.order - b.order);
  const [selectedOrder, setSelectedOrder] = useState(1);
  const activeDeliv = stDelivs.find((d) => d.order === selectedOrder) ?? stDelivs[0];

  const [canvasDraft, setCanvasDraft] = useState(activeDeliv.canvas);
  useEffect(() => {
    setCanvasDraft(activeDeliv.canvas);
  }, [activeDeliv.id]);

  // OKRs state
  const stOkrs = okrs.filter((o) => o.startupId === activeStartup.id);
  const avgOkr = stOkrs.length ? Math.round(stOkrs.reduce((a, o) => a + o.progressPct, 0) / stOkrs.length) : 0;
  const [newObj, setNewObj] = useState('');
  const [newKr, setNewKr] = useState('');
  const [newOwner, setNewOwner] = useState('');

  // Pitch Demo Day Simulator
  const [pitchText, setPitchText] = useState(
    `${activeStartup.name} ayuda a organizaciones del sector ${activeStartup.center} a eliminar ineficiencias operativas mediante IA aplicada. Facturamos ${activeStartup.mrr.toLocaleString('es-ES')} € MRR y buscamos escalar a 3 nuevos mercados en los próximos 12 meses.`
  );
  const [pitchResult, setPitchResult] = useState<PitchEvalResult | null>(null);

  useEffect(() => {
    setPitchText(
      `${activeStartup.name} ayuda a organizaciones del sector ${activeStartup.center} a eliminar ineficiencias operativas mediante IA aplicada. Facturamos ${activeStartup.mrr.toLocaleString('es-ES')} € MRR y buscamos escalar a 3 nuevos mercados en los próximos 12 meses.`
    );
    setPitchResult(null);
  }, [activeStartup.id, activeStartup.name, activeStartup.center, activeStartup.mrr]);

  const evaluatePitch = () => {
    const hasNumbers = /\d/.test(pitchText);
    const hasAsk = /ronda|escal|busc|objetiv|€|meses/i.test(pitchText);
    const hasTech = /ia|algoritm|plataforma|sensor|robót|automat|saas/i.test(pitchText);
    const clarity = pitchText.length >= 90 ? 84 : 62;
    const traction = hasNumbers && activeStartup.mrr > 0 ? 88 : hasNumbers ? 70 : 54;
    const moat = hasTech ? 80 : 61;
    const ask = hasAsk ? 82 : 58;
    const total = Math.round((clarity + traction + moat + ask) / 4);
    setPitchResult({
      total,
      axes: [
        { label: 'Claridad del problema', score: clarity },
        { label: 'Tracción y métricas', score: traction },
        { label: 'Foso tecnológico', score: moat },
        { label: 'Ask y ambición', score: ask },
      ],
      questions: [
        { q: '¿Cuál es el coste de adquisición actual y en cuántos meses se recupera?', tip: 'Responde con un rango real de piloto y explica cómo baja con alianzas del nodo.' },
        { q: '¿Qué impide que un competidor incumbente replique esta funcionalidad en 6 meses?', tip: 'Subraya datos propietarios, integraciones desplegadas o ventaja regulatoria.' },
        { q: '¿Qué hitos exactos desbloqueará el siguiente tramo de financiación?', tip: 'Conecta dinero → meses de runway → objetivo de MRR o clientes.' },
      ],
    });
  };

  const approvedCount = stDelivs.filter((d) => d.status === 'Aprobado').length;
  const pct = Math.round((approvedCount / Math.max(1, stDelivs.length)) * 100);

  return (
    <div style={{ display: 'grid', gap: '1.1rem' }}>
      <div className="card" style={{ display: 'grid', gap: '0.75rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.85rem' }}>
          <div>
            <h2 style={{ fontSize: '1.22rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <Bot size={20} color="var(--accent)" /> Itinerario Guiado, OKRs & Pitch Coach IA
            </h2>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.81rem', color: 'var(--text-muted)' }}>
              Ruta paso a paso de 6 módulos con Canvas IA, seguimiento de OKRs trimestrales y simulador de jurado para Demo Day.
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <select className="select" style={{ width: 220 }} value={activeStartup.id} onChange={(e) => setStartupId(e.target.value)}>
              {startups.map((s) => (
                <option key={s.id} value={s.id}>{s.expediente} · {s.name}</option>
              ))}
            </select>
            <ProgressRing value={tab === 'itinerary' ? pct : avgOkr} size={58} stroke={6} color="#10b981" />
          </div>
        </div>

        <ObsidianSegmentedControl
          layoutId="itinerary-tabs"
          value={tab}
          onChange={setTab}
          size="xs"
          options={[
            { id: 'itinerary', label: 'Itinerario & Canvas IA (6 módulos)', icon: <Bot size={12} /> },
            { id: 'okrs', label: 'OKRs & Simulador Pitch', icon: <Target size={12} /> },
          ]}
        />
      </div>

      {tab === 'itinerary' ? (
        <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '1rem', alignItems: 'start' }}>
          <div className="card" style={{ display: 'grid', gap: '0.4rem', padding: '0.85rem' }}>
            <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', padding: '0 0.35rem 0.25rem' }}>
              Módulos ({approvedCount}/{stDelivs.length} aprobados)
            </div>
            {stDelivs.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedOrder(m.order)}
                style={{
                  border: activeDeliv.id === m.id ? '1.5px solid #10b981' : '1px solid var(--border)',
                  background: activeDeliv.id === m.id ? '#ecfdf5' : '#fff',
                  borderRadius: 10,
                  padding: '0.65rem 0.75rem',
                  textAlign: 'left',
                  cursor: 'pointer',
                  display: 'grid',
                  gap: 4,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                  <strong style={{ fontSize: '0.78rem' }}>{m.order}. {m.module}</strong>
                </div>
                <span className={`pill ${m.status === 'Aprobado' ? 'pill-ok' : m.status === 'Entregado' ? 'pill-info' : 'pill-warn'}`} style={{ justifySelf: 'start' }}>
                  {m.status}
                </span>
              </button>
            ))}
          </div>

          <div style={{ display: 'grid', gap: '1rem' }}>
            <div className="card" style={{ display: 'grid', gap: '0.85rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem', flexWrap: 'wrap' }}>
                <div>
                  <span className="pill pill-info">Módulo {activeDeliv.order} · {activeStartup.name}</span>
                  <h3 style={{ fontSize: '1.15rem', marginTop: 6 }}>{activeDeliv.module}</h3>
                  <p style={{ margin: '0.2rem 0 0', fontSize: '0.81rem', color: 'var(--text-muted)' }}>{activeDeliv.objective}</p>
                </div>
                <span className={`pill ${activeDeliv.status === 'Aprobado' ? 'pill-ok' : activeDeliv.status === 'Entregado' ? 'pill-info' : 'pill-warn'}`}>
                  {activeDeliv.status}
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                {([
                  { key: 'problema', label: '1. Problema cuantificado' },
                  { key: 'propuesta', label: '2. Propuesta de valor' },
                  { key: 'cliente', label: '3. Cliente / segmento objetivo' },
                  { key: 'metrica', label: '4. Métrica clave / ROI' },
                ] as const).map((field) => (
                  <div key={field.key} className="card-subtle" style={{ display: 'grid', gap: 5 }}>
                    <label style={{ fontSize: '0.73rem', fontWeight: 700, color: '#334155' }}>{field.label}</label>
                    <textarea
                      className="textarea"
                      rows={3}
                      placeholder="Redacta evidencia verificable..."
                      value={canvasDraft[field.key]}
                      onChange={(e) => setCanvasDraft({ ...canvasDraft, [field.key]: e.target.value })}
                    />
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-sm" onClick={() => saveCanvas(activeDeliv.id, canvasDraft, false)}>
                    Guardar borrador
                  </button>
                  <button type="button" className="btn btn-dark btn-sm" onClick={() => saveCanvas(activeDeliv.id, canvasDraft, true)}>
                    Enviar a revisión
                  </button>
                  {activeDeliv.status !== 'Aprobado' && (
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => approveDeliverable(activeDeliv.id)}>
                      <CheckCircle2 size={13} /> Aprobar módulo
                    </button>
                  )}
                </div>
                <button type="button" className="btn btn-blue btn-sm" onClick={() => runAiMentorCopilot(activeDeliv.id)}>
                  <Sparkles size={13} /> Analizar con Mentor IA
                </button>
              </div>
            </div>

            {activeDeliv.aiFeedback && (
              <div className="card" style={{ background: 'linear-gradient(135deg, #0b101b 0%, #172554 100%)', color: '#e2e8f0', display: 'grid', gap: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.4rem' }}>
                  <strong style={{ color: '#fff', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Sparkles size={15} color="#38bdf8" /> Diagnóstico Copiloto Mentor IA
                  </strong>
                  <span className="pill" style={{ background: 'rgba(56,189,248,0.2)', color: '#7dd3fc' }}>
                    {activeDeliv.aiFeedback.maturity}
                  </span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', fontSize: '0.8rem' }}>
                  <div style={{ background: 'rgba(255,255,255,0.06)', padding: '0.7rem', borderRadius: 10 }}>
                    <strong style={{ color: '#6ee7b7' }}>Fortalezas detectadas</strong>
                    <p style={{ margin: '0.25rem 0 0' }}>{activeDeliv.aiFeedback.strengths}</p>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.06)', padding: '0.7rem', borderRadius: 10 }}>
                    <strong style={{ color: '#fcd34d' }}>Riesgos / brechas</strong>
                    <p style={{ margin: '0.25rem 0 0' }}>{activeDeliv.aiFeedback.risks}</p>
                  </div>
                </div>
                <div style={{ fontSize: '0.79rem' }}>
                  <strong style={{ color: '#fff' }}>Preguntas sugeridas para la sesión 1:1 con mentor:</strong>
                  <ul style={{ margin: '0.3rem 0 0 1.1rem', padding: 0 }}>
                    {activeDeliv.aiFeedback.questionsForMentor.map((q) => <li key={q}>{q}</li>)}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', alignItems: 'start' }}>
          {/* OKRs trimestrales */}
          <div className="card" style={{ display: 'grid', gap: '0.8rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: '0.98rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Target size={16} color="#059669" /> OKRs Trimestrales · {activeStartup.name}
              </strong>
              <span className="pill pill-ok tabular">{avgOkr}% medio</span>
            </div>

            {stOkrs.map((o) => (
              <div key={o.id} className="card-subtle" style={{ display: 'grid', gap: 6 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <strong style={{ fontSize: '0.84rem' }}>{o.objective}</strong>
                  <span className="pill pill-info tabular">{o.progressPct}%</span>
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                  KR: {o.keyResult} · {o.quarter} · {o.owner}
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={o.progressPct}
                  onChange={(e) => updateOkrProgress(o.id, Number(e.target.value))}
                  style={{ width: '100%' }}
                />
              </div>
            ))}

            <form
              className="card-subtle"
              style={{ display: 'grid', gap: 6 }}
              onSubmit={(e) => {
                e.preventDefault();
                if (!newObj.trim() || !newKr.trim()) return;
                addOkr(activeStartup.id, newObj, newKr, newOwner);
                setNewObj('');
                setNewKr('');
                setNewOwner('');
              }}
            >
              <strong style={{ fontSize: '0.79rem' }}>Añadir nuevo OKR</strong>
              <input className="input" placeholder="Objetivo (ej. Escalar pilotos comerciales)" value={newObj} onChange={(e) => setNewObj(e.target.value)} required />
              <input className="input" placeholder="Resultado clave medible (KR)" value={newKr} onChange={(e) => setNewKr(e.target.value)} required />
              <div style={{ display: 'flex', gap: 6 }}>
                <input className="input" placeholder="Responsable" value={newOwner} onChange={(e) => setNewOwner(e.target.value)} />
                <button type="submit" className="btn btn-primary btn-sm"><Plus size={12} /> Añadir</button>
              </div>
            </form>
          </div>

          {/* Simulador Pitch Demo Day */}
          <div className="card" style={{ display: 'grid', gap: '0.8rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: '0.98rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Trophy size={16} color="#d97706" /> Simulador de Jurado Demo Day (Pitch Coach IA)
              </strong>
              <span className="pill pill-purple">60 segundos</span>
            </div>
            <p style={{ margin: 0, fontSize: '0.79rem', color: 'var(--text-muted)' }}>
              Ensaya el pitch de <strong>{activeStartup.name}</strong> y recibe puntuación en 4 ejes junto a las 3 preguntas más duras del jurado.
            </p>
            <textarea
              className="textarea"
              rows={5}
              aria-label="Texto del pitch Demo Day"
              value={pitchText}
              onChange={(e) => setPitchText(e.target.value)}
            />
            <button type="button" className="btn btn-blue" onClick={evaluatePitch}>
              <Sparkles size={14} /> Evaluar Pitch con Jurado IA
            </button>

            {pitchResult && (
              <div className="card-subtle" style={{ display: 'grid', gap: '0.7rem', borderLeft: '4px solid #0284c7' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>Veredicto estimado del jurado</strong>
                  <span className="pill pill-ok tabular" style={{ fontSize: '0.82rem' }}>{pitchResult.total} / 100</span>
                </div>
                {pitchResult.axes.map((ax) => (
                  <div key={ax.label} style={{ fontSize: '0.76rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                      <span>{ax.label}</span>
                      <strong className="tabular">{ax.score}%</strong>
                    </div>
                    <div style={{ height: 7, borderRadius: 999, background: '#e2e8f0', overflow: 'hidden' }}>
                      <div style={{ width: `${ax.score}%`, height: '100%', background: ax.score >= 80 ? '#059669' : '#0284c7' }} />
                    </div>
                  </div>
                ))}
                <div style={{ display: 'grid', gap: 5, fontSize: '0.76rem' }}>
                  <strong>3 preguntas difíciles del jurado:</strong>
                  {pitchResult.questions.map((item, i) => (
                    <div key={i} style={{ background: '#fff', padding: '0.45rem 0.6rem', borderRadius: 8, border: '1px solid var(--border)' }}>
                      <div><strong>{i + 1}. {item.q}</strong></div>
                      <div style={{ color: '#059669', marginTop: 2 }}>Tip: {item.tip}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
