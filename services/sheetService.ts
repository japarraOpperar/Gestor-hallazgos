import { Finding, ActionPlan, FindingType } from '../types';

// --- GOOGLE APPS SCRIPT TYPE DEFINITIONS ---
declare global {
  interface Window {
    google: {
      script: {
        run: {
          withSuccessHandler: (callback: (data: any) => void) => any;
          withFailureHandler: (callback: (error: Error) => void) => any;
          [key: string]: any;
        };
      };
    };
  }
}

// --- HELPER TO CALL GAS BACKEND ---
const runGAS = (functionName: string, ...args: any[]): Promise<any> => {
  return new Promise((resolve, reject) => {
    if (!window.google || !window.google.script) {
      reject('Environment is not Google Apps Script');
      return;
    }
    window.google.script.run
      .withSuccessHandler((response) => {
        // GAS often returns JSON strings to avoid serialization issues with Date objects
        try {
            const parsed = typeof response === 'string' ? JSON.parse(response) : response;
            resolve(parsed);
        } catch (e) {
            resolve(response);
        }
      })
      .withFailureHandler((error: any) => reject(error))
      [functionName](...args);
  });
};

const isGAS = typeof window !== 'undefined' && window.google && window.google.script;

// --- MOCK DATA CONSTANTS ---
const STORAGE_KEY_FINDINGS = 'mock_findings_db';
const STORAGE_KEY_PLANS = 'mock_plans_db';

const initialFindings: Finding[] = [
  {
    id: 1001,
    type: FindingType.TOUR_TERRENO,
    date: '2023-10-25',
    city: 'Bogotá',
    operation: 'OpNorte',
    area: 'Logística',
    description: 'Pasillo bloqueado por estibas.',
    emails: 'admin@test.com',
    reportedBy: 'Auditor 1'
  },
  {
    id: 1002,
    type: FindingType.AUDITORIA,
    date: '2023-10-26',
    city: 'Medellín',
    operation: 'OpCentro',
    area: 'Calidad',
    description: 'Falta calibración de báscula.',
    emails: 'calidad@test.com',
    auditName: 'ISO 9001 Internal',
    has6M: true,
    causeAnalysis6M: 'Medición',
    causeJustification: 'Equipo descalibrado por uso',
    problemName: '',
    auditRequirement: '7.1.5',
    question: '',
    process: '',
    zone: 'Laboratorio'
  }
];

const initialPlans: ActionPlan[] = [
  {
    id: 'PLAN-A1',
    findingId: 1001,
    action: 'Mover estibas al rack B',
    responsible: 'juan.perez@empresa.com',
    creationDate: '2023-10-26',
    deadline: '2023-11-05',
    status: 'Cerrado',
    evidence: 'Foto adjunta en drive...',
    history: []
  },
  {
    id: 'PLAN-B2',
    findingId: 1002,
    action: 'Contactar proveedor de calibración',
    responsible: 'maria.gomez@empresa.com',
    creationDate: '2023-10-27',
    deadline: '2023-11-10',
    status: 'En Gestión',
    history: []
  }
];

// Initialize LocalStorage if empty (Mocking DB)
if (!isGAS) {
    if (!localStorage.getItem(STORAGE_KEY_FINDINGS)) {
    localStorage.setItem(STORAGE_KEY_FINDINGS, JSON.stringify(initialFindings));
    }
    if (!localStorage.getItem(STORAGE_KEY_PLANS)) {
    localStorage.setItem(STORAGE_KEY_PLANS, JSON.stringify(initialPlans));
    }
}

// --- PUBLIC API ---

export const getFindings = async (): Promise<Finding[]> => {
  if (isGAS) {
    return runGAS('apiGetFindings');
  }
  
  // Mock behavior
  await new Promise(resolve => setTimeout(resolve, 500));
  const data = localStorage.getItem(STORAGE_KEY_FINDINGS);
  return data ? JSON.parse(data) : [];
};

export const getActionPlans = async (): Promise<ActionPlan[]> => {
  if (isGAS) {
    return runGAS('apiGetActionPlans');
  }

  // Mock behavior
  await new Promise(resolve => setTimeout(resolve, 500));
  const data = localStorage.getItem(STORAGE_KEY_PLANS);
  return data ? JSON.parse(data) : [];
};

export const saveFinding = async (finding: Omit<Finding, 'id'>): Promise<Finding> => {
  if (isGAS) {
    return runGAS('apiSaveFinding', finding);
  }

  // Mock behavior
  await new Promise(resolve => setTimeout(resolve, 800));
  const findings = await getFindings();
  const newId = findings.length > 0 ? Math.max(...findings.map(f => f.id)) + 1 : 1001;
  
  const newFinding: Finding = { ...finding, id: newId };
  findings.push(newFinding);
  
  localStorage.setItem(STORAGE_KEY_FINDINGS, JSON.stringify(findings));
  console.log(`[MOCK] Sending email notification for Finding #${newId} to ${finding.emails}`);
  return newFinding;
};

export const saveActionPlan = async (plan: ActionPlan, isUpdate: boolean): Promise<ActionPlan> => {
  if (isGAS) {
    return runGAS('apiSaveActionPlan', plan, isUpdate);
  }

  // Mock behavior
  await new Promise(resolve => setTimeout(resolve, 800));
  const plans = await getActionPlans();
  
  if (isUpdate) {
    const index = plans.findIndex(p => p.id === plan.id);
    if (index !== -1) {
      plans[index] = plan;
    }
  } else {
    plans.push(plan);
  }

  localStorage.setItem(STORAGE_KEY_PLANS, JSON.stringify(plans));
  console.log(`[MOCK] Sending email notification for Plan ${plan.id} to ${plan.responsible}`);
  return plan;
};
