import { registrarAuditLog, registrarProductView, registrarBusqueda, registrarCrearPedido } from '@/lib/audit-helpers'

// Mock de Supabase
const mockSupabase = {
  from: jest.fn(() => ({
    insert: jest.fn(() => Promise.resolve({ data: { id: 'test-id' }, error: null })),
  })),
}

jest.mock('@/lib/supabase', () => ({
  createClient: () => mockSupabase,
}))

describe('Audit Helpers', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('registrarAuditLog', () => {
    it('should insert audit log with correct data', async () => {
      const auditData = {
        accion: 'crear',
        tabla_afectada: 'productos',
        registro_id: 'prod-123',
        nivel_criticidad: 'medio',
        descripcion: 'Producto creado',
        metadata: { nombre: 'Test Product' },
      }

      await registrarAuditLog(auditData)

      expect(mockSupabase.from).toHaveBeenCalledWith('audit_logs')
      expect(mockSupabase.from().insert).toHaveBeenCalledWith(
        expect.objectContaining({
          accion: 'crear',
          tabla_afectada: 'productos',
          registro_id: 'prod-123',
          nivel_criticidad: 'medio',
          descripcion: 'Producto creado',
          metadata: { nombre: 'Test Product' },
          timestamp: expect.any(String),
        })
      )
    })

    it('should handle missing optional fields', async () => {
      const auditData = {
        accion: 'leer',
        tabla_afectada: 'categorias',
        registro_id: 'cat-456',
        nivel_criticidad: 'bajo',
        descripcion: 'Categoría consultada',
      }

      await registrarAuditLog(auditData)

      expect(mockSupabase.from().insert).toHaveBeenCalledWith(
        expect.objectContaining({
          accion: 'leer',
          tabla_afectada: 'categorias',
          registro_id: 'cat-456',
          nivel_criticidad: 'bajo',
          descripcion: 'Categoría consultada',
          metadata: {},
          timestamp: expect.any(String),
        })
      )
    })

    it('should handle database errors gracefully', async () => {
      mockSupabase.from().insert.mockResolvedValueOnce({
        data: null,
        error: { message: 'Database error' },
      })

      const auditData = {
        accion: 'actualizar',
        tabla_afectada: 'usuarios',
        registro_id: 'user-789',
        nivel_criticidad: 'alto',
        descripcion: 'Usuario actualizado',
      }

      const result = await registrarAuditLog(auditData)

      expect(result).toBeNull()
    })
  })

  describe('registrarProductView', () => {
    it('should register product view with correct parameters', async () => {
      await registrarProductView('prod-123', 'Home Page', '/home-authenticated')

      expect(mockSupabase.from).toHaveBeenCalledWith('audit_logs')
      expect(mockSupabase.from().insert).toHaveBeenCalledWith(
        expect.objectContaining({
          accion: 'visualizar',
          tabla_afectada: 'productos',
          registro_id: 'prod-123',
          nivel_criticidad: 'bajo',
          descripcion: 'Producto visualizado desde Home Page',
          metadata: {
            producto_id: 'prod-123',
            origen: 'Home Page',
            url: '/home-authenticated',
          },
        })
      )
    })

    it('should handle different origins', async () => {
      await registrarProductView('prod-456', 'Search Results', '/products')

      expect(mockSupabase.from().insert).toHaveBeenCalledWith(
        expect.objectContaining({
          descripcion: 'Producto visualizado desde Search Results',
          metadata: {
            producto_id: 'prod-456',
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

      expect(mockSupabase.from).toHaveBeenCalledWith('audit_logs')
      expect(mockSupabase.from().insert).toHaveBeenCalledWith(
        expect.objectContaining({
          accion: 'buscar',
          tabla_afectada: 'productos',
          registro_id: null,
          nivel_criticidad: 'bajo',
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

      expect(mockSupabase.from().insert).toHaveBeenCalledWith(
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

      expect(mockSupabase.from().insert).toHaveBeenCalledWith(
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

      expect(mockSupabase.from).toHaveBeenCalledWith('audit_logs')
      expect(mockSupabase.from().insert).toHaveBeenCalledWith(
        expect.objectContaining({
          accion: 'crear',
          tabla_afectada: 'pedidos',
          registro_id: 'pedido-123',
          nivel_criticidad: 'alto',
          descripcion: 'Pedido creado exitosamente',
          metadata: {
            pedido_id: 'pedido-123',
            numero_pedido: 'PED-2024-001',
            total: 1500.50,
            cantidad_items: 5,
          },
        })
      )
    })

    it('should handle high-value orders', async () => {
      await registrarCrearPedido('pedido-456', 'PED-2024-002', 50000.00, 25)

      expect(mockSupabase.from().insert).toHaveBeenCalledWith(
        expect.objectContaining({
          nivel_criticidad: 'alto',
          metadata: {
            pedido_id: 'pedido-456',
            numero_pedido: 'PED-2024-002',
            total: 50000.00,
            cantidad_items: 25,
          },
        })
      )
    })

    it('should handle single item orders', async () => {
      await registrarCrearPedido('pedido-789', 'PED-2024-003', 25.75, 1)

      expect(mockSupabase.from().insert).toHaveBeenCalledWith(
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
      mockSupabase.from().insert.mockRejectedValueOnce(new Error('Network error'))

      const auditData = {
        accion: 'eliminar',
        tabla_afectada: 'productos',
        registro_id: 'prod-999',
        nivel_criticidad: 'alto',
        descripcion: 'Producto eliminado',
      }

      const result = await registrarAuditLog(auditData)

      expect(result).toBeNull()
    })

    it('should handle invalid audit data', async () => {
      const invalidData = {
        accion: 'invalid-action',
        tabla_afectada: '',
        registro_id: null,
        nivel_criticidad: 'invalid-level',
        descripcion: '',
      }

      // Should still attempt to insert, database will handle validation
      await registrarAuditLog(invalidData as any)

      expect(mockSupabase.from().insert).toHaveBeenCalled()
    })
  })

  describe('Timestamp Generation', () => {
    it('should generate ISO timestamp', async () => {
      const before = new Date().toISOString()
      
      await registrarAuditLog({
        accion: 'crear',
        tabla_afectada: 'test',
        registro_id: 'test-123',
        nivel_criticidad: 'bajo',
        descripcion: 'Test timestamp',
      })
      
      const after = new Date().toISOString()
      
      const insertedData = mockSupabase.from().insert.mock.calls[0][0]
      expect(insertedData.timestamp).toBeDefined()
      expect(insertedData.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/)
      expect(insertedData.timestamp >= before).toBe(true)
      expect(insertedData.timestamp <= after).toBe(true)
    })
  })
})
