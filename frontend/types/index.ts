export interface User {
  id: string
  email: string
  role?: string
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
  name: string
  unit: string
  cost: number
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