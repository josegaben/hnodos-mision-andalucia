import React, { createContext, useContext, useEffect, useState } from 'react';
import { OFFICIAL_CENTER_COLORS, syncCenterColors } from '../utils/centerColors';

export type Center = 'Agrotech' | 'Logística' | 'Videojuegos' | 'Movilidad';
export type MarcoPrograma = 'Misión Andalucía' | 'Andalucía Emprende' | 'RETECH Corporativo';
export type ConvocatoriaOpt = 'Todas' | '2025 · 1ª (Histórico)' | '2026 · 2ª (Activa)' | '2027 · 3ª (Nueva)';
export const CONVOCATORIAS_LIST: Exclude<ConvocatoriaOpt, 'Todas'>[] = [
  '2025 · 1ª (Histórico)',
  '2026 · 2ª (Activa)',
  '2027 · 3ª (Nueva)',
];

export const PIM_URL = import.meta.env.VITE_PIM_URL || 'http://localhost:5182/';
export const ENCARGO_BUDGET_EUR = 180000;

export type HgnRole =
  | 'Director de Proyecto'
  | 'Director de Nodo'
  | 'Mentor / Formador'
  | 'Integrante de Startup'
  | 'Super Admin'
  | 'Socio Local (Ayuntamiento)';

export interface CenterConfig {
  name: Center;
  city: string;
  color: string;
  goal: number;
}

export interface ProgramMinimumTargets {
  mentoriasReq: number;
  formacionesReq: number;
  eventosReq: number;
}

export interface HnodosCatalogs {
  mentoringTypes: string[];
  trainingTypes: string[];
  eventTypes: string[];
  areas: string[];
}

export interface RolePermissions {
  allowedPages: HgnPage[];
  navLabels?: Partial<Record<HgnPage, string>>;
  canCreate: boolean;
  canEditStartups: boolean;
  canEditOwnStartup?: boolean;
  canConfigure: boolean;
  canManageMentors: boolean;
  canSignActas: boolean;
  canValidateActas: boolean;
  canManageOps: boolean;
  shortSummary: string;
}

export const ROLE_CONFIG: Record<HgnRole, RolePermissions> = {
  'Super Admin': {
    allowedPages: ['cockpit', 'startups', 'mentoring', 'agenda', 'actas', 'ops', 'community', 'perks', 'settings'],
    canCreate: true,
    canEditStartups: true,
    canConfigure: true,
    canManageMentors: true,
    canSignActas: true,
    canValidateActas: true,
    canManageOps: true,
    shortSummary: 'Administración global de plataforma: único perfil con acceso a Configuración, colores, mínimos y catálogos.',
  },
  'Director de Proyecto': {
    allowedPages: ['cockpit', 'startups', 'mentoring', 'agenda', 'actas', 'ops', 'community', 'perks'],
    canCreate: true,
    canEditStartups: true,
    canConfigure: false,
    canManageMentors: true,
    canSignActas: true,
    canValidateActas: true,
    canManageOps: true,
    shortSummary: 'Dirección global de los 4 centros: dashboard de mentorías, validación de actas, startups, control de acceso a espacios, comunidad, ventajas y presupuesto.',
  },
  'Director de Nodo': {
    allowedPages: ['cockpit', 'startups', 'mentoring', 'agenda', 'actas', 'ops'],
    canCreate: true,
    canEditStartups: true,
    canConfigure: false,
    canManageMentors: true,
    canSignActas: true,
    canValidateActas: false,
    canManageOps: true,
    shortSummary: 'Gestiona su centro: altas, cambios en fichas, agenda de mentorías, control de acceso a espacios y firma por sustitución.',
  },
  'Mentor / Formador': {
    allowedPages: ['cockpit', 'mentoring', 'agenda', 'actas'],
    navLabels: {
      cockpit: 'Mi Escritorio',
      mentoring: 'Mi Agenda y Sesiones',
      agenda: 'Eventos y Formaciones',
      actas: 'Mis Actas',
    },
    canCreate: false,
    canEditStartups: false,
    canConfigure: false,
    canManageMentors: false,
    canSignActas: true,
    canValidateActas: false,
    canManageOps: false,
    shortSummary: 'Gestiona su disponibilidad, sus startups asignadas, videollamadas con transcripción, sus formaciones impartidas, eventos y firma de actas.',
  },
  'Integrante de Startup': {
    allowedPages: ['cockpit', 'startups', 'mentoring', 'agenda', 'spaces', 'itinerary', 'community', 'perks'],
    navLabels: {
      cockpit: 'Mi Espacio',
      startups: 'Mi Ficha y Mínimos',
      mentoring: 'Agendar Mentoría',
      agenda: 'Eventos y Formaciones',
      spaces: 'Reservar Espacio',
      itinerary: 'Mi Itinerario',
      community: 'Comunidad',
      perks: 'Ventajas (Perks)',
    },
    canCreate: false,
    canEditStartups: false,
    canEditOwnStartup: true,
    canConfigure: false,
    canManageMentors: false,
    canSignActas: true,
    canValidateActas: false,
    canManageOps: false,
    shortSummary: 'Edita los datos básicos de su startup, consulta cuánto le queda, agenda mentorías, solicita espacios, participa en comunidad, activa ventajas y firma.',
  },
  'Socio Local (Ayuntamiento)': {
    allowedPages: ['cockpit', 'spaces'],
    navLabels: { cockpit: 'Impacto Territorial', spaces: 'Espacios y Solicitudes' },
    canCreate: false,
    canEditStartups: false,
    canConfigure: false,
    canManageMentors: false,
    canSignActas: false,
    canValidateActas: false,
    canManageOps: false,
    shortSummary: 'Indicadores agregados (0-PII), startups participantes sin progresión, agenda pública, creación de espacios y aprobación de solicitudes de reserva.',
  },
};

export type HgnPage =
  | 'cockpit'
  | 'startups'
  | 'mentoring'
  | 'agenda'
  | 'spaces'
  | 'itinerary'
  | 'actas'
  | 'ops'
  | 'community'
  | 'perks'
  | 'settings';

export interface FounderMember {
  name: string;
  role: string;
  dni?: string;
  signsOrBills: boolean;
}

export interface RealPersonItem {
  id: string;
  name: string;
  email: string;
  dni?: string;
  dniRequiredReason?: string;
  roles: { role: string; scope: string }[];
  startupsLinked: string[];
}

export interface ApplicantItem {
  id: string;
  name: string;
  center: Center;
  stage: 'Recibida' | 'Cribado' | 'Evaluación Jurado' | 'Entrevista' | 'Admitida';
  program: 'Incubación' | 'Aceleración' | 'Alto Rendimiento';
  city: string;
  summary: string;
  scores: { equipo: number; traccion: number; innovacion: number; impacto: number };
  submittedAt: string;
  admittedStartupId?: string;
}

export interface KpiEntry {
  month: string;
  mrr: number;
  users: number;
  jobs: number;
  runwayMonths: number;
}

export interface DerivationItem {
  id: string;
  destino: 'Aceleración' | 'Alto Rendimiento' | 'Inversión (PIM)' | 'Innovación Abierta';
  accion?: 'Añadir a programa' | 'Derivar';
  motivo: string;
  solicitadoPor: string;
  fecha: string;
}

export interface GeneratedDoc {
  id: string;
  templateName: string;
  createdAt: string;
  signed: boolean;
  preview: string;
}

export interface ProgramMinimums {
  mentoriasDone: number;
  mentoriasReq: number;
  formacionesDone: number;
  formacionesReq: number;
  eventosDone: number;
  eventosReq: number;
}

export interface StartupItem {
  id: string;
  expediente: string;
  cif: string;
  name: string;
  center: Center;
  program: 'Incubación' | 'Aceleración' | 'Alto Rendimiento';
  convocatoria: Exclude<ConvocatoriaOpt, 'Todas'>;
  batch: string;
  incorporationDate: string; // igual a firma del acuerdo de adhesión
  founders: FounderMember[];
  isAlumni: boolean;
  mentor: string;
  irl: number;
  health: 'Saludable' | 'Atención' | 'En Riesgo';
  sessionsUsed: number;
  sessionsTotal: number;
  jobs: number;
  mrr: number;
  docsSigned: boolean;
  exportedToPim: boolean;
  lastCheckin: string;
  minimums: ProgramMinimums;
  kpiHistory: KpiEntry[];
  derivaciones: DerivationItem[];
  generatedDocs: GeneratedDoc[];
  alumniTimeline: { date: string; stage: string; text: string }[];
}

export interface DeliverableItem {
  id: string;
  startupId: string;
  order: number;
  module: string;
  objective: string;
  canvas: { problema: string; propuesta: string; cliente: string; metrica: string };
  status: 'Pendiente' | 'Entregado' | 'Aprobado';
  aiFeedback?: {
    maturity: string;
    strengths: string;
    risks: string;
    questionsForMentor: string[];
    nextActions: string[];
  };
}

export const WEEK_DAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie'] as const;
export const WEEK_SLOTS = ['09:30', '11:30', '16:00'] as const;

export interface MentorItem {
  id: string;
  name: string;
  type: 'PwC' | 'Externo de pago' | 'Pro bono';
  center: Center;
  specialty: string;
  hoursUsed: number;
  hoursMax: number;
  rateEur: number;
  cvFile: string;
  titulacion: string;
  anexoValidacion: string;
  dni: string;
  validationStatus: 'Pendiente' | 'Validado' | 'Rechazado';
  calendarConnected: { google: boolean; m365: boolean };
  availability: Record<string, boolean>; // key: "Lun 09:30"
}

export interface MentoringSession {
  id: string;
  startupId: string;
  startupName: string;
  mentorName: string;
  center: Center;
  date: string;
  durationHours: number;
  status: 'Programada' | 'En curso' | 'Finalizada';
  meetingUrl: string;
  reminderAuto24h: boolean;
  reminderSentAt?: string;
  hoursUntilSession?: number;
  rescheduleNote?: string;
  billingStatus: 'Pendiente validar' | 'Listo facturar' | 'Facturado';
  liveTranscriptLines: string[];
  transcript?: string;
  actaId?: string;
  nps?: number;
}

export type ActaLifecycleState = 'Planificada' | 'Confirmada' | 'Ejecutada' | 'Validada' | 'Cerrada';

export type ActaState =
  | 'Borrador'
  | 'Pendiente firma Director de Nodo'
  | 'Pendiente validación'
  | 'Pendiente subsanación'
  | 'Validado'
  | 'Completado sin validación';

export interface ActaItem {
  id: string;
  kind: 'Mentoría' | 'Evento' | 'Formación' | 'Informe Incorporación';
  title: string;
  startupName: string;
  center: Center;
  convocatoria: Exclude<ConvocatoriaOpt, 'Todas'>;
  state: ActaState;
  lifecycleState: ActaLifecycleState;
  hasInAppForm: boolean;
  hasPdfPreviewed: boolean;
  hasSignedEvidence: boolean;
  anexoSummary: string;
  createdAt: string;
  agreements: string;
  firmante?: string;
  justificacionFirma?: string;
  pdfHash?: string;
  subsanaciones: { date: string; author: string; reason: string }[];
}

export interface SpaceItem {
  id: string;
  name: string;
  center: Center;
  capacity: number;
  equipment: string;
  publicAllowed: boolean;
  active: boolean;
  createdBy: string;
}

export interface RoomBooking {
  id: string;
  spaceId?: string;
  room: string;
  center: Center;
  date: string;
  slot: string;
  requester: string;
  requesterEmail?: string;
  requesterType: 'Startup del programa' | 'Solicitud web pública' | 'Equipo / Mentor';
  purpose?: string;
  attendees: number;
  capacity: number;
  status: 'Pendiente Socio Local' | 'Aprobada' | 'Rechazada';
  accessStatus: 'Acceso autorizado' | 'Pendiente de autorización' | 'Acceso denegado';
  decidedBy?: string;
  accessNote?: string;
  note: string;
}

export interface EventItem {
  id: string;
  kind: 'Evento' | 'Formación';
  title: string;
  center: Center;
  modality: 'Presencial' | 'Virtual' | 'Híbrida';
  date: string;
  location: string;
  trainer?: string;
  durationHours?: number;
  description?: string;
  attendees: { id: string; name: string; email: string; profile: string; qr: string; checkedIn: boolean }[];
  surveySent: boolean;
  surveyAvg?: number;
}

export interface RetoItem {
  id: string;
  title: string;
  tractora: string;
  center: Center;
  deadline: string;
  applications: { startup: string; proposal: string; date: string; status: 'Recibida' | 'En evaluación' | 'Seleccionada' | 'Descartada' }[];
}

export interface ApiOutboxItem {
  id: string;
  target: 'PIM API' | 'Portal Web' | 'M365 SharePoint';
  endpoint: string;
  event: string;
  status: 'Enviado OK' | 'Error' | 'Reintentado OK';
  timestamp: string;
  payload: Record<string, unknown>;
}

export interface CommunityPost {
  id: string;
  author: string;
  role: string;
  center: Center | 'General';
  tag: 'Pregunta' | 'Recurso' | 'Logro';
  content: string;
  likes: number;
  createdAt: string;
  replies: { author: string; text: string; date: string }[];
}

export interface PerkItem {
  id: string;
  provider: string;
  value: string;
  category: 'Cloud' | 'Pagos' | 'Productividad' | 'Legal' | 'IA & GPU';
  description: string;
  redeemedBy: string[];
}

export interface StartupOkrItem {
  id: string;
  startupId: string;
  objective: string;
  keyResult: string;
  progressPct: number;
  quarter: string;
  owner: string;
}

const STORAGE_KEY = 'hnodos_redesign_v9';

const INITIAL_CENTER_CONFIGS: Record<Center, CenterConfig> = {
  Agrotech: { name: 'Agrotech', city: 'El Ejido · Almería', color: OFFICIAL_CENTER_COLORS.Agrotech, goal: 4 },
  Logística: { name: 'Logística', city: 'Algeciras · Cádiz', color: OFFICIAL_CENTER_COLORS.Logística, goal: 4 },
  Videojuegos: { name: 'Videojuegos', city: 'Jaén Capital', color: OFFICIAL_CENTER_COLORS.Videojuegos, goal: 3 },
  Movilidad: { name: 'Movilidad', city: 'Alhaurín · Málaga', color: OFFICIAL_CENTER_COLORS.Movilidad, goal: 3 },
};

const INITIAL_PROGRAM_MINIMUMS: Record<StartupItem['program'], ProgramMinimumTargets> = {
  Incubación: { mentoriasReq: 6, formacionesReq: 4, eventosReq: 2 },
  Aceleración: { mentoriasReq: 8, formacionesReq: 4, eventosReq: 3 },
  'Alto Rendimiento': { mentoriasReq: 10, formacionesReq: 5, eventosReq: 4 },
};

const INITIAL_CATALOGS: HnodosCatalogs = {
  mentoringTypes: ['Estrategia y negocio', 'Go-to-market B2B', 'Financiación y métricas', 'Producto y tecnología', 'Legal y fiscal'],
  trainingTypes: ['Taller práctico', 'Masterclass', 'Seminario legal', 'Bootcamp Demo Day'],
  eventTypes: ['Demo Day', 'Networking ecosistema', 'Reto corporativo', 'Mesa redonda'],
  areas: ['Sensórica e IoT', 'IA Aplicada', 'Logística portuaria', 'Movilidad eléctrica', 'Gaming y XR'],
};

const INITIAL_OKRS: StartupOkrItem[] = [
  { id: 'OKR-1', startupId: 'ST-01', objective: 'Consolidar ventas recurrentes en Almería', keyResult: 'Cerrar 3 cooperativas pagadas antes de marzo', progressPct: 72, quarter: 'Q1 2027', owner: 'Lucía Torres' },
  { id: 'OKR-2', startupId: 'ST-01', objective: 'Alcanzar métricas de ronda Seed', keyResult: 'Superar 25.000 € MRR con churn < 3%', progressPct: 68, quarter: 'Q1 2027', owner: 'Javier Morales' },
  { id: 'OKR-3', startupId: 'ST-02', objective: 'Validar tecnología en puerto real', keyResult: 'Piloto LoRaWAN operativo en 2 terminales', progressPct: 55, quarter: 'Q1 2027', owner: 'Carlos Mendoza' },
  { id: 'OKR-4', startupId: 'ST-02', objective: 'Preparar salida a inversores', keyResult: 'Completar mínimo de 10 mentorías e IRL ≥ 7', progressPct: 50, quarter: 'Q1 2027', owner: 'Equipo PortChain' },
  { id: 'OKR-5', startupId: 'ST-03', objective: 'Blindar tesorería y runway', keyResult: 'Extender runway por encima de 9 meses', progressPct: 28, quarter: 'Q1 2027', owner: 'Equipo PixelForge' },
  { id: 'OKR-6', startupId: 'ST-03', objective: 'Completar mínimos de Incubación', keyResult: 'Finalizar 6 sesiones de mentoría y pitch deck', progressPct: 17, quarter: 'Q1 2027', owner: 'Lucía Serrano' },
  { id: 'OKR-7', startupId: 'ST-04', objective: 'Escalar despliegue municipal', keyResult: 'Firmar operación activa en 4 municipios', progressPct: 85, quarter: 'Q1 2027', owner: 'Equipo VeloGrid' },
  { id: 'OKR-8', startupId: 'ST-04', objective: 'Retorno Red Alumni', keyResult: 'Mentorar a 2 startups entrantes en 2027', progressPct: 100, quarter: 'Q1 2027', owner: 'Nacho Martín' },
];

const INITIAL_PERSONS: RealPersonItem[] = [
  {
    id: 'PER-1',
    name: 'Nacho Martín',
    email: 'nacho.martin@example.com',
    dni: '44512980K',
    dniRequiredReason: 'Firma actas y valida sesiones',
    roles: [
      { role: 'Director de Nodo', scope: 'Movilidad' },
      { role: 'Mentor / Formador', scope: 'Movilidad & Agrotech' },
    ],
    startupsLinked: [],
  },
  {
    id: 'PER-2',
    name: 'Lucía Torres',
    email: 'lucia.torres@example.com',
    dni: '75890124M',
    dniRequiredReason: 'Representante firmante de adhesión',
    roles: [{ role: 'Integrante de Startup', scope: 'Multi-startup' }],
    startupsLinked: ['AgroSense IoT SL', 'VeloGrid Mobility'],
  },
  {
    id: 'PER-3',
    name: 'Carlos Mendoza',
    email: 'carlos.mendoza@example.com',
    dni: '29384711R',
    dniRequiredReason: 'Mentor externo que factura',
    roles: [{ role: 'Mentor / Formador', scope: 'Logística' }],
    startupsLinked: [],
  },
  {
    id: 'PER-4',
    name: 'Marta Gil',
    email: 'marta.gil@example.com',
    dniRequiredReason: 'Opcional (no firma ni factura)',
    roles: [{ role: 'Integrante de Startup', scope: 'Producto' }],
    startupsLinked: ['PortChain AI SL'],
  },
];

const INITIAL_APPLICANTS: ApplicantItem[] = [
  { id: 'APP-01', name: 'OlivaData AI', center: 'Agrotech', stage: 'Evaluación Jurado', program: 'Aceleración', city: 'Jaén', summary: 'Visión artificial con drones para estimación temprana de cosecha de olivar.', scores: { equipo: 88, traccion: 72, innovacion: 90, impacto: 92 }, submittedAt: '14/12/2026' },
  { id: 'APP-02', name: 'DockPulse Maritime', center: 'Logística', stage: 'Entrevista', program: 'Alto Rendimiento', city: 'Algeciras', summary: 'Optimización predictiva de atraques portuarios mediante gemelo digital.', scores: { equipo: 91, traccion: 85, innovacion: 84, impacto: 89 }, submittedAt: '12/12/2026' },
  { id: 'APP-03', name: 'CromaForge Studio', center: 'Videojuegos', stage: 'Cribado', program: 'Incubación', city: 'Málaga', summary: 'Herramienta procedural de assets 3D para estudios indie XR.', scores: { equipo: 76, traccion: 60, innovacion: 88, impacto: 75 }, submittedAt: '17/12/2026' },
  { id: 'APP-04', name: 'CargaVerde Urban', center: 'Movilidad', stage: 'Recibida', program: 'Incubación', city: 'Sevilla', summary: 'Red compartida de recarga rápida para flotas de última milla.', scores: { equipo: 70, traccion: 58, innovacion: 74, impacto: 86 }, submittedAt: '19/12/2026' },
  { id: 'APP-05', name: 'AquaSense Córdoba', center: 'Agrotech', stage: 'Evaluación Jurado', program: 'Aceleración', city: 'Córdoba', summary: 'Sondas autónomas de salinidad conectadas por satélite para riego deficitario.', scores: { equipo: 82, traccion: 78, innovacion: 85, impacto: 90 }, submittedAt: '16/12/2026' },
];

const INITIAL_STARTUPS: StartupItem[] = [
  {
    id: 'ST-01',
    expediente: 'MA-2026-001',
    cif: 'B04982112',
    name: 'AgroSense IoT SL',
    center: 'Agrotech',
    program: 'Aceleración',
    convocatoria: '2026 · 2ª (Activa)',
    batch: 'Batch 1 · 2026',
    incorporationDate: '01/10/2026',
    founders: [
      { name: 'Lucía Torres', role: 'CEO', dni: '75890124M', signsOrBills: true },
      { name: 'Javier Morales', role: 'CTO', signsOrBills: false },
    ],
    isAlumni: false,
    mentor: 'Elena Morales',
    irl: 7,
    health: 'Saludable',
    sessionsUsed: 7,
    sessionsTotal: 10,
    jobs: 8,
    mrr: 18400,
    docsSigned: true,
    exportedToPim: true,
    lastCheckin: '15/12/2026',
    minimums: { mentoriasDone: 7, mentoriasReq: 8, formacionesDone: 4, formacionesReq: 4, eventosDone: 3, eventosReq: 3 },
    kpiHistory: [
      { month: 'Sep', mrr: 9800, users: 42, jobs: 5, runwayMonths: 11 },
      { month: 'Oct', mrr: 12500, users: 59, jobs: 6, runwayMonths: 10 },
      { month: 'Nov', mrr: 15200, users: 78, jobs: 7, runwayMonths: 10 },
      { month: 'Dic', mrr: 18400, users: 96, jobs: 8, runwayMonths: 12 },
    ],
    derivaciones: [
      { id: 'DER-1', destino: 'Inversión (PIM)', motivo: 'IRL 7 certificado y piloto comercial validado.', solicitadoPor: 'Director de Nodo Agrotech', fecha: '18/11/2026' },
    ],
    generatedDocs: [
      { id: 'DOC-101', templateName: 'Acuerdo de Adhesión E05', createdAt: '01/10/2026', signed: true, preview: 'Adhesión formal expediente MA-2026-001 · Centro Agrotech.' },
    ],
    alumniTimeline: [
      { date: '01/10/2026', stage: 'Incorporación', text: 'Alta con fecha igual a firma de Acuerdo de Adhesión.' },
      { date: '18/11/2026', stage: 'Exportada a PIM', text: 'Payload API enviado con IRL 7 y sello verificado.' },
    ],
  },
  {
    id: 'ST-02',
    expediente: 'MA-2026-002',
    cif: 'B11904321',
    name: 'PortChain AI SL',
    center: 'Logística',
    program: 'Alto Rendimiento',
    convocatoria: '2026 · 2ª (Activa)',
    batch: 'Batch 1 · 2026',
    incorporationDate: '10/11/2026',
    founders: [
      { name: 'Marta Gil', role: 'COO', signsOrBills: false },
      { name: 'Raúl Medina', role: 'CEO', dni: '31845690B', signsOrBills: true },
    ],
    isAlumni: false,
    mentor: 'Carlos Mendoza',
    irl: 6,
    health: 'Atención',
    sessionsUsed: 5,
    sessionsTotal: 10,
    jobs: 5,
    mrr: 11200,
    docsSigned: false,
    exportedToPim: false,
    lastCheckin: '01/12/2026',
    minimums: { mentoriasDone: 5, mentoriasReq: 10, formacionesDone: 2, formacionesReq: 4, eventosDone: 1, eventosReq: 3 },
    kpiHistory: [
      { month: 'Sep', mrr: 8200, users: 12, jobs: 4, runwayMonths: 9 },
      { month: 'Oct', mrr: 9500, users: 15, jobs: 4, runwayMonths: 8 },
      { month: 'Nov', mrr: 10100, users: 17, jobs: 5, runwayMonths: 7 },
      { month: 'Dic', mrr: 11200, users: 19, jobs: 5, runwayMonths: 7 },
    ],
    derivaciones: [],
    generatedDocs: [],
    alumniTimeline: [
      { date: '10/11/2026', stage: 'Incorporación', text: 'Admitida en Alto Rendimiento · Logística Algeciras.' },
    ],
  },
  {
    id: 'ST-03',
    expediente: 'MA-2026-003',
    cif: 'B23871005',
    name: 'PixelForge Jaén XR',
    center: 'Videojuegos',
    program: 'Incubación',
    convocatoria: '2026 · 2ª (Activa)',
    batch: 'Batch 2 · 2027',
    incorporationDate: '15/10/2026',
    founders: [{ name: 'Sofía Ruiz', role: 'CEO', dni: '26411209T', signsOrBills: true }],
    isAlumni: false,
    mentor: 'Sin asignar',
    irl: 3,
    health: 'En Riesgo',
    sessionsUsed: 1,
    sessionsTotal: 8,
    jobs: 3,
    mrr: 1900,
    docsSigned: false,
    exportedToPim: false,
    lastCheckin: '28/10/2026',
    minimums: { mentoriasDone: 1, mentoriasReq: 6, formacionesDone: 1, formacionesReq: 4, eventosDone: 0, eventosReq: 2 },
    kpiHistory: [
      { month: 'Sep', mrr: 2200, users: 85, jobs: 3, runwayMonths: 5 },
      { month: 'Oct', mrr: 2100, users: 92, jobs: 3, runwayMonths: 4 },
      { month: 'Nov', mrr: 1850, users: 80, jobs: 3, runwayMonths: 3 },
      { month: 'Dic', mrr: 1900, users: 78, jobs: 3, runwayMonths: 3 },
    ],
    derivaciones: [],
    generatedDocs: [],
    alumniTimeline: [
      { date: '15/10/2026', stage: 'Alerta Riesgo', text: 'Runway < 4 meses y retraso en mínimos del programa.' },
    ],
  },
  {
    id: 'ST-04',
    expediente: 'MA-2025-019',
    cif: 'B93771240',
    name: 'VeloGrid Mobility',
    center: 'Movilidad',
    program: 'Aceleración',
    convocatoria: '2025 · 1ª (Histórico)',
    batch: 'Batch 1 · 2025',
    incorporationDate: '05/03/2025',
    founders: [
      { name: 'Lucía Torres', role: 'Advisor / Co-founder', dni: '75890124M', signsOrBills: true },
      { name: 'Diego Pérez', role: 'CEO', dni: '74901233F', signsOrBills: true },
    ],
    isAlumni: true,
    mentor: 'Nacho Martín',
    irl: 6,
    health: 'Saludable',
    sessionsUsed: 8,
    sessionsTotal: 8,
    jobs: 6,
    mrr: 14600,
    docsSigned: true,
    exportedToPim: true,
    lastCheckin: '17/12/2026',
    minimums: { mentoriasDone: 8, mentoriasReq: 8, formacionesDone: 4, formacionesReq: 4, eventosDone: 3, eventosReq: 3 },
    kpiHistory: [
      { month: 'Sep', mrr: 7000, users: 24, jobs: 4, runwayMonths: 13 },
      { month: 'Oct', mrr: 9600, users: 31, jobs: 5, runwayMonths: 12 },
      { month: 'Nov', mrr: 12100, users: 40, jobs: 5, runwayMonths: 11 },
      { month: 'Dic', mrr: 14600, users: 48, jobs: 6, runwayMonths: 11 },
    ],
    derivaciones: [],
    generatedDocs: [],
    alumniTimeline: [
      { date: '05/03/2025', stage: 'Incorporación', text: 'Convocatoria histórica 2025 cargada.' },
      { date: '15/12/2025', stage: 'Graduación Alumni', text: 'Paso automático a Red Alumni tras cumplir 100% mínimos.' },
    ],
  },
];

const MODULE_TEMPLATES = [
  { order: 1, module: 'Problema & Validación de Cliente', objective: 'Demostrar dolor económico real con entrevistas cuantificadas.' },
  { order: 2, module: 'Propuesta de Valor & Diferenciación', objective: 'Definir ventaja competitiva y ahorro/retorno verificable.' },
  { order: 3, module: 'Modelo de Negocio & Unit Economics', objective: 'Validar pricing, CAC, LTV y margen bruto por unidad.' },
  { order: 4, module: 'Go-to-Market & Pilotos B2B', objective: 'Cerrar primeros pilotos con empresas tractoras o municipios.' },
  { order: 5, module: 'Preparación Financiera & IRL', objective: 'Estructurar proyecciones, Data Room y nivel IRL ≥ 5.' },
  { order: 6, module: 'Pitch Ejecutivo & Investor Day', objective: 'Historia de inversión y KPIs auditados para PIM.' },
];

function makeInitialDeliverables(): DeliverableItem[] {
  const out: DeliverableItem[] = [];
  INITIAL_STARTUPS.forEach((st, sIdx) => {
    const approvedCount = sIdx === 0 ? 4 : sIdx === 3 ? 6 : sIdx === 1 ? 2 : 1;
    MODULE_TEMPLATES.forEach((tpl, idx) => {
      const status: DeliverableItem['status'] =
        idx < approvedCount ? 'Aprobado' : idx === approvedCount ? 'Entregado' : 'Pendiente';
      out.push({
        id: `DEL-${st.id}-${tpl.order}`,
        startupId: st.id,
        ...tpl,
        status,
        canvas: {
          problema: status === 'Pendiente' ? '' : `Sobrecoste operativo y falta de visibilidad en tiempo real para clientes de ${st.center}.`,
          propuesta: status === 'Pendiente' ? '' : `Plataforma SaaS + analítica predictiva desplegable en 2 semanas por ${st.name}.`,
          cliente: status === 'Pendiente' ? '' : `Operadores medianos/grandes del sector ${st.center} en Andalucía.`,
          metrica: status === 'Pendiente' ? '' : `ROI estimado 4,2x en el primer año · MRR actual ${st.mrr.toLocaleString('es-ES')} €.`,
        },
        aiFeedback:
          idx === 0 && status === 'Aprobado'
            ? {
                maturity: 'Madurez Alta (84/100)',
                strengths: 'Problema cuantificado con entrevistas directas y métrica clara de retorno económico.',
                risks: 'Dependencia de 2 clientes piloto; conviene documentar 3 cartas de intención adicionales.',
                questionsForMentor: [
                  '¿Qué barrera de integración IT alarga más el cierre comercial?',
                  '¿Cómo se protege el margen si el cliente pide despliegue on-premise?',
                ],
                nextActions: ['Estandarizar acuerdo piloto', 'Definir SLA de onboarding < 14 días'],
              }
            : undefined,
      });
    });
  });
  return out;
}

const DEFAULT_AVAIL_A = { 'Lun 09:30': true, 'Lun 11:30': false, 'Lun 16:00': true, 'Mar 09:30': true, 'Mar 11:30': true, 'Mar 16:00': false, 'Mié 09:30': false, 'Mié 11:30': true, 'Mié 16:00': true, 'Jue 09:30': true, 'Jue 11:30': false, 'Jue 16:00': true, 'Vie 09:30': true, 'Vie 11:30': false, 'Vie 16:00': false };
const DEFAULT_AVAIL_B = { 'Lun 09:30': false, 'Lun 11:30': true, 'Lun 16:00': true, 'Mar 09:30': true, 'Mar 11:30': false, 'Mar 16:00': true, 'Mié 09:30': true, 'Mié 11:30': true, 'Mié 16:00': false, 'Jue 09:30': false, 'Jue 11:30': true, 'Jue 16:00': true, 'Vie 09:30': false, 'Vie 11:30': true, 'Vie 16:00': false };

const INITIAL_MENTORS: MentorItem[] = [
  { id: 'MEN-1', name: 'Elena Morales', type: 'PwC', center: 'Agrotech', specialty: 'Go-to-market B2B, pilotos con cooperativas y métricas SaaS', hoursUsed: 18, hoursMax: 30, rateEur: 0, cvFile: 'CV_Elena_Morales_2026.pdf', titulacion: 'MBA & Ing. Agrónoma', anexoValidacion: 'Anexo_Val_MEN1.pdf', dni: '44219830L', validationStatus: 'Validado', calendarConnected: { google: true, m365: true }, availability: DEFAULT_AVAIL_A },
  { id: 'MEN-2', name: 'Carlos Mendoza', type: 'Externo de pago', center: 'Logística', specialty: 'Operaciones portuarias, EDI y contratos enterprise', hoursUsed: 22, hoursMax: 25, rateEur: 95, cvFile: 'CV_Carlos_Mendoza.pdf', titulacion: 'Ing. Industrial', anexoValidacion: 'Anexo_Val_MEN2.pdf', dni: '29384711R', validationStatus: 'Validado', calendarConnected: { google: false, m365: true }, availability: DEFAULT_AVAIL_B },
  { id: 'MEN-3', name: 'Lucía Serrano', type: 'Pro bono', center: 'Videojuegos', specialty: 'Monetización XR, publishing global y retención D30', hoursUsed: 8, hoursMax: 20, rateEur: 0, cvFile: 'CV_Lucia_Serrano.pdf', titulacion: 'Máster Diseño Digital', anexoValidacion: 'Pendiente firma', dni: '71892340N', validationStatus: 'Pendiente', calendarConnected: { google: true, m365: false }, availability: DEFAULT_AVAIL_A },
  { id: 'MEN-4', name: 'Nacho Martín', type: 'PwC', center: 'Movilidad', specialty: 'Smart Mobility, estrategia de aceleración e inversión Seed', hoursUsed: 14, hoursMax: 30, rateEur: 0, cvFile: 'CV_Nacho_Martin.pdf', titulacion: 'Director Nodo Smart Mobility', anexoValidacion: 'Anexo_Val_MEN4.pdf', dni: '44512980K', validationStatus: 'Validado', calendarConnected: { google: true, m365: true }, availability: DEFAULT_AVAIL_B },
];

const INITIAL_SESSIONS: MentoringSession[] = [
  {
    id: 'SES-01',
    startupId: 'ST-01',
    startupName: 'AgroSense IoT SL',
    mentorName: 'Elena Morales',
    center: 'Agrotech',
    date: 'Lun 09:30',
    durationHours: 1.5,
    status: 'Programada',
    meetingUrl: 'https://teams.microsoft.com/l/meetup-join/hnodos-agrosense',
    reminderAuto24h: true,
    hoursUntilSession: 36,
    billingStatus: 'Pendiente validar',
    liveTranscriptLines: [
      '[00:02] Startup: Hemos cerrado 2 cooperativas más con un ahorro hídrico del 19%.',
      '[00:14] Mentor: Excelente evidencia. Incluid ese caso en el slide 3 antes del Demo Day.',
    ],
  },
  {
    id: 'SES-02',
    startupId: 'ST-02',
    startupName: 'PortChain AI SL',
    mentorName: 'Carlos Mendoza',
    center: 'Logística',
    date: 'Mar 09:30',
    durationHours: 2,
    status: 'En curso',
    meetingUrl: 'https://teams.microsoft.com/l/meetup-join/hnodos-portchain',
    reminderAuto24h: true,
    reminderSentAt: '20/12/2026 09:30',
    hoursUntilSession: 8,
    billingStatus: 'Listo facturar',
    liveTranscriptLines: [
      '[00:01] Mentor: Revisemos el contrato piloto con terminal sur y el calendario EDI.',
      '[00:18] Startup: El integrador confirmó acceso a sandbox el día 28.',
    ],
  },
  {
    id: 'SES-03',
    startupId: 'ST-04',
    startupName: 'VeloGrid Mobility',
    mentorName: 'Carlos Mendoza',
    center: 'Movilidad',
    date: '15/12/2026 11:30',
    durationHours: 2,
    status: 'Finalizada',
    meetingUrl: 'https://teams.microsoft.com/l/meetup-join/hnodos-velogrid',
    reminderAuto24h: true,
    reminderSentAt: '14/12/2026 11:30',
    billingStatus: 'Facturado',
    liveTranscriptLines: ['[00:05] Revisión final de unit economics antes de graduación Alumni.'],
    transcript: 'Revisión final de unit economics y preparación de cierre con inversor líder.',
    actaId: 'ACT-201',
    nps: 10,
  },
  {
    id: 'SES-04',
    startupId: 'ST-01',
    startupName: 'AgroSense IoT SL',
    mentorName: 'Elena Morales',
    center: 'Agrotech',
    date: '12/12/2026 10:00',
    durationHours: 1.5,
    status: 'Finalizada',
    meetingUrl: 'https://teams.microsoft.com/l/meetup-join/hnodos-agrosense-04',
    reminderAuto24h: true,
    reminderSentAt: '11/12/2026 10:00',
    billingStatus: 'Facturado',
    liveTranscriptLines: ['[00:08] Revisión de pricing SaaS por hectárea para cooperativas piloto.'],
    transcript: 'Validado esquema de precios SaaS anual y plan de implantación piloto.',
    actaId: 'INF-304',
    nps: 10,
  },
];

const INITIAL_ACTAS: ActaItem[] = [
  {
    id: 'ACT-201',
    kind: 'Mentoría',
    title: 'Sesión validación piloto PortChain AI · Muelle Sur',
    startupName: 'PortChain AI SL',
    center: 'Logística',
    convocatoria: '2026 · 2ª (Activa)',
    state: 'Pendiente firma Director de Nodo',
    lifecycleState: 'Ejecutada',
    hasInAppForm: true,
    hasPdfPreviewed: false,
    hasSignedEvidence: false,
    anexoSummary: 'Asistencia 2/2 · Piloto LoRaWAN en contenedor refrigerado acordado.',
    createdAt: '19/12/2026',
    agreements: '1. Cerrar alcance de piloto LoRaWAN en contenedor refrigerado.\n2. Actualizar check-in KPI mensual y enviar expediente a PIM.',
    subsanaciones: [],
  },
  {
    id: 'INF-304',
    kind: 'Informe Incorporación',
    title: 'Informe Incorporación AgroSense IoT SL',
    startupName: 'AgroSense IoT SL',
    center: 'Agrotech',
    convocatoria: '2026 · 2ª (Activa)',
    state: 'Validado',
    lifecycleState: 'Validada',
    hasInAppForm: true,
    hasPdfPreviewed: true,
    hasSignedEvidence: true,
    anexoSummary: 'Fundadores verificados, CIF único B04982112 y firma acuerdo adhesión.',
    createdAt: '12/12/2026',
    agreements: 'Acreditación formal de requisitos de entrada en Batch 1 · 2026.',
    firmante: 'Elena Morales (AutoFirma)',
    justificacionFirma: 'Titular autorizado del centro',
    pdfHash: 'sha256:9f41e8c3...77d1',
    subsanaciones: [],
  },
  {
    id: 'ACT-202',
    kind: 'Mentoría',
    title: 'Diagnóstico urgencia Runway PixelForge Jaén XR',
    startupName: 'PixelForge Jaén XR',
    center: 'Videojuegos',
    convocatoria: '2026 · 2ª (Activa)',
    state: 'Pendiente subsanación',
    lifecycleState: 'Ejecutada',
    hasInAppForm: false,
    hasPdfPreviewed: false,
    hasSignedEvidence: false,
    anexoSummary: 'Pendiente completar formulario integrado del anexo.',
    createdAt: '16/12/2026',
    agreements: 'Plan de contingencia de tesorería y solicitud de línea ENISA.',
    subsanaciones: [{ date: '17/12/2026', author: 'Dirección de Proyecto', reason: 'Falta formulario integrado del anexo y firma.' }],
  },
  {
    id: 'ACT-203',
    kind: 'Mentoría',
    title: 'Sesión Go-to-Market B2B AgroSense IoT SL',
    startupName: 'AgroSense IoT SL',
    center: 'Agrotech',
    convocatoria: '2026 · 2ª (Activa)',
    state: 'Pendiente firma Director de Nodo',
    lifecycleState: 'Ejecutada',
    hasInAppForm: true,
    hasPdfPreviewed: false,
    hasSignedEvidence: false,
    anexoSummary: 'Revisión de pipeline comercial con 3 cooperativas de Almería.',
    createdAt: '20/12/2026',
    agreements: '1. Cerrar oferta piloto para cooperativa de 420 ha.\n2. Preparar métricas MRR para Demo Day.',
    subsanaciones: [],
  },
];

const INITIAL_SPACES: SpaceItem[] = [
  { id: 'SP-01', name: 'Sala Invernadero Tech', center: 'Agrotech', capacity: 16, equipment: 'Pantalla 75", videoconferencia, pizarra', publicAllowed: true, active: true, createdBy: 'Socio Local' },
  { id: 'SP-02', name: 'Laboratorio Sensórica', center: 'Agrotech', capacity: 10, equipment: 'Banco IoT, toma trifásica, proyector', publicAllowed: false, active: true, createdBy: 'Socio Local' },
  { id: 'SP-03', name: 'Auditorio El Ejido', center: 'Agrotech', capacity: 80, equipment: 'Megafonía, streaming, atril', publicAllowed: true, active: true, createdBy: 'Socio Local' },
  { id: 'SP-04', name: 'Sala Bahía Digital', center: 'Logística', capacity: 20, equipment: 'Pantalla 65", videoconferencia', publicAllowed: true, active: true, createdBy: 'Socio Local' },
  { id: 'SP-05', name: 'Aula Puerto 4.0', center: 'Logística', capacity: 28, equipment: 'Proyector HD, mesas modulares', publicAllowed: true, active: true, createdBy: 'Socio Local' },
  { id: 'SP-06', name: 'Sala Consejo Algeciras', center: 'Logística', capacity: 12, equipment: 'Mesa de juntas, audio HD', publicAllowed: false, active: true, createdBy: 'Socio Local' },
  { id: 'SP-07', name: 'Sala El Banco XR', center: 'Videojuegos', capacity: 14, equipment: 'Visores XR, estación GPU, pantalla 4K', publicAllowed: true, active: true, createdBy: 'Socio Local' },
  { id: 'SP-08', name: 'Cabina Motion Lab', center: 'Videojuegos', capacity: 6, equipment: 'Captura movimiento, croma verde', publicAllowed: false, active: true, createdBy: 'Socio Local' },
  { id: 'SP-09', name: 'Estudio Jaén Indie', center: 'Videojuegos', capacity: 24, equipment: 'Puestos coworking, proyector', publicAllowed: true, active: true, createdBy: 'Socio Local' },
  { id: 'SP-10', name: 'Sala Smart Mobility', center: 'Movilidad', capacity: 18, equipment: 'Pantalla 75", videoconferencia, pizarra', publicAllowed: true, active: true, createdBy: 'Socio Local' },
  { id: 'SP-11', name: 'Espacio Sandbox Urbano', center: 'Movilidad', capacity: 35, equipment: 'Zona exterior carga EV, carpa', publicAllowed: true, active: true, createdBy: 'Socio Local' },
  { id: 'SP-12', name: 'Aula Alhaurín', center: 'Movilidad', capacity: 22, equipment: 'Proyector, audio inalámbrico', publicAllowed: true, active: true, createdBy: 'Socio Local' },
];

const INITIAL_ROOMS: RoomBooking[] = [
  {
    id: 'BK-01',
    spaceId: 'SP-01',
    room: 'Sala Invernadero Tech',
    center: 'Agrotech',
    date: '2026-12-28',
    slot: '10:00 - 11:30',
    requester: 'AgroSense IoT SL',
    requesterEmail: 'contacto@example.com',
    requesterType: 'Startup del programa',
    purpose: 'Reunión técnica con cooperativa piloto.',
    attendees: 6,
    capacity: 16,
    status: 'Aprobada',
    accessStatus: 'Acceso autorizado',
    decidedBy: 'Socio Local (Ayuntamiento)',
    accessNote: 'Recoger llave en recepción a partir de las 09:45.',
    note: 'Aprobada por Socio Local · Acceso autorizado.',
  },
  {
    id: 'BK-02',
    spaceId: 'SP-04',
    room: 'Sala Bahía Digital',
    center: 'Logística',
    date: '2026-12-29',
    slot: '16:00 - 18:00',
    requester: 'Clúster Marítimo Andaluz',
    requesterEmail: 'eventos@example.com',
    requesterType: 'Solicitud web pública',
    purpose: 'Mesa de trabajo sobre digitalización portuaria.',
    attendees: 15,
    capacity: 20,
    status: 'Pendiente Socio Local',
    accessStatus: 'Pendiente de autorización',
    note: 'Pendiente de aceptación por parte del Socio Local.',
  },
  {
    id: 'BK-03',
    spaceId: 'SP-10',
    room: 'Sala Smart Mobility',
    center: 'Movilidad',
    date: '2026-12-30',
    slot: '11:30 - 13:00',
    requester: 'VeloGrid Mobility',
    requesterEmail: 'equipo@example.com',
    requesterType: 'Startup del programa',
    purpose: 'Presentación de resultados piloto urbano.',
    attendees: 8,
    capacity: 18,
    status: 'Pendiente Socio Local',
    accessStatus: 'Pendiente de autorización',
    note: 'Pendiente de aceptación por parte del Socio Local.',
  },
];

const INITIAL_EVENTS: EventItem[] = [
  {
    id: 'EV-01',
    kind: 'Evento',
    title: 'Demoday Agrotech El Ejido · IA en invernadero',
    center: 'Agrotech',
    modality: 'Híbrida',
    date: '2027-01-14 10:30',
    location: 'Centro Agrotech El Ejido',
    trainer: 'Dirección Agrotech',
    durationHours: 3,
    description: 'Presentación de pilotos de sensórica e IA ante cooperativas tractoras e inversores.',
    attendees: [
      { id: 'AT-1', name: 'Carlos Vega', email: 'c.vega@example.com', profile: 'Empresa tractora', qr: 'MIS-EV01-4821', checkedIn: true },
      { id: 'AT-2', name: 'Sofía Navarro', email: 's.navarro@example.com', profile: 'Inversor', qr: 'MIS-EV01-9134', checkedIn: false },
    ],
    surveySent: false,
  },
  {
    id: 'FM-01',
    kind: 'Formación',
    title: 'Go-to-Market B2B para cooperativas (Taller práctico)',
    center: 'Agrotech',
    modality: 'Híbrida',
    date: '2027-01-08 10:00',
    location: 'Sala Invernadero Tech · El Ejido',
    trainer: 'Elena Morales',
    durationHours: 2,
    description: 'Estrategia comercial, diseño de pilotos pagados y cierre de acuerdos recurrentes en sector agro.',
    attendees: [],
    surveySent: false,
  },
  {
    id: 'FM-02',
    kind: 'Formación',
    title: 'Seminario: Métricas SaaS y preparación de Data Room',
    center: 'Agrotech',
    modality: 'Virtual',
    date: '2027-01-21 16:00',
    location: 'Aula virtual HNODOS',
    trainer: 'Carlos Mendoza',
    durationHours: 1.5,
    description: 'Cómo documentar MRR, churn, CAC y proyecciones antes de abrir ronda Seed.',
    attendees: [],
    surveySent: false,
  },
  {
    id: 'EV-03',
    kind: 'Evento',
    title: 'Foro Innovación Portuaria · Bahía de Algeciras',
    center: 'Logística',
    modality: 'Presencial',
    date: '2027-01-19 09:30',
    location: 'Sala Bahía Digital · Algeciras',
    trainer: 'Autoridad Portuaria',
    durationHours: 3,
    description: 'Encuentro con operadores logísticos y presentación de retos abiertos de digitalización.',
    attendees: [],
    surveySent: false,
  },
  {
    id: 'FM-03',
    kind: 'Formación',
    title: 'Masterclass: Integración EDI y gemelo digital portuario',
    center: 'Logística',
    modality: 'Híbrida',
    date: '2027-01-12 11:00',
    location: 'Centro Logística Algeciras',
    trainer: 'Carlos Mendoza',
    durationHours: 2,
    description: 'Estándares de intercambio de datos con terminales y aduanas en entornos reales.',
    attendees: [],
    surveySent: false,
  },
  {
    id: 'EV-02',
    kind: 'Evento',
    title: 'Workshop Monetización XR & Publishing',
    center: 'Videojuegos',
    modality: 'Presencial',
    date: '2027-01-26 11:00',
    location: 'Centro El Banco · Jaén',
    trainer: 'Lucía Serrano',
    durationHours: 2.5,
    description: 'Sesión práctica con publishers europeos sobre acuerdos de cofinanciación y lanzamientos.',
    attendees: [],
    surveySent: false,
  },
  {
    id: 'FM-04',
    kind: 'Formación',
    title: 'Bootcamp: Financiación pública y fiscalidad I+D gaming',
    center: 'Videojuegos',
    modality: 'Virtual',
    date: '2027-01-15 17:00',
    location: 'Aula virtual HNODOS',
    trainer: 'Equipo Legal & Fiscal',
    durationHours: 2,
    description: 'Deducciones fiscales, líneas ENISA y ayudas culturales compatibles con estudios indie.',
    attendees: [],
    surveySent: false,
  },
  {
    id: 'EV-04',
    kind: 'Evento',
    title: 'Encuentro Smart Mobility & Municipios Andaluces',
    center: 'Movilidad',
    modality: 'Híbrida',
    date: '2027-01-28 10:00',
    location: 'Centro Smart Mobility · Alhaurín',
    trainer: 'Nacho Martín',
    durationHours: 3,
    description: 'Mesa con ayuntamientos sobre pilotos de movilidad eléctrica, sensórica y última milla.',
    attendees: [],
    surveySent: false,
  },
  {
    id: 'FM-05',
    kind: 'Formación',
    title: 'Contratación pública y pilotos Sandbox urbano (Taller práctico)',
    center: 'Movilidad',
    modality: 'Presencial',
    date: '2027-01-20 10:30',
    location: 'Centro Smart Mobility · Alhaurín',
    trainer: 'Nacho Martín',
    durationHours: 2,
    description: 'Cómo estructurar pruebas de concepto con administraciones locales y escalar contratos.',
    attendees: [],
    surveySent: false,
  },
];

const INITIAL_RETOS: RetoItem[] = [
  {
    id: 'RET-01',
    title: 'Trazabilidad en tiempo real de contenedores refrigerados',
    tractora: 'Autoridad Portuaria Bahía de Algeciras',
    center: 'Logística',
    deadline: '2027-02-15',
    applications: [{ startup: 'PortChain AI SL', proposal: 'Sensores LoRaWAN + alerta predictiva integrada con TOS.', date: '15/12/2026', status: 'En evaluación' }],
  },
  {
    id: 'RET-02',
    title: 'Detección temprana de estrés hídrico low-cost',
    tractora: 'Cooperativas Agroalimentarias Almería',
    center: 'Agrotech',
    deadline: '2027-02-28',
    applications: [{ startup: 'AgroSense IoT SL', proposal: 'Nodo solar autónomo con calibración evapotranspiración.', date: '12/12/2026', status: 'Seleccionada' }],
  },
];

const INITIAL_OUTBOX: ApiOutboxItem[] = [
  {
    id: 'API-901',
    target: 'PIM API',
    endpoint: `POST ${PIM_URL}api/v1/hnodos-inbox/startups`,
    event: 'startup.exported',
    status: 'Enviado OK',
    timestamp: '18/11/2026 11:04',
    payload: { expediente: 'MA-2026-001', cif: 'B04982112', name: 'AgroSense IoT SL', irl: 7, center: 'Agrotech', verified: true },
  },
  {
    id: 'API-902',
    target: 'M365 SharePoint',
    endpoint: 'PUT https://graph.microsoft.com/v1.0/drives/mision/actas/ACT-202.pdf',
    event: 'acta.archived',
    status: 'Error',
    timestamp: '17/12/2026 09:50',
    payload: { actaId: 'ACT-202', center: 'Videojuegos', retryable: true },
  },
];

const INITIAL_POSTS: CommunityPost[] = [
  {
    id: 'PST-1',
    author: 'AgroSense IoT SL',
    role: 'Startup · Agrotech',
    center: 'Agrotech',
    tag: 'Logro',
    content: 'Cerramos nuestro primer contrato anual con cooperativa de 420 hectáreas tras el piloto del programa. ¡Gracias a los mentores!',
    likes: 18,
    createdAt: 'Hace 2 h',
    replies: [{ author: 'Elena Morales', text: 'Enhorabuena equipo, caso de éxito directo para el Demo Day.', date: 'Hace 1 h' }],
  },
  {
    id: 'PST-2',
    author: 'PortChain AI SL',
    role: 'Startup · Logística',
    center: 'Logística',
    tag: 'Pregunta',
    content: '¿Alguien ha preparado dossier técnico para CDTI Neotec 2027?',
    likes: 7,
    createdAt: 'Ayer',
    replies: [],
  },
  {
    id: 'PST-3',
    author: 'VeloGrid Mobility',
    role: 'Startup · Movilidad',
    center: 'Movilidad',
    tag: 'Recurso',
    content: 'Compartimos plantilla de presupuesto y cronograma para pilotos con ayuntamientos (sandbox urbano).',
    likes: 12,
    createdAt: 'Hace 2 días',
    replies: [],
  },
];

const INITIAL_PERKS: PerkItem[] = [
  { id: 'PK-1', provider: 'AWS Activate', value: 'Hasta 25.000 $ créditos', category: 'Cloud', description: 'Infraestructura cloud + soporte técnico para startups aceleradas.', redeemedBy: ['ST-01'] },
  { id: 'PK-2', provider: 'Google Cloud for Startups', value: '20.000 $ créditos IA/Cloud', category: 'IA & GPU', description: 'Acceso a Vertex AI, BigQuery y créditos de inferencia.', redeemedBy: [] },
  { id: 'PK-3', provider: 'Stripe', value: '0% comisión primeros 50k €', category: 'Pagos', description: 'Exención de fees en cobros B2B SaaS y facturación recurrente.', redeemedBy: ['ST-04'] },
  { id: 'PK-4', provider: 'Notion Plus', value: '6 meses gratis + IA', category: 'Productividad', description: 'Espacio colaborativo para producto, OKRs y wiki de equipo.', redeemedBy: [] },
  { id: 'PK-5', provider: 'Asesoría Legal & IP', value: '2 h revisión gratuita', category: 'Legal', description: 'Pacto de socios, RGPD y registro de marca europea.', redeemedBy: [] },
  { id: 'PK-6', provider: 'Unity / GPU Cloud XR', value: '4.000 € en licencias', category: 'IA & GPU', description: 'Renderizado inmersivo y kits de prueba para estudios Gaming/XR.', redeemedBy: [] },
];

interface HnodosContextValue {
  marcoPrograma: MarcoPrograma;
  setMarcoPrograma: (m: MarcoPrograma) => void;
  convocatoriaFilter: ConvocatoriaOpt;
  setConvocatoriaFilter: (c: ConvocatoriaOpt) => void;
  role: HgnRole;
  setRole: (r: HgnRole) => void;
  page: HgnPage;
  setPage: (p: HgnPage) => void;
  centerFilter: 'Todos' | Center;
  setCenterFilter: (c: 'Todos' | Center) => void;
  toast: string | null;
  notify: (msg: string) => void;
  clearToast: () => void;

  persons: RealPersonItem[];
  applicants: ApplicantItem[];
  addApplicant: (payload: { name: string; center: Center; city: string; program: ApplicantItem['program']; summary: string }) => void;
  editApplicant: (id: string, patch: Partial<Pick<ApplicantItem, 'name' | 'center' | 'city' | 'program' | 'summary'>>) => void;
  scoreApplicant: (id: string, scores: ApplicantItem['scores']) => void;
  advanceApplicant: (id: string, stage: ApplicantItem['stage']) => void;
  admitApplicant: (id: string) => void;

  startups: StartupItem[];
  createStartup: (payload: {
    center: Center;
    program: StartupItem['program'];
    convocatoria: Exclude<ConvocatoriaOpt, 'Todas'>;
    name: string;
    cif: string;
    incorporationDate: string;
    founderName: string;
    founderRole: string;
    founderDni?: string;
    signsOrBills: boolean;
  }) => { ok: boolean; reason?: string };
  updateStartup: (
    id: string,
    patch: Partial<Pick<StartupItem, 'name' | 'cif' | 'center' | 'program' | 'convocatoria' | 'incorporationDate' | 'batch' | 'irl' | 'mrr' | 'jobs' | 'mentor' | 'founders'>>
  ) => { ok: boolean; reason?: string };
  editStartupSelf: (
    id: string,
    patch: { name?: string; mrr?: number; jobs?: number; runwayMonths?: number; founders?: FounderMember[] }
  ) => void;
  centerConfigs: Record<Center, CenterConfig>;
  updateCenterConfig: (center: Center, patch: Partial<Pick<CenterConfig, 'city' | 'color' | 'goal'>>) => void;
  resetCenterColors: () => void;
  programMinimums: Record<StartupItem['program'], ProgramMinimumTargets>;
  updateProgramMinimums: (program: StartupItem['program'], mins: ProgramMinimumTargets, applyToActive: boolean) => void;
  convocatorias: string[];
  addConvocatoria: (name: string) => void;
  removeConvocatoria: (name: string) => void;
  catalogs: HnodosCatalogs;
  addCatalogItem: (key: keyof HnodosCatalogs, value: string) => void;
  removeCatalogItem: (key: keyof HnodosCatalogs, value: string) => void;
  promoteToAlumni: (id: string) => void;
  submitKpiCheckin: (startupId: string, entry: KpiEntry) => void;
  addAlumniMilestone: (startupId: string, stage: string, text: string) => void;
  deriveStartup: (startupId: string, destino: DerivationItem['destino'], motivo: string, accion?: DerivationItem['accion']) => void;
  exportStartupToPimApi: (startupId: string) => void;
  generateDocFromTemplate: (startupId: string, templateName: string) => void;
  signGeneratedDoc: (startupId: string, docId: string) => void;

  deliverables: DeliverableItem[];
  saveCanvas: (delivId: string, canvas: DeliverableItem['canvas'], submit: boolean) => void;
  runAiMentorCopilot: (delivId: string) => void;
  approveDeliverable: (delivId: string) => void;

  mentors: MentorItem[];
  addMentorPerson: (payload: {
    name: string;
    email: string;
    center: Center;
    specialty: string;
    type: MentorItem['type'];
    rateEur: number;
    titulacion: string;
    dni?: string;
    alsoDirector?: boolean;
    initialValidationStatus?: MentorItem['validationStatus'];
  }) => { ok: boolean; reason?: string };
  updateMentor: (
    mentorId: string,
    patch: Partial<Pick<MentorItem, 'name' | 'center' | 'specialty' | 'rateEur' | 'titulacion' | 'dni' | 'validationStatus'>>
  ) => void;
  assignMentor: (startupId: string, mentorId: string) => void;
  validateMentor: (mentorId: string, status: MentorItem['validationStatus']) => void;
  toggleCalendarSync: (mentorId: string, provider: 'google' | 'm365') => void;
  toggleAvailabilitySlot: (mentorId: string, slotKey: string) => void;

  sessions: MentoringSession[];
  bookSession: (startupId: string, mentorName: string, date: string) => void;
  rescheduleSession: (sessionId: string, newSlot: string, simulatedHoursUntil?: number) => { ok: boolean; reason?: string };
  markLateNoShowSession: (sessionId: string) => void;
  sendSessionReminder: (sessionId: string) => void;
  toggleSessionAutoReminder: (sessionId: string) => void;
  approveSessionBilling: (sessionId: string) => void;
  finishSessionAndCreateActa: (sessionId: string, transcript: string, agreements: string) => void;
  rateSession: (sessionId: string, nps: number) => void;

  actas: ActaItem[];
  signActa: (id: string, signer: string, justificacion: string) => void;
  validateActa: (id: string) => void;
  addSubsanacion: (id: string, author: string, reason: string) => void;
  saveInAppActaForm: (id: string, agreements: string, anexoSummary: string) => void;
  markPdfPreviewed: (id: string) => void;
  advanceActaLifecycle: (id: string, nextState: ActaLifecycleState) => { ok: boolean; reason?: string };

  spaces: SpaceItem[];
  addSpace: (payload: Omit<SpaceItem, 'id' | 'createdBy'>) => void;
  toggleSpaceActive: (id: string) => void;
  toggleSpacePublic: (id: string) => void;

  roomBookings: RoomBooking[];
  createBooking: (b: Omit<RoomBooking, 'id' | 'status' | 'note' | 'accessStatus' | 'decidedBy' | 'accessNote'>) => RoomBooking;
  resolveBooking: (id: string, status: 'Aprobada' | 'Rechazada', accessNote?: string) => void;

  events: EventItem[];
  registerForEvent: (eventId: string, participant: { name: string; email: string; profile: string; startupId?: string }) => void;
  createEvent: (payload: { kind: EventItem['kind']; title: string; center: Center; modality: EventItem['modality']; date: string; location: string; trainer?: string; description?: string }) => void;
  checkInAttendee: (eventId: string, attId: string) => void;
  sendEventSurvey: (eventId: string) => boolean;

  retos: RetoItem[];
  updateRetoAppStatus: (retoId: string, idx: number, status: RetoItem['applications'][number]['status']) => void;

  apiOutbox: ApiOutboxItem[];
  retryOutboxItem: (id: string) => void;

  posts: CommunityPost[];
  addPost: (tag: CommunityPost['tag'], content: string) => void;
  likePost: (id: string) => void;
  replyPost: (id: string, text: string) => void;

  perks: PerkItem[];
  addPerk: (perk: Omit<PerkItem, 'id' | 'redeemedBy'>) => void;
  redeemPerk: (perkId: string, startupId: string) => void;

  okrs: StartupOkrItem[];
  updateOkrProgress: (id: string, progressPct: number) => void;
  addOkr: (startupId: string, objective: string, keyResult: string, owner: string) => void;

  resetDemo: () => void;
}

const HnodosContext = createContext<HnodosContextValue | null>(null);

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export const HnodosProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const saved = loadState();
  const [marcoPrograma, setMarcoPrograma] = useState<MarcoPrograma>(saved?.marcoPrograma ?? 'Misión Andalucía');
  const [convocatoriaFilter, setConvocatoriaFilter] = useState<ConvocatoriaOpt>('Todas');
  const [role, setRole] = useState<HgnRole>('Director de Proyecto');
  const [page, setPage] = useState<HgnPage>('cockpit');
  const [centerFilter, setCenterFilter] = useState<'Todos' | Center>('Todos');
  const [toast, setToast] = useState<string | null>(null);

  const [persons, setPersons] = useState<RealPersonItem[]>(saved?.persons ?? INITIAL_PERSONS);
  const [applicants, setApplicants] = useState<ApplicantItem[]>(saved?.applicants ?? INITIAL_APPLICANTS);
  const [startups, setStartups] = useState<StartupItem[]>(saved?.startups ?? INITIAL_STARTUPS);
  const [deliverables, setDeliverables] = useState<DeliverableItem[]>(saved?.deliverables ?? makeInitialDeliverables());
  const [mentors, setMentors] = useState<MentorItem[]>(saved?.mentors ?? INITIAL_MENTORS);
  const [sessions, setSessions] = useState<MentoringSession[]>(saved?.sessions ?? INITIAL_SESSIONS);
  const [actas, setActas] = useState<ActaItem[]>(saved?.actas ?? INITIAL_ACTAS);
  const [spaces, setSpaces] = useState<SpaceItem[]>(saved?.spaces ?? INITIAL_SPACES);
  const [roomBookings, setRoomBookings] = useState<RoomBooking[]>(saved?.roomBookings ?? INITIAL_ROOMS);
  const [events, setEvents] = useState<EventItem[]>(saved?.events ?? INITIAL_EVENTS);
  const [retos, setRetos] = useState<RetoItem[]>(saved?.retos ?? INITIAL_RETOS);
  const [apiOutbox, setApiOutbox] = useState<ApiOutboxItem[]>(saved?.apiOutbox ?? INITIAL_OUTBOX);
  const [posts, setPosts] = useState<CommunityPost[]>(saved?.posts ?? INITIAL_POSTS);
  const [perks, setPerks] = useState<PerkItem[]>(saved?.perks ?? INITIAL_PERKS);
  const [okrs, setOkrs] = useState<StartupOkrItem[]>(saved?.okrs ?? INITIAL_OKRS);
  const [centerConfigs, setCenterConfigs] = useState<Record<Center, CenterConfig>>(saved?.centerConfigs ?? INITIAL_CENTER_CONFIGS);
  const [programMinimums, setProgramMinimums] = useState<Record<StartupItem['program'], ProgramMinimumTargets>>(saved?.programMinimums ?? INITIAL_PROGRAM_MINIMUMS);
  const [convocatorias, setConvocatorias] = useState<string[]>(saved?.convocatorias ?? [...CONVOCATORIAS_LIST]);
  const [catalogs, setCatalogs] = useState<HnodosCatalogs>(saved?.catalogs ?? INITIAL_CATALOGS);

  useEffect(() => {
    syncCenterColors(centerConfigs);
  }, [centerConfigs]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ marcoPrograma, persons, applicants, startups, deliverables, mentors, sessions, actas, spaces, roomBookings, events, retos, apiOutbox, posts, perks, okrs, centerConfigs, programMinimums, convocatorias, catalogs })
      );
    } catch { /* ignore */ }
  }, [marcoPrograma, persons, applicants, startups, deliverables, mentors, sessions, actas, spaces, roomBookings, events, retos, apiOutbox, posts, perks, okrs, centerConfigs, programMinimums, convocatorias, catalogs]);

  const notify = (msg: string) => setToast(msg);
  const today = () => '21/12/2026';

  const addApplicant: HnodosContextValue['addApplicant'] = (payload) => {
    const newApp: ApplicantItem = {
      id: `APP-${Date.now().toString().slice(-4)}`,
      name: payload.name.trim(),
      center: payload.center,
      city: payload.city.trim() || 'Andalucía',
      program: payload.program,
      stage: 'Recibida',
      summary: payload.summary.trim() || 'Candidatura registrada desde la plataforma.',
      submittedAt: today(),
      scores: { equipo: 75, traccion: 70, innovacion: 75, impacto: 75 },
    };
    setApplicants((prev) => [newApp, ...prev]);
    notify(`Candidatura "${newApp.name}" registrada en Candidaturas y Selección.`);
  };

  const editApplicant: HnodosContextValue['editApplicant'] = (id, patch) => {
    setApplicants((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)));
    notify('Datos de la candidatura actualizados.');
  };

  const scoreApplicant = (id: string, scores: ApplicantItem['scores']) => {
    setApplicants((prev) => prev.map((a) => (a.id === id ? { ...a, scores } : a)));
    notify('Evaluación de jurado actualizada.');
  };

  const advanceApplicant = (id: string, stage: ApplicantItem['stage']) => {
    setApplicants((prev) => prev.map((a) => (a.id === id ? { ...a, stage } : a)));
    notify(`Candidatura movida a "${stage}".`);
  };

  const admitApplicant = (id: string) => {
    const app = applicants.find((a) => a.id === id);
    if (!app || app.admittedStartupId) return;
    const num = startups.length + 1;
    const newId = `ST-0${num}`;
    const exp = `MA-2026-${String(num).padStart(3, '0')}`;
    const st: StartupItem = {
      id: newId,
      expediente: exp,
      cif: `B00${String(num).padStart(6, '0')}`,
      name: app.name,
      center: app.center,
      program: app.program,
      convocatoria: '2027 · 3ª (Nueva)',
      batch: 'Batch 1 · 2027',
      incorporationDate: today(),
      founders: [{ name: 'Fundador Principal', role: 'CEO', signsOrBills: true }],
      isAlumni: false,
      mentor: 'Sin asignar',
      irl: 4,
      health: 'Saludable',
      sessionsUsed: 0,
      sessionsTotal: 10,
      jobs: 2,
      mrr: 0,
      docsSigned: false,
      exportedToPim: false,
      lastCheckin: today(),
      minimums: { mentoriasDone: 0, mentoriasReq: 8, formacionesDone: 0, formacionesReq: 4, eventosDone: 0, eventosReq: 3 },
      kpiHistory: [{ month: 'Dic', mrr: 0, users: 10, jobs: 2, runwayMonths: 9 }],
      derivaciones: [],
      generatedDocs: [],
      alumniTimeline: [{ date: today(), stage: 'Admisión', text: `Admitida desde evaluación multi-jurado en ${app.center}.` }],
    };
    setStartups((prev) => [st, ...prev]);
    setDeliverables((prev) => [
      ...prev,
      ...MODULE_TEMPLATES.map((t) => ({
        id: `DEL-${newId}-${t.order}`,
        startupId: newId,
        ...t,
        status: 'Pendiente' as const,
        canvas: { problema: '', propuesta: '', cliente: '', metrica: '' },
      })),
    ]);
    setApplicants((prev) => prev.map((a) => (a.id === id ? { ...a, stage: 'Admitida', admittedStartupId: newId } : a)));
    notify(`${app.name} admitida en cohorte con expediente ${exp}.`);
  };

  const createStartup: HnodosContextValue['createStartup'] = (p) => {
    const cleanCif = p.cif.trim().toUpperCase();
    if (!p.program) return { ok: false, reason: 'El programa es obligatorio para crear la startup.' };
    if (!p.founderName.trim()) return { ok: false, reason: 'Debes indicar al menos un fundador obligatorio.' };
    if (p.signsOrBills && !p.founderDni?.trim()) {
      return { ok: false, reason: 'El DNI es obligatorio cuando la persona firma o cobra.' };
    }
    if (startups.some((s) => s.cif.toUpperCase() === cleanCif)) {
      return { ok: false, reason: `Ya existe una startup registrada con el CIF ${cleanCif} (control anti-duplicados).` };
    }
    const num = startups.length + 1;
    const newId = `ST-${Date.now().toString().slice(-4)}`;
    const exp = `MA-2027-${String(num).padStart(3, '0')}`;
    const st: StartupItem = {
      id: newId,
      expediente: exp,
      cif: cleanCif,
      name: p.name.trim(),
      center: p.center,
      program: p.program,
      convocatoria: p.convocatoria,
      batch: 'Batch 1 · 2027',
      incorporationDate: p.incorporationDate || today(),
      founders: [{ name: p.founderName.trim(), role: p.founderRole || 'CEO', dni: p.founderDni?.trim(), signsOrBills: p.signsOrBills }],
      isAlumni: false,
      mentor: 'Sin asignar',
      irl: 4,
      health: 'Saludable',
      sessionsUsed: 0,
      sessionsTotal: p.program === 'Incubación' ? 8 : 10,
      jobs: 1,
      mrr: 0,
      docsSigned: false,
      exportedToPim: false,
      lastCheckin: today(),
      minimums: {
        mentoriasDone: 0,
        mentoriasReq: programMinimums[p.program].mentoriasReq,
        formacionesDone: 0,
        formacionesReq: programMinimums[p.program].formacionesReq,
        eventosDone: 0,
        eventosReq: programMinimums[p.program].eventosReq,
      },
      kpiHistory: [{ month: 'Dic', mrr: 0, users: 1, jobs: 1, runwayMonths: 10 }],
      derivaciones: [],
      generatedDocs: [],
      alumniTimeline: [{ date: p.incorporationDate || today(), stage: 'Incorporación', text: `Ficha única creada (CIF ${cleanCif}) · fecha igual a firma de adhesión.` }],
    };
    setStartups((prev) => [st, ...prev]);
    notify(`Ficha única ${exp} (${st.name}) creada sin duplicados.`);
    return { ok: true };
  };

  const updateStartup: HnodosContextValue['updateStartup'] = (id, patch) => {
    if (patch.cif !== undefined) {
      const cleanCif = patch.cif.trim().toUpperCase();
      if (!cleanCif) return { ok: false, reason: 'El CIF no puede estar vacío.' };
      if (startups.some((s) => s.id !== id && s.cif.toUpperCase() === cleanCif)) {
        return { ok: false, reason: `Ya existe otra startup con el CIF ${cleanCif}.` };
      }
      patch = { ...patch, cif: cleanCif };
    }
    setStartups((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
    notify('Datos de la ficha única guardados.');
    return { ok: true };
  };

  const addMentorPerson: HnodosContextValue['addMentorPerson'] = (payload) => {
    if (!payload.name.trim() || !payload.email.trim()) {
      return { ok: false, reason: 'Nombre y correo electrónico son obligatorios.' };
    }
    if (payload.rateEur > 0 && !payload.dni?.trim()) {
      return { ok: false, reason: 'El DNI es obligatorio cuando la persona cobra por sesión.' };
    }
    const cleanName = payload.name.trim();
    const newMentor: MentorItem = {
      id: `MEN-${Date.now().toString().slice(-4)}`,
      name: cleanName,
      center: payload.center,
      specialty: payload.specialty.trim() || 'Estrategia y negocio',
      type: payload.type,
      rateEur: Math.max(0, Number(payload.rateEur) || 0),
      hoursUsed: 0,
      hoursMax: 25,
      cvFile: `CV_${cleanName.replace(/\s+/g, '_')}.pdf`,
      titulacion: payload.titulacion.trim() || 'Pendiente de adjuntar',
      anexoValidacion: payload.initialValidationStatus === 'Validado' ? 'Validación previa verificada' : 'Anexo_pendiente.pdf',
      dni: payload.dni?.trim() || 'Opcional (no cobra)',
      validationStatus: payload.initialValidationStatus ?? 'Pendiente',
      calendarConnected: { google: false, m365: false },
      availability: {
        'Lun 09:30': true,
        'Mar 11:30': true,
        'Jue 16:00': true,
      },
    };
    const newPerson: RealPersonItem = {
      id: `PER-${Date.now().toString().slice(-4)}`,
      name: cleanName,
      email: payload.email.trim(),
      dni: payload.dni?.trim() || undefined,
      dniRequiredReason: payload.rateEur > 0 ? 'Mentor externo que factura' : 'Opcional (no firma ni cobra)',
      roles: [
        { role: 'Mentor / Formador', scope: payload.center },
        ...(payload.alsoDirector ? [{ role: 'Director de Nodo' as HgnRole, scope: payload.center }] : []),
      ],
      startupsLinked: [],
    };
    setMentors((prev) => [newMentor, ...prev]);
    setPersons((prev) => [newPerson, ...prev]);
    notify(`Persona y mentor "${cleanName}" añadidos sin duplicados.`);
    return { ok: true };
  };

  const updateMentor: HnodosContextValue['updateMentor'] = (mentorId, patch) => {
    setMentors((prev) => prev.map((m) => (m.id === mentorId ? { ...m, ...patch } : m)));
    notify('Datos del mentor actualizados.');
  };

  const promoteToAlumni = (id: string) => {
    setStartups((prev) =>
      prev.map((s) =>
        s.id === id
          ? {
              ...s,
              isAlumni: true,
              alumniTimeline: [{ date: today(), stage: 'Paso a Red Alumni', text: 'Graduación completada y paso automático a seguimiento Alumni.' }, ...s.alumniTimeline],
            }
          : s
      )
    );
    notify('Startup promocionada a la Red Alumni.');
  };

  const submitKpiCheckin = (startupId: string, entry: KpiEntry) => {
    setStartups((prev) =>
      prev.map((s) => {
        if (s.id !== startupId) return s;
        const health: StartupItem['health'] =
          entry.runwayMonths < 4 ? 'En Riesgo' : entry.runwayMonths < 7 ? 'Atención' : 'Saludable';
        return { ...s, mrr: entry.mrr, jobs: entry.jobs, health, lastCheckin: today(), kpiHistory: [...s.kpiHistory, entry].slice(-6) };
      })
    );
    notify(`Check-in KPI (${entry.month}) guardado y salud recalculada.`);
  };

  const addAlumniMilestone = (startupId: string, stage: string, text: string) => {
    setStartups((prev) =>
      prev.map((s) => (s.id === startupId ? { ...s, alumniTimeline: [{ date: today(), stage, text }, ...s.alumniTimeline] } : s))
    );
    notify('Hito Alumni registrado.');
  };

  const deriveStartup = (
    startupId: string,
    destino: DerivationItem['destino'],
    motivo: string,
    accion: DerivationItem['accion'] = 'Añadir a programa'
  ) => {
    setStartups((prev) =>
      prev.map((s) =>
        s.id === startupId
          ? {
              ...s,
              derivaciones: [
                { id: `PRG-${Date.now().toString().slice(-3)}`, destino, accion, motivo, solicitadoPor: role, fecha: today() },
                ...s.derivaciones,
              ],
            }
          : s
      )
    );
    if (destino === 'Inversión (PIM)') exportStartupToPimApi(startupId);
    else notify(accion === 'Derivar' ? `Startup derivada hacia ${destino}.` : `Startup añadida al programa ${destino}.`);
  };

  const exportStartupToPimApi = (startupId: string) => {
    const st = startups.find((s) => s.id === startupId);
    if (!st) return;
    setStartups((prev) => prev.map((s) => (s.id === startupId ? { ...s, exportedToPim: true } : s)));
    setApiOutbox((prev) => [
      {
        id: `API-${Date.now().toString().slice(-4)}`,
        target: 'PIM API',
        endpoint: `POST ${PIM_URL}api/v1/hnodos-inbox/startups`,
        event: 'startup.exported',
        status: 'Enviado OK',
        timestamp: `${today()} · ahora`,
        payload: { expediente: st.expediente, cif: st.cif, name: st.name, center: st.center, irl: st.irl, mrr: st.mrr, jobs: st.jobs, verified: true },
      },
      ...prev,
    ]);
    notify(`Payload API enviado a PIM para ${st.name} (${st.expediente}).`);
  };

  const generateDocFromTemplate = (startupId: string, templateName: string) => {
    const st = startups.find((s) => s.id === startupId);
    if (!st) return;
    setStartups((prev) =>
      prev.map((s) =>
        s.id === startupId
          ? {
              ...s,
              generatedDocs: [
                { id: `DOC-${Date.now().toString().slice(-3)}`, templateName, createdAt: today(), signed: false, preview: `${templateName} generado desde ${st.expediente} (${st.name} · ${st.center}).` },
                ...s.generatedDocs,
              ],
            }
          : s
      )
    );
    notify(`Borrador "${templateName}" vinculado al expediente ${st.expediente}.`);
  };

  const signGeneratedDoc = (startupId: string, docId: string) => {
    setStartups((prev) =>
      prev.map((s) =>
        s.id === startupId
          ? { ...s, docsSigned: true, generatedDocs: s.generatedDocs.map((d) => (d.id === docId ? { ...d, signed: true } : d)) }
          : s
      )
    );
    notify(`Documento ${docId} sellado con AutoFirma v1.9.`);
  };

  const saveCanvas = (delivId: string, canvas: DeliverableItem['canvas'], submit: boolean) => {
    setDeliverables((prev) => prev.map((d) => (d.id === delivId ? { ...d, canvas, status: submit ? 'Entregado' : d.status } : d)));
    notify(submit ? 'Canvas enviado para revisión de mentor.' : 'Borrador guardado.');
  };

  const runAiMentorCopilot = (delivId: string) => {
    const item = deliverables.find((d) => d.id === delivId);
    if (!item) return;
    const filled = Object.values(item.canvas).filter((v) => v.trim().length > 10).length;
    setDeliverables((prev) =>
      prev.map((d) =>
        d.id === delivId
          ? {
              ...d,
              aiFeedback: {
                maturity: filled >= 3 ? 'Madurez Alta (86/100)' : 'Madurez Inicial (58/100)',
                strengths: filled >= 3 ? 'Estructura clara entre problema, propuesta y cliente objetivo.' : 'Buen punto de partida; falta detallar evidencia cuantitativa.',
                risks: 'Conviene respaldar la métrica de retorno con al menos 2 clientes piloto verificables.',
                questionsForMentor: [
                  `¿Cómo reducir el ciclo de venta en el módulo "${item.module}"?`,
                  '¿Qué supuesto económico es más sensible si el cliente pospone la firma?',
                ],
                nextActions: ['Reforzar tabla de evidencia comercial', 'Preparar slide ejecutivo para PIM'],
              },
            }
          : d
      )
    );
    notify('Copiloto Mentor IA completó el diagnóstico del módulo.');
  };

  const approveDeliverable = (delivId: string) => {
    setDeliverables((prev) => prev.map((d) => (d.id === delivId ? { ...d, status: 'Aprobado' } : d)));
    notify('Módulo aprobado en el itinerario.');
  };

  const assignMentor = (startupId: string, mentorId: string) => {
    const men = mentors.find((m) => m.id === mentorId);
    const st = startups.find((s) => s.id === startupId);
    if (!men || !st) return;
    setStartups((prev) => prev.map((s) => (s.id === startupId ? { ...s, mentor: men.name } : s)));
    notify(`Mentor ${men.name} asignado a ${st.name}.`);
  };

  const validateMentor = (mentorId: string, status: MentorItem['validationStatus']) => {
    setMentors((prev) => prev.map((m) => (m.id === mentorId ? { ...m, validationStatus: status } : m)));
    notify(`Mentor actualizado a estado "${status}".`);
  };

  const toggleCalendarSync = (mentorId: string, provider: 'google' | 'm365') => {
    setMentors((prev) =>
      prev.map((m) =>
        m.id === mentorId
          ? { ...m, calendarConnected: { ...m.calendarConnected, [provider]: !m.calendarConnected[provider] } }
          : m
      )
    );
    notify(`Sincronización ${provider === 'google' ? 'Google Calendar' : 'Outlook M365'} actualizada.`);
  };

  const toggleAvailabilitySlot = (mentorId: string, slotKey: string) => {
    setMentors((prev) =>
      prev.map((m) =>
        m.id === mentorId
          ? { ...m, availability: { ...m.availability, [slotKey]: !m.availability[slotKey] } }
          : m
      )
    );
  };

  const bookSession = (startupId: string, mentorName: string, date: string) => {
    const st = startups.find((s) => s.id === startupId);
    if (!st) return;
    setSessions((prev) => [
      {
        id: `SES-${Date.now().toString().slice(-3)}`,
        startupId,
        startupName: st.name,
        mentorName,
        center: st.center,
        date,
        durationHours: 1,
        status: 'Programada',
        meetingUrl: 'https://teams.microsoft.com/l/meetup-join/hnodos-officehour',
        reminderAuto24h: true,
        hoursUntilSession: 48,
        billingStatus: 'Pendiente validar',
        liveTranscriptLines: [`[00:00] Sesión agendada desde calendario conectado (${date}).`],
      },
      ...prev,
    ]);
    setMentors((prev) => prev.map((m) => (m.name === mentorName ? { ...m, hoursUsed: Math.min(m.hoursMax, m.hoursUsed + 1) } : m)));
    notify(`Mentoría agendada con ${mentorName} (${date}) · recordatorio 24h activado.`);
  };

  const rescheduleSession: HnodosContextValue['rescheduleSession'] = (sessionId, newSlot, simulatedHoursUntil) => {
    const ses = sessions.find((s) => s.id === sessionId);
    if (!ses) return { ok: false, reason: 'Sesión no encontrada.' };
    const hours = simulatedHoursUntil ?? ses.hoursUntilSession ?? 36;
    if (hours < 24) {
      return {
        ok: false,
        reason: 'Solo se puede cambiar una reserva con mínimo 24 horas de antelación. Si no se realiza a tiempo, la sesión cuenta como realizada.',
      };
    }
    setSessions((prev) =>
      prev.map((s) =>
        s.id === sessionId
          ? {
              ...s,
              date: newSlot,
              hoursUntilSession: Math.max(24, hours),
              rescheduleNote: `Reprogramada desde ${s.date} a ${newSlot} (${hours} h antelación)`,
            }
          : s
      )
    );
    notify(`Reserva cambiada a ${newSlot} (antelación verificada ≥ 24 h).`);
    return { ok: true };
  };

  const markLateNoShowSession = (sessionId: string) => {
    const ses = sessions.find((s) => s.id === sessionId);
    if (!ses) return;
    setSessions((prev) =>
      prev.map((s) =>
        s.id === sessionId
          ? {
              ...s,
              status: 'Finalizada',
              rescheduleNote: 'Cambio/cancelación tardía (< 24 h) — cuenta como realizada',
              billingStatus: 'Listo facturar',
            }
          : s
      )
    );
    setStartups((prev) =>
      prev.map((st) =>
        st.id === ses.startupId
          ? {
              ...st,
              sessionsUsed: Math.min(st.sessionsTotal, st.sessionsUsed + 1),
              minimums: { ...st.minimums, mentoriasDone: st.minimums.mentoriasDone + 1 },
            }
          : st
      )
    );
    notify(`Sesión con ${ses.startupName} marcada como realizada por cambio tardío (< 24 h).`);
  };

  const sendSessionReminder = (sessionId: string) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === sessionId ? { ...s, reminderSentAt: `${today()} ahora` } : s))
    );
    notify('Recordatorio automático enviado por email y calendario a startup y mentor.');
  };

  const toggleSessionAutoReminder = (sessionId: string) => {
    setSessions((prev) => prev.map((s) => (s.id === sessionId ? { ...s, reminderAuto24h: !s.reminderAuto24h } : s)));
  };

  const approveSessionBilling = (sessionId: string) => {
    setSessions((prev) => prev.map((s) => (s.id === sessionId ? { ...s, billingStatus: 'Facturado' } : s)));
    notify('Sesión imputada al presupuesto del encargo como Facturada.');
  };

  const finishSessionAndCreateActa = (sessionId: string, transcript: string, agreements: string) => {
    const ses = sessions.find((s) => s.id === sessionId);
    if (!ses) return;
    const actaId = `ACT-${Date.now().toString().slice(-3)}`;
    setSessions((prev) =>
      prev.map((s) => (s.id === sessionId ? { ...s, status: 'Finalizada', transcript, actaId, billingStatus: 'Listo facturar' } : s))
    );
    setStartups((prev) =>
      prev.map((st) =>
        st.id === ses.startupId
          ? {
              ...st,
              sessionsUsed: Math.min(st.sessionsTotal, st.sessionsUsed + 1),
              minimums: { ...st.minimums, mentoriasDone: st.minimums.mentoriasDone + 1 },
            }
          : st
      )
    );
    setActas((prev) => [
      {
        id: actaId,
        kind: 'Mentoría',
        title: `Acta automática · ${ses.startupName} (${ses.mentorName})`,
        startupName: ses.startupName,
        center: ses.center,
        convocatoria: '2026 · 2ª (Activa)',
        state: 'Pendiente firma Director de Nodo',
        lifecycleState: 'Ejecutada',
        hasInAppForm: true,
        hasPdfPreviewed: false,
        hasSignedEvidence: false,
        anexoSummary: `Generada en app desde transcripción de llamada (${ses.durationHours} h).`,
        createdAt: today(),
        agreements,
        subsanaciones: [],
      },
      ...prev,
    ]);
    notify(`Llamada finalizada · Acta ${actaId} creada en formulario y mínimo +1 sumado a ${ses.startupName}.`);
  };

  const rateSession = (sessionId: string, nps: number) => {
    setSessions((prev) => prev.map((s) => (s.id === sessionId ? { ...s, nps } : s)));
    notify(`Valoración post-sesión (${nps}/10) registrada.`);
  };

  const signActa = (id: string, signer: string, justificacion: string) => {
    setActas((prev) =>
      prev.map((a) =>
        a.id === id
          ? {
              ...a,
              state: 'Pendiente validación',
              hasSignedEvidence: true,
              firmante: `${signer} (AutoFirma)`,
              justificacionFirma: justificacion,
              pdfHash: `sha256:${Math.random().toString(16).slice(2, 10)}...9c`,
            }
          : a
      )
    );
    notify(`Acta ${id} firmada con AutoFirma v1.9 · evidencia lista para validación.`);
  };

  const validateActa = (id: string) => {
    const a = actas.find((x) => x.id === id);
    if (!a) return;
    if (!a.hasInAppForm || !a.hasSignedEvidence) {
      notify('Bloqueado: no se puede validar sin formulario de acta completo y evidencia firmada.');
      return;
    }
    setActas((prev) => prev.map((x) => (x.id === id ? { ...x, state: 'Validado', lifecycleState: 'Validada' } : x)));
    notify(`Acta ${id} validada oficialmente.`);
  };

  const addSubsanacion = (id: string, author: string, reason: string) => {
    setActas((prev) =>
      prev.map((a) => (a.id === id ? { ...a, state: 'Pendiente subsanación', subsanaciones: [{ date: today(), author, reason }, ...a.subsanaciones] } : a))
    );
    notify(`Subsanación registrada en ${id}.`);
  };

  const saveInAppActaForm = (id: string, agreements: string, anexoSummary: string) => {
    setActas((prev) =>
      prev.map((a) => (a.id === id ? { ...a, agreements, anexoSummary, hasInAppForm: true, state: a.state === 'Borrador' ? 'Pendiente firma Director de Nodo' : a.state } : a))
    );
    notify(`Acta y anexo de ${id} guardados en formulario (sin plantillas Word).`);
  };

  const markPdfPreviewed = (id: string) => {
    setActas((prev) => prev.map((a) => (a.id === id ? { ...a, hasPdfPreviewed: true } : a)));
  };

  const advanceActaLifecycle = (id: string, nextState: ActaLifecycleState) => {
    const a = actas.find((x) => x.id === id);
    if (!a) return { ok: false, reason: 'No encontrada' };
    if ((nextState === 'Validada' || nextState === 'Cerrada') && (!a.hasInAppForm || !a.hasSignedEvidence)) {
      const reason = 'Completa el acta, el anexo y la firma electrónica antes de validar.';
      notify(reason);
      return { ok: false, reason };
    }
    setActas((prev) =>
      prev.map((x) => (x.id === id ? { ...x, lifecycleState: nextState, state: nextState === 'Validada' || nextState === 'Cerrada' ? 'Validado' : x.state } : x))
    );
    notify(`Actividad ${id} actualizada a "${nextState}".`);
    return { ok: true };
  };

  const addSpace: HnodosContextValue['addSpace'] = (payload) => {
    const next: SpaceItem = {
      id: `SP-${Date.now().toString().slice(-4)}`,
      ...payload,
      createdBy: 'Socio Local',
    };
    setSpaces((prev) => [next, ...prev]);
    notify(`Espacio "${next.name}" creado en ${next.center}.`);
  };

  const toggleSpaceActive = (id: string) => {
    setSpaces((prev) => prev.map((s) => (s.id === id ? { ...s, active: !s.active } : s)));
    notify('Disponibilidad del espacio actualizada.');
  };

  const toggleSpacePublic = (id: string) => {
    setSpaces((prev) => prev.map((s) => (s.id === id ? { ...s, publicAllowed: !s.publicAllowed } : s)));
    notify('Visibilidad pública del espacio actualizada.');
  };

  const createBooking: HnodosContextValue['createBooking'] = (b) => {
    const created: RoomBooking = {
      id: `BK-${Date.now().toString().slice(-4)}`,
      ...b,
      status: 'Pendiente Socio Local',
      accessStatus: 'Pendiente de autorización',
      note: 'Solicitud enviada al Socio Local para revisión y autorización de acceso.',
    };
    setRoomBookings((prev) => [created, ...prev]);
    notify(`Solicitud enviada al Socio Local (${b.room} · ${b.center}).`);
    return created;
  };

  const resolveBooking = (id: string, status: 'Aprobada' | 'Rechazada', accessNote?: string) => {
    const cleanNote = accessNote?.trim();
    const isOk = status === 'Aprobada';
    setRoomBookings((prev) =>
      prev.map((b) =>
        b.id === id
          ? {
              ...b,
              status,
              accessStatus: isOk ? 'Acceso autorizado' : 'Acceso denegado',
              decidedBy: 'Socio Local (Ayuntamiento)',
              accessNote: cleanNote || (isOk ? 'Acceso autorizado por Socio Local.' : 'Solicitud denegada por disponibilidad del centro.'),
              note: isOk
                ? `Aprobada por Socio Local · Acceso autorizado${cleanNote ? ` (${cleanNote})` : ''}.`
                : `Rechazada por Socio Local · Sin autorización de acceso${cleanNote ? ` (${cleanNote})` : ''}.`,
            }
          : b
      )
    );
    notify(`Solicitud ${id}: ${isOk ? 'aprobada (acceso autorizado)' : 'rechazada (acceso denegado)'}.`);
  };

  const registerForEvent: HnodosContextValue['registerForEvent'] = (eventId, participant) => {
    const ev = events.find((e) => e.id === eventId);
    if (!ev) return;
    const exists = ev.attendees.some(
      (a) => a.email.toLowerCase() === participant.email.toLowerCase() || a.name.toLowerCase() === participant.name.toLowerCase()
    );
    if (exists) {
      notify(`Ya estás inscrito en "${ev.title}".`);
      return;
    }
    const qr = `MIS-${eventId.replace(/[^A-Z0-9]/gi, '')}-${Math.floor(1000 + Math.random() * 9000)}`;
    setEvents((prev) =>
      prev.map((e) =>
        e.id === eventId
          ? {
              ...e,
              attendees: [
                ...e.attendees,
                { id: `AT-${Date.now().toString().slice(-4)}`, name: participant.name, email: participant.email, profile: participant.profile, qr, checkedIn: false },
              ],
            }
          : e
      )
    );
    if (participant.startupId) {
      setStartups((prev) =>
        prev.map((s) =>
          s.id === participant.startupId
            ? {
                ...s,
                minimums: {
                  ...s.minimums,
                  formacionesDone: ev.kind === 'Formación' ? s.minimums.formacionesDone + 1 : s.minimums.formacionesDone,
                  eventosDone: ev.kind === 'Evento' ? s.minimums.eventosDone + 1 : s.minimums.eventosDone,
                },
              }
            : s
        )
      );
    }
    notify(`Inscripción confirmada en "${ev.title}" · Pase QR ${qr}.`);
  };

  const createEvent: HnodosContextValue['createEvent'] = (payload) => {
    const prefix = payload.kind === 'Formación' ? 'FM' : 'EV';
    const newEv: EventItem = {
      id: `${prefix}-${Date.now().toString().slice(-3)}`,
      kind: payload.kind,
      title: payload.title.trim(),
      center: payload.center,
      modality: payload.modality,
      date: payload.date,
      location: payload.location.trim() || `Centro ${payload.center}`,
      trainer: payload.trainer?.trim() || `Equipo ${payload.center}`,
      description: payload.description?.trim() || '',
      attendees: [],
      surveySent: false,
    };
    setEvents((prev) => [newEv, ...prev]);
    notify(`${newEv.kind} "${newEv.title}" creada en ${newEv.center}.`);
  };

  const checkInAttendee = (eventId: string, attId: string) => {
    setEvents((prev) =>
      prev.map((ev) => (ev.id === eventId ? { ...ev, attendees: ev.attendees.map((a) => (a.id === attId ? { ...a, checkedIn: true } : a)) } : ev))
    );
    notify('Check-in QR validado en sala.');
  };

  const sendEventSurvey = (eventId: string) => {
    const ev = events.find((e) => e.id === eventId);
    if (!ev || ev.attendees.filter((a) => a.checkedIn).length === 0) {
      notify('Bloqueado: no hay asistentes con check-in QR validado.');
      return false;
    }
    setEvents((prev) => prev.map((e) => (e.id === eventId ? { ...e, surveySent: true, surveyAvg: 4.8 } : e)));
    notify('Encuesta enviada exclusivamente a asistentes con check-in QR.');
    return true;
  };

  const updateRetoAppStatus = (retoId: string, idx: number, status: RetoItem['applications'][number]['status']) => {
    setRetos((prev) =>
      prev.map((r) => (r.id === retoId ? { ...r, applications: r.applications.map((a, i) => (i === idx ? { ...a, status } : a)) } : r))
    );
    notify(`Candidatura actualizada a "${status}".`);
  };

  const retryOutboxItem = (id: string) => {
    setApiOutbox((prev) => prev.map((o) => (o.id === id ? { ...o, status: 'Reintentado OK', timestamp: `${today()} · ahora` } : o)));
    notify(`Evento API ${id} reintentado correctamente.`);
  };

  const addPost = (tag: CommunityPost['tag'], content: string) => {
    setPosts((prev) => [{ id: `PST-${Date.now().toString().slice(-3)}`, author: role, role, center: centerFilter === 'Todos' ? 'General' : centerFilter, tag, content, likes: 1, createdAt: 'Ahora', replies: [] }, ...prev]);
    notify('Publicación compartida en Comunidad.');
  };

  const likePost = (id: string) => setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, likes: p.likes + 1 } : p)));
  const replyPost = (id: string, text: string) => setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, replies: [...p.replies, { author: role, text, date: 'Ahora' }] } : p)));

  const addPerk: HnodosContextValue['addPerk'] = (perk) => {
    setPerks((prev) => [{ id: `PK-${Date.now().toString().slice(-3)}`, ...perk, redeemedBy: [] }, ...prev]);
    notify(`Ventaja "${perk.provider}" añadida al catálogo.`);
  };

  const redeemPerk = (perkId: string, startupId: string) => {
    setPerks((prev) => prev.map((pk) => (pk.id === perkId && !pk.redeemedBy.includes(startupId) ? { ...pk, redeemedBy: [...pk.redeemedBy, startupId] } : pk)));
    notify('Perk activado para la startup.');
  };

  const updateOkrProgress = (id: string, progressPct: number) => {
    setOkrs((prev) => prev.map((o) => (o.id === id ? { ...o, progressPct: Math.max(0, Math.min(100, progressPct)) } : o)));
  };

  const addOkr = (startupId: string, objective: string, keyResult: string, owner: string) => {
    setOkrs((prev) => [
      { id: `OKR-${Date.now().toString().slice(-4)}`, startupId, objective: objective.trim(), keyResult: keyResult.trim(), progressPct: 10, quarter: 'Q1 2027', owner: owner.trim() || 'Equipo' },
      ...prev,
    ]);
    notify('Nuevo OKR trimestral añadido a la startup.');
  };

  const editStartupSelf: HnodosContextValue['editStartupSelf'] = (id, patch) => {
    setStartups((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const nextHistory =
          patch.runwayMonths !== undefined && s.kpiHistory.length > 0
            ? s.kpiHistory.map((k, idx) => (idx === s.kpiHistory.length - 1 ? { ...k, runwayMonths: patch.runwayMonths!, mrr: patch.mrr ?? k.mrr, jobs: patch.jobs ?? k.jobs } : k))
            : s.kpiHistory;
        return {
          ...s,
          ...(patch.name?.trim() ? { name: patch.name.trim() } : {}),
          ...(patch.mrr !== undefined ? { mrr: patch.mrr } : {}),
          ...(patch.jobs !== undefined ? { jobs: patch.jobs } : {}),
          ...(patch.founders ? { founders: patch.founders } : {}),
          kpiHistory: nextHistory,
        };
      })
    );
    notify('Tus datos básicos se han guardado correctamente.');
  };

  const updateCenterConfig: HnodosContextValue['updateCenterConfig'] = (center, patch) => {
    setCenterConfigs((prev) => {
      const next = { ...prev, [center]: { ...prev[center], ...patch } };
      syncCenterColors(next);
      return next;
    });
  };

  const resetCenterColors = () => {
    setCenterConfigs((prev) => {
      const next: Record<Center, CenterConfig> = {
        Agrotech: { ...prev.Agrotech, color: OFFICIAL_CENTER_COLORS.Agrotech },
        Logística: { ...prev.Logística, color: OFFICIAL_CENTER_COLORS.Logística },
        Videojuegos: { ...prev.Videojuegos, color: OFFICIAL_CENTER_COLORS.Videojuegos },
        Movilidad: { ...prev.Movilidad, color: OFFICIAL_CENTER_COLORS.Movilidad },
      };
      syncCenterColors(next);
      return next;
    });
    notify('Colores oficiales de Misión Andalucía restaurados.');
  };

  const updateProgramMinimums: HnodosContextValue['updateProgramMinimums'] = (program, mins, applyToActive) => {
    setProgramMinimums((prev) => ({ ...prev, [program]: mins }));
    if (applyToActive) {
      setStartups((prev) =>
        prev.map((s) =>
          s.program === program && !s.isAlumni
            ? { ...s, minimums: { ...s.minimums, ...mins } }
            : s
        )
      );
    }
    notify(`Mínimos actualizados para ${program}.`);
  };

  const addConvocatoria = (name: string) => {
    const clean = name.trim();
    if (!clean || convocatorias.includes(clean)) return;
    setConvocatorias((prev) => [...prev, clean]);
    notify(`Convocatoria "${clean}" añadida.`);
  };

  const removeConvocatoria = (name: string) => {
    if (convocatorias.length <= 1) return;
    setConvocatorias((prev) => prev.filter((c) => c !== name));
    notify(`Convocatoria "${name}" eliminada.`);
  };

  const addCatalogItem = (key: keyof HnodosCatalogs, value: string) => {
    const clean = value.trim();
    if (!clean || catalogs[key].includes(clean)) return;
    setCatalogs((prev) => ({ ...prev, [key]: [...prev[key], clean] }));
    notify(`Opción "${clean}" añadida.`);
  };

  const removeCatalogItem = (key: keyof HnodosCatalogs, value: string) => {
    setCatalogs((prev) => ({ ...prev, [key]: prev[key].filter((x) => x !== value) }));
  };

  const resetDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    setMarcoPrograma('Misión Andalucía');
    setConvocatoriaFilter('Todas');
    setPersons(INITIAL_PERSONS);
    setApplicants(INITIAL_APPLICANTS);
    setStartups(INITIAL_STARTUPS);
    setDeliverables(makeInitialDeliverables());
    setMentors(INITIAL_MENTORS);
    setSessions(INITIAL_SESSIONS);
    setActas(INITIAL_ACTAS);
    setSpaces(INITIAL_SPACES);
    setRoomBookings(INITIAL_ROOMS);
    setEvents(INITIAL_EVENTS);
    setRetos(INITIAL_RETOS);
    setApiOutbox(INITIAL_OUTBOX);
    setPosts(INITIAL_POSTS);
    setPerks(INITIAL_PERKS);
    setOkrs(INITIAL_OKRS);
    setCenterConfigs(INITIAL_CENTER_CONFIGS);
    setProgramMinimums(INITIAL_PROGRAM_MINIMUMS);
    setConvocatorias([...CONVOCATORIAS_LIST]);
    setCatalogs(INITIAL_CATALOGS);
    syncCenterColors(INITIAL_CENTER_CONFIGS);
    notify('Datos de demostración restaurados.');
  };

  return (
    <HnodosContext.Provider
      value={{
        marcoPrograma, setMarcoPrograma, convocatoriaFilter, setConvocatoriaFilter,
        role, setRole, page, setPage, centerFilter, setCenterFilter, toast, notify, clearToast: () => setToast(null),
        persons, applicants, addApplicant, editApplicant, scoreApplicant, advanceApplicant, admitApplicant,
        startups, createStartup, updateStartup, editStartupSelf, promoteToAlumni, submitKpiCheckin, addAlumniMilestone, deriveStartup, exportStartupToPimApi, generateDocFromTemplate, signGeneratedDoc,
        centerConfigs, updateCenterConfig, resetCenterColors,
        programMinimums, updateProgramMinimums,
        convocatorias, addConvocatoria, removeConvocatoria,
        catalogs, addCatalogItem, removeCatalogItem,
        deliverables, saveCanvas, runAiMentorCopilot, approveDeliverable,
        mentors, addMentorPerson, updateMentor, assignMentor, validateMentor, toggleCalendarSync, toggleAvailabilitySlot,
        sessions, bookSession, rescheduleSession, markLateNoShowSession, sendSessionReminder, toggleSessionAutoReminder, approveSessionBilling, finishSessionAndCreateActa, rateSession,
        actas, signActa, validateActa, addSubsanacion, saveInAppActaForm, markPdfPreviewed, advanceActaLifecycle,
        spaces, addSpace, toggleSpaceActive, toggleSpacePublic,
        roomBookings, createBooking, resolveBooking,
        events, registerForEvent, createEvent, checkInAttendee, sendEventSurvey,
        retos, updateRetoAppStatus,
        apiOutbox, retryOutboxItem,
        posts, addPost, likePost, replyPost,
        perks, addPerk, redeemPerk,
        okrs, updateOkrProgress, addOkr,
        resetDemo,
      }}
    >
      {children}
    </HnodosContext.Provider>
  );
};

export function useHnodos(): HnodosContextValue {
  const ctx = useContext(HnodosContext);
  if (!ctx) throw new Error('useHnodos must be used inside HnodosProvider');
  return ctx;
}
