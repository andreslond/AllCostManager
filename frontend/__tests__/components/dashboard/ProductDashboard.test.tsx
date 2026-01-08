import { render, screen, fireEvent, waitFor, act } from '@testing-library/react'
import { ProductDashboard } from '@/components/dashboard/ProductDashboard'
import { Product } from '@/types'

// Mock the child components
jest.mock('@/components/ui/Button', () => ({
  Button: ({ children, onClick, variant, size, ...props }: any) => (
    <button onClick={onClick} data-variant={variant} data-size={size} {...props}>
      {children}
    </button>
  )
}))

jest.mock('@/components/ui/Table', () => ({
  Table: ({ children }: any) => <table>{children}</table>,
  TableBody: ({ children }: any) => <tbody>{children}</tbody>,
  TableCell: ({ children }: any) => <td>{children}</td>,
  TableHead: ({ children }: any) => <th>{children}</th>,
  TableHeader: ({ children }: any) => <thead>{children}</thead>,
  TableRow: ({ children }: any) => <tr>{children}</tr>
}))

jest.mock('@/components/dashboard/CostChart', () => ({
  CostChart: ({ title }: any) => <div data-testid="cost-chart">{title}</div>
}))

jest.mock('@/components/ui/Modal', () => ({
  Modal: ({ isOpen, onClose, title, children }: any) =>
    isOpen ? (
      <div data-testid="modal">
        <h2>{title}</h2>
        <button onClick={onClose}>Close</button>
        {children}
      </div>
    ) : null
}))

jest.mock('@/components/forms/ProductForm', () => ({
  ProductForm: ({ onSubmit, onCancel }: any) => (
    <div data-testid="product-form">
      <button onClick={() => onSubmit({ id: 'new', name: 'New Product', description: 'Desc' })}>
        Submit
      </button>
      <button onClick={onCancel}>Cancel</button>
    </div>
  )
}))

describe('ProductDashboard', () => {
  beforeEach(() => {
    jest.useFakeTimers()
  })

  afterEach(() => {
    jest.runOnlyPendingTimers()
    jest.useRealTimers()
  })

  it('renders loading state initially', () => {
    render(<ProductDashboard />)
    expect(screen.getByText('Loading products...')).toBeInTheDocument()
  })

  it('renders products after loading', async () => {
    render(<ProductDashboard />)
    act(() => { jest.advanceTimersByTime(1000); })

    await waitFor(() => {
      expect(screen.getByText('Widget A')).toBeInTheDocument()
      expect(screen.getByText('Widget B')).toBeInTheDocument()
    })
  })

  it('opens create form when Add Product is clicked', async () => {
    render(<ProductDashboard />)
    act(() => { jest.advanceTimersByTime(1000); })

    await waitFor(() => screen.getByText('Add Product'))

    fireEvent.click(screen.getByText('Add Product'))

    expect(screen.getByTestId('modal')).toBeInTheDocument()
    expect(screen.getByText('Create Product')).toBeInTheDocument()
  })

  it('opens edit form when Edit is clicked', async () => {
    render(<ProductDashboard />)
    act(() => { jest.advanceTimersByTime(1000); })

    await waitFor(() => screen.getAllByText('Edit'))

    fireEvent.click(screen.getAllByText('Edit')[0])

    expect(screen.getByTestId('modal')).toBeInTheDocument()
    expect(screen.getByText('Edit Product')).toBeInTheDocument()
  })

  it('deletes product when Delete is clicked and confirmed', async () => {
    // Mock window.confirm
    const confirmSpy = jest.spyOn(window, 'confirm').mockImplementation(() => true)

    render(<ProductDashboard />)
    act(() => { jest.advanceTimersByTime(1000); })

    await waitFor(() => screen.getAllByText('Delete'))

    fireEvent.click(screen.getAllByText('Delete')[0])

    expect(confirmSpy).toHaveBeenCalledWith('Are you sure you want to delete this product?')
    expect(screen.queryByText('Widget A')).not.toBeInTheDocument()

    confirmSpy.mockRestore()
  })

  it('does not delete product when Delete is cancelled', async () => {
    const confirmSpy = jest.spyOn(window, 'confirm').mockImplementation(() => false)

    render(<ProductDashboard />)
    act(() => { jest.advanceTimersByTime(1000); })

    await waitFor(() => screen.getAllByText('Delete'))

    fireEvent.click(screen.getAllByText('Delete')[0])

    expect(confirmSpy).toHaveBeenCalled()
    expect(screen.getByText('Widget A')).toBeInTheDocument()

    confirmSpy.mockRestore()
  })

  it('submits form and adds new product', async () => {
    render(<ProductDashboard />)
    act(() => { jest.advanceTimersByTime(1000); })

    await waitFor(() => screen.getByText('Add Product'))

    fireEvent.click(screen.getByText('Add Product'))

    fireEvent.click(screen.getByText('Submit'))

    expect(screen.getByText('New Product')).toBeInTheDocument()
  })

  it('renders CostChart', async () => {
    render(<ProductDashboard />)
    act(() => { jest.advanceTimersByTime(1000); })

    await waitFor(() => {
      expect(screen.getByTestId('cost-chart')).toBeInTheDocument()
      expect(screen.getByText('Product Cost Evolution')).toBeInTheDocument()
    })
  })
})