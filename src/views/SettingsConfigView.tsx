import React, { useState } from 'react';
import { Calendar, ListChecks, Palette, Plus, RotateCcw, Settings, Sliders, Trash2 } from 'lucide-react';
import {
  Center,
  CenterConfig,
  HnodosCatalogs,
  ProgramMinimumTargets,
  StartupItem,
  useHnodos,
} from '../context/HnodosContext';
import { centerDotStyle, centerPillStyle } from '../utils/centerColors';
import { ObsidianSegmentedControl } from '../components/ObsidianUI';

const CENTERS: Center[] = ['Agrotech', 'Logística', 'Videojuegos', 'Movilidad'];
const PROGRAMS: StartupItem['program'][] = ['Incubación', 'Aceleración', 'Alto Rendimiento'];

type SettingsTab = 'centers' | 'minimums' | 'convocatorias' | 'catalogs';

export const SettingsConfigView: React.FC = () => {
  const {
    centerConfigs,
    updateCenterConfig,
    resetCenterColors,
    programMinimums,
    updateProgramMinimums,
    convocatorias,
    addConvocatoria,
    removeConvocatoria,
    catalogs,
    addCatalogItem,
    removeCatalogItem,
  } = useHnodos();

  const [tab, setTab] = useState<SettingsTab>('centers');
  const [newConv, setNewConv] = useState('');
  const [catDraft, setCatDraft] = useState<Record<keyof HnodosCatalogs, string>>({
    mentoringTypes: '',
    trainingTypes: '',
    eventTypes: '',
    areas: '',
  });
  const [minDraft, setMinDraft] = useState<Record<StartupItem['program'], ProgramMinimumTargets>>(programMinimums);

  const catalogMeta: { key: keyof HnodosCatalogs; title: string; placeholder: string }[] = [
    { key: 'mentoringTypes', title: 'Tipos de mentoría', placeholder: 'Ej. Propiedad intelectual' },
    { key: 'trainingTypes', title: 'Tipos de formación', placeholder: 'Ej. Taller IA generativa' },
    { key: 'eventTypes', title: 'Tipos de evento', placeholder: 'Ej. Pitch con corporaciones' },
    { key: 'areas', title: 'Áreas temáticas', placeholder: 'Ej. Ciberseguridad' },
  ];

  return (
    <div style={{ display: 'grid', gap: '1.1rem' }}>
      <div className="card" style={{ display: 'grid', gap: '0.8rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h2 style={{ fontSize: '1.22rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Settings size={20} color="#0f172a" /> Configuración de la Plataforma
            </h2>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.81rem', color: 'var(--text-muted)' }}>
              Personaliza centros, colores, objetivos por programa, convocatorias y desplegables en directo.
            </p>
          </div>
          <button type="button" className="btn btn-sm" onClick={resetCenterColors}>
            <RotateCcw size={13} /> Restaurar colores oficiales
          </button>
        </div>

        <ObsidianSegmentedControl
          layoutId="settings-tabs"
          value={tab}
          onChange={setTab}
          size="sm"
          options={[
            { id: 'centers', label: 'Centros y colores', icon: <Palette size={13} /> },
            { id: 'minimums', label: 'Mínimos por programa', icon: <Sliders size={13} /> },
            { id: 'convocatorias', label: 'Convocatorias', icon: <Calendar size={13} /> },
            { id: 'catalogs', label: 'Catálogos y listas', icon: <ListChecks size={13} /> },
          ]}
        />
      </div>

      {tab === 'centers' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '1rem' }}>
          {CENTERS.map((c) => {
            const cfg: CenterConfig = centerConfigs[c];
            return (
              <div key={c} className="card" style={{ display: 'grid', gap: '0.75rem', borderTop: `4px solid ${cfg.color}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <h3 style={{ fontSize: '1.05rem', margin: 0 }}>{c}</h3>
                  <span className="pill" style={centerPillStyle(c)}>
                    <span style={centerDotStyle(c, 6)} /> Vista previa
                  </span>
                </div>

                <label style={{ display: 'grid', gap: 4, fontSize: '0.75rem', fontWeight: 700 }}>
                  Color del centro
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <input
                      type="color"
                      aria-label={`Color de ${c}`}
                      value={cfg.color}
                      onChange={(e) => updateCenterConfig(c, { color: e.target.value.toUpperCase() })}
                      style={{ width: 42, height: 34, padding: 2, borderRadius: 8, border: '1px solid var(--border-strong)', cursor: 'pointer', background: '#fff' }}
                    />
                    <input
                      className="input mono"
                      value={cfg.color}
                      onChange={(e) => updateCenterConfig(c, { color: e.target.value })}
                      style={{ flex: 1 }}
                    />
                  </div>
                </label>

                <label style={{ display: 'grid', gap: 4, fontSize: '0.75rem', fontWeight: 700 }}>
                  Sede / Ciudad
                  <input
                    className="input"
                    value={cfg.city}
                    onChange={(e) => updateCenterConfig(c, { city: e.target.value })}
                  />
                </label>

                <label style={{ display: 'grid', gap: 4, fontSize: '0.75rem', fontWeight: 700 }}>
                  Meta de startups activas
                  <input
                    className="input tabular"
                    type="number"
                    min={1}
                    step={1}
                    value={cfg.goal}
                    onChange={(e) => updateCenterConfig(c, { goal: Math.max(1, Number(e.target.value) || 1) })}
                  />
                </label>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'minimums' && (
        <div className="card" style={{ display: 'grid', gap: '0.9rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '0.9rem' }}>
            {PROGRAMS.map((prog) => {
              const m = minDraft[prog];
              return (
                <div key={prog} className="card-subtle" style={{ display: 'grid', gap: '0.65rem' }}>
                  <strong style={{ fontSize: '0.95rem' }}>{prog}</strong>
                  <label style={{ display: 'grid', gap: 3, fontSize: '0.75rem', fontWeight: 600 }}>
                    Mentorías requeridas
                    <input
                      className="input tabular"
                      type="number"
                      min={0}
                      step={1}
                      value={m.mentoriasReq}
                      onChange={(e) => setMinDraft({ ...minDraft, [prog]: { ...m, mentoriasReq: Math.max(0, Number(e.target.value) || 0) } })}
                    />
                  </label>
                  <label style={{ display: 'grid', gap: 3, fontSize: '0.75rem', fontWeight: 600 }}>
                    Formaciones requeridas
                    <input
                      className="input tabular"
                      type="number"
                      min={0}
                      step={1}
                      value={m.formacionesReq}
                      onChange={(e) => setMinDraft({ ...minDraft, [prog]: { ...m, formacionesReq: Math.max(0, Number(e.target.value) || 0) } })}
                    />
                  </label>
                  <label style={{ display: 'grid', gap: 3, fontSize: '0.75rem', fontWeight: 600 }}>
                    Eventos requeridos
                    <input
                      className="input tabular"
                      type="number"
                      min={0}
                      step={1}
                      value={m.eventosReq}
                      onChange={(e) => setMinDraft({ ...minDraft, [prog]: { ...m, eventosReq: Math.max(0, Number(e.target.value) || 0) } })}
                    />
                  </label>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    style={{ justifyContent: 'center' }}
                    onClick={() => updateProgramMinimums(prog, minDraft[prog], true)}
                  >
                    Guardar y aplicar a startups activas
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'convocatorias' && (
        <div className="card" style={{ display: 'grid', gap: '0.85rem' }}>
          <form
            style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}
            onSubmit={(e) => {
              e.preventDefault();
              if (!newConv.trim()) return;
              addConvocatoria(newConv.trim());
              setNewConv('');
            }}
          >
            <input
              className="input"
              style={{ flex: 1, minWidth: 220 }}
              placeholder="Ej. 2028 · 4ª (Planificada)"
              value={newConv}
              onChange={(e) => setNewConv(e.target.value)}
            />
            <button type="submit" className="btn btn-primary btn-sm">
              <Plus size={13} /> Añadir convocatoria
            </button>
          </form>
          <div style={{ display: 'grid', gap: 6 }}>
            {convocatorias.map((cv) => (
              <div key={cv} className="card-subtle" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <strong style={{ fontSize: '0.86rem' }}>{cv}</strong>
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={convocatorias.length <= 1}
                  onClick={() => removeConvocatoria(cv)}
                  aria-label={`Eliminar ${cv}`}
                >
                  <Trash2 size={13} /> Quitar
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'catalogs' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '1rem' }}>
          {catalogMeta.map((cat) => (
            <div key={cat.key} className="card" style={{ display: 'grid', gap: '0.7rem', alignContent: 'start' }}>
              <strong style={{ fontSize: '0.94rem' }}>{cat.title}</strong>
              <form
                style={{ display: 'flex', gap: 6 }}
                onSubmit={(e) => {
                  e.preventDefault();
                  const val = catDraft[cat.key].trim();
                  if (!val) return;
                  addCatalogItem(cat.key, val);
                  setCatDraft({ ...catDraft, [cat.key]: '' });
                }}
              >
                <input
                  className="input"
                  style={{ flex: 1 }}
                  placeholder={cat.placeholder}
                  value={catDraft[cat.key]}
                  onChange={(e) => setCatDraft({ ...catDraft, [cat.key]: e.target.value })}
                />
                <button type="submit" className="btn btn-primary btn-sm" aria-label={`Añadir a ${cat.title}`}>
                  <Plus size={13} />
                </button>
              </form>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {catalogs[cat.key].map((item) => (
                  <span key={item} className="pill pill-slate" style={{ gap: 6, fontSize: '0.74rem' }}>
                    {item}
                    <button
                      type="button"
                      onClick={() => removeCatalogItem(cat.key, item)}
                      aria-label={`Quitar ${item}`}
                      style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: 0, color: '#64748b', fontWeight: 800, lineHeight: 1 }}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
