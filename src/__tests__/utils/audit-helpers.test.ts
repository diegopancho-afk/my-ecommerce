import { registrarAuditLog, registrarProductView, registrarBusqueda, registrarCrearPedido } from '@/lib/audit-helpers'

// Mock de Supabase
const mockInsert = jest.fn(() => Promise.resolve({ data: { id: 'test-id' }, error: null }))
const mockFrom = jest.fn(() => ({
  insert: mockInsert,
  select: jest.fn(() => ({
    eq: jest.fn().mockReturnThis(),
    single: jest.fn(() => Promise.resolve({ data: null, error: null })),
  })),
}))

const mockSupabase = {
  auth: {
    getSession: jest.fn(() => Promise.resolve({
      data: {
        session: {
          user: {
            id: 'test-user-id',
            email: 'test@example.com'
          }
        }
      },
      error: null
    })),
  },
  from: mockFrom,
}

// Mock para @supabase/supabase-js
jest.mock('@supabase/supabase-js', () => ({
  createClient: jest.fn(() => mockSupabase),
}))

// Mock para @/lib/supabase
jest.mock('@/lib/supabase', () => ({
  supabase: mockSupabase,
  createClient: jest.fn(() => mockSupabase),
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

describe('Audit Helpers', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('registrarAuditLog', () => {
    it('should insert audit log with correct data', async () => {
      const auditData = {
        accion: 'crear',
        tabla_afectada: 'pedidos',
        registro_afectado_id: 'pedido-123',
        descripcion: 'Pedido creado exitosamente',
      }

      await registrarAuditLog(auditData)

      expect(mockFrom).toHaveBeenCalledWith('audit_logs')
      expect(mockInsert).toHaveBeenCalledWith(
        expect.objectContaining({
          accion: 'crear',
          tabla_afectada: 'pedidos',
          registro_afectado_id: 'pedido-123',
          descripcion: 'Pedido creado exitosamente',
        })
      )
    })

    it('should handle missing optional fields', async () => {
      const auditData = {
        accion: 'leer',
        tabla_afectada: 'categorias',
      }

      await registrarAuditLog(auditData)

      expect(mockInsert).toHaveBeenCalledWith(
        expect.objectContaining({
          accion: 'leer',
          tabla_afectada: 'categorias',
        })
      )
    })

    it('should handle database errors gracefully', async () => {
      mockInsert.mockResolvedValueOnce({
        data: null,
        error: { message: 'Database error' },
      })

      const auditData = {
        accion: 'eliminar',
        tabla_afectada: 'productos',
        registro_afectado_id: 'prod-123',
      }

      // Should not throw error
      await expect(registrarAuditLog(auditData)).resolves.not.toThrow()
    })
  })

  describe('registrarProductView', () => {
    it('should register product view with correct parameters', async () => {
      await registrarProductView('prod-123', 'Home Page', '/home-authenticated')

      expect(mockFrom).toHaveBeenCalledWith('audit_logs')
      expect(mockInsert).toHaveBeenCalledWith(
        expect.objectContaining({
          accion: 'visualizar',
          tabla_afectada: 'productos',
          registro_afectado_id: 'prod-123',
          descripcion: 'Producto visualizado desde Home Page',
          metadata: {
            origen: 'Home Page',
            url: '/home-authenticated',
          },
        })
      )
    })

    it('should handle different origins', async () => {
      await registrarProductView('prod-456', 'Search Results', '/products')

      expect(mockInsert).toHaveBeenCalledWith(
        expect.objectContaining({
          descripcion: 'Producto visualizado desde Search Results',
          metadata: {
            origen: 'Search Results',
            url: '/products',
          },
        })
      )
    })
  })

  describe('registrarBusqueda', () => {
    it('should register search with correct parameters', async () => {
      await registrarBusqueda('barras corrugadas', 15)

      expect(mockFrom).toHaveBeenCalledWith('audit_logs')
      expect(mockInsert).toHaveBeenCalledWith(
        expect.objectContaining({
          accion: 'buscar',
          descripcion: 'Búsqueda realizada: barras corrugadas',
          metadata: {
            termino_busqueda: 'barras corrugadas',
            resultados_encontrados: 15,
          },
        })
      )
    })

    it('should handle zero results', async () => {
      await registrarBusqueda('producto inexistente', 0)

      expect(mockInsert).toHaveBeenCalledWith(
        expect.objectContaining({
          descripcion: 'Búsqueda realizada: producto inexistente',
          metadata: {
            termino_busqueda: 'producto inexistente',
            resultados_encontrados: 0,
          },
        })
      )
    })

    it('should handle special search terms', async () => {
      await registrarBusqueda('categoria:vigas', 8)

      expect(mockInsert).toHaveBeenCalledWith(
        expect.objectContaining({
          descripcion: 'Búsqueda realizada: categoria:vigas',
          metadata: {
            termino_busqueda: 'categoria:vigas',
            resultados_encontrados: 8,
          },
        })
      )
    })
  })

  describe('registrarCrearPedido', () => {
    it('should register order creation with correct parameters', async () => {
      await registrarCrearPedido('pedido-123', 'PED-2024-001', 1500.50, 5)

      expect(mockFrom).toHaveBeenCalledWith('audit_logs')
      expect(mockInsert).toHaveBeenCalledWith(
        expect.objectContaining({
          accion: 'crear',
          tabla_afectada: 'pedidos',
          registro_afectado_id: 'pedido-123',
          descripcion: 'Pedido creado: PED-2024-001 - Total: $1500.50 - Items: 5',
          metadata: {
            numero_pedido: 'PED-2024-001',
            total: 1500.50,
            cantidad_items: 5,
          },
        })
      )
    })

    it('should handle high-value orders', async () => {
      await registrarCrearPedido('pedido-456', 'PED-2024-002', 50000.00, 25)

      expect(mockInsert).toHaveBeenCalledWith(
        expect.objectContaining({
          nivel_criticidad: 'alto',
          metadata: {
            numero_pedido: 'PED-2024-002',
            total: 50000.00,
            cantidad_items: 25,
          },
        })
      )
    })

    it('should handle single item orders', async () => {
      await registrarCrearPedido('pedido-789', 'PED-2024-003', 25.75, 1)

      expect(mockInsert).toHaveBeenCalledWith(
        expect.objectContaining({
          metadata: {
            pedido_id: 'pedido-789',
            numero_pedido: 'PED-2024-003',
            total: 25.75,
            cantidad_items: 1,
          },
        })
      )
    })
  })

  describe('Error Handling', () => {
    it('should handle network errors in registrarAuditLog', async () => {
      mockInsert.mockRejectedValueOnce(new Error('Network error'))

      const auditData = {
        accion: 'eliminar',
        tabla_afectada: 'productos',
        registro_afectado_id: 'prod-123',
      }

      // Should not throw error
      await expect(registrarAuditLog(auditData)).resolves.not.toThrow()
    })

    it('should handle invalid audit data', async () => {
      const invalidData = {
        // Missing required fields
      }

      await registrarAuditLog(invalidData as any)

      expect(mockInsert).toHaveBeenCalled()
    })
  })

  describe('Timestamp Generation', () => {
    it('should generate ISO timestamp', async () => {
      const before = new Date().toISOString()
      
      await registrarAuditLog({
        accion: 'actualizar',
        tabla_afectada: 'productos',
      })

      const after = new Date().toISOString()
      
      const insertedData = mockInsert.mock.calls[0][0]
      expect(insertedData.timestamp).toBeDefined()
      expect(insertedData.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/)
      expect(insertedData.timestamp >= before).toBe(true)
      expect(insertedData.timestamp <= after).toBe(true)
    })
  })
})