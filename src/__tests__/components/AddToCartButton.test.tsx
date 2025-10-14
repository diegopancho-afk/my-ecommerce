import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import AddToCartButton from '@/components/AddToCartButton'
import { CartProvider } from '@/contexts/CartContext'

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

// Mock de un producto
const mockProduct = {
  id: '1',
  codigo_producto: 'TEST-001',
  nombre: 'Test Product',
  precio_base: 100,
  unidad_medida: 'unidad',
  es_bajo_pedido: false,
}

const mockProductBajoPedido = {
  ...mockProduct,
  es_bajo_pedido: true,
}

const renderWithProvider = (component: React.ReactElement) => {
  return render(
    <CartProvider>
      {component}
    </CartProvider>
  )
}

describe('AddToCartButton', () => {
  it('should render default variant correctly', () => {
    renderWithProvider(
      <AddToCartButton producto={mockProduct} />
    )
    
    expect(screen.getByText('Agregar al Carrito')).toBeInTheDocument()
    expect(screen.getByRole('button')).toBeInTheDocument()
  })

  it('should render icon variant correctly', () => {
    renderWithProvider(
      <AddToCartButton producto={mockProduct} variant="icon" />
    )
    
    const button = screen.getByRole('button')
    expect(button).toBeInTheDocument()
    expect(button).toHaveClass('p-2', 'rounded-full')
  })

  it('should render small variant correctly', () => {
    renderWithProvider(
      <AddToCartButton producto={mockProduct} variant="small" />
    )
    
    expect(screen.getByText('Agregar')).toBeInTheDocument()
  })

  it('should add product to cart when clicked', async () => {
    const user = userEvent.setup()
    
    renderWithProvider(
      <AddToCartButton producto={mockProduct} />
    )
    
    const button = screen.getByRole('button')
    await user.click(button)
    
    await waitFor(() => {
      expect(screen.getByText('¡Agregado al carrito!')).toBeInTheDocument()
    })
  })

  it('should show loading state while adding to cart', async () => {
    const user = userEvent.setup()
    
    renderWithProvider(
      <AddToCartButton producto={mockProduct} />
    )
    
    const button = screen.getByRole('button')
    await user.click(button)
    
    // Should show loading state briefly
    expect(screen.getByText('Agregando...')).toBeInTheDocument()
    
    await waitFor(() => {
      expect(screen.getByText('¡Agregado al carrito!')).toBeInTheDocument()
    })
  })

  it('should reset to default state after timeout', async () => {
    const user = userEvent.setup()
    
    renderWithProvider(
      <AddToCartButton producto={mockProduct} />
    )
    
    const button = screen.getByRole('button')
    await user.click(button)
    
    await waitFor(() => {
      expect(screen.getByText('¡Agregado al carrito!')).toBeInTheDocument()
    })
    
    // Wait for the reset timeout (2 seconds)
    await waitFor(() => {
      expect(screen.getByText('Agregar al Carrito')).toBeInTheDocument()
    }, { timeout: 3000 })
  })

  it('should be disabled for bajo pedido products', () => {
    renderWithProvider(
      <AddToCartButton producto={mockProductBajoPedido} />
    )
    
    const button = screen.getByRole('button')
    expect(button).toBeDisabled()
    expect(screen.getByText('Disponible bajo pedido')).toBeInTheDocument()
  })

  it('should show bajo pedido text for icon variant', () => {
    renderWithProvider(
      <AddToCartButton producto={mockProductBajoPedido} variant="icon" />
    )
    
    const button = screen.getByRole('button')
    expect(button).toBeDisabled()
    expect(button).toHaveClass('cursor-not-allowed')
  })

  it('should show bajo pedido text for small variant', () => {
    renderWithProvider(
      <AddToCartButton producto={mockProductBajoPedido} variant="small" />
    )
    
    const button = screen.getByRole('button')
    expect(button).toBeDisabled()
    expect(screen.getByText('Bajo pedido')).toBeInTheDocument()
  })

  it('should apply custom className', () => {
    const customClass = 'custom-class'
    
    renderWithProvider(
      <AddToCartButton producto={mockProduct} className={customClass} />
    )
    
    const button = screen.getByRole('button')
    expect(button).toHaveClass(customClass)
  })

  it('should handle multiple rapid clicks correctly', async () => {
    const user = userEvent.setup()
    
    renderWithProvider(
      <AddToCartButton producto={mockProduct} />
    )
    
    const button = screen.getByRole('button')
    
    // Click multiple times rapidly
    await user.click(button)
    await user.click(button)
    await user.click(button)
    
    await waitFor(() => {
      expect(screen.getByText('¡Agregado al carrito!')).toBeInTheDocument()
    })
  })

  it('should show correct icons for different states', async () => {
    const user = userEvent.setup()
    
    renderWithProvider(
      <AddToCartButton producto={mockProduct} />
    )
    
    // Initial state should show shopping cart icon
    expect(screen.getByRole('button')).toBeInTheDocument()
    
    await user.click(screen.getByRole('button'))
    
    // After adding, should show check icon
    await waitFor(() => {
      expect(screen.getByText('¡Agregado al carrito!')).toBeInTheDocument()
    })
  })
})
