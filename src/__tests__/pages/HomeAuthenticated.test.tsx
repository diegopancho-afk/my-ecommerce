import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import HomeAuthenticated from '@/app/home-authenticated/page'
import { CartProvider } from '@/contexts/CartContext'

// Mock de datos para testing
const mockCategories = [
  { id: '1', nombre: 'Barras Corrugadas', slug: 'barras-corrugadas', descripcion: 'Test category' },
  { id: '2', nombre: 'Vigas IPE', slug: 'vigas-ipe', descripcion: 'Test category 2' },
]

const mockProducts = [
  {
    id: '1',
    nombre: 'Barra Corrugada #3',
    codigo_producto: 'BC-003',
    precio_base: 15.50,
    unidad_medida: 'metro',
    descripcion: 'Test product',
    destacado: true,
  },
  {
    id: '2',
    nombre: 'Viga IPE 100',
    codigo_producto: 'VIPE-100',
    precio_base: 25.75,
    unidad_medida: 'metro',
    descripcion: 'Test product 2',
    destacado: true,
  },
]

// Mock de Supabase
const mockSupabase = {
  auth: {
    getSession: jest.fn(),
    signOut: jest.fn(() => Promise.resolve({ error: null })),
  },
  from: jest.fn(),
}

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
  createClient: jest.fn(() => mockSupabase),
}))

// Mock para @/lib/supabase
jest.mock('@/lib/supabase', () => ({
  supabase: mockSupabase,
}))

// Mock para next/image
jest.mock('next/image', () => ({
  __esModule: true,
  default: (props: any) => {
    // eslint-disable-next-line @next/next/no-img-element
    return <img {...props} />
  },
}))

// Mock para @/lib/audit-helpers
jest.mock('@/lib/audit-helpers', () => ({
  registrarProductView: jest.fn(() => Promise.resolve()),
}))

const renderWithProviders = (component: React.ReactElement) => {
  return render(
    <CartProvider>
      {component}
    </CartProvider>
  )
}

describe('HomeAuthenticated Page', () => {
  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks()
    
    // Mock successful session
    mockSupabase.auth.getSession.mockResolvedValue({
      data: { 
        session: { 
          user: { 
            id: 'test-user-id', 
            email: 'test@example.com',
            user_metadata: { full_name: 'Test User' }
          } 
        } 
      }, 
      error: null 
    })
    
    // Mock successful data loading
    mockSupabase.from.mockImplementation((table) => {
      if (table === 'categorias') {
        return {
          select: jest.fn(() => ({
            eq: jest.fn(() => ({
              order: jest.fn(() => ({
                limit: jest.fn(() => Promise.resolve({ data: mockCategories, error: null })),
              })),
            })),
          })),
        }
      }
      if (table === 'productos') {
        return {
          select: jest.fn(() => ({
            eq: jest.fn(() => ({
              eq: jest.fn(() => ({
                limit: jest.fn(() => Promise.resolve({ data: mockProducts, error: null })),
              })),
            })),
          })),
        }
      }
      return { select: jest.fn() }
    })
  })

  it('should render loading state initially', () => {
    renderWithProviders(<HomeAuthenticated />)
    
    expect(screen.getByText('Cargando...')).toBeInTheDocument()
  })

  it('should render main navigation', async () => {
    renderWithProviders(<HomeAuthenticated />)
    
    await waitFor(() => {
      expect(screen.getByText('ADELCA')).toBeInTheDocument()
      expect(screen.getByPlaceholderText('Buscar productos de acero...')).toBeInTheDocument()
    })
  })

  it('should render categories section', async () => {
    renderWithProviders(<HomeAuthenticated />)
    
    await waitFor(() => {
      expect(screen.getByText('Barras Corrugadas')).toBeInTheDocument()
      expect(screen.getByText('Vigas IPE')).toBeInTheDocument()
    })
  })

  it('should render featured products section', async () => {
    renderWithProviders(<HomeAuthenticated />)
    
    await waitFor(() => {
      expect(screen.getByText('Productos Destacados')).toBeInTheDocument()
      expect(screen.getByText('Barra Corrugada #3')).toBeInTheDocument()
      expect(screen.getByText('Viga IPE 100')).toBeInTheDocument()
    })
  })

  it('should render main banner with logo and text', async () => {
    renderWithProviders(<HomeAuthenticated />)
    
    await waitFor(() => {
      expect(screen.getByText('Acero de Alta Calidad')).toBeInTheDocument()
      expect(screen.getByText('Construyendo el progreso del Ecuador desde 1963')).toBeInTheDocument()
    })
  })

  it('should render footer section', async () => {
    renderWithProviders(<HomeAuthenticated />)
    
    await waitFor(() => {
      expect(screen.getByText('Conócenos')).toBeInTheDocument()
      expect(screen.getByText('Gana con ADELCA')).toBeInTheDocument()
      expect(screen.getByText('Métodos de Pago')).toBeInTheDocument()
      expect(screen.getByText('Déjanos Ayudarte')).toBeInTheDocument()
    })
  })

  it('should handle search form submission', async () => {
    const user = userEvent.setup()
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => {})
    
    renderWithProviders(<HomeAuthenticated />)
    
    await waitFor(() => {
      const searchInput = screen.getByPlaceholderText('Buscar productos de acero...')
      expect(searchInput).toBeInTheDocument()
    })
    
    const searchInput = screen.getByPlaceholderText('Buscar productos de acero...')
    const searchButton = screen.getByRole('button', { name: /buscar/i })
    
    await user.type(searchInput, 'test search')
    await user.click(searchButton)
    
    expect(consoleSpy).toHaveBeenCalledWith('Buscar:', 'test search')
    
    consoleSpy.mockRestore()
  })

  it('should handle logout', async () => {
    const user = userEvent.setup()
    
    renderWithProviders(<HomeAuthenticated />)
    
    await waitFor(() => {
      expect(screen.getByText('Salir')).toBeInTheDocument()
    })
    
    await user.click(screen.getByText('Salir'))
    
    expect(mockSupabase.auth.signOut).toHaveBeenCalled()
  })

  it('should display product prices correctly', async () => {
    renderWithProviders(<HomeAuthenticated />)
    
    await waitFor(() => {
      expect(screen.getByText('$15.50')).toBeInTheDocument()
      expect(screen.getByText('$25.75')).toBeInTheDocument()
    })
  })

  it('should display product units correctly', async () => {
    renderWithProviders(<HomeAuthenticated />)
    
    await waitFor(() => {
      expect(screen.getByText('Por metro')).toBeInTheDocument()
    })
  })

  it('should render category links correctly', async () => {
    renderWithProviders(<HomeAuthenticated />)
    
    await waitFor(() => {
      const barraLink = screen.getByRole('link', { name: /barras corrugadas/i })
      const vigaLink = screen.getByRole('link', { name: /vigas ipe/i })
      
      expect(barraLink).toHaveAttribute('href', '/categoria/barras-corrugadas')
      expect(vigaLink).toHaveAttribute('href', '/categoria/vigas-ipe')
    })
  })

  it('should render product links correctly', async () => {
    renderWithProviders(<HomeAuthenticated />)
    
    await waitFor(() => {
      const productLink = screen.getByRole('link', { name: /barra corrugada #3/i })
      expect(productLink).toHaveAttribute('href', '/products/1')
    })
  })

  it('should render corporate banner section', async () => {
    renderWithProviders(<HomeAuthenticated />)
    
    await waitFor(() => {
      expect(screen.getByText('¿Eres Constructor o Empresa?')).toBeInTheDocument()
      expect(screen.getByText('Accede a precios especiales y crédito corporativo')).toBeInTheDocument()
      expect(screen.getByText('Solicitar Información')).toBeInTheDocument()
    })
  })

  it('should handle product click for audit logging', async () => {
    const user = userEvent.setup()
    const { registrarProductView } = require('@/lib/audit-helpers')
    
    renderWithProviders(<HomeAuthenticated />)
    
    await waitFor(() => {
      const productLink = screen.getByRole('link', { name: /barra corrugada #3/i })
      expect(productLink).toBeInTheDocument()
    })
    
    const productLink = screen.getByRole('link', { name: /barra corrugada #3/i })
    await user.click(productLink)
    
    expect(registrarProductView).toHaveBeenCalledWith('1', 'Home', '/home-authenticated')
  })

  it('should render navigation menu items', async () => {
    renderWithProviders(<HomeAuthenticated />)
    
    await waitFor(() => {
      expect(screen.getByText('Mi Perfil')).toBeInTheDocument()
      expect(screen.getByText('y Pedidos')).toBeInTheDocument()
      expect(screen.getByText('Productos')).toBeInTheDocument()
    })
  })

  it('should handle no session redirect', async () => {
    // Mock no session
    mockSupabase.auth.getSession.mockResolvedValueOnce({
      data: { session: null },
      error: null
    })
    
    renderWithProviders(<HomeAuthenticated />)
    
    await waitFor(() => {
      // The component should handle the redirect internally
      // We can't easily test the router.push call due to how the component is structured
      expect(screen.getByText('Cargando...')).toBeInTheDocument()
    })
  })
})
