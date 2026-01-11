
import { OfflineDBEntry, Severity } from './types';

export const OFFLINE_DB: OfflineDBEntry = {
  "warfarin": {
    "aspirin": {
      severity: Severity.HIGH,
      description: "Significant increase in bleeding risk due to dual antithrombotic effects.",
      recommendation: "Avoid combination unless strictly monitored; consider alternatives."
    },
    "ibuprofen": {
      severity: Severity.HIGH,
      description: "Increased risk of gastrointestinal bleeding.",
      recommendation: "Monitor INR closely or use acetaminophen for pain relief."
    },
    "amiodarone": {
      severity: Severity.HIGH,
      description: "Amiodarone inhibits metabolism of warfarin, potentially doubling INR.",
      recommendation: "Reduce warfarin dose by 30-50% when starting amiodarone and monitor INR daily."
    }
  },
  "aspirin": {
    "clopidogrel": {
      severity: Severity.MODERATE,
      description: "Synergistic effect on platelet inhibition, increasing bleeding risk.",
      recommendation: "Assess risk-benefit ratio for dual antiplatelet therapy."
    }
  },
  "lisinopril": {
    "spironolactone": {
      severity: Severity.MODERATE,
      description: "Increased risk of hyperkalemia (high potassium).",
      recommendation: "Monitor serum potassium levels regularly."
    },
    "losartan": {
      severity: Severity.HIGH,
      description: "Dual blockade of RAAS increases risk of hypotension, hyperkalemia, and renal failure.",
      recommendation: "Avoid combining ACE inhibitors and ARBs."
    }
  },
  "metformin": {
    "contrast": {
      severity: Severity.HIGH,
      description: "Risk of lactic acidosis if renal function is impaired during imaging.",
      recommendation: "Withhold metformin 48 hours before and after procedure using contrast media."
    }
  },
  "sildenafil": {
    "nitroglycerin": {
      severity: Severity.HIGH,
      description: "Potentially fatal drop in blood pressure.",
      recommendation: "ABSOLUTE CONTRAINDICATION. Do not use together."
    }
  },
  "lithium": {
    "naproxen": {
      severity: Severity.MODERATE,
      description: "NSAIDs can reduce lithium clearance, leading to toxicity.",
      recommendation: "Monitor lithium levels closely; consider alternative analgesics."
    }
  },
  "simvastatin": {
    "clarithromycin": {
      severity: Severity.HIGH,
      description: "Significant increase in simvastatin levels; high risk of rhabdomyolysis.",
      recommendation: "Suspend simvastatin during clarithromycin treatment."
    }
  },
  "digoxin": {
    "furosemide": {
      severity: Severity.MODERATE,
      description: "Diuretic-induced hypokalemia increases risk of digoxin toxicity.",
      recommendation: "Monitor potassium levels and maintain within normal range."
    }
  }
};

export const COMMON_SIDE_EFFECTS: Record<string, string[]> = {
  "metformin": ["Nausea", "Diarrhea", "Abdominal pain"],
  "lisinopril": ["Dry cough", "Dizziness", "Headache"],
  "atorvastatin": ["Muscle pain", "Digestive problems", "Joint pain"],
  "amlodipine": ["Swelling of ankles", "Flushing", "Fatigue"],
  "sildenafil": ["Headache", "Flushing", "Indigestion", "Vision changes"]
};
