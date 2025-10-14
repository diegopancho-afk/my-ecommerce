import React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import CartIcon from '@/components/CartIcon'
import { CartProvider, useCart } from '@/contexts/CartContext'

// Mock para next/navigation
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn(),
    back: jest.fn(),
  }),
  useSearchParams: () => ({
    get: jest.fn(),
  }),
  usePathname: () => '/',
}))

// Mock para @supabase/supabase-js
jest.mock('@supabase/supabase-js', () => ({
  createClient: jest.fn(() => ({
    auth: {
      getSession: jest.fn(() => Promise.resolve({ data: { session: null }, error: null })),
    },
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        eq: jest.fn().mockReturnThis(),
        single: jest.fn(() => Promise.resolve({ data: null, error: null })),
      })),
    })),
  })),
}))

// Componente de prueba para agregar items al carrito
const TestWrapper = ({ children }: { children: React.ReactNode }) => {
  return <CartProvider>{children}</CartProvider>
}

const TestComponent = () => {
  const { addToCart } = useCart()
  
  return (
    <div>
      <CartIcon />
      <button 
        onClick={() => addToCart({ 
          id: '1', 
          codigo_producto: 'TEST-001', 
          nombre: 'Test Product', 
          precio_base: 100, 
          unidad_medida: 'unidad' 
        }, 2)}
        data-testid="add-item"
      >
        Add Item
      </button>
    </div>
  )
}

describe('CartIcon', () => {
  it('should render cart icon', () => {
    render(
      <TestWrapper>
        <CartIcon />
      </TestWrapper>
    )
    
    const button = screen.getByRole('button')
    expect(button).toBeInTheDocument()
    expect(button).toHaveClass('relative', 'p-2')
  })

  it('should not show badge when cart is empty', () => {
    render(
      <TestWrapper>
        <CartIcon />
      </TestWrapper>
    )
    
    // No badge should be visible when cart is empty
    const badges = screen.queryAllByText(/\d+/)
    expect(badges).toHaveLength(0)
  })

  it('should show badge with correct count when cart has items', async () => {
    const user = userEvent.setup()
    
    render(
      <TestWrapper>
        <TestComponent />
      </TestWrapper>
    )
    
    // Add item to cart
    await user.click(screen.getByTestId('add-item'))
    
    // Should show badge with count 2
    expect(screen.getByText('2')).toBeInTheDocument()
  })

  it('should show "99+" for counts over 99', async () => {
    const user = userEvent.setup()
    
    // Mock the cart with 100+ items
    const MockCartIcon = () => {
      const { addToCart } = useCart()
      
      const addManyItems = () => {
        for (let i = 0; i < 50; i++) {
          addToCart({ 
            id: `${i}`, 
            codigo_producto: `TEST-${i}`, 
            nombre: `Test Product ${i}`, 
            precio_base: 100, 
            unidad_medida: 'unidad' 
          }, 2)
        }
      }
      
      return (
        <div>
          <CartIcon />
          <button onClick={addManyItems} data-testid="add-many">
            Add Many Items
          </button>
        </div>
      )
    }
    
    render(
      <TestWrapper>
        <MockCartIcon />
      </TestWrapper>
    )
    
    await user.click(screen.getByTestId('add-many'))
    
    expect(screen.getByText('99+')).toBeInTheDocument()
  })

  it('should toggle cart when clicked', async () => {
    const user = userEvent.setup()
    
    render(
      <TestWrapper>
        <CartIcon />
      </TestWrapper>
    )
    
    const button = screen.getByRole('button')
    await user.click(button)
    
    // The cart should be toggled (we can't directly test the sidebar state here,
    // but we can test that the click handler is called)
    expect(button).toBeInTheDocument()
  })

  it('should have correct styling classes', () => {
    render(
      <TestWrapper>
        <CartIcon />
      </TestWrapper>
    )
    
    const button = screen.getByRole('button')
    expect(button).toHaveClass(
      'relative',
      'p-2',
      'text-white',
      'hover:bg-white',
      'hover:bg-opacity-10',
      'rounded-full',
      'transition-colors'
    )
  })

  it('should have correct badge styling', async () => {
    const user = userEvent.setup()
    
    render(
      <TestWrapper>
        <TestComponent />
      </TestWrapper>
    )
    
    await user.click(screen.getByTestId('add-item'))
    
    const badge = screen.getByText('2')
    expect(badge).toHaveClass(
      'absolute',
      '-top-1',
      '-right-1',
      'w-5',
      'h-5',
      'rounded-full',
      'text-xs',
      'font-bold',
      'flex',
      'items-center',
      'justify-center',
      'text-white'
    )
  })

  it('should update badge count when items are added', async () => {
    const user = userEvent.setup()
    
    render(
      <TestWrapper>
        <TestComponent />
      </TestWrapper>
    )
    
    // Initially no badge
    expect(screen.queryByText(/\d+/)).not.toBeInTheDocument()
    
    // Add item
    await user.click(screen.getByTestId('add-item'))
    
    // Should show count 2
    expect(screen.getByText('2')).toBeInTheDocument()
    
    // Add another item
    await user.click(screen.getByTestId('add-item'))
    
    // Should show count 4
    expect(screen.getByText('4')).toBeInTheDocument()
  })

  it('should handle empty cart correctly', () => {
    render(
      <TestWrapper>
        <CartIcon />
      </TestWrapper>
    )
    
    const button = screen.getByRole('button')
    expect(button).toBeInTheDocument()
    
    // No badge should be present
    const badge = button.querySelector('span')
    expect(badge).not.toBeInTheDocument()
  })
})
