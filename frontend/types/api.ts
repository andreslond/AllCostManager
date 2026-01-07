import { Product, Input } from './index'

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination?: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export interface ProductWithCost extends Product {
  currentCost?: number
  costHistory?: CostHistory[]
}

export interface InputWithHistory extends Input {
  costHistory?: CostHistory[]
}

export interface CostHistory {
  versionId: string
  versionName: string
  effectiveDate: string
  cost: number
}

export interface ChartData {
  name: string
  value: number
  date?: string
}

export interface ComparativeChartData {
  version: string
  [key: string]: string | number
}