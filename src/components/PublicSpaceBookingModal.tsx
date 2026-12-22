import React, { useState } from 'react';
import { Building2, CheckCircle2, Info, Send, X } from 'lucide-react';
import { Center, RoomBooking, useHnodos } from '../context/HnodosContext';
import { centerDotStyle, centerPillStyle } from '../utils/centerColors';

const CENTERS: Center[] = ['Agrotech', 'Logística', 'Videojuegos', 'Movilidad'];

export const PublicSpaceBookingModal: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const { spaces, createBooking } = useHnodos();

  const [center, setCenter] = useState<Center>('Agrotech');
  const publicSpacesFor = (c: Center) => spaces.filter((s) => s.center === c && s.active && s.publicAllowed);
  const availableSpaces = publicSpacesFor(center);

  const [spaceId, setSpaceId] = useState<string>(availableSpaces[0]?.id ?? '');
  const selectedSpace = availableSpaces.find((s) => s.id === spaceId) ?? availableSpaces[0];

  const [requester, setRequester] = useState('');
  const [email, setEmail] = useState('');
  const [date, setDate] = useState('2027-01-12');
  const [slot, setSlot] = useState('10:00 - 12:00');
  const [attendees, setAttendees] = useState(10);
  const [purpose, setPurpose] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<RoomBooking | null>(null);

  if (!open) return null;

  const handleCenterChange = (next: Center) => {
    setCenter(next);
    const nextList = publicSpacesFor(next);
    setSpaceId(nextList[0]?.id ?? '');
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSpace) {
      setError('Este centro no tiene espacios públicos disponibles ahora mismo.');
      return;
    }
    if (!requester.trim() || !email.trim() || !purpose.trim()) {
      setError('Completa tu nombre/entidad, correo electrónico y motivo de la reserva.');
      return;
    }
    if (attendees < 1 || attendees > selectedSpace.capacity) {
      setError(`El número de asistentes debe estar entre 1 y ${selectedSpace.capacity} (aforo máximo de ${selectedSpace.name}).`);
      return;
    }
    setError(null);
    const booking = createBooking({
      spaceId: selectedSpace.id,
      room: selectedSpace.name,
      center,
      date,
      slot,
      requester: requester.trim(),
      requesterEmail: email.trim(),
      requesterType: 'Solicitud web pública',
      purpose: purpose.trim(),
      attendees,
      capacity: selectedSpace.capacity,
    });
    setSubmitted(booking);
  };

  const resetForm = () => {
    setSubmitted(null);
    setRequester('');
    setEmail('');
    setPurpose('');
    setAttendees(10);
    setError(null);
  };

  return (
    <div className="backdrop backdrop-center" onClick={onClose}>
      <div
        className="modal"
        style={{ width: 'min(620px, 94vw)', maxHeight: '90vh', overflowY: 'auto' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
          <div>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, margin: 0 }}>
              <Building2 size={18} color="#42B066" /> Solicitud pública de reserva de espacio
            </h3>
            <p style={{ margin: '0.25rem 0 0', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Cualquier persona o entidad puede solicitar un espacio en los centros de Misión Andalucía.
            </p>
          </div>
          <button type="button" className="btn btn-sm" onClick={onClose} aria-label="Cerrar formulario">
            <X size={14} />
          </button>
        </div>

        {submitted ? (
          <div style={{ display: 'grid', gap: '0.9rem', padding: '0.6rem 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0.85rem 1rem', borderRadius: 10, background: '#EAF7EE', border: '1px solid #bbf7d0' }}>
              <CheckCircle2 size={20} color="#1F6E3A" />
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#1F6E3A' }}>
                  Solicitud registrada · {submitted.id}
                </div>
                <div style={{ fontSize: '0.76rem', color: '#166534', marginTop: 2 }}>
                  Estado: <strong>Pendiente Socio Local</strong>. Te avisaremos por correo cuando el centro resuelva el acceso.
                </div>
              </div>
            </div>

            <div className="card-subtle" style={{ display: 'grid', gap: 6, fontSize: '0.8rem' }}>
              <div><strong>Espacio:</strong> {submitted.room} ({submitted.center})</div>
              <div><strong>Fecha y franja:</strong> {submitted.date} · {submitted.slot}</div>
              <div><strong>Solicitante:</strong> {submitted.requester} ({submitted.requesterEmail})</div>
              <div><strong>Asistentes:</strong> {submitted.attendees}/{submitted.capacity} personas</div>
              <div><strong>Motivo:</strong> {submitted.purpose}</div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn" onClick={resetForm}>Enviar otra solicitud</button>
              <button type="button" className="btn btn-primary" onClick={onClose}>Volver a la portada</button>
            </div>
          </div>
        ) : (
          <form style={{ display: 'grid', gap: '0.85rem' }} onSubmit={handleSubmit}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '0.65rem 0.85rem', borderRadius: 9, background: '#f8fafc', border: '1px solid #e2e8f0', fontSize: '0.76rem', color: '#334155', lineHeight: 1.45 }}>
              <Info size={14} color="#0284c7" style={{ flexShrink: 0, marginTop: 2 }} />
              <span>
                Tu solicitud se enviará al <strong>Socio Local</strong> responsable del centro. Tras su aceptación, la Dirección del Centro verá confirmado tu acceso.
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.7rem' }}>
              <label style={{ display: 'grid', gap: 4, fontSize: '0.74rem', fontWeight: 600 }}>
                Centro *
                <select
                  className="select"
                  value={center}
                  onChange={(e) => handleCenterChange(e.target.value as Center)}
                >
                  {CENTERS.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </label>

              <label style={{ display: 'grid', gap: 4, fontSize: '0.74rem', fontWeight: 600 }}>
                Espacio / Sala *
                <select
                  className="select"
                  value={selectedSpace?.id ?? ''}
                  onChange={(e) => setSpaceId(e.target.value)}
                  disabled={availableSpaces.length === 0}
                >
                  {availableSpaces.length === 0 ? (
                    <option value="">Sin espacios públicos activos</option>
                  ) : (
                    availableSpaces.map((sp) => (
                      <option key={sp.id} value={sp.id}>{sp.name} (máx. {sp.capacity} pers.)</option>
                    ))
                  )}
                </select>
              </label>
            </div>

            {selectedSpace && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', padding: '0.5rem 0.75rem', borderRadius: 8, background: '#fafafa', border: '1px solid #f0f0f2', fontSize: '0.74rem', color: '#52525b' }}>
                <span className="pill" style={centerPillStyle(center)}>
                  <span style={centerDotStyle(center, 6)} /> {center}
                </span>
                <span><strong>Aforo:</strong> {selectedSpace.capacity} personas · <strong>Equipamiento:</strong> {selectedSpace.equipment}</span>
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.7rem' }}>
              <label style={{ display: 'grid', gap: 4, fontSize: '0.74rem', fontWeight: 600 }}>
                Nombre o entidad *
                <input className="input" required placeholder="Ej. Asociación Andalucía Tech" value={requester} onChange={(e) => setRequester(e.target.value)} />
              </label>
              <label style={{ display: 'grid', gap: 4, fontSize: '0.74rem', fontWeight: 600 }}>
                Correo electrónico *
                <input className="input" type="email" required placeholder="contacto@entidad.es" value={email} onChange={(e) => setEmail(e.target.value)} />
              </label>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 110px', gap: '0.7rem' }}>
              <label style={{ display: 'grid', gap: 4, fontSize: '0.74rem', fontWeight: 600 }}>
                Fecha *
                <input className="input" type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
              </label>
              <label style={{ display: 'grid', gap: 4, fontSize: '0.74rem', fontWeight: 600 }}>
                Franja horaria *
                <input className="input" required placeholder="10:00 - 12:00" value={slot} onChange={(e) => setSlot(e.target.value)} />
              </label>
              <label style={{ display: 'grid', gap: 4, fontSize: '0.74rem', fontWeight: 600 }}>
                Asistentes *
                <input
                  className="input"
                  type="number"
                  min={1}
                  max={selectedSpace?.capacity ?? 100}
                  required
                  value={attendees}
                  onChange={(e) => setAttendees(Number(e.target.value))}
                />
              </label>
            </div>

            <label style={{ display: 'grid', gap: 4, fontSize: '0.74rem', fontWeight: 600 }}>
              Motivo / actividad *
              <textarea
                className="textarea"
                rows={2}
                required
                placeholder="Describe brevemente la reunión, jornada o actividad prevista..."
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
              />
            </label>

            {error && (
              <div className="pill pill-ko" style={{ borderRadius: 8, padding: '0.5rem 0.75rem', whiteSpace: 'normal' }}>
                {error}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn" onClick={onClose}>Cancelar</button>
              <button type="submit" className="btn btn-primary" disabled={!selectedSpace}>
                <Send size={13} /> Enviar solicitud al Socio Local
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
