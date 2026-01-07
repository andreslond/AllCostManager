import { apiRequest, api } from '@/lib/api'

// Mock fetch
const mockFetch = jest.fn()
global.fetch = mockFetch

describe('apiRequest', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('makes a GET request with correct URL and headers', async () => {
    const mockResponse = { data: 'test' }
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockResponse)
    })

    const result = await apiRequest('/test')

    expect(mockFetch).toHaveBeenCalledWith('http://localhost:3001/test', {
      headers: {
        'Content-Type': 'application/json'
      }
    })
    expect(result).toEqual(mockResponse)
  })

  it('makes a POST request with body', async () => {
    const mockResponse = { id: 1 }
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockResponse)
    })

    const data = { name: 'test' }
    const result = await apiRequest('/test', { method: 'POST', body: JSON.stringify(data) })

    expect(mockFetch).toHaveBeenCalledWith('http://localhost:3001/test', {
      method: 'POST',
      body: JSON.stringify(data),
      headers: {
        'Content-Type': 'application/json'
      }
    })
    expect(result).toEqual(mockResponse)
  })

  it('throws error on failed response', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      statusText: 'Not Found'
    })

    await expect(apiRequest('/test')).rejects.toThrow('API request failed: Not Found')
  })

  it('merges custom headers', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({})
    })

    await apiRequest('/test', { headers: { 'Authorization': 'Bearer token' } })

    expect(mockFetch).toHaveBeenCalledWith('http://localhost:3001/test', {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer token'
      }
    })
  })
})

describe('api', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockFetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({})
    })
  })

  describe('products', () => {
    it('getAll calls correct endpoint', async () => {
      await api.products.getAll()
      expect(mockFetch).toHaveBeenCalledWith('http://localhost:3001/products', expect.any(Object))
    })

    it('getById calls correct endpoint', async () => {
      await api.products.getById('123')
      expect(mockFetch).toHaveBeenCalledWith('http://localhost:3001/products/123', expect.any(Object))
    })

    it('create calls correct endpoint with POST', async () => {
      const data = { name: 'test' }
      await api.products.create(data)
      expect(mockFetch).toHaveBeenCalledWith('http://localhost:3001/products', {
        method: 'POST',
        body: JSON.stringify(data),
        headers: { 'Content-Type': 'application/json' }
      })
    })

    it('update calls correct endpoint with PUT', async () => {
      const data = { name: 'updated' }
      await api.products.update('123', data)
      expect(mockFetch).toHaveBeenCalledWith('http://localhost:3001/products/123', {
        method: 'PUT',
        body: JSON.stringify(data),
        headers: { 'Content-Type': 'application/json' }
      })
    })

    it('delete calls correct endpoint with DELETE', async () => {
      await api.products.delete('123')
      expect(mockFetch).toHaveBeenCalledWith('http://localhost:3001/products/123', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' }
      })
    })
  })

  describe('inputs', () => {
    it('getAll calls correct endpoint', async () => {
      await api.inputs.getAll()
      expect(mockFetch).toHaveBeenCalledWith('http://localhost:3001/inputs', expect.any(Object))
    })

    it('getById calls correct endpoint', async () => {
      await api.inputs.getById('123')
      expect(mockFetch).toHaveBeenCalledWith('http://localhost:3001/inputs/123', expect.any(Object))
    })

    it('create calls correct endpoint with POST', async () => {
      const data = { name: 'test' }
      await api.inputs.create(data)
      expect(mockFetch).toHaveBeenCalledWith('http://localhost:3001/inputs', {
        method: 'POST',
        body: JSON.stringify(data),
        headers: { 'Content-Type': 'application/json' }
      })
    })

    it('update calls correct endpoint with PUT', async () => {
      const data = { name: 'updated' }
      await api.inputs.update('123', data)
      expect(mockFetch).toHaveBeenCalledWith('http://localhost:3001/inputs/123', {
        method: 'PUT',
        body: JSON.stringify(data),
        headers: { 'Content-Type': 'application/json' }
      })
    })

    it('delete calls correct endpoint with DELETE', async () => {
      await api.inputs.delete('123')
      expect(mockFetch).toHaveBeenCalledWith('http://localhost:3001/inputs/123', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' }
      })
    })
  })

  describe('versions', () => {
    it('getAll calls correct endpoint', async () => {
      await api.versions.getAll()
      expect(mockFetch).toHaveBeenCalledWith('http://localhost:3001/versions', expect.any(Object))
    })

    it('getById calls correct endpoint', async () => {
      await api.versions.getById('123')
      expect(mockFetch).toHaveBeenCalledWith('http://localhost:3001/versions/123', expect.any(Object))
    })
  })
})