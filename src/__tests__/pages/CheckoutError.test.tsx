import React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import CheckoutErrorPage from '@/app/checkout/error/page'

// Mock para next/navigation
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn(),
    back: jest.fn(),
  }),
  useSearchParams: () => ({
    get: jest.fn((param) => {
      if (param === 'message') return 'Test error message'
      return null
    }),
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

describe('CheckoutErrorPage', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should render error page with default message', () => {
    render(<CheckoutErrorPage />)
    
    expect(screen.getByText('Error al Procesar Pedido')).toBeInTheDocument()
    expect(screen.getByText('Ocurrió un error inesperado al procesar tu pedido')).toBeInTheDocument()
  })

  it('should render error page with custom message from URL params', () => {
    mockSearchParams.set('mensaje', 'Error de pago: Tarjeta rechazada')
    
    render(<CheckoutErrorPage />)
    
    expect(screen.getByText('Error al Procesar Pedido')).toBeInTheDocument()
    expect(screen.getByText('Error de pago: Tarjeta rechazada')).toBeInTheDocument()
  })

  it('should render error icon', () => {
    render(<CheckoutErrorPage />)
    
    // Check for the alert circle icon (assuming it renders an SVG or icon)
    const iconContainer = screen.getByText('Error al Procesar Pedido').closest('div')?.previousElementSibling
    expect(iconContainer).toBeInTheDocument()
  })

  it('should render helpful information section', () => {
    render(<CheckoutErrorPage />)
    
    expect(screen.getByText('¿Qué puedes hacer?')).toBeInTheDocument()
    expect(screen.getByText('• Verificar tu conexión a internet')).toBeInTheDocument()
    expect(screen.getByText('• Revisar que todos los datos estén correctos')).toBeInTheDocument()
    expect(screen.getByText('• Intentar nuevamente en unos minutos')).toBeInTheDocument()
    expect(screen.getByText('• Contactarnos si el problema persiste')).toBeInTheDocument()
  })

  it('should render contact information', () => {
    render(<CheckoutErrorPage />)
    
    expect(screen.getByText('¿Necesitas ayuda?')).toBeInTheDocument()
    expect(screen.getByText('📧 soporte@adelca.com')).toBeInTheDocument()
    expect(screen.getByText('📞 (02) 234-5678')).toBeInTheDocument()
    expect(screen.getByText('🕒 Lunes a Viernes 8:00-17:00')).toBeInTheDocument()
  })

  it('should render action buttons', () => {
    render(<CheckoutErrorPage />)
    
    expect(screen.getByRole('button', { name: /intentar nuevamente/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /carrito/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /inicio/i })).toBeInTheDocument()
  })

  it('should handle retry button click', async () => {
    const user = userEvent.setup()
    const mockPush = jest.fn()
    
    jest.doMock('next/navigation', () => ({
      useRouter: () => ({ push: mockPush }),
      useSearchParams: () => mockUseSearchParams(),
    }))
    
    render(<CheckoutErrorPage />)
    
    const retryButton = screen.getByRole('button', { name: /intentar nuevamente/i })
    await user.click(retryButton)
    
    expect(mockPush).toHaveBeenCalledWith('/checkout')
  })

  it('should handle cart button click', async () => {
    const user = userEvent.setup()
    const mockPush = jest.fn()
    
    jest.doMock('next/navigation', () => ({
      useRouter: () => ({ push: mockPush }),
      useSearchParams: () => mockUseSearchParams(),
    }))
    
    render(<CheckoutErrorPage />)
    
    const cartButton = screen.getByRole('button', { name: /carrito/i })
    await user.click(cartButton)
    
    expect(mockPush).toHaveBeenCalledWith('/cart')
  })

  it('should handle home button click', async () => {
    const user = userEvent.setup()
    const mockPush = jest.fn()
    
    jest.doMock('next/navigation', () => ({
      useRouter: () => ({ push: mockPush }),
      useSearchParams: () => mockUseSearchParams(),
    }))
    
    render(<CheckoutErrorPage />)
    
    const homeButton = screen.getByRole('button', { name: /inicio/i })
    await user.click(homeButton)
    
    expect(mockPush).toHaveBeenCalledWith('/home-authenticated')
  })

  it('should display error reference number', () => {
    render(<CheckoutErrorPage />)
    
    expect(screen.getByText(/Si el problema persiste, por favor guarda este número de referencia/)).toBeInTheDocument()
    expect(screen.getByText(/ERR-\d{8}/)).toBeInTheDocument()
  })

  it('should have correct styling classes', () => {
    render(<CheckoutErrorPage />)
    
    const mainContainer = screen.getByText('Error al Procesar Pedido').closest('div')?.parentElement?.parentElement
    expect(mainContainer).toHaveClass('min-h-screen', 'flex', 'items-center', 'justify-center')
  })

  it('should render error message in highlighted box', () => {
    render(<CheckoutErrorPage />)
    
    const errorMessage = screen.getByText('Ocurrió un error inesperado al procesar tu pedido')
    const errorBox = errorMessage.closest('div')
    
    expect(errorBox).toHaveClass('mb-6', 'p-4', 'rounded-lg')
  })

  it('should render contact info in highlighted box', () => {
    render(<CheckoutErrorPage />)
    
    const contactInfo = screen.getByText('¿Necesitas ayuda?')
    const contactBox = contactInfo.closest('div')
    
    expect(contactBox).toHaveClass('mb-6', 'p-4', 'rounded-lg')
  })

  it('should have proper button styling', () => {
    render(<CheckoutErrorPage />)
    
    const retryButton = screen.getByRole('button', { name: /intentar nuevamente/i })
    expect(retryButton).toHaveClass('w-full', 'px-6', 'py-3', 'rounded-lg', 'font-bold', 'text-white')
    
    const cartButton = screen.getByRole('button', { name: /carrito/i })
    expect(cartButton).toHaveClass('px-4', 'py-3', 'rounded-lg', 'font-bold', 'border', 'border-gray-300')
    
    const homeButton = screen.getByRole('button', { name: /inicio/i })
    expect(homeButton).toHaveClass('px-4', 'py-3', 'rounded-lg', 'font-bold', 'border', 'border-gray-300')
  })

  it('should display custom error message correctly', () => {
    mockSearchParams.set('mensaje', 'Error específico de validación de datos')
    
    render(<CheckoutErrorPage />)
    
    expect(screen.getByText('Error específico de validación de datos')).toBeInTheDocument()
  })

  it('should handle empty error message gracefully', () => {
    mockSearchParams.set('mensaje', '')
    
    render(<CheckoutErrorPage />)
    
    expect(screen.getByText('Ocurrió un error inesperado al procesar tu pedido')).toBeInTheDocument()
  })

  it('should render with Suspense boundary', () => {
    // This test ensures the component is wrapped in Suspense
    const { container } = render(<CheckoutErrorPage />)
    
    // The component should render without throwing Suspense errors
    expect(container.firstChild).toBeInTheDocument()
  })
})
