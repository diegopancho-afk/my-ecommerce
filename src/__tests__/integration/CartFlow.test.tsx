import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CartProvider } from '@/contexts/CartContext'
import AddToCartButton from '@/components/AddToCartButton'
import CartIcon from '@/components/CartIcon'
import CartSidebar from '@/components/CartSidebar'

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

// Mock para next/image
jest.mock('next/image', () => ({
  __esModule: true,
  default: (props: any) => {
    // eslint-disable-next-line @next/next/no-img-element
    return <img {...props} />
  },
}))

// Mock de productos
const mockProducts = [
  {
    id: '1',
    codigo_producto: 'TEST-001',
    nombre: 'Producto Test 1',
    precio_base: 100,
    unidad_medida: 'unidad',
    es_bajo_pedido: false,
  },
  {
    id: '2',
    codigo_producto: 'TEST-002',
    nombre: 'Producto Test 2',
    precio_base: 250,
    unidad_medida: 'metro',
    es_bajo_pedido: false,
  },
]

// Componente de prueba que simula una página de productos
const TestProductPage = () => {
  return (
    <div>
      <CartIcon />
      <div data-testid="products-list">
        {mockProducts.map((product) => (
          <div key={product.id} data-testid={`product-${product.id}`}>
            <h3>{product.nombre}</h3>
            <p>${product.precio_base}</p>
            <AddToCartButton producto={product} />
          </div>
        ))}
      </div>
      <CartSidebar />
    </div>
  )
}

describe('Cart Flow Integration', () => {
  it('should complete full cart workflow', async () => {
    const user = userEvent.setup()
    
    render(
      <CartProvider>
        <TestProductPage />
      </CartProvider>
    )
    
    // 1. Verify initial empty state
    expect(screen.getByTestId('products-list')).toBeInTheDocument()
    expect(screen.queryByText(/\d+/)).not.toBeInTheDocument() // No badge initially
    
    // 2. Add first product to cart
    const firstProductButton = screen.getByRole('button', { name: /agregar al carrito/i })
    await user.click(firstProductButton)
    
    // 3. Verify cart icon shows count
    await waitFor(() => {
      expect(screen.getByText('1')).toBeInTheDocument() // Badge shows 1 item
    })
    
    // 4. Add second product to cart
    const secondProductButton = screen.getByRole('button', { name: /agregar al carrito/i })
    await user.click(secondProductButton)
    
    // 5. Verify cart icon shows updated count
    await waitFor(() => {
      expect(screen.getByText('2')).toBeInTheDocument() // Badge shows 2 items
    })
    
    // 6. Open cart sidebar
    const cartIcon = screen.getByRole('button')
    await user.click(cartIcon)
    
    // 7. Verify cart sidebar is open and shows products
    await waitFor(() => {
      expect(screen.getByText('Carrito de Compras (2)')).toBeInTheDocument()
      expect(screen.getByText('Producto Test 1')).toBeInTheDocument()
      expect(screen.getByText('Producto Test 2')).toBeInTheDocument()
    })
    
    // 8. Verify total calculation
    expect(screen.getByText('$350.00')).toBeInTheDocument() // 100 + 250
    
    // 9. Update quantity of first product
    const plusButton = screen.getAllByRole('button', { name: /plus/i })[0]
    await user.click(plusButton)
    
    await waitFor(() => {
      expect(screen.getByText('$450.00')).toBeInTheDocument() // 200 + 250
    })
    
    // 10. Remove second product
    const removeButton = screen.getAllByRole('button', { name: /eliminar/i })[1]
    await user.click(removeButton)
    
    await waitFor(() => {
      expect(screen.getByText('$200.00')).toBeInTheDocument() // Only first product remains
      expect(screen.queryByText('Producto Test 2')).not.toBeInTheDocument()
    })
    
    // 11. Clear entire cart
    const clearButton = screen.getByRole('button', { name: /limpiar carrito/i })
    await user.click(clearButton)
    
    await waitFor(() => {
      expect(screen.getByText('Tu carrito está vacío')).toBeInTheDocument()
    })
  })

  it('should handle multiple additions of same product', async () => {
    const user = userEvent.setup()
    
    render(
      <CartProvider>
        <TestProductPage />
      </CartProvider>
    )
    
    // Add same product multiple times
    const productButton = screen.getByRole('button', { name: /agregar al carrito/i })
    
    await user.click(productButton)
    await user.click(productButton)
    await user.click(productButton)
    
    // Verify cart shows accumulated quantity
    await waitFor(() => {
      expect(screen.getByText('3')).toBeInTheDocument() // Badge shows 3 items
    })
    
    // Open cart to verify quantity
    const cartIcon = screen.getByRole('button')
    await user.click(cartIcon)
    
    await waitFor(() => {
      expect(screen.getByText('3')).toBeInTheDocument() // Quantity in cart
      expect(screen.getByText('$300.00')).toBeInTheDocument() // 100 * 3
    })
  })

  it('should handle cart persistence during session', async () => {
    const user = userEvent.setup()
    
    render(
      <CartProvider>
        <TestProductPage />
      </CartProvider>
    )
    
    // Add products to cart
    const productButton = screen.getByRole('button', { name: /agregar al carrito/i })
    await user.click(productButton)
    
    // Verify cart state persists
    await waitFor(() => {
      expect(screen.getByText('1')).toBeInTheDocument()
    })
    
    // Close and reopen cart
    const cartIcon = screen.getByRole('button')
    await user.click(cartIcon) // Open
    await user.click(cartIcon) // Close
    await user.click(cartIcon) // Open again
    
    // Verify products are still there
    await waitFor(() => {
      expect(screen.getByText('Producto Test 1')).toBeInTheDocument()
    })
  })

  it('should handle cart sidebar close functionality', async () => {
    const user = userEvent.setup()
    
    render(
      <CartProvider>
        <TestProductPage />
      </CartProvider>
    )
    
    // Add product and open cart
    const productButton = screen.getByRole('button', { name: /agregar al carrito/i })
    await user.click(productButton)
    
    const cartIcon = screen.getByRole('button')
    await user.click(cartIcon)
    
    await waitFor(() => {
      expect(screen.getByText('Carrito de Compras')).toBeInTheDocument()
    })
    
    // Close cart using X button
    const closeButton = screen.getByRole('button', { name: /close/i })
    await user.click(closeButton)
    
    // Verify cart is closed
    await waitFor(() => {
      expect(screen.queryByText('Carrito de Compras')).not.toBeInTheDocument()
    })
  })

  it('should handle proceed to checkout', async () => {
    const user = userEvent.setup()
    const mockPush = jest.fn()
    
    // Mock router
    jest.doMock('next/navigation', () => ({
      useRouter: () => ({ push: mockPush }),
    }))
    
    render(
      <CartProvider>
        <TestProductPage />
      </CartProvider>
    )
    
    // Add product and open cart
    const productButton = screen.getByRole('button', { name: /agregar al carrito/i })
    await user.click(productButton)
    
    const cartIcon = screen.getByRole('button')
    await user.click(cartIcon)
    
    await waitFor(() => {
      expect(screen.getByText('Proceder al Pago')).toBeInTheDocument()
    })
    
    // Click proceed to checkout
    const checkoutButton = screen.getByRole('button', { name: /proceder al pago/i })
    await user.click(checkoutButton)
    
    expect(mockPush).toHaveBeenCalledWith('/checkout')
  })

  it('should handle edge case of zero quantity', async () => {
    const user = userEvent.setup()
    
    render(
      <CartProvider>
        <TestProductPage />
      </CartProvider>
    )
    
    // Add product and open cart
    const productButton = screen.getByRole('button', { name: /agregar al carrito/i })
    await user.click(productButton)
    
    const cartIcon = screen.getByRole('button')
    await user.click(cartIcon)
    
    await waitFor(() => {
      expect(screen.getByText('1')).toBeInTheDocument() // Quantity 1
    })
    
    // Decrease quantity to 0
    const minusButton = screen.getByRole('button', { name: /minus/i })
    await user.click(minusButton)
    
    // Product should be removed from cart
    await waitFor(() => {
      expect(screen.getByText('Tu carrito está vacío')).toBeInTheDocument()
    })
  })
})
