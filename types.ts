
export enum Severity {
  HIGH = 'High',
  MODERATE = 'Moderate',
  LOW = 'Low',
  SAFE = 'Safe'
}

export interface Interaction {
  drugs: string[];
  severity: Severity;
  description: string;
  recommendation: string;
}

export interface AnalysisResult {
  interactions: Interaction[];
  sideEffects: string[];
  contraindications: string[];
  personalizedCautions: string[];
  summary: string;
  thoughtProcess?: string;
}

export interface Comment {
  id: string;
  author: string;
  role: string;
  content: string;
  timestamp: Date;
}

export interface OfflineDBEntry {
  [key: string]: {
    [key: string]: {
      severity: Severity;
      description: string;
      recommendation: string;
    }
  }
}
