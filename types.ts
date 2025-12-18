
export interface DistrictData {
  id: string;
  name: string;
  processed: number;
  pending: number;
  errors: number;
  followUps: number; // New field for Column P data
  completionRate: number;
  lastUpdated: string;
  manager: string;
}

export interface DailyTrend {
  date: string;
  processed: number;
  errors: number;
}

export interface DashboardStats {
  totalProcessed: number;
  totalPending: number;
  totalFollowUps: number; // New summary statistic
  avgCompletionRate: number;
  errorRate: number;
}

export enum ViewMode {
  OVERVIEW = 'OVERVIEW',
  DISTRICT_DETAIL = 'DISTRICT_DETAIL',
  AI_INSIGHTS = 'AI_INSIGHTS',
  DATA_SOURCE = 'DATA_SOURCE'
}
