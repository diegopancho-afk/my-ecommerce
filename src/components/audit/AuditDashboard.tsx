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

interface AuditLog {
  id: string
  usuario_id: string | null
  session_id: string | null
  ip_address: string | null
  user_agent: string | null
  accion: string
  tabla_afectada: string | null
  registro_id: string | null
  nivel_criticidad: string
  resultado: string
  datos_anteriores: any
  datos_nuevos: any
  campos_modificados: string[] | null
  descripcion: string | null
  duracion_ms: number | null
  error_message: string | null
  metadata: any
  created_at: string
}

interface AuditStats {
  total_logs: number
  logs_hoy: number
  acciones_por_tipo: Record<string, number>
  usuarios_activos: number
  errores_hoy: number
}

export default function AuditDashboard() {
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [stats, setStats] = useState<AuditStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    fecha_desde: '',
    fecha_hasta: '',
    accion: '',
    nivel_criticidad: '',
    resultado: '',
    usuario_id: '',
    tabla_afectada: ''
  })
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const itemsPerPage = 20

  useEffect(() => {
    loadAuditData()
  }, [currentPage, filters])

  const loadAuditData = async () => {
    setLoading(true)
    try {
      // Cargar logs
      let query = supabase
        .from('audit_log')
        .select('*', { count: 'exact' })
        .order('created_at', { ascending: false })
        .range((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage - 1)

      // Aplicar filtros
      if (filters.fecha_desde) {
        query = query.gte('created_at', filters.fecha_desde)
      }
      if (filters.fecha_hasta) {
        query = query.lte('created_at', filters.fecha_hasta + 'T23:59:59')
      }
      if (filters.accion) {
        query = query.eq('accion', filters.accion)
      }
      if (filters.nivel_criticidad) {
        query = query.eq('nivel_criticidad', filters.nivel_criticidad)
      }
      if (filters.resultado) {
        query = query.eq('resultado', filters.resultado)
      }
      if (filters.usuario_id) {
        query = query.eq('usuario_id', filters.usuario_id)
      }
      if (filters.tabla_afectada) {
        query = query.eq('tabla_afectada', filters.tabla_afectada)
      }

      const { data, error, count } = await query

      if (error) throw error

      setLogs(data || [])
      setTotalPages(Math.ceil((count || 0) / itemsPerPage))

      // Cargar estadísticas
      await loadStats()

    } catch (error) {
      console.error('Error cargando logs de auditoría:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadStats = async () => {
    try {
      // Estadísticas básicas
      const { data: totalLogs } = await supabase
        .from('audit_log')
        .select('id', { count: 'exact', head: true })

      const { data: logsHoy } = await supabase
        .from('audit_log')
        .select('id', { count: 'exact', head: true })
        .gte('created_at', new Date().toISOString().split('T')[0])

      const { data: erroresHoy } = await supabase
        .from('audit_log')
        .select('id', { count: 'exact', head: true })
        .eq('resultado', 'fallido')
        .gte('created_at', new Date().toISOString().split('T')[0])

      // Acciones por tipo (últimos 30 días)
      const { data: accionesData } = await supabase
        .from('audit_log')
        .select('accion')
        .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())

      const accionesPorTipo = accionesData?.reduce((acc, log) => {
        acc[log.accion] = (acc[log.accion] || 0) + 1
        return acc
      }, {} as Record<string, number>) || {}

      // Usuarios únicos activos (últimos 7 días)
      const { data: usuariosActivos } = await supabase
        .from('audit_log')
        .select('usuario_id')
        .not('usuario_id', 'is', null)
        .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString())

      const usuariosUnicos = new Set(usuariosActivos?.map(u => u.usuario_id)).size

      setStats({
        total_logs: totalLogs?.length || 0,
        logs_hoy: logsHoy?.length || 0,
        acciones_por_tipo: accionesPorTipo,
        usuarios_activos: usuariosUnicos,
        errores_hoy: erroresHoy?.length || 0
      })

    } catch (error) {
      console.error('Error cargando estadísticas:', error)
    }
  }

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }))
    setCurrentPage(1)
  }

  const clearFilters = () => {
    setFilters({
      fecha_desde: '',
      fecha_hasta: '',
      accion: '',
      nivel_criticidad: '',
      resultado: '',
      usuario_id: '',
      tabla_afectada: ''
    })
    setCurrentPage(1)
  }

  const getCriticidadColor = (nivel: string) => {
    switch (nivel) {
      case 'critico': return 'text-red-600 bg-red-100'
      case 'alto': return 'text-orange-600 bg-orange-100'
      case 'medio': return 'text-yellow-600 bg-yellow-100'
      case 'bajo': return 'text-green-600 bg-green-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getResultadoColor = (resultado: string) => {
    switch (resultado) {
      case 'exitoso': return 'text-green-600 bg-green-100'
      case 'fallido': return 'text-red-600 bg-red-100'
      case 'parcial': return 'text-yellow-600 bg-yellow-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  if (loading && !stats) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2" style={{ borderColor: colors.primary }}></div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6" style={{ background: colors.light }}>
      {/* Header */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h1 className="text-3xl font-bold mb-2" style={{ color: colors.dark }}>
          Dashboard de Auditoría
        </h1>
        <p className="text-gray-600">
          Monitoreo de actividades y movimientos del sistema ADELCA
        </p>
      </div>

      {/* Estadísticas */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full" style={{ backgroundColor: colors.lightRed }}>
                <svg className="w-6 h-6" style={{ color: colors.primary }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Logs</p>
                <p className="text-2xl font-bold" style={{ color: colors.primary }}>
                  {stats.total_logs.toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full" style={{ backgroundColor: colors.lightRed }}>
                <svg className="w-6 h-6" style={{ color: colors.primary }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Logs Hoy</p>
                <p className="text-2xl font-bold" style={{ color: colors.primary }}>
                  {stats.logs_hoy.toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full" style={{ backgroundColor: colors.lightRed }}>
                <svg className="w-6 h-6" style={{ color: colors.primary }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Usuarios Activos</p>
                <p className="text-2xl font-bold" style={{ color: colors.primary }}>
                  {stats.usuarios_activos}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-red-100">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Errores Hoy</p>
                <p className="text-2xl font-bold text-red-600">
                  {stats.errores_hoy}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filtros */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold mb-4" style={{ color: colors.dark }}>
          Filtros
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Fecha Desde
            </label>
            <input
              type="date"
              value={filters.fecha_desde}
              onChange={(e) => handleFilterChange('fecha_desde', e.target.value)}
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
              onChange={(e) => handleFilterChange('fecha_hasta', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Acción
            </label>
            <select
              value={filters.accion}
              onChange={(e) => handleFilterChange('accion', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Todas</option>
              <option value="crear">Crear</option>
              <option value="leer">Leer</option>
              <option value="actualizar">Actualizar</option>
              <option value="eliminar">Eliminar</option>
              <option value="login">Login</option>
              <option value="logout">Logout</option>
              <option value="buscar">Buscar</option>
              <option value="agregar_carrito">Agregar Carrito</option>
              <option value="checkout">Checkout</option>
              <option value="pago">Pago</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nivel
            </label>
            <select
              value={filters.nivel_criticidad}
              onChange={(e) => handleFilterChange('nivel_criticidad', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Todos</option>
              <option value="critico">Crítico</option>
              <option value="alto">Alto</option>
              <option value="medio">Medio</option>
              <option value="bajo">Bajo</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Resultado
            </label>
            <select
              value={filters.resultado}
              onChange={(e) => handleFilterChange('resultado', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Todos</option>
              <option value="exitoso">Exitoso</option>
              <option value="fallido">Fallido</option>
              <option value="parcial">Parcial</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tabla Afectada
            </label>
            <select
              value={filters.tabla_afectada}
              onChange={(e) => handleFilterChange('tabla_afectada', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Todas</option>
              <option value="productos">Productos</option>
              <option value="pedidos">Pedidos</option>
              <option value="usuarios">Usuarios</option>
              <option value="inventarios">Inventarios</option>
              <option value="direcciones">Direcciones</option>
              <option value="pagos">Pagos</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={clearFilters}
              className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition-colors"
            >
              Limpiar
            </button>
          </div>
        </div>
      </div>

      {/* Tabla de Logs */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-bold" style={{ color: colors.dark }}>
            Logs de Auditoría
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
                    Fecha/Hora
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Usuario
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Acción
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tabla/Registro
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Nivel
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Resultado
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Descripción
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {log.usuario_id ? (
                        <span className="text-blue-600">{log.usuario_id.substring(0, 8)}...</span>
                      ) : (
                        <span className="text-gray-500">Anónimo</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <span className="capitalize">{log.accion}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {log.tabla_afectada && (
                        <div>
                          <div className="font-medium">{log.tabla_afectada}</div>
                          {log.registro_id && (
                            <div className="text-xs text-gray-500">
                              ID: {log.registro_id.substring(0, 8)}...
                            </div>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getCriticidadColor(log.nivel_criticidad)}`}>
                        {log.nivel_criticidad}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getResultadoColor(log.resultado)}`}>
                        {log.resultado}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {log.descripcion || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Paginación */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Página {currentPage} de {totalPages}
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1 bg-gray-200 text-gray-700 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300"
              >
                Anterior
              </button>
              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="px-3 py-1 bg-gray-200 text-gray-700 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300"
              >
                Siguiente
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
