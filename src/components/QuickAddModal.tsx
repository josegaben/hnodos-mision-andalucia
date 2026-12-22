import React, { useState } from 'react';
import { AlertTriangle, Plus, X } from 'lucide-react';
import {
  ApplicantItem,
  CONVOCATORIAS_LIST,
  Center,
  ConvocatoriaOpt,
  MentorItem,
  StartupItem,
  useHnodos,
} from '../context/HnodosContext';

type QuickTab = 'startup' | 'session' | 'mentor' | 'applicant';

export const QuickAddModal: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const { startups, mentors, createStartup, bookSession, addMentorPerson, addApplicant } = useHnodos();
  const [tab, setTab] = useState<QuickTab>('startup');
  const [err, setErr] = useState<string | null>(null);

  // Startup
  const [cCenter, setCCenter] = useState<Center>('Movilidad');
  const [cProgram, setCProgram] = useState<StartupItem['program']>('Aceleración');
  const [cConv, setCConv] = useState<Exclude<ConvocatoriaOpt, 'Todas'>>('2027 · 3ª (Nueva)');
  const [cName, setCName] = useState('');
  const [cCif, setCCif] = useState('');
  const [cDate, setCDate] = useState('21/12/2026');
  const [cFounder, setCFounder] = useState('');
  const [cFounderRole, setCFounderRole] = useState('CEO');
  const [cSigns, setCSigns] = useState(true);
  const [cDni, setCDni] = useState('');

  // Sesión
  const [sStartupId, setSStartupId] = useState(startups[0]?.id ?? 'ST-01');
  const [sMentorName, setSMentorName] = useState(mentors[0]?.name ?? 'Elena Morales');
  const [sDate, setSDate] = useState('Jue 24/12 · 11:00');

  // Mentor / Persona
  const [mName, setMName] = useState('');
  const [mEmail, setMEmail] = useState('');
  const [mCenter, setMCenter] = useState<Center>('Agrotech');
  const [mSpec, setMSpec] = useState('');
  const [mType, setMType] = useState<MentorItem['type']>('Externo de pago');
  const [mRate, setMRate] = useState(90);
  const [mTit, setMTit] = useState('');
  const [mDni, setMDni] = useState('');
  const [mAlsoDir, setMAlsoDir] = useState(false);

  // Candidatura
  const [aName, setAName] = useState('');
  const [aCenter, setACenter] = useState<Center>('Agrotech');
  const [aCity, setACity] = useState('');
  const [aProgram, setAProgram] = useState<ApplicantItem['program']>('Incubación');
  const [aSummary, setASummary] = useState('');

  if (!open) return null;

  const switchTab = (next: QuickTab) => {
    setTab(next);
    setErr(null);
  };

  return (
    <div className="backdrop backdrop-center" onClick={onClose}>
      <div className="modal" style={{ width: 'min(620px, 95vw)', maxHeight: '88vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Plus size={18} color="#059669" /> Añadir información nueva
            </h3>
            <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
              Selecciona qué deseas registrar.
            </div>
          </div>
          <button type="button" className="btn btn-sm" onClick={onClose} aria-label="Cerrar Añadir"><X size={14} /></button>
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {([
            { id: 'startup', label: 'Startup' },
            { id: 'session', label: 'Mentoría / Sesión' },
            { id: 'mentor', label: 'Mentor / Persona' },
            { id: 'applicant', label: 'Candidatura' },
          ] as const).map((it) => (
            <button
              key={it.id}
              type="button"
              className={`btn btn-sm ${tab === it.id ? 'btn-primary' : ''}`}
              onClick={() => switchTab(it.id)}
            >
              {it.label}
            </button>
          ))}
        </div>

        {tab === 'startup' && (
          <form
            style={{ display: 'grid', gap: '0.75rem' }}
            onSubmit={(e) => {
              e.preventDefault();
              const res = createStartup({
                center: cCenter,
                program: cProgram,
                convocatoria: cConv,
                name: cName,
                cif: cCif,
                incorporationDate: cDate,
                founderName: cFounder,
                founderRole: cFounderRole,
                founderDni: cDni,
                signsOrBills: cSigns,
              });
              if (!res.ok) { setErr(res.reason ?? 'Revisa los campos obligatorios.'); return; }
              setCName(''); setCCif(''); setCFounder(''); setCDni(''); setErr(null);
              onClose();
            }}
          >
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <label style={{ display: 'grid', gap: 3, fontSize: '0.73rem', fontWeight: 700 }}>
                1. Centro primero *
                <select className="select" value={cCenter} onChange={(e) => setCCenter(e.target.value as Center)}>
                  <option>Agrotech</option><option>Logística</option><option>Videojuegos</option><option>Movilidad</option>
                </select>
              </label>
              <label style={{ display: 'grid', gap: 3, fontSize: '0.73rem', fontWeight: 700 }}>
                2. Programa obligatorio *
                <select className="select" value={cProgram} onChange={(e) => setCProgram(e.target.value as StartupItem['program'])}>
                  <option>Incubación</option><option>Aceleración</option><option>Alto Rendimiento</option>
                </select>
              </label>
              <label style={{ display: 'grid', gap: 3, fontSize: '0.73rem', fontWeight: 700 }}>
                Convocatoria *
                <select className="select" value={cConv} onChange={(e) => setCConv(e.target.value as Exclude<ConvocatoriaOpt, 'Todas'>)}>
                  {CONVOCATORIAS_LIST.map((cv) => <option key={cv}>{cv}</option>)}
                </select>
              </label>
              <label style={{ display: 'grid', gap: 3, fontSize: '0.73rem', fontWeight: 700 }}>
                Fecha adhesión *
                <input className="input" value={cDate} onChange={(e) => setCDate(e.target.value)} required />
              </label>
              <input className="input" placeholder="Nombre de la startup *" value={cName} onChange={(e) => setCName(e.target.value)} required />
              <input className="input mono" placeholder="CIF único (ej. B12345678) *" value={cCif} onChange={(e) => setCCif(e.target.value)} required />
            </div>
            <div className="card-subtle" style={{ display: 'grid', gap: 6 }}>
              <strong style={{ fontSize: '0.78rem' }}>Fundador obligatorio</strong>
              <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 0.8fr', gap: 6 }}>
                <input className="input" placeholder="Nombre y apellidos *" value={cFounder} onChange={(e) => setCFounder(e.target.value)} required />
                <input className="input" placeholder="Cargo (CEO...)" value={cFounderRole} onChange={(e) => setCFounderRole(e.target.value)} />
              </div>
              <label style={{ display: 'flex', gap: 6, fontSize: '0.76rem' }}>
                <input type="checkbox" checked={cSigns} onChange={(e) => setCSigns(e.target.checked)} />
                Firma o cobra (exige DNI; si no, es opcional)
              </label>
              <input className="input mono" placeholder={cSigns ? 'DNI obligatorio *' : 'DNI (opcional)'} value={cDni} onChange={(e) => setCDni(e.target.value)} />
            </div>
            {err && <div className="pill pill-ko" style={{ borderRadius: 8, padding: '0.45rem 0.7rem', whiteSpace: 'normal' }}><AlertTriangle size={13} /> {err}</div>}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn" onClick={onClose}>Cancelar</button>
              <button type="submit" className="btn btn-primary">Guardar Startup</button>
            </div>
          </form>
        )}

        {tab === 'session' && (
          <form
            style={{ display: 'grid', gap: '0.75rem' }}
            onSubmit={(e) => {
              e.preventDefault();
              bookSession(sStartupId, sMentorName, sDate.trim() || 'Por confirmar');
              onClose();
            }}
          >
            <label style={{ display: 'grid', gap: 3, fontSize: '0.76rem', fontWeight: 700 }}>
              Startup
              <select className="select" value={sStartupId} onChange={(e) => setSStartupId(e.target.value)}>
                {startups.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.center})</option>)}
              </select>
            </label>
            <label style={{ display: 'grid', gap: 3, fontSize: '0.76rem', fontWeight: 700 }}>
              Mentor / Formador
              <select className="select" value={sMentorName} onChange={(e) => setSMentorName(e.target.value)}>
                {mentors.map((m) => <option key={m.id} value={m.name}>{m.name} · {m.specialty}</option>)}
              </select>
            </label>
            <label style={{ display: 'grid', gap: 3, fontSize: '0.76rem', fontWeight: 700 }}>
              Fecha y hora
              <input className="input" value={sDate} onChange={(e) => setSDate(e.target.value)} required />
            </label>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn" onClick={onClose}>Cancelar</button>
              <button type="submit" className="btn btn-primary">Agendar Mentoría</button>
            </div>
          </form>
        )}

        {tab === 'mentor' && (
          <form
            style={{ display: 'grid', gap: '0.75rem' }}
            onSubmit={(e) => {
              e.preventDefault();
              const res = addMentorPerson({
                name: mName,
                email: mEmail,
                center: mCenter,
                specialty: mSpec,
                type: mType,
                rateEur: mType === 'Externo de pago' ? mRate : 0,
                titulacion: mTit,
                dni: mDni,
                alsoDirector: mAlsoDir,
              });
              if (!res.ok) { setErr(res.reason ?? 'Revisa los datos.'); return; }
              setMName(''); setMEmail(''); setMSpec(''); setMTit(''); setMDni(''); setMAlsoDir(false); setErr(null);
              onClose();
            }}
          >
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <input className="input" placeholder="Nombre y apellidos *" value={mName} onChange={(e) => setMName(e.target.value)} required />
              <input className="input" type="email" placeholder="Correo (@example.com) *" value={mEmail} onChange={(e) => setMEmail(e.target.value)} required />
              <select className="select" value={mCenter} onChange={(e) => setMCenter(e.target.value as Center)}>
                <option>Agrotech</option><option>Logística</option><option>Videojuegos</option><option>Movilidad</option>
              </select>
              <select className="select" value={mType} onChange={(e) => setMType(e.target.value as MentorItem['type'])}>
                <option>Externo de pago</option><option>PwC</option><option>Pro bono</option>
              </select>
              <input className="input" placeholder="Especialidad (ej. Ventas B2B)" value={mSpec} onChange={(e) => setMSpec(e.target.value)} />
              <input className="input" placeholder="Titulación" value={mTit} onChange={(e) => setMTit(e.target.value)} />
              {mType === 'Externo de pago' && (
                <label style={{ display: 'grid', gap: 3, fontSize: '0.73rem', fontWeight: 700 }}>
                  Tarifa (€/hora)
                  <input className="input tabular" type="number" min={0} step={1} value={mRate} onChange={(e) => setMRate(Number(e.target.value))} />
                </label>
              )}
              <label style={{ display: 'grid', gap: 3, fontSize: '0.73rem', fontWeight: 700 }}>
                {mType === 'Externo de pago' && mRate > 0 ? 'DNI (obligatorio por facturación) *' : 'DNI (opcional)'}
                <input className="input mono" placeholder="12345678A" value={mDni} onChange={(e) => setMDni(e.target.value)} />
              </label>
            </div>
            <label style={{ display: 'flex', gap: 6, fontSize: '0.78rem' }}>
              <input type="checkbox" checked={mAlsoDir} onChange={(e) => setMAlsoDir(e.target.checked)} />
              Esta persona también es Director/a de Nodo (misma ficha sin duplicar)
            </label>
            {err && <div className="pill pill-ko" style={{ borderRadius: 8, padding: '0.45rem 0.7rem', whiteSpace: 'normal' }}><AlertTriangle size={13} /> {err}</div>}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn" onClick={onClose}>Cancelar</button>
              <button type="submit" className="btn btn-primary">Guardar Mentor / Persona</button>
            </div>
          </form>
        )}

        {tab === 'applicant' && (
          <form
            style={{ display: 'grid', gap: '0.75rem' }}
            onSubmit={(e) => {
              e.preventDefault();
              if (!aName.trim()) { setErr('Indica el nombre del proyecto.'); return; }
              addApplicant({ name: aName, center: aCenter, city: aCity, program: aProgram, summary: aSummary });
              setAName(''); setACity(''); setASummary(''); setErr(null);
              onClose();
            }}
          >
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
            <textarea className="textarea" rows={3} placeholder="Resumen breve de la propuesta..." value={aSummary} onChange={(e) => setASummary(e.target.value)} />
            {err && <div className="pill pill-ko" style={{ borderRadius: 8, padding: '0.45rem 0.7rem', whiteSpace: 'normal' }}><AlertTriangle size={13} /> {err}</div>}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn" onClick={onClose}>Cancelar</button>
              <button type="submit" className="btn btn-primary">Guardar Candidatura</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
