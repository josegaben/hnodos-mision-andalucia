import React, { useMemo, useState } from 'react';
import { Copy, Printer, Send, Sparkles, X } from 'lucide-react';
import { ENCARGO_BUDGET_EUR, HgnPage, useHnodos } from '../context/HnodosContext';
import { openPrintableReport } from '../utils/printReport';

interface AiMessage {
  id: string;
  role: 'assistant' | 'user';
  title?: string;
  lines: string[];
  actions?: { label: string; page: HgnPage }[];
}

export const AiCommandDrawer: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const {
    marcoPrograma,
    convocatoriaFilter,
    centerFilter,
    startups,
    mentors,
    sessions,
    actas,
    setPage,
    notify,
  } = useHnodos();

  const [messages, setMessages] = useState<AiMessage[]>([
    {
      id: 'init',
      role: 'assistant',
      title: 'Copiloto IA de Operativa listo',
      lines: [
        'Analizo en tiempo real tus startups, mínimos, actas, mentores y presupuesto del encargo. Elige un resumen rápido o pregúntame directamente.',
      ],
    },
  ]);
  const [input, setInput] = useState('');

  const metrics = useMemo(() => {
    const scoped = startups.filter(
      (s) =>
        (centerFilter === 'Todos' || s.center === centerFilter) &&
        (convocatoriaFilter === 'Todas' || s.convocatoria === convocatoriaFilter)
    );
    const totalMrr = scoped.reduce((a, s) => a + s.mrr, 0);
    const totalJobs = scoped.reduce((a, s) => a + s.jobs, 0);
    const behind = scoped.filter(
      (s) => !s.isAlumni && (s.minimums.mentoriasDone < s.minimums.mentoriasReq * 0.6 || s.minimums.formacionesDone < s.minimums.formacionesReq * 0.6)
    );
    const lowRunway = scoped.filter((s) => {
      const latest = s.kpiHistory[s.kpiHistory.length - 1];
      return (latest?.runwayMonths ?? 12) <= 4 || s.health === 'En Riesgo';
    });
    const pendingActas = actas.filter((a) => a.lifecycleState !== 'Validada' && a.lifecycleState !== 'Cerrada');
    const pendingMentors = mentors.filter((m) => m.validationStatus === 'Pendiente');
    const alumniCount = scoped.filter((s) => s.isAlumni).length;
    const rateMap = new Map(mentors.map((m) => [m.name, m.rateEur]));
    const billed = sessions
      .filter((s) => s.billingStatus === 'Facturado' || s.billingStatus === 'Listo facturar')
      .reduce((acc, s) => acc + s.durationHours * (rateMap.get(s.mentorName) ?? 0), 0);
    const budgetPct = Math.round((billed / ENCARGO_BUDGET_EUR) * 100);
    return { scoped, totalMrr, totalJobs, behind, lowRunway, pendingActas, pendingMentors, alumniCount, billed, budgetPct };
  }, [startups, centerFilter, convocatoriaFilter, actas, mentors, sessions]);

  const weeklyLines = [
    `Ámbito: ${centerFilter === 'Todos' ? '4 Centros' : centerFilter} · ${convocatoriaFilter === 'Todas' ? 'Todas las convocatorias' : convocatoriaFilter}`,
    `Startups en vista: ${metrics.scoped.length} (${metrics.alumniCount} Alumni)`,
    `MRR consolidado: ${metrics.totalMrr.toLocaleString('es-ES')} € (+${metrics.totalJobs} empleos)`,
    `Retraso en mínimos: ${metrics.behind.length} (${metrics.behind.map((s) => s.name).join(', ') || 'ninguna'})`,
    `Riesgo de runway (≤ 4 meses): ${metrics.lowRunway.length} (${metrics.lowRunway.map((s) => s.name).join(', ') || 'ninguna'})`,
    `Actas pendientes de validación o cierre: ${metrics.pendingActas.length}`,
    `Mentores pendientes de validación CV/DNI: ${metrics.pendingMentors.length}`,
    `Presupuesto ejecutado: ${metrics.billed.toLocaleString('es-ES')} € (${metrics.budgetPct}% de ${ENCARGO_BUDGET_EUR.toLocaleString('es-ES')} €)`,
  ];

  const plainSummary = [`Resumen Semanal de Dirección — ${marcoPrograma}`, ...weeklyLines.map((l) => `• ${l}`)].join('\n');

  const printExecutiveSummary = () => {
    openPrintableReport(
      `Resumen Ejecutivo — ${marcoPrograma}`,
      `Ámbito: ${centerFilter === 'Todos' ? '4 Centros' : centerFilter} · ${convocatoriaFilter === 'Todas' ? 'Todas las convocatorias' : convocatoriaFilter}`,
      [
        { label: 'Startups', value: String(metrics.scoped.length) },
        { label: 'MRR', value: `${metrics.totalMrr.toLocaleString('es-ES')} €` },
        { label: 'Retraso mínimos', value: String(metrics.behind.length) },
        { label: 'Presupuesto', value: `${metrics.budgetPct}%` },
      ],
      [
        { heading: 'Indicadores clave', items: weeklyLines },
        {
          heading: 'Acciones recomendadas esta semana',
          items: [
            'Priorizar agenda de mentorías para las startups con retraso en mínimos.',
            `Completar formulario integrado y firma en ${metrics.pendingActas.length} acta(s) abierta(s).`,
            `Resolver validación documental (CV/DNI) de ${metrics.pendingMentors.length} mentor(es).`,
          ],
        },
      ],
      () => notify('Resumen descargado en formato imprimible (ábrelo y elige Guardar como PDF).')
    );
  };

  const pushPlaybook = (kind: 'weekly' | 'risk' | 'audit') => {
    if (kind === 'weekly') {
      setMessages((prev) => [
        ...prev,
        { id: `u-${Date.now()}`, role: 'user', lines: ['Resumen semanal para Dirección / Comité'] },
        {
          id: `a-${Date.now() + 1}`,
          role: 'assistant',
          title: 'Resumen semanal generado con datos vivos',
          lines: weeklyLines,
          actions: [
            { label: 'Ver Startups & Mínimos', page: 'startups' },
            { label: 'Revisar Actas', page: 'actas' },
          ],
        },
      ]);
      return;
    }
    if (kind === 'risk') {
      const riskNames = Array.from(new Set([...metrics.behind.map((s) => s.name), ...metrics.lowRunway.map((s) => s.name)]));
      setMessages((prev) => [
        ...prev,
        { id: `u-${Date.now()}`, role: 'user', lines: ['Plan de choque startups en riesgo'] },
        {
          id: `a-${Date.now() + 1}`,
          role: 'assistant',
          title: `Plan de choque (${riskNames.length} startup/s prioritarias)`,
          lines: riskNames.length
            ? [
                ...riskNames.map((n, i) => `${i + 1}. ${n}: asignar sesión prioritaria esta semana y revisar plan de caja/mínimos.`),
                'Sugerencia: activa recordatorios automáticos 24h y revisa los objetivos trimestrales.',
              ]
            : ['No se detectan startups en riesgo ni con retraso crítico en mínimos dentro de la vista actual.'],
          actions: [
            { label: 'Agendar en Mentorías', page: 'mentoring' },
            { label: 'Abrir OKRs & Pitch', page: 'itinerary' },
          ],
        },
      ]);
      return;
    }
    const blockers = metrics.pendingActas.length + metrics.pendingMentors.length + metrics.behind.length;
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', lines: ['Auditoría pre-cierre de convocatoria'] },
      {
        id: `a-${Date.now() + 1}`,
        role: 'assistant',
        title: blockers === 0 ? 'Convocatoria lista para cierre' : `Auditoría pre-cierre: ${blockers} bloqueo(s) abierto(s)`,
        lines: [
          `Actas sin validar o cerrar: ${metrics.pendingActas.length}`,
          `Mentores sin validación CV/DNI: ${metrics.pendingMentors.length}`,
          `Startups bajo mínimos exigidos: ${metrics.behind.length}`,
          `Alumni registrados: ${metrics.alumniCount}`,
        ],
        actions: [
          { label: 'Ir a Actas & Evidencias', page: 'actas' },
          { label: 'Validar Mentores', page: 'mentoring' },
        ],
      },
    ]);
  };

  const handleAsk = (e: React.FormEvent) => {
    e.preventDefault();
    const query = input.trim();
    if (!query) return;
    const ql = query.toLowerCase();
    let title = 'Análisis ejecutivo en vivo';
    let lines = weeklyLines;
    let actions: AiMessage['actions'] = [{ label: 'Abrir Escritorio', page: 'cockpit' }];

    if (ql.includes('presupuesto') || ql.includes('coste') || ql.includes('factur')) {
      title = 'Estado del presupuesto del encargo';
      lines = [
        `Ejecutado actualmente: ${metrics.billed.toLocaleString('es-ES')} € (${metrics.budgetPct}% de ${ENCARGO_BUDGET_EUR.toLocaleString('es-ES')} €).`,
        `Margen disponible para nuevas mentorías: ${(ENCARGO_BUDGET_EUR - metrics.billed).toLocaleString('es-ES')} €.`,
      ];
      actions = [{ label: 'Ver Presupuesto & Mentores', page: 'mentoring' }];
    } else if (ql.includes('mentor')) {
      title = 'Situación de la red de mentores';
      lines = [
        `Mentores registrados: ${mentors.length} (${mentors.filter((m) => m.validationStatus === 'Validado').length} validados, ${metrics.pendingMentors.length} pendiente/s de CV/DNI).`,
        'Recuerda exigir DNI únicamente a quien firma o cobra.',
      ];
      actions = [{ label: 'Abrir Mentorías & Calendario', page: 'mentoring' }];
    } else if (ql.includes('acta') || ql.includes('firma')) {
      title = 'Auditoría de actas y firmas';
      lines = [
        `Actas totales: ${actas.length} · Pendientes de validación o cierre: ${metrics.pendingActas.length}.`,
        'Sin formulario integrado y evidencia firmada no puede pasar a Validada.',
      ];
      actions = [{ label: 'Abrir Actas & Evidencias', page: 'actas' }];
    } else if (ql.includes('riesgo') || ql.includes('mínim') || ql.includes('minim')) {
      title = 'Startups con riesgo o retraso';
      lines = [
        `Con retraso en mínimos: ${metrics.behind.map((s) => s.name).join(', ') || 'ninguna'}.`,
        `En riesgo de runway: ${metrics.lowRunway.map((s) => s.name).join(', ') || 'ninguna'}.`,
      ];
      actions = [{ label: 'Ver Ficha Única', page: 'startups' }];
    } else if (ql.includes('mrr') || ql.includes('empleo') || ql.includes('alumni')) {
      title = 'Resumen de tracción e impacto';
      lines = [
        `MRR consolidado: ${metrics.totalMrr.toLocaleString('es-ES')} €`,
        `Empleos creados: +${metrics.totalJobs}`,
        `Startups Alumni: ${metrics.alumniCount}`,
      ];
      actions = [{ label: 'Ver Startups', page: 'startups' }];
    }

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', lines: [query] },
      { id: `a-${Date.now() + 1}`, role: 'assistant', title, lines, actions },
    ]);
    setInput('');
  };

  if (!open) return null;

  return (
    <div className="backdrop" onClick={onClose}>
      <div
        className="drawer"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: 520, display: 'flex', flexDirection: 'column', gap: '0.85rem' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', paddingBottom: '0.7rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 32, height: 32, borderRadius: 9, background: 'linear-gradient(135deg, #059669, #0284c7)', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
              <Sparkles size={16} />
            </span>
            <div>
              <strong style={{ fontSize: '0.98rem' }}>Copiloto IA de Operativa</strong>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Datos vivos · {marcoPrograma}</div>
            </div>
          </div>
          <button type="button" className="btn btn-sm" onClick={onClose} aria-label="Cerrar Copiloto IA"><X size={14} /></button>
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-sm btn-primary" onClick={() => pushPlaybook('weekly')}>
            Resumen semanal para Dirección
          </button>
          <button type="button" className="btn btn-sm" onClick={() => pushPlaybook('risk')}>
            Plan de choque en riesgo
          </button>
          <button type="button" className="btn btn-sm" onClick={() => pushPlaybook('audit')}>
            Auditoría pre-cierre
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', display: 'grid', gap: '0.65rem', alignContent: 'start', paddingRight: 2 }}>
          {messages.map((m) => (
            <div
              key={m.id}
              className="card-subtle"
              style={{
                background: m.role === 'user' ? '#ecfdf5' : '#f8fafc',
                borderLeft: m.role === 'assistant' ? '3px solid #0284c7' : '3px solid #059669',
                display: 'grid',
                gap: 6,
                fontSize: '0.8rem',
              }}
            >
              {m.title && <strong style={{ fontSize: '0.83rem', color: '#0f172a' }}>{m.title}</strong>}
              <div style={{ display: 'grid', gap: 3, lineHeight: 1.48, color: '#334155' }}>
                {m.lines.map((ln, idx) => (
                  <div key={idx}>{m.role === 'assistant' && m.lines.length > 1 ? `• ${ln}` : ln}</div>
                ))}
              </div>
              {m.actions && (
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 2 }}>
                  {m.actions.map((ac) => (
                    <button
                      key={ac.label}
                      type="button"
                      className="btn btn-sm"
                      onClick={() => { setPage(ac.page); onClose(); }}
                    >
                      {ac.label} →
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => {
              navigator.clipboard?.writeText(plainSummary).catch(() => {});
              notify('Resumen copiado al portapapeles.');
            }}
          >
            <Copy size={12} /> Copiar resumen
          </button>
          <button type="button" className="btn btn-dark btn-sm" onClick={printExecutiveSummary}>
            <Printer size={12} /> Imprimir / Guardar PDF
          </button>
        </div>

        <form onSubmit={handleAsk} style={{ display: 'flex', gap: 6, borderTop: '1px solid var(--border)', paddingTop: '0.65rem' }}>
          <input
            className="input"
            aria-label="Pregunta al Copiloto IA"
            placeholder="Pregunta por presupuesto, mentores, actas, riesgo..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button type="submit" className="btn btn-primary btn-sm"><Send size={13} /></button>
        </form>
      </div>
    </div>
  );
};
