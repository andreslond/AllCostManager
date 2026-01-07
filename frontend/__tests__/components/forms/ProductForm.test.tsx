import { render, screen, fireEvent } from '@testing-library/react'
import { ProductForm } from '@/components/forms/ProductForm'
import { Product } from '@/types'

// Mock the child components
jest.mock('@/components/ui/Button', () => ({
  Button: ({ children, onClick, type, variant, ...props }: any) => (
    <button onClick={onClick} type={type} data-variant={variant} {...props}>
      {children}
    </button>
  )
}))

jest.mock('@/components/ui/Input', () => ({
  Input: ({ id, type, value, onChange, required, ...props }: any) => (
    <input
      id={id}
      type={type}
      value={value}
      onChange={onChange}
      required={required}
      {...props}
    />
  )
}))

describe('ProductForm', () => {
  const mockOnSubmit = jest.fn()
  const mockOnCancel = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('renders form fields correctly', () => {
    render(<ProductForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />)

    expect(screen.getByLabelText('Product Name')).toBeInTheDocument()
    expect(screen.getByLabelText('Description')).toBeInTheDocument()
    expect(screen.getByText('Create Product')).toBeInTheDocument()
    expect(screen.getByText('Cancel')).toBeInTheDocument()
  })

  it('pre-fills form when product is provided', () => {
    const product: Product = {
      id: '1',
      name: 'Test Product',
      description: 'Test Description',
      createdAt: '2024-01-01',
      updatedAt: '2024-01-01'
    }

    render(<ProductForm product={product} onSubmit={mockOnSubmit} onCancel={mockOnCancel} />)

    expect(screen.getByDisplayValue('Test Product')).toBeInTheDocument()
    expect(screen.getByDisplayValue('Test Description')).toBeInTheDocument()
    expect(screen.getByText('Update Product')).toBeInTheDocument()
  })

  it('calls onSubmit with correct data when form is submitted', () => {
    render(<ProductForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />)

    fireEvent.change(screen.getByLabelText('Product Name'), { target: { value: 'New Product' } })
    fireEvent.change(screen.getByLabelText('Description'), { target: { value: 'New Description' } })

    fireEvent.click(screen.getByText('Create Product'))

    expect(mockOnSubmit).toHaveBeenCalledWith({
      id: '',
      name: 'New Product',
      description: 'New Description',
      createdAt: expect.any(String),
      updatedAt: expect.any(String)
    })
  })

  it('calls onCancel when cancel button is clicked', () => {
    render(<ProductForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />)

    fireEvent.click(screen.getByText('Cancel'))

    expect(mockOnCancel).toHaveBeenCalled()
  })

  it('updates existing product correctly', () => {
    const product: Product = {
      id: '1',
      name: 'Old Product',
      description: 'Old Description',
      createdAt: '2024-01-01',
      updatedAt: '2024-01-01'
    }

    render(<ProductForm product={product} onSubmit={mockOnSubmit} onCancel={mockOnCancel} />)

    fireEvent.change(screen.getByLabelText('Product Name'), { target: { value: 'Updated Product' } })
    fireEvent.change(screen.getByLabelText('Description'), { target: { value: 'Updated Description' } })

    fireEvent.click(screen.getByText('Update Product'))

    expect(mockOnSubmit).toHaveBeenCalledWith({
      id: '1',
      name: 'Updated Product',
      description: 'Updated Description',
      createdAt: '2024-01-01',
      updatedAt: expect.any(String)
    })
  })
})