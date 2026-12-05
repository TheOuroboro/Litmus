// Types shared by the frontend and the backend.

export const STAGES = ['Just an idea', 'Building MVP', 'Already launched'] as const;
export type Stage = (typeof STAGES)[number];

export interface AnalysisInput {
  businessName: string;
  description: string;
  targetCustomer: string;
  stage: Stage;
}

export interface Verdict {
  /** 0–100 readiness score */
  score: number;
  headline: string;
  summary: string;
}

export interface MarketOpportunity {
  size: string;
  trend: string;
  idealCustomer: string;
}

export interface Risk {
  risk: string;
  explanation: string;
}

export interface RevenueModel {
  model: string;
  description: string;
  pricingSuggestion: string;
}

export interface Competitor {
  name: string;
  strength: string;
  weakness: string;
}

export interface ActionWeek {
  week: string;
  actions: string[];
}

export interface Analysis {
  verdict: Verdict;
  marketOpportunity: MarketOpportunity;
  topRisks: Risk[];
  revenueModel: RevenueModel[];
  competitors: Competitor[];
  actionPlan: ActionWeek[];
}

export interface AnalyseMeta {
  model: string;
  mock: boolean;
  ms?: number;
  /** true for the standalone preview build (no backend) */
  standalone?: boolean;
}

export interface AnalyseResponse {
  input: AnalysisInput;
  analysis: Analysis;
  meta: AnalyseMeta;
}

export interface ApiError {
  error: string;
}
