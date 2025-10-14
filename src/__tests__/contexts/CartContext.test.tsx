import React from 'react'
import { render, screen, act, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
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

// Componente de prueba para usar el hook
const TestComponent = () => {
  const { state, addToCart, removeFromCart, updateQuantity, clearCart, toggleCart, getTotalItems, getTotalPrice } = useCart()
  
  return (
    <div>
      <div data-testid="total-items">{getTotalItems()}</div>
      <div data-testid="total-price">{getTotalPrice()}</div>
      <div data-testid="cart-open">{state.isOpen.toString()}</div>
      <div data-testid="cart-items">{state.items.length}</div>
      
      <button 
        onClick={() => addToCart({ 
          id: '1', 
          codigo_producto: 'TEST-001', 
          nombre: 'Test Product', 
          precio_base: 100, 
          unidad_medida: 'unidad' 
        }, 2)}
        data-testid="add-to-cart"
      >
        Add to Cart
      </button>
      
      <button 
        onClick={() => removeFromCart('1')}
        data-testid="remove-from-cart"
      >
        Remove from Cart
      </button>
      
      <button 
        onClick={() => updateQuantity('1', 3)}
        data-testid="update-quantity"
      >
        Update Quantity
      </button>
      
      <button 
        onClick={clearCart}
        data-testid="clear-cart"
      >
        Clear Cart
      </button>
      
      <button 
        onClick={toggleCart}
        data-testid="toggle-cart"
      >
        Toggle Cart
      </button>
    </div>
  )
}

describe('CartContext', () => {
  it('should provide initial cart state', () => {
    render(
      <CartProvider>
        <TestComponent />
      </CartProvider>
    )
    
    expect(screen.getByTestId('total-items')).toHaveTextContent('0')
    expect(screen.getByTestId('total-price')).toHaveTextContent('0')
    expect(screen.getByTestId('cart-open')).toHaveTextContent('false')
    expect(screen.getByTestId('cart-items')).toHaveTextContent('0')
  })

  it('should add item to cart', async () => {
    const user = userEvent.setup()
    
    render(
      <CartProvider>
        <TestComponent />
      </CartProvider>
    )
    
    await user.click(screen.getByTestId('add-to-cart'))
    
    await waitFor(() => {
      expect(screen.getByTestId('total-items')).toHaveTextContent('2')
      expect(screen.getByTestId('total-price')).toHaveTextContent('200')
      expect(screen.getByTestId('cart-items')).toHaveTextContent('1')
    })
  })

  it('should add multiple items of same product', async () => {
    const user = userEvent.setup()
    
    render(
      <CartProvider>
        <TestComponent />
      </CartProvider>
    )
    
    // Add item twice
    await user.click(screen.getByTestId('add-to-cart'))
    await user.click(screen.getByTestId('add-to-cart'))
    
    await waitFor(() => {
      expect(screen.getByTestId('total-items')).toHaveTextContent('4')
      expect(screen.getByTestId('total-price')).toHaveTextContent('400')
    })
  })

  it('should remove item from cart', async () => {
    const user = userEvent.setup()
    
    render(
      <CartProvider>
        <TestComponent />
      </CartProvider>
    )
    
    // Add item first
    await user.click(screen.getByTestId('add-to-cart'))
    
    await waitFor(() => {
      expect(screen.getByTestId('cart-items')).toHaveTextContent('1')
    })
    
    // Remove item
    await user.click(screen.getByTestId('remove-from-cart'))
    
    await waitFor(() => {
      expect(screen.getByTestId('total-items')).toHaveTextContent('0')
      expect(screen.getByTestId('cart-items')).toHaveTextContent('0')
    })
  })

  it('should update item quantity', async () => {
    const user = userEvent.setup()
    
    render(
      <CartProvider>
        <TestComponent />
      </CartProvider>
    )
    
    // Add item first
    await user.click(screen.getByTestId('add-to-cart'))
    
    await waitFor(() => {
      expect(screen.getByTestId('total-items')).toHaveTextContent('2')
    })
    
    // Update quantity
    await user.click(screen.getByTestId('update-quantity'))
    
    await waitFor(() => {
      expect(screen.getByTestId('total-items')).toHaveTextContent('3')
      expect(screen.getByTestId('total-price')).toHaveTextContent('300')
    })
  })

  it('should clear entire cart', async () => {
    const user = userEvent.setup()
    
    render(
      <CartProvider>
        <TestComponent />
      </CartProvider>
    )
    
    // Add item first
    await user.click(screen.getByTestId('add-to-cart'))
    
    await waitFor(() => {
      expect(screen.getByTestId('cart-items')).toHaveTextContent('1')
    })
    
    // Clear cart
    await user.click(screen.getByTestId('clear-cart'))
    
    await waitFor(() => {
      expect(screen.getByTestId('total-items')).toHaveTextContent('0')
      expect(screen.getByTestId('total-price')).toHaveTextContent('0')
      expect(screen.getByTestId('cart-items')).toHaveTextContent('0')
    })
  })

  it('should toggle cart open state', async () => {
    const user = userEvent.setup()
    
    render(
      <CartProvider>
        <TestComponent />
      </CartProvider>
    )
    
    expect(screen.getByTestId('cart-open')).toHaveTextContent('false')
    
    await user.click(screen.getByTestId('toggle-cart'))
    
    await waitFor(() => {
      expect(screen.getByTestId('cart-open')).toHaveTextContent('true')
    })
    
    await user.click(screen.getByTestId('toggle-cart'))
    
    await waitFor(() => {
      expect(screen.getByTestId('cart-open')).toHaveTextContent('false')
    })
  })

  it('should calculate total price correctly with multiple items', async () => {
    const user = userEvent.setup()
    
    render(
      <CartProvider>
        <TestComponent />
      </CartProvider>
    )
    
    // Add item with quantity 2
    await user.click(screen.getByTestId('add-to-cart'))
    
    await waitFor(() => {
      expect(screen.getByTestId('total-items')).toHaveTextContent('2')
      expect(screen.getByTestId('total-price')).toHaveTextContent('200')
    })
  })
})

describe('CartContext Error Handling', () => {
  it('should throw error when useCart is used outside provider', () => {
    // Suppress console.error for this test
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {})
    
    expect(() => {
      render(<TestComponent />)
    }).toThrow('useCart must be used within a CartProvider')
    
    consoleSpy.mockRestore()
  })
})
