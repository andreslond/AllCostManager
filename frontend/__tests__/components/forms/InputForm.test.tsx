import { render, screen, fireEvent } from '@testing-library/react'
import { InputForm } from '@/components/forms/InputForm'
import { Input } from '@/types'

// Mock the child components
jest.mock('@/components/ui/Button', () => ({
  Button: ({ children, onClick, type, variant, ...props }: any) => (
    <button onClick={onClick} type={type} data-variant={variant} {...props}>
      {children}
    </button>
  )
}))

jest.mock('@/components/ui/Input', () => ({
  Input: ({ id, type, value, onChange, required, step, ...props }: any) => (
    <input
      id={id}
      type={type}
      value={value}
      onChange={onChange}
      required={required}
      step={step}
      {...props}
    />
  )
}))

jest.mock('@/components/ui/Select', () => ({
  Select: ({ id, value, onChange, required, children, ...props }: any) => (
    <select id={id} value={value} onChange={onChange} required={required} {...props}>
      {children}
    </select>
  )
}))

describe('InputForm', () => {
  const mockOnSubmit = jest.fn()
  const mockOnCancel = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('renders form fields correctly', () => {
    render(<InputForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />)

    expect(screen.getByLabelText('Input Name')).toBeInTheDocument()
    expect(screen.getByLabelText('Unit')).toBeInTheDocument()
    expect(screen.getByLabelText('Cost per Unit ($)')).toBeInTheDocument()
    expect(screen.getByText('Create Input')).toBeInTheDocument()
    expect(screen.getByText('Cancel')).toBeInTheDocument()
  })

  it('pre-fills form when input is provided', () => {
    const input: Input = {
      id: '1',
      name: 'Test Input',
      unit: 'kg',
      cost: 2.5,
      createdAt: '2024-01-01',
      updatedAt: '2024-01-01'
    }

    render(<InputForm input={input} onSubmit={mockOnSubmit} onCancel={mockOnCancel} />)

    expect(screen.getByDisplayValue('Test Input')).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: /unit/i })).toHaveValue('kg')
    expect(screen.getByDisplayValue('2.5')).toBeInTheDocument()
    expect(screen.getByText('Update Input')).toBeInTheDocument()
  })

  it('calls onSubmit with correct data when form is submitted', () => {
    render(<InputForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />)

    fireEvent.change(screen.getByLabelText('Input Name'), { target: { value: 'New Input' } })
    fireEvent.change(screen.getByLabelText('Unit'), { target: { value: 'kg' } })
    fireEvent.change(screen.getByLabelText('Cost per Unit ($)'), { target: { value: '3.0' } })

    fireEvent.click(screen.getByText('Create Input'))

    expect(mockOnSubmit).toHaveBeenCalledWith({
      id: '',
      name: 'New Input',
      unit: 'kg',
      cost: 3.0,
      createdAt: expect.any(String),
      updatedAt: expect.any(String)
    })
  })

  it('calls onCancel when cancel button is clicked', () => {
    render(<InputForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />)

    fireEvent.click(screen.getByText('Cancel'))

    expect(mockOnCancel).toHaveBeenCalled()
  })

  it('updates existing input correctly', () => {
    const input: Input = {
      id: '1',
      name: 'Old Input',
      unit: 'lb',
      cost: 1.0,
      createdAt: '2024-01-01',
      updatedAt: '2024-01-01'
    }

    render(<InputForm input={input} onSubmit={mockOnSubmit} onCancel={mockOnCancel} />)

    fireEvent.change(screen.getByLabelText('Input Name'), { target: { value: 'Updated Input' } })
    fireEvent.change(screen.getByLabelText('Unit'), { target: { value: 'kg' } })
    fireEvent.change(screen.getByLabelText('Cost per Unit ($)'), { target: { value: '2.5' } })

    fireEvent.click(screen.getByText('Update Input'))

    expect(mockOnSubmit).toHaveBeenCalledWith({
      id: '1',
      name: 'Updated Input',
      unit: 'kg',
      cost: 2.5,
      createdAt: '2024-01-01',
      updatedAt: expect.any(String)
    })
  })
})