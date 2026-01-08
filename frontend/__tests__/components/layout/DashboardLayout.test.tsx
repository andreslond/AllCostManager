import { render, screen, fireEvent } from '@testing-library/react'
import DashboardLayout from '@/app/dashboard/layout'

// Mock dependencies
jest.mock('@/components/auth/AuthGuard', () => ({
  AuthGuard: ({ children }: { children: React.ReactNode }) => <div data-testid="auth-guard">{children}</div>
}))

jest.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({ user: { email: 'test@example.com' }, signOut: jest.fn() })
}))

jest.mock('next/navigation', () => ({
  usePathname: () => '/dashboard'
}))

jest.mock('lucide-react', () => ({
  Menu: () => <span data-testid="menu-icon">Menu</span>,
  Moon: () => <span>Moon</span>,
  Sun: () => <span>Sun</span>
}))

jest.mock('@/components/ui/Button', () => ({
  Button: ({ children, onClick, variant, size, className, ...props }: any) => (
    <button onClick={onClick} data-variant={variant} data-size={size} className={className} {...props}>
      {children}
    </button>
  )
}))

jest.mock('@/components/ui/ThemeToggle', () => ({
  ThemeToggle: () => <div data-testid="theme-toggle">Theme</div>
}))

describe('DashboardLayout', () => {
  it('renders Header, Sidebar, and main content', () => {
    render(
      <DashboardLayout>
        <div data-testid="children">Test Content</div>
      </DashboardLayout>
    )

    expect(screen.getByRole('banner')).toBeInTheDocument() // header
    expect(screen.getByRole('complementary')).toBeInTheDocument() // aside
    expect(screen.getByRole('main')).toBeInTheDocument()
    expect(screen.getByTestId('children')).toBeInTheDocument()
  })

  it('sidebar is visible on desktop by default', () => {
    render(
      <DashboardLayout>
        <div>Test Content</div>
      </DashboardLayout>
    )

    const sidebar = screen.getByRole('complementary')
    // On desktop, should have translate-x-0
    expect(sidebar).toHaveClass('md:translate-x-0')
  })

  it('sidebar is hidden on mobile by default', () => {
    // Mock mobile screen
    Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 600 })
    window.dispatchEvent(new Event('resize'))

    render(
      <DashboardLayout>
        <div>Test Content</div>
      </DashboardLayout>
    )

    const sidebar = screen.getByRole('complementary')
    // On mobile, should have -translate-x-full
    expect(sidebar).toHaveClass('-translate-x-full')
  })

  it('hamburger menu is visible on mobile', () => {
    Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 600 })
    window.dispatchEvent(new Event('resize'))

    render(
      <DashboardLayout>
        <div>Test Content</div>
      </DashboardLayout>
    )

    const hamburger = screen.getByTestId('menu-icon')
    expect(hamburger).toBeInTheDocument()
  })

  it('hamburger menu has hidden class on desktop', () => {
    render(
      <DashboardLayout>
        <div>Test Content</div>
      </DashboardLayout>
    )

    const hamburger = screen.getByTestId('menu-icon').closest('button')
    expect(hamburger).toHaveClass('md:hidden')
  })

  it('sidebar opens when hamburger is clicked', () => {
    Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 600 })
    window.dispatchEvent(new Event('resize'))

    render(
      <DashboardLayout>
        <div>Test Content</div>
      </DashboardLayout>
    )

    const hamburger = screen.getByTestId('menu-icon').closest('button')
    const sidebar = screen.getByRole('complementary')

    // Initially hidden
    expect(sidebar).toHaveClass('-translate-x-full')

    // Click hamburger
    fireEvent.click(hamburger!)
    expect(sidebar).toHaveClass('translate-x-0')
  })

  it('main content has scroll container', () => {
    render(
      <DashboardLayout>
        <div>Test Content</div>
      </DashboardLayout>
    )

    const main = screen.getByRole('main')
    expect(main).toHaveClass('overflow-y-auto')
  })

})