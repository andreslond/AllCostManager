export interface User {
  id: string
  email: string
  role?: string
}

export interface Unit {
  id: string
  name: string
  symbol: string
  createdAt: string
}

export interface Product {
  id: string
  name: string
  description?: string
  createdAt: string
  updatedAt: string
}

export interface Input {
  id: string
  normalized_name: string
  unit_id: string
  unit_name: string
  unit_symbol: string
  createdAt: string
  updatedAt: string
}

export interface InputCostVersion {
  id: string
  input_id: string
  version: string
  quantity_purchased: number
  total_purchase_price: number
  unit_cost: number
  start_date: string
  source?: string
  createdAt: string
  updatedAt: string
}

export interface Version {
  id: string
  name: string
  effectiveDate: string
  createdAt: string
}

export interface RecipeLine {
  id: string
  productId: string
  inputId: string
  quantity: number
  versionId: string
}

export interface CostBreakdown {
  inputId: string
  inputName: string
  quantity: number
  unitCost: number
  totalCost: number
}

export interface ProductCost {
  productId: string
  productName: string
  totalCost: number
  costBreakdown: CostBreakdown[]
  versionId: string
  versionName: string
}