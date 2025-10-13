'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'

// Colores oficiales de ADELCA
const colors = {
  primary: '#c41e3a',
  secondary: '#8b0000',
  accent: '#ff6b6b',
  dark: '#1a1a1a',
  light: '#f5f5f5',
  steel: '#6c757d',
  white: '#ffffff',
  lightRed: '#fff5f5',
  gold: '#ffd700',
}

interface Producto {
  id: string
  nombre: string
  codigo_producto: string
  unidad_medida: string
}

interface Planta {
  id: string
  nombre: string
  codigo: string
}

interface MovimientoInventario {
  id: string
  producto_id: string
  planta_id: string
  usuario_id: string | null
  tipo_movimiento: string
  cantidad_anterior: number
  cantidad_movimiento: number
  cantidad_nueva: number
  unidad: string
  pedido_id: string | null
  lote: string | null
  numero_documento: string | null
  motivo: string | null
  observaciones: string | null
  costo_unitario: number | null
  costo_total: number | null
  created_at: string
  producto?: Producto
  planta?: Planta
}

interface NuevoMovimiento {
  producto_id: string
  planta_id: string
  tipo_movimiento: string
  cantidad: number
  unidad: string
  motivo: string
  pedido_id?: string
  lote?: string
  numero_documento?: string
  observaciones?: string
  costo_unitario?: number
}

export default function InventoryMovements() {
  const [movimientos, setMovimientos] = useState<MovimientoInventario[]>([])
  const [productos, setProductos] = useState<Producto[]>([])
  const [plantas, setPlantas] = useState<Planta[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formLoading, setFormLoading] = useState(false)
  const [filters, setFilters] = useState({
    fecha_desde: '',
    fecha_hasta: '',
    producto_id: '',
    planta_id: '',
    tipo_movimiento: ''
  })

  const [nuevoMovimiento, setNuevoMovimiento] = useState<NuevoMovimiento>({
    producto_id: '',
    planta_id: '',
    tipo_movimiento: 'entrada',
    cantidad: 0,
    unidad: 'kg',
    motivo: ''
  })

  useEffect(() => {
    loadData()
  }, [filters])

  const loadData = async () => {
    setLoading(true)
    try {
      // Cargar movimientos con datos relacionados
      let query = supabase
        .from('movimientos_inventario')
        .select(`
          *,
          productos:producto_id(nombre, codigo_producto, unidad_medida),
          plantas:planta_id(nombre, codigo)
        `)
        .order('created_at', { ascending: false })
        .limit(100)

      // Aplicar filtros
      if (filters.fecha_desde) {
        query = query.gte('created_at', filters.fecha_desde)
      }
      if (filters.fecha_hasta) {
        query = query.lte('created_at', filters.fecha_hasta + 'T23:59:59')
      }
      if (filters.producto_id) {
        query = query.eq('producto_id', filters.producto_id)
      }
      if (filters.planta_id) {
        query = query.eq('planta_id', filters.planta_id)
      }
      if (filters.tipo_movimiento) {
        query = query.eq('tipo_movimiento', filters.tipo_movimiento)
      }

      const { data, error } = await query

      if (error) throw error

      setMovimientos(data || [])

      // Cargar productos y plantas solo una vez
      if (productos.length === 0) {
        const { data: productosData } = await supabase
          .from('productos')
          .select('id, nombre, codigo_producto, unidad_medida')
          .eq('activo', true)
          .order('nombre')

        setProductos(productosData || [])
      }

      if (plantas.length === 0) {
        const { data: plantasData } = await supabase
          .from('plantas_produccion')
          .select('id, nombre, codigo')
          .eq('activo', true)
          .order('nombre')

        setPlantas(plantasData || [])
      }

    } catch (error) {
      console.error('Error cargando movimientos:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitMovimiento = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormLoading(true)

    try {
      const { error } = await supabase.rpc('registrar_movimiento_inventario', {
        p_producto_id: nuevoMovimiento.producto_id,
        p_planta_id: nuevoMovimiento.planta_id,
        p_tipo_movimiento: nuevoMovimiento.tipo_movimiento,
        p_cantidad: nuevoMovimiento.cantidad,
        p_unidad: nuevoMovimiento.unidad,
        p_motivo: nuevoMovimiento.motivo,
        p_pedido_id: nuevoMovimiento.pedido_id || null,
        p_lote: nuevoMovimiento.lote || null,
        p_numero_documento: nuevoMovimiento.numero_documento || null,
        p_observaciones: nuevoMovimiento.observaciones || null
      })

      if (error) throw error

      // Limpiar formulario y recargar datos
      setNuevoMovimiento({
        producto_id: '',
        planta_id: '',
        tipo_movimiento: 'entrada',
        cantidad: 0,
        unidad: 'kg',
        motivo: ''
      })
      setShowForm(false)
      await loadData()

      alert('Movimiento registrado exitosamente')

    } catch (error: any) {
      console.error('Error registrando movimiento:', error)
      alert('Error al registrar movimiento: ' + error.message)
    } finally {
      setFormLoading(false)
    }
  }

  const getTipoMovimientoColor = (tipo: string) => {
    switch (tipo) {
      case 'entrada': return 'text-green-600 bg-green-100'
      case 'salida': return 'text-red-600 bg-red-100'
      case 'ajuste': return 'text-blue-600 bg-blue-100'
      case 'reserva': return 'text-yellow-600 bg-yellow-100'
      case 'liberacion': return 'text-green-600 bg-green-100'
      case 'transferencia': return 'text-purple-600 bg-purple-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getTipoMovimientoIcon = (tipo: string) => {
    switch (tipo) {
      case 'entrada': return '⬆️'
      case 'salida': return '⬇️'
      case 'ajuste': return '⚖️'
      case 'reserva': return '🔒'
      case 'liberacion': return '🔓'
      case 'transferencia': return '↔️'
      default: return '📦'
    }
  }

  return (
    <div className="p-6 space-y-6" style={{ background: colors.light }}>
      {/* Header */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold mb-2" style={{ color: colors.dark }}>
              Movimientos de Inventario
            </h1>
            <p className="text-gray-600">
              Registro y seguimiento de todos los movimientos de stock
            </p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-6 py-3 rounded-lg font-bold transition-all hover:scale-105"
            style={{ backgroundColor: colors.primary, color: colors.white }}
          >
            + Nuevo Movimiento
          </button>
        </div>
      </div>

      {/* Formulario de Nuevo Movimiento */}
      {showForm && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold mb-4" style={{ color: colors.dark }}>
            Registrar Nuevo Movimiento
          </h2>
          <form onSubmit={handleSubmitMovimiento} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Producto *
                </label>
                <select
                  required
                  value={nuevoMovimiento.producto_id}
                  onChange={(e) => setNuevoMovimiento(prev => ({ ...prev, producto_id: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Seleccionar producto</option>
                  {productos.map((producto) => (
                    <option key={producto.id} value={producto.id}>
                      {producto.codigo_producto} - {producto.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Planta *
                </label>
                <select
                  required
                  value={nuevoMovimiento.planta_id}
                  onChange={(e) => setNuevoMovimiento(prev => ({ ...prev, planta_id: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Seleccionar planta</option>
                  {plantas.map((planta) => (
                    <option key={planta.id} value={planta.id}>
                      {planta.codigo} - {planta.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tipo de Movimiento *
                </label>
                <select
                  required
                  value={nuevoMovimiento.tipo_movimiento}
                  onChange={(e) => setNuevoMovimiento(prev => ({ ...prev, tipo_movimiento: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="entrada">Entrada</option>
                  <option value="salida">Salida</option>
                  <option value="ajuste">Ajuste</option>
                  <option value="reserva">Reserva</option>
                  <option value="liberacion">Liberación</option>
                  <option value="transferencia">Transferencia</option>
                  <option value="perdida">Pérdida</option>
                  <option value="devolucion">Devolución</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Cantidad *
                </label>
                <input
                  type="number"
                  step="0.001"
                  required
                  value={nuevoMovimiento.cantidad}
                  onChange={(e) => setNuevoMovimiento(prev => ({ ...prev, cantidad: parseFloat(e.target.value) }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Unidad *
                </label>
                <select
                  required
                  value={nuevoMovimiento.unidad}
                  onChange={(e) => setNuevoMovimiento(prev => ({ ...prev, unidad: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="kg">Kilogramos (kg)</option>
                  <option value="ton">Toneladas (ton)</option>
                  <option value="barra">Barras</option>
                  <option value="rollo">Rollos</option>
                  <option value="mt">Metros (m)</option>
                  <option value="m2">Metros cuadrados (m²)</option>
                  <option value="unidad">Unidades</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Motivo *
                </label>
                <input
                  type="text"
                  required
                  value={nuevoMovimiento.motivo}
                  onChange={(e) => setNuevoMovimiento(prev => ({ ...prev, motivo: e.target.value }))}
                  placeholder="Ej: Recepción de material"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Lote
                </label>
                <input
                  type="text"
                  value={nuevoMovimiento.lote || ''}
                  onChange={(e) => setNuevoMovimiento(prev => ({ ...prev, lote: e.target.value }))}
                  placeholder="Número de lote"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Número de Documento
                </label>
                <input
                  type="text"
                  value={nuevoMovimiento.numero_documento || ''}
                  onChange={(e) => setNuevoMovimiento(prev => ({ ...prev, numero_documento: e.target.value }))}
                  placeholder="Guía, factura, etc."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Costo Unitario (USD)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={nuevoMovimiento.costo_unitario || ''}
                  onChange={(e) => setNuevoMovimiento(prev => ({ ...prev, costo_unitario: parseFloat(e.target.value) || undefined }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Observaciones
              </label>
              <textarea
                value={nuevoMovimiento.observaciones || ''}
                onChange={(e) => setNuevoMovimiento(prev => ({ ...prev, observaciones: e.target.value }))}
                rows={3}
                placeholder="Observaciones adicionales..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex justify-end space-x-4">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-6 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={formLoading}
                className="px-6 py-2 rounded-md font-bold transition-all hover:scale-105 disabled:opacity-50"
                style={{ backgroundColor: colors.primary, color: colors.white }}
              >
                {formLoading ? 'Registrando...' : 'Registrar Movimiento'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filtros */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold mb-4" style={{ color: colors.dark }}>
          Filtros
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Fecha Desde
            </label>
            <input
              type="date"
              value={filters.fecha_desde}
              onChange={(e) => setFilters(prev => ({ ...prev, fecha_desde: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Fecha Hasta
            </label>
            <input
              type="date"
              value={filters.fecha_hasta}
              onChange={(e) => setFilters(prev => ({ ...prev, fecha_hasta: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Producto
            </label>
            <select
              value={filters.producto_id}
              onChange={(e) => setFilters(prev => ({ ...prev, producto_id: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Todos los productos</option>
              {productos.map((producto) => (
                <option key={producto.id} value={producto.id}>
                  {producto.codigo_producto}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Planta
            </label>
            <select
              value={filters.planta_id}
              onChange={(e) => setFilters(prev => ({ ...prev, planta_id: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Todas las plantas</option>
              {plantas.map((planta) => (
                <option key={planta.id} value={planta.id}>
                  {planta.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tipo de Movimiento
            </label>
            <select
              value={filters.tipo_movimiento}
              onChange={(e) => setFilters(prev => ({ ...prev, tipo_movimiento: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Todos los tipos</option>
              <option value="entrada">Entrada</option>
              <option value="salida">Salida</option>
              <option value="ajuste">Ajuste</option>
              <option value="reserva">Reserva</option>
              <option value="liberacion">Liberación</option>
              <option value="transferencia">Transferencia</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tabla de Movimientos */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-bold" style={{ color: colors.dark }}>
            Historial de Movimientos
          </h2>
        </div>
        
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2" style={{ borderColor: colors.primary }}></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Fecha
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Producto
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Planta
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tipo
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Cantidad
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Stock Anterior
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Stock Nuevo
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Motivo
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {movimientos.map((movimiento) => (
                  <tr key={movimiento.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(movimiento.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div>
                        <div className="font-medium">{movimiento.producto?.codigo_producto}</div>
                        <div className="text-xs text-gray-500">{movimiento.producto?.nombre}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {movimiento.planta?.nombre}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <span className="text-lg mr-2">{getTipoMovimientoIcon(movimiento.tipo_movimiento)}</span>
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getTipoMovimientoColor(movimiento.tipo_movimiento)}`}>
                          {movimiento.tipo_movimiento}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="font-medium">
                        {movimiento.cantidad_movimiento > 0 ? '+' : ''}{movimiento.cantidad_movimiento.toLocaleString()}
                      </div>
                      <div className="text-xs text-gray-500">{movimiento.unidad}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {movimiento.cantidad_anterior.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="font-medium">{movimiento.cantidad_nueva.toLocaleString()}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      <div>{movimiento.motivo}</div>
                      {movimiento.lote && (
                        <div className="text-xs text-gray-500">Lote: {movimiento.lote}</div>
                      )}
                      {movimiento.numero_documento && (
                        <div className="text-xs text-gray-500">Doc: {movimiento.numero_documento}</div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {movimientos.length === 0 && !loading && (
          <div className="text-center py-8 text-gray-500">
            No se encontraron movimientos con los filtros aplicados
          </div>
        )}
      </div>
    </div>
  )
}
