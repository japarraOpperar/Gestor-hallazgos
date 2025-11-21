export enum FindingType {
  TOUR_TERRENO = 'Tour Terreno',
  FIVE_S = '5S',
  AUDITORIA = 'Auditoría',
  ANALISIS_PROBLEMA = 'Análisis del Problema',
}

export interface DropdownOption {
  label: string;
  value: string;
  parentId?: string; // For cascading dropdowns
}

// Data structure mimicking the Sheets rows
export interface Finding {
  id: number;
  type: FindingType;
  date: string;
  city: string;
  operation: string;
  area: string;
  // Specific fields (nullable depending on type)
  process?: string;
  question?: string;
  zone?: string;
  description: string;
  reportedBy?: string;
  emails: string;
  auditName?: string;
  auditRequirement?: string;
  problemName?: string;
  has6M?: boolean;
  causeAnalysis6M?: string;
  causeJustification?: string;
}

export interface ActionPlan {
  id: string;
  findingId: number;
  action: string;
  responsible: string; // Email or Name
  creationDate: string;
  deadline: string; // Fecha cierre
  status: 'Sin Iniciar' | 'En Gestión' | 'Cerrado';
  evidence?: string;
  history: ActionHistory[];
}

export interface ActionHistory {
  date: string;
  user: string;
  change: string;
}

export interface DashboardStats {
  plansByCity: { name: string; value: number; statusBreakdown: Record<string, number> }[];
  findingsByArea: { name: string; value: number }[];
}