import React, { useState } from 'react';
import { CheckCircle2, Gift, Heart, MessageSquare, Plus, Send, X } from 'lucide-react';
import { CommunityPost, PerkItem, ROLE_CONFIG, useHnodos } from '../context/HnodosContext';
import { ObsidianSegmentedControl } from '../components/ObsidianUI';

export const CommunityPerksView: React.FC = () => {
  const { role, posts, addPost, likePost, replyPost, perks, addPerk, redeemPerk, startups } = useHnodos();
  const canCreate = ROLE_CONFIG[role].canCreate;
  const [tab, setTab] = useState<'comunidad' | 'perks'>('comunidad');
  const [tag, setTag] = useState<CommunityPost['tag']>('Logro');
  const [content, setContent] = useState('');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [redeemStartupId, setRedeemStartupId] = useState(startups[0]?.id ?? 'ST-01');
  const [newPerkOpen, setNewPerkOpen] = useState(false);
  const [pProvider, setPProvider] = useState('');
  const [pCat, setPCat] = useState<PerkItem['category']>('Cloud');
  const [pValue, setPValue] = useState('');
  const [pDesc, setPDesc] = useState('');

  return (
    <div style={{ display: 'grid', gap: '1.1rem' }}>
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem' }}>
        <div>
          <h2 style={{ fontSize: '1.22rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            {tab === 'comunidad' ? <MessageSquare size={20} color="#111111" /> : <Gift size={20} color="#111111" />}
            {tab === 'comunidad' ? 'Comunidad Interna de Fundadores' : 'Comunidad y Ventajas del Ecosistema'}
          </h2>
          <p style={{ margin: '0.2rem 0 0', fontSize: '0.81rem', color: 'var(--text-muted)' }}>
            Comparte logros, resuelve bloqueos y activa acuerdos y descuentos tecnológicos para startups del programa.
          </p>
        </div>
        <ObsidianSegmentedControl
          layoutId="community-tabs"
          value={tab}
          onChange={setTab}
          size="xs"
          options={[
            { id: 'comunidad', label: 'Comunidad', count: posts.length },
            { id: 'perks', label: 'Perks', count: perks.length },
          ]}
        />
      </div>

      {tab === 'comunidad' ? (
        <div style={{ display: 'grid', gap: '0.9rem' }}>
          <form
            className="card"
            style={{ display: 'grid', gap: '0.6rem' }}
            onSubmit={(e) => {
              e.preventDefault();
              if (!content.trim()) return;
              addPost(tag, content.trim());
              setContent('');
            }}
          >
            <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
              <select className="select" style={{ width: 140 }} value={tag} onChange={(e) => setTag(e.target.value as CommunityPost['tag'])}>
                <option>Logro</option><option>Pregunta</option><option>Recurso</option>
              </select>
              <input className="input" placeholder="Comparte un aprendizaje, petición o recurso con la cohorte..." value={content} onChange={(e) => setContent(e.target.value)} />
              <button type="submit" className="btn btn-primary"><Send size={13} /> Publicar</button>
            </div>
          </form>

          {posts.map((p) => (
            <div key={p.id} className="card" style={{ display: 'grid', gap: '0.6rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                <div><strong>{p.author}</strong> <span style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>· {p.role} · {p.createdAt}</span></div>
                <span className={`pill ${p.tag === 'Logro' ? 'pill-ok' : p.tag === 'Pregunta' ? 'pill-warn' : 'pill-info'}`}>{p.tag}</span>
              </div>
              <p style={{ margin: 0, fontSize: '0.84rem', lineHeight: 1.5 }}>{p.content}</p>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <button type="button" className="btn btn-sm" onClick={() => likePost(p.id)}>
                  <Heart size={12} color="#ef4444" /> {p.likes}
                </button>
                <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{p.replies.length} respuesta(s)</span>
              </div>
              {p.replies.map((r, i) => (
                <div key={i} className="card-subtle" style={{ fontSize: '0.78rem' }}>
                  <strong>{r.author}:</strong> {r.text} <span style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>· {r.date}</span>
                </div>
              ))}
              <div style={{ display: 'flex', gap: '0.4rem' }}>
                <input
                  className="input"
                  placeholder="Añadir respuesta..."
                  value={replyDrafts[p.id] ?? ''}
                  onChange={(e) => setReplyDrafts({ ...replyDrafts, [p.id]: e.target.value })}
                />
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    const txt = (replyDrafts[p.id] ?? '').trim();
                    if (!txt) return;
                    replyPost(p.id, txt);
                    setReplyDrafts({ ...replyDrafts, [p.id]: '' });
                  }}
                >
                  Responder
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '0.9rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
            {canCreate ? (
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setNewPerkOpen(true)}>
                <Plus size={13} /> Añadir ventaja
              </button>
            ) : <span />}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.77rem', fontWeight: 600 }}>Canjear para startup:</span>
              <select className="select" style={{ width: 220 }} value={redeemStartupId} onChange={(e) => setRedeemStartupId(e.target.value)}>
                {startups.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0.9rem' }}>
            {perks.map((pk) => {
              const redeemed = pk.redeemedBy.includes(redeemStartupId);
              return (
                <div key={pk.id} className="card card-hover" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.7rem' }}>
                  <div>
                    <span className="pill pill-purple">{pk.category}</span>
                    <h3 style={{ fontSize: '1.08rem', marginTop: 8 }}>{pk.provider}</h3>
                    <div style={{ fontSize: '0.86rem', fontWeight: 700, color: '#059669', marginTop: 3 }}>{pk.value}</div>
                    <p style={{ fontSize: '0.79rem', color: 'var(--text-muted)', margin: '0.45rem 0 0' }}>{pk.description}</p>
                  </div>
                  {redeemed ? (
                    <span className="pill pill-ok" style={{ justifySelf: 'start' }}><CheckCircle2 size={12} /> Activado para esta startup</span>
                  ) : (
                    <button type="button" className="btn btn-primary btn-sm" style={{ justifySelf: 'start' }} onClick={() => redeemPerk(pk.id, redeemStartupId)}>
                      <Gift size={13} /> Activar ventaja
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {newPerkOpen && (
        <div className="backdrop backdrop-center" onClick={() => setNewPerkOpen(false)}>
          <form
            className="modal"
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              if (!pProvider.trim() || !pValue.trim() || !pDesc.trim()) return;
              addPerk({ provider: pProvider.trim(), category: pCat, value: pValue.trim(), description: pDesc.trim() });
              setPProvider('');
              setPValue('');
              setPDesc('');
              setNewPerkOpen(false);
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3>Nueva ventaja para el ecosistema</h3>
              <button type="button" className="btn btn-sm" onClick={() => setNewPerkOpen(false)}><X size={14} /></button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <label style={{ display: 'grid', gap: 3, fontSize: '0.74rem', fontWeight: 600 }}>
                Proveedor *
                <input className="input" required placeholder="Ej. HubSpot for Startups" value={pProvider} onChange={(e) => setPProvider(e.target.value)} />
              </label>
              <label style={{ display: 'grid', gap: 3, fontSize: '0.74rem', fontWeight: 600 }}>
                Categoría
                <select className="select" value={pCat} onChange={(e) => setPCat(e.target.value as PerkItem['category'])}>
                  <option>Cloud</option>
                  <option>Pagos</option>
                  <option>Productividad</option>
                  <option>Legal</option>
                  <option>IA & GPU</option>
                </select>
              </label>
            </div>
            <label style={{ display: 'grid', gap: 3, fontSize: '0.74rem', fontWeight: 600 }}>
              Beneficio / Valor *
              <input className="input" required placeholder="Ej. 50% descuento primer año" value={pValue} onChange={(e) => setPValue(e.target.value)} />
            </label>
            <label style={{ display: 'grid', gap: 3, fontSize: '0.74rem', fontWeight: 600 }}>
              Descripción *
              <textarea className="textarea" required rows={2} placeholder="Qué incluye y cómo se solicita..." value={pDesc} onChange={(e) => setPDesc(e.target.value)} />
            </label>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn" onClick={() => setNewPerkOpen(false)}>Cancelar</button>
              <button type="submit" className="btn btn-primary">Guardar ventaja</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
