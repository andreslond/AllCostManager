import { render, screen, fireEvent, waitFor, act } from '@testing-library/react'
import { InputDashboard } from '@/components/dashboard/InputDashboard'
import { Input } from '@/types'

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

jest.mock('@/components/forms/InputForm', () => ({
  InputForm: ({ onSubmit, onCancel }: any) => (
    <div data-testid="input-form">
      <button onClick={() => onSubmit({ id: 'new', name: 'New Input', unit: 'kg', cost: 3.0 })}>
        Submit
      </button>
      <button onClick={onCancel}>Cancel</button>
    </div>
  )
}))

describe('InputDashboard', () => {
  beforeEach(() => {
    jest.useFakeTimers()
  })

  afterEach(() => {
    jest.runOnlyPendingTimers()
    jest.useRealTimers()
  })

  it('renders loading state initially', () => {
    render(<InputDashboard />)
    expect(screen.getByText('Loading inputs...')).toBeInTheDocument()
  })

  it('renders inputs after loading', async () => {
    render(<InputDashboard />)
    act(() => { jest.advanceTimersByTime(1000); })

    await waitFor(() => {
      expect(screen.getByText('Steel')).toBeInTheDocument()
      expect(screen.getByText('Plastic')).toBeInTheDocument()
      expect(screen.getByText('Labor')).toBeInTheDocument()
    })
  })

  it('opens create form when Add Input is clicked', async () => {
    render(<InputDashboard />)
    act(() => { jest.advanceTimersByTime(1000); })

    await waitFor(() => screen.getByText('Add Input'))

    fireEvent.click(screen.getByText('Add Input'))

    expect(screen.getByTestId('modal')).toBeInTheDocument()
    expect(screen.getByText('Create Input')).toBeInTheDocument()
  })

  it('opens edit form when Edit is clicked', async () => {
    render(<InputDashboard />)
    act(() => { jest.advanceTimersByTime(1000); })

    await waitFor(() => screen.getAllByText('Edit')[0])

    fireEvent.click(screen.getAllByText('Edit')[0])

    expect(screen.getByTestId('modal')).toBeInTheDocument()
    expect(screen.getByText('Edit Input')).toBeInTheDocument()
  })

  it('deletes input when Delete is clicked and confirmed', async () => {
    const confirmSpy = jest.spyOn(window, 'confirm').mockImplementation(() => true)

    render(<InputDashboard />)
    act(() => { jest.advanceTimersByTime(1000); })

    await waitFor(() => screen.getAllByText('Delete'))

    fireEvent.click(screen.getAllByText('Delete')[0])

    expect(confirmSpy).toHaveBeenCalledWith('Are you sure you want to delete this input?')
    expect(screen.queryByText('Steel')).not.toBeInTheDocument()

    confirmSpy.mockRestore()
  })

  it('submits form and adds new input', async () => {
    render(<InputDashboard />)
    act(() => { jest.advanceTimersByTime(1000); })

    await waitFor(() => screen.getByText('Add Input'))

    fireEvent.click(screen.getByText('Add Input'))

    fireEvent.click(screen.getByText('Submit'))

    expect(screen.getByText('New Input')).toBeInTheDocument()
  })

  it('renders CostChart', async () => {
    render(<InputDashboard />)
    act(() => { jest.advanceTimersByTime(1000); })

    await waitFor(() => {
      expect(screen.getByTestId('cost-chart')).toBeInTheDocument()
      expect(screen.getByText('Cost Breakdown by Input')).toBeInTheDocument()
    })
  })
})