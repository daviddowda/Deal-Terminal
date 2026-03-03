export type DealStage = 'Lead' | 'NDA' | 'LOI' | 'Diligence' | 'Closing'

export interface NormalizationAdjustment {
  id: string
  description: string
  amount: number
}

export interface FinancialMetric {
  year: number
  revenue: number
  ebitda: number
  grossProfit?: number
  cogs?: number
  sga?: number
  capex?: number
}

export interface BusinessAnalysisScore {
  category: string
  score: number
  maxScore: number
  notes: string
}

export interface WorkingCapitalMetrics {
  accountsReceivable: number
  inventory: number
  accountsPayable: number
  daysOutstanding: {
    dso: number
    dio: number
    dpo: number
  }
  cashConversionCycle: number
  netWorkingCapital: number
}

export interface CustomerCohort {
  cohortName: string
  year: number
  acquisitionRevenue: number
  retentionRates: number[]
  revenueProgression: number[]
}

export interface CustomerMetrics {
  totalCustomers: number
  arr: number
  mrr: number
  churnRate: number
  nrr: number
  cac: number
  ltv: number
  cohorts: CustomerCohort[]
  topCustomers: {
    name: string
    revenue: number
    percentage: number
  }[]
}

export interface LBOProjection {
  year: number
  revenue: number
  ebitda: number
  debtBalance: number
  cashFlow: number
  debtPaydown: number
}

export interface Deal {
  id: string
  companyName: string
  stage: DealStage
  revenue: number
  ebitda: number
  industry: string
  source: string
  description: string
  location: string
  employees: number
  foundedYear: number
  website?: string
  historicalFinancials: FinancialMetric[]
  normalizationAdjustments: NormalizationAdjustment[]
  businessAnalysis: BusinessAnalysisScore[]
  workingCapital: WorkingCapitalMetrics
  customerMetrics?: CustomerMetrics
  lboModel: {
    entryMultiple: number
    leverage: number
    growthRate: number
    exitMultiple?: number
    holdPeriod?: number
  }
  lboProjections?: LBOProjection[]
}
