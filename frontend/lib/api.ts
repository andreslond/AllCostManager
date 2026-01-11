import { isMockMode, mockProducts, mockInputs } from './mockData'
import { createClient } from './supabase/client'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export async function apiRequest(endpoint: string, options: RequestInit = {}) {
  // Use mock responses when in mock mode
  if (isMockMode()) {
    return mockApiRequest(endpoint, options)
  }

  const url = `${API_BASE_URL}${endpoint}`
  const config: RequestInit = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  }

  const response = await fetch(url, config)

  if (!response.ok) {
    throw new Error(`API request failed: ${response.statusText}`)
  }

  return response.json()
}

export async function authenticatedApiRequest(endpoint: string, options: RequestInit = {}) {
  const supabase = createClient()
  const { data: { session } } = await supabase.auth.getSession()

  if (!session) {
    throw new Error('No active session')
  }

  const token = session.access_token
  const url = `${API_BASE_URL}${endpoint}`
  const config: RequestInit = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...options.headers,
    },
  }

  const response = await fetch(url, config)

  if (!response.ok) {
    throw new Error(`API request failed: ${response.statusText}`)
  }

  return response.json()
}

async function mockApiRequest(endpoint: string, options: RequestInit = {}) {
  const method = options.method || 'GET'

  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 100))

  if (endpoint === '/products') {
    if (method === 'GET') {
      return mockProducts
    } else if (method === 'POST') {
      const newProduct = JSON.parse(options.body as string)
      const product = {
        ...newProduct,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      mockProducts.push(product)
      return product
    }
  } else if (endpoint.startsWith('/products/')) {
    const id = endpoint.split('/')[2]
    const productIndex = mockProducts.findIndex(p => p.id === id)

    if (method === 'GET') {
      if (productIndex === -1) throw new Error('Product not found')
      return mockProducts[productIndex]
    } else if (method === 'PUT') {
      if (productIndex === -1) throw new Error('Product not found')
      const updatedProduct = { ...mockProducts[productIndex], ...JSON.parse(options.body as string), updatedAt: new Date().toISOString() }
      mockProducts[productIndex] = updatedProduct
      return updatedProduct
    } else if (method === 'DELETE') {
      if (productIndex === -1) throw new Error('Product not found')
      mockProducts.splice(productIndex, 1)
      return { success: true }
    }
  } else if (endpoint === '/inputs') {
    if (method === 'GET') {
      return mockInputs
    } else if (method === 'POST') {
      const newInput = JSON.parse(options.body as string)
      const input = {
        ...newInput,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      mockInputs.push(input)
      return input
    }
  } else if (endpoint.startsWith('/inputs/')) {
    const id = endpoint.split('/')[2]
    const inputIndex = mockInputs.findIndex(i => i.id === id)

    if (method === 'GET') {
      if (inputIndex === -1) throw new Error('Input not found')
      return mockInputs[inputIndex]
    } else if (method === 'PUT') {
      if (inputIndex === -1) throw new Error('Input not found')
      const updatedInput = { ...mockInputs[inputIndex], ...JSON.parse(options.body as string), updatedAt: new Date().toISOString() }
      mockInputs[inputIndex] = updatedInput
      return updatedInput
    } else if (method === 'DELETE') {
      if (inputIndex === -1) throw new Error('Input not found')
      mockInputs.splice(inputIndex, 1)
      return { success: true }
    }
  }

  // Default mock response for unsupported endpoints
  return { message: 'Mock endpoint not implemented' }
}

export const api = {
  dashboard: {
    getProducts: () => authenticatedApiRequest('/dashboard/products'),
  },
  products: {
    getAll: () => authenticatedApiRequest('/products'),
    getById: (id: string) => authenticatedApiRequest(`/products/${id}`),
    create: (data: any) => authenticatedApiRequest('/products', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: any) => authenticatedApiRequest(`/products/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: string) => authenticatedApiRequest(`/products/${id}`, { method: 'DELETE' }),
  },
  inputs: {
    getAll: () => authenticatedApiRequest('/inputs'),
    getById: (id: string) => authenticatedApiRequest(`/inputs/${id}`),
    create: (data: any) => authenticatedApiRequest('/inputs', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: any) => authenticatedApiRequest(`/inputs/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: string) => authenticatedApiRequest(`/inputs/${id}`, { method: 'DELETE' }),
  },
  versions: {
    getAll: () => authenticatedApiRequest('/versions'),
    getById: (id: string) => authenticatedApiRequest(`/versions/${id}`),
  },
}