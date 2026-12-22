import React, { useEffect, useState } from 'react';
import {
  Bot,
  Building2,
  CalendarDays,
  ChevronRight,
  FileSignature,
  Gift,
  Home,
  MessageSquare,
  Plus,
  Rocket,
  RotateCcw,
  Search,
  Settings,
  UserPlus,
  Users,
  Video,
  X,
} from 'lucide-react';
import {
  ConvocatoriaOpt,
  HgnPage,
  HgnRole,
  HnodosProvider,
  MarcoPrograma,
  ROLE_CONFIG,
  useHnodos,
} from './context/HnodosContext';
import { CockpitView } from './views/CockpitView';
import { StakeholderPortalView } from './views/StakeholderPortalView';
import { SelectionAtsView } from './views/SelectionAtsView';
import { ItineraryAiView } from './views/ItineraryAiView';
import { StartupsKpiView } from './views/StartupsKpiView';
import { MentoringVideoView } from './views/MentoringVideoView';
import { CenterAgendaView } from './views/CenterAgendaView';
import { ActasFirmaView } from './views/ActasFirmaView';
import { CenterOpsView } from './views/CenterOpsView';
import { SpacesView } from './views/SpacesView';
import { CommunityPerksView } from './views/CommunityPerksView';
import { SettingsConfigView } from './views/SettingsConfigView';
import { CommandPalette } from './components/CommandPalette';
import { AiCommandDrawer } from './components/AiCommandDrawer';
import { QuickAddModal } from './components/QuickAddModal';
import { RolePermissionsModal } from './components/RolePermissionsModal';
import { centerDotStyle } from './utils/centerColors';

const ROLES: HgnRole[] = [
  'Director de Proyecto',
  'Director de Nodo',
  'Mentor / Formador',
  'Integrante de Startup',
  'Super Admin',
  'Socio Local (Ayuntamiento)',
];

const Shell: React.FC = () => {
  const {
    marcoPrograma,
    setMarcoPrograma,
    convocatoriaFilter,
    setConvocatoriaFilter,
    convocatorias,
    role,
    setRole,
    page,
    setPage,
    centerFilter,
    setCenterFilter,
    toast,
    clearToast,
    actas,
    mentors,
    roomBookings,
    apiOutbox,
    resetDemo,
  } = useHnodos();

  const [showPortal, setShowPortal] = useState(true);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [permsOpen, setPermsOpen] = useState(false);

  const perms = ROLE_CONFIG[role];
  const isAdminLike = role === 'Super Admin' || role === 'Director de Proyecto' || role === 'Director de Nodo';
  const roleShort =
    role === 'Integrante de Startup'
      ? 'Startup'
      : role === 'Mentor / Formador'
      ? 'Mentor'
      : role === 'Director de Nodo'
      ? 'Dir. Centro'
      : role === 'Director de Proyecto'
      ? 'Dir. Proyecto'
      : role === 'Socio Local (Ayuntamiento)'
      ? 'Socio Local'
      : 'Super Admin';

  const pendingActas = actas.filter((a) => {
    if (a.lifecycleState === 'Validada' || a.lifecycleState === 'Cerrada') return false;
    if (role === 'Mentor / Formador') {
      const mc = mentors[0]?.center;
      return (!mc || a.center === mc) && (a.kind === 'Mentoría' || a.kind === 'Formación');
    }
    return true;
  }).length;
  const pendingSpacesCount = roomBookings.filter((b) => b.status === 'Pendiente Socio Local').length;
  const apiErrors = apiOutbox.filter((o) => o.status === 'Error').length;

  useEffect(() => {
    if (!perms.allowedPages.includes(page)) {
      setPage('cockpit');
    }
  }, [role, page, perms.allowedPages, setPage]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const allNavItems: { id: HgnPage; label: string; icon: React.ReactNode; badge?: number; group: 'main' | 'manage' }[] = [
    { id: 'cockpit', label: 'Inicio', icon: <Home size={15} />, group: 'main' },
    { id: 'startups', label: 'Startups', icon: <Rocket size={15} />, group: 'main' },
    { id: 'mentoring', label: 'Mentorías', icon: <Video size={15} />, group: 'main' },
    { id: 'agenda', label: 'Eventos y formaciones', icon: <CalendarDays size={15} />, group: 'main' },
    { id: 'spaces', label: 'Espacios y solicitudes', icon: <Building2 size={15} />, badge: role === 'Socio Local (Ayuntamiento)' ? pendingSpacesCount : undefined, group: 'main' },
    { id: 'itinerary', label: 'Itinerario', icon: <Bot size={15} />, group: 'main' },
    { id: 'actas', label: 'Actas y documentación', icon: <FileSignature size={15} />, badge: pendingActas, group: 'manage' },
    { id: 'ats', label: 'Candidaturas', icon: <UserPlus size={15} />, group: 'manage' },
    { id: 'ops', label: 'Operativa de centros', icon: <Building2 size={15} />, badge: apiErrors, group: 'manage' },
    { id: 'community', label: 'Comunidad', icon: <MessageSquare size={15} />, group: 'manage' },
    { id: 'perks', label: 'Ventajas (Perks)', icon: <Gift size={15} />, group: 'manage' },
    { id: 'settings', label: 'Configuración', icon: <Settings size={15} />, group: 'manage' },
  ];

  const navItems = allNavItems
    .filter((it) => perms.allowedPages.includes(it.id))
    .map((it) => ({ ...it, label: perms.navLabels?.[it.id] ?? it.label }));

  const mainNav = navItems.filter((it) => it.group === 'main');
  const manageNav = navItems.filter((it) => it.group === 'manage');
  const currentNav = navItems.find((it) => it.id === page) ?? navItems[0];

  if (showPortal) {
    return (
      <>
        <StakeholderPortalView
          onSelectRole={(nextRole, defaultCenter) => {
            setRole(nextRole);
            setPage('cockpit');
            if (defaultCenter) setCenterFilter(defaultCenter);
            setShowPortal(false);
            window.scrollTo(0, 0);
          }}
          onOpenPermissions={() => setPermsOpen(true)}
        />
        <RolePermissionsModal open={permsOpen} onClose={() => setPermsOpen(false)} />
      </>
    );
  }

  const renderNavBtn = (it: typeof navItems[number]) => {
    const active = page === it.id;
    return (
      <button
        key={it.id}
        type="button"
        className={`hgn-nav-item ${active ? 'active' : ''}`}
        onClick={() => setPage(it.id)}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.58rem', minWidth: 0 }}>
          <span style={{ display: 'inline-flex', color: active ? '#111111' : '#71717a', flexShrink: 0 }}>
            {it.icon}
          </span>
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{it.label}</span>
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          {it.badge !== undefined && it.badge > 0 && (
            <span className="hgn-nav-badge">{it.badge}</span>
          )}
          <ChevronRight size={13} color={active ? '#52525b' : '#b4b4ba'} />
        </span>
      </button>
    );
  };

  return (
    <div className="hgn-app-root">
      <div className="mision-stripe" />

      <div className="hgn-shell">
        {/* Sidebar blanca editorial estilo referencia */}
        <aside className="hgn-sidebar">
          <div className="hgn-brand">
            <img src={`${import.meta.env.BASE_URL}brand/isotipo_oscuro.png`} alt="Misión Andalucía" />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 700, color: '#111111', fontSize: '0.9rem', letterSpacing: '-0.025em', lineHeight: 1.15 }}>
                HNODOS
              </div>
              <div style={{ fontSize: '0.66rem', color: '#78787d', fontWeight: 500 }}>
                Misión Andalucía
              </div>
            </div>
          </div>

          {perms.allowedPages.length > 1 && (
            <button type="button" className="hgn-sidebar-search" onClick={() => setCmdOpen(true)}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Search size={13} /> Buscar
              </span>
              <span className="hgn-keycap">⌘K</span>
            </button>
          )}

          <nav style={{ display: 'grid', gap: 2 }} aria-label="Navegación principal">
            {mainNav.map(renderNavBtn)}
          </nav>

          {manageNav.length > 0 && (
            <>
              <div className="hgn-nav-group">Gestión</div>
              <nav style={{ display: 'grid', gap: 2 }} aria-label="Gestión">
                {manageNav.map(renderNavBtn)}
              </nav>
            </>
          )}

          <div style={{ marginTop: 'auto', paddingTop: '0.85rem', borderTop: '1px solid #f0f0f2', display: 'grid', gap: 2 }}>
            {centerFilter !== 'Todos' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '0.4rem 0.56rem', fontSize: '0.74rem', color: '#111111', fontWeight: 500 }}>
                <span style={centerDotStyle(centerFilter, 7)} />
                <span>{centerFilter}</span>
              </div>
            )}
            <button type="button" className="hgn-nav-item" onClick={() => setShowPortal(true)}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.58rem' }}>
                <Users size={15} color="#71717a" /> Cambiar perfil
              </span>
            </button>
            <button type="button" className="hgn-nav-item" onClick={resetDemo}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.58rem' }}>
                <RotateCcw size={14} color="#71717a" /> Reiniciar datos
              </span>
            </button>
          </div>
        </aside>

        {/* Workspace blanco puro */}
        <div className="hgn-workspace-frame">
          <header className="hgn-topbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
              <span style={{ fontSize: '0.84rem', fontWeight: 600, color: '#111111', whiteSpace: 'nowrap' }}>
                {currentNav?.label ?? 'Inicio'}
              </span>

              {(role === 'Super Admin' || role === 'Director de Proyecto') && (
                <>
                  <span style={{ color: '#e2e2e6' }}>/</span>
                  <select
                    className="select"
                    aria-label="Marco de programa"
                    style={{ width: 'auto', padding: '0.2rem 0.42rem', fontSize: '0.75rem', border: 'none', background: 'transparent', color: '#52525b', fontWeight: 500 }}
                    value={marcoPrograma}
                    onChange={(e) => setMarcoPrograma(e.target.value as MarcoPrograma)}
                  >
                    <option>Misión Andalucía</option>
                    <option>Andalucía Emprende</option>
                    <option>RETECH Corporativo</option>
                  </select>
                </>
              )}

              {isAdminLike && (
                <select
                  className="select"
                  aria-label="Convocatoria"
                  style={{ width: 'auto', padding: '0.2rem 0.42rem', fontSize: '0.75rem', border: 'none', background: 'transparent', color: '#78787d' }}
                  value={convocatoriaFilter}
                  onChange={(e) => setConvocatoriaFilter(e.target.value as ConvocatoriaOpt)}
                >
                  <option value="Todas">Todas conv.</option>
                  {convocatorias.map((cv) => <option key={cv} value={cv}>{cv}</option>)}
                </select>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {isAdminLike && (
                <button type="button" className="btn btn-sm" onClick={() => setAiOpen(true)}>
                  Asistente IA
                </button>
              )}
              {perms.canCreate && (
                <button type="button" className="btn btn-primary btn-sm" onClick={() => setQuickAddOpen(true)}>
                  <Plus size={13} /> Añadir
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowPortal(true)}
                title={`Perfil activo: ${role}. Pulsa para cambiar.`}
                style={{
                  border: '1px solid #e4e4e7',
                  background: '#fafafa',
                  color: '#111111',
                  borderRadius: 999,
                  height: 30,
                  padding: '0 0.7rem 0 0.3rem',
                  fontSize: '0.73rem',
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  cursor: 'pointer',
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 999,
                    background: '#42B066',
                    color: '#ffffff',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.62rem',
                    fontWeight: 700,
                  }}
                >
                  {roleShort.slice(0, 2).toUpperCase()}
                </span>
                <span>{roleShort}</span>
              </button>
              <select
                className="select"
                aria-label="Selector de rol"
                style={{ display: 'none' }}
                value={role}
                onChange={(e) => setRole(e.target.value as HgnRole)}
              >
                {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
          </header>

          <main className="hgn-content">
            {page === 'cockpit' && <CockpitView />}
            {page === 'startups' && <StartupsKpiView />}
            {page === 'mentoring' && <MentoringVideoView />}
            {page === 'agenda' && <CenterAgendaView />}
            {page === 'spaces' && <SpacesView />}
            {page === 'itinerary' && <ItineraryAiView />}
            {page === 'actas' && <ActasFirmaView />}
            {page === 'ats' && <SelectionAtsView />}
            {page === 'ops' && <CenterOpsView />}
            {page === 'community' && <CommunityPerksView mode="comunidad" />}
            {page === 'perks' && <CommunityPerksView mode="perks" />}
            {page === 'settings' && <SettingsConfigView />}
          </main>
        </div>
      </div>

      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
      <AiCommandDrawer open={aiOpen} onClose={() => setAiOpen(false)} />
      <QuickAddModal open={quickAddOpen} onClose={() => setQuickAddOpen(false)} />
      <RolePermissionsModal open={permsOpen} onClose={() => setPermsOpen(false)} />

      {toast && (
        <div className="toast" role="status">
          <span style={{ flex: 1 }}>{toast}</span>
          <button
            type="button"
            onClick={clearToast}
            aria-label="Cerrar aviso"
            style={{ background: 'transparent', border: 'none', color: '#a1a1aa', cursor: 'pointer', display: 'inline-flex' }}
          >
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
};

export const App: React.FC = () => (
  <HnodosProvider>
    <Shell />
  </HnodosProvider>
);

export default App;
