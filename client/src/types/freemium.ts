
export interface FreemiumUsage {
  lawyerViewsUsed: number;
  lawyerViewsLimit: number;
  searchesUsed: number;
  searchesLimit: number;
  monthlyResetDate: string;
  canViewLawyer: boolean;
  canSearch: boolean;
  isAnonymous: boolean;
}

export interface UsageRecord {
  lawyer_views_used: number;
  searches_used: number;
}

export interface AnonymousUsageRecord {
  month: string;
  lawyer_views_used: number;
  searches_used: number;
}

export const ANONYMOUS_STORAGE_KEY = 'dropyourcase_anonymous_usage';
export const ANONYMOUS_LAWYER_LIMIT = 3;
export const ANONYMOUS_SEARCH_LIMIT = 5;
export const AUTHENTICATED_LAWYER_LIMIT = 5;
export const AUTHENTICATED_SEARCH_LIMIT = 10;
