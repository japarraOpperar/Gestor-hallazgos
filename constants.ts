import { FindingType, DropdownOption } from './types';

// MOCK DATA FOR DROPDOWNS (Simulating "Desplegables" Sheet)
export const CITIES: DropdownOption[] = [
  { label: 'Bogotá', value: 'Bogotá' },
  { label: 'Medellín', value: 'Medellín' },
  { label: 'Cali', value: 'Cali' },
];

export const OPERATIONS: DropdownOption[] = [
  { label: 'Operación Norte', value: 'OpNorte', parentId: 'Bogotá' },
  { label: 'Operación Sur', value: 'OpSur', parentId: 'Bogotá' },
  { label: 'Operación Centro', value: 'OpCentro', parentId: 'Medellín' },
  { label: 'Operación Valle', value: 'OpValle', parentId: 'Cali' },
];

export const AREAS: DropdownOption[] = [
  { label: 'Logística', value: 'Logística' },
  { label: 'Producción', value: 'Producción' },
  { label: 'Calidad', value: 'Calidad' },
  { label: 'Mantenimiento', value: 'Mantenimiento' },
];

export const CATEGORIES_6M: DropdownOption[] = [
  { label: 'Mano de obra', value: 'Mano de obra' },
  { label: 'Máquina', value: 'Máquina' },
  { label: 'Material', value: 'Material' },
  { label: 'Método', value: 'Método' },
  { label: 'Medición', value: 'Medición' },
  { label: 'Medio ambiente', value: 'Medio ambiente' },
];

export const RESPONSIBLES: DropdownOption[] = [
  { label: 'Juan Perez (Jefe Op)', value: 'juan.perez@empresa.com' },
  { label: 'Maria Gomez (Supervisor)', value: 'maria.gomez@empresa.com' },
  { label: 'Carlos Ruiz (Analista)', value: 'carlos.ruiz@empresa.com' },
];

// From "Preguntas TourTerreno"
export const PROCESSES: DropdownOption[] = [
  { label: 'Recepción', value: 'Recepción' },
  { label: 'Almacenamiento', value: 'Almacenamiento' },
  { label: 'Despacho', value: 'Despacho' },
];

export const QUESTIONS: DropdownOption[] = [
  { label: '¿El personal usa EPP?', value: 'Q1' },
  { label: '¿Pasillos despejados?', value: 'Q2' },
  { label: '¿Iluminación adecuada?', value: 'Q3' },
];

export const FINDING_TYPES = [
  FindingType.TOUR_TERRENO,
  FindingType.FIVE_S,
  FindingType.AUDITORIA,
  FindingType.ANALISIS_PROBLEMA,
];
