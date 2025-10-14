import React from 'react'
import { render, screen } from '@testing-library/react'
import ProductImage from '@/components/ProductImage'

// Mock para next/image
jest.mock('next/image', () => ({
  __esModule: true,
  default: (props: any) => {
    // eslint-disable-next-line @next/next/no-img-element
    return <img {...props} />
  },
}))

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

// Mock de productos para testing
const mockProduct = {
  id: '1',
  nombre: 'Test Product',
  codigo_producto: 'TEST-001',
  destacado: false,
  nuevo: false,
  es_bajo_pedido: false,
}

const mockProductDestacado = {
  ...mockProduct,
  destacado: true,
}

const mockProductNuevo = {
  ...mockProduct,
  nuevo: true,
}

const mockProductBajoPedido = {
  ...mockProduct,
  es_bajo_pedido: true,
}

describe('ProductImage', () => {
  it('should render product image with correct src', () => {
    render(
      <ProductImage
        producto={mockProduct}
        width={200}
        height={200}
      />
    )
    
    const img = screen.getByRole('img')
    expect(img).toBeInTheDocument()
    expect(img).toHaveAttribute('src')
    expect(img).toHaveAttribute('alt', 'Test Product')
  })

  it('should apply custom className', () => {
    const customClass = 'custom-image-class'
    
    render(
      <ProductImage
        producto={mockProduct}
        className={customClass}
        width={200}
        height={200}
      />
    )
    
    const img = screen.getByRole('img')
    expect(img).toHaveClass(customClass)
  })

  it('should show destacado badge when product is destacado', () => {
    render(
      <ProductImage
        producto={mockProductDestacado}
        width={200}
        height={200}
        showBadges={true}
      />
    )
    
    expect(screen.getByText('Destacado')).toBeInTheDocument()
  })

  it('should show nuevo badge when product is nuevo', () => {
    render(
      <ProductImage
        producto={mockProductNuevo}
        width={200}
        height={200}
        showBadges={true}
      />
    )
    
    expect(screen.getByText('Nuevo')).toBeInTheDocument()
  })

  it('should show bajo pedido badge when product is bajo pedido', () => {
    render(
      <ProductImage
        producto={mockProductBajoPedido}
        width={200}
        height={200}
        showBadges={true}
      />
    )
    
    expect(screen.getByText('Bajo Pedido')).toBeInTheDocument()
  })

  it('should not show badges when showBadges is false', () => {
    render(
      <ProductImage
        producto={mockProductDestacado}
        width={200}
        height={200}
        showBadges={false}
      />
    )
    
    expect(screen.queryByText('Destacado')).not.toBeInTheDocument()
    expect(screen.queryByText('Nuevo')).not.toBeInTheDocument()
    expect(screen.queryByText('Bajo Pedido')).not.toBeInTheDocument()
  })

  it('should show multiple badges when product has multiple properties', () => {
    const multiBadgeProduct = {
      ...mockProduct,
      destacado: true,
      nuevo: true,
    }
    
    render(
      <ProductImage
        producto={multiBadgeProduct}
        width={200}
        height={200}
        showBadges={true}
      />
    )
    
    expect(screen.getByText('Destacado')).toBeInTheDocument()
    expect(screen.getByText('Nuevo')).toBeInTheDocument()
  })

  it('should have correct width and height attributes', () => {
    render(
      <ProductImage
        producto={mockProduct}
        width={300}
        height={250}
      />
    )
    
    const img = screen.getByRole('img')
    expect(img).toHaveAttribute('width', '300')
    expect(img).toHaveAttribute('height', '250')
  })

  it('should generate correct image URL based on product code', () => {
    render(
      <ProductImage
        producto={mockProduct}
        width={200}
        height={200}
      />
    )
    
    const img = screen.getByRole('img')
    const src = img.getAttribute('src')
    
    // Should contain the product code in the URL
    expect(src).toContain('TEST-001')
  })

  it('should handle image load error gracefully', () => {
    // Mock console.error to avoid error logs in tests
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {})
    
    render(
      <ProductImage
        producto={mockProduct}
        width={200}
        height={200}
      />
    )
    
    const img = screen.getByRole('img')
    
    // Simulate image load error
    img.dispatchEvent(new Event('error'))
    
    // Should still render the image element
    expect(img).toBeInTheDocument()
    
    consoleSpy.mockRestore()
  })

  it('should render with default props when not specified', () => {
    render(<ProductImage producto={mockProduct} />)
    
    const img = screen.getByRole('img')
    expect(img).toBeInTheDocument()
    expect(img).toHaveAttribute('width', '300') // Default width
    expect(img).toHaveAttribute('height', '300') // Default height
  })

  it('should have proper alt text based on product name', () => {
    render(
      <ProductImage
        producto={mockProduct}
        width={200}
        height={200}
      />
    )
    
    const img = screen.getByRole('img')
    expect(img).toHaveAttribute('alt', 'Test Product')
  })

  it('should maintain aspect ratio in container', () => {
    render(
      <ProductImage
        producto={mockProduct}
        width={200}
        height={200}
        className="aspect-square"
      />
    )
    
    const container = screen.getByRole('img').parentElement
    expect(container).toHaveClass('aspect-square')
  })
})
