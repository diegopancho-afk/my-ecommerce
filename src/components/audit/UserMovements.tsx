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

interface MovimientoUsuario {
  id: string
  usuario_id: string
  tipo_movimiento: string
  datos_anteriores: any
  datos_nuevos: any
  ip_address: string | null
  user_agent: string | null
  administrador_id: string | null
  motivo: string | null
  created_at: string
  usuario?: {
    email: string
    user_metadata?: any
  }
  administrador?: {
    email: string
    user_metadata?: any
  }
}

interface Usuario {
  id: string
  email: string
  user_metadata?: any
}

export default function UserMovements() {
  const [movimientos, setMovimientos] = useState<MovimientoUsuario[]>([])
  const [usuarios, setUsuarios] = useState<Usuario[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    fecha_desde: '',
    fecha_hasta: '',
    usuario_id: '',
    tipo_movimiento: '',
    administrador_id: ''
  })

  useEffect(() => {
    loadData()
  }, [filters])

  const loadData = async () => {
    setLoading(true)
    try {
      // Cargar movimientos de usuarios
      let query = supabase
        .from('movimientos_usuarios')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100)

      // Aplicar filtros
      if (filters.fecha_desde) {
        query = query.gte('created_at', filters.fecha_desde)
      }
      if (filters.fecha_hasta) {
        query = query.lte('created_at', filters.fecha_hasta + 'T23:59:59')
      }
      if (filters.usuario_id) {
        query = query.eq('usuario_id', filters.usuario_id)
      }
      if (filters.tipo_movimiento) {
        query = query.eq('tipo_movimiento', filters.tipo_movimiento)
      }
      if (filters.administrador_id) {
        query = query.eq('administrador_id', filters.administrador_id)
      }

      const { data, error } = await query

      if (error) throw error

      setMovimientos(data || [])

      // Cargar usuarios para filtros (solo una vez)
      if (usuarios.length === 0) {
        const { data: usuariosData } = await supabase
          .from('profiles')
          .select(`
            id,
            telefono,
            tipo_cliente,
            razon_social
          `)

        // Transformar datos para facilitar el uso
        const usuariosFormateados = usuariosData?.map(u => ({
          id: u.id,
          email: u.telefono || '', // Usar teléfono como identificador temporal
          user_metadata: {
            tipo_cliente: u.tipo_cliente,
            razon_social: u.razon_social
          }
        })) || []

        setUsuarios(usuariosFormateados)
      }

    } catch (error) {
      console.error('Error cargando movimientos de usuarios:', error)
    } finally {
      setLoading(false)
    }
  }

  const getTipoMovimientoColor = (tipo: string) => {
    switch (tipo) {
      case 'registro': return 'text-green-600 bg-green-100'
      case 'login': return 'text-blue-600 bg-blue-100'
      case 'logout': return 'text-gray-600 bg-gray-100'
      case 'cambio_password': return 'text-orange-600 bg-orange-100'
      case 'actualizacion_perfil': return 'text-purple-600 bg-purple-100'
      case 'agregar_direccion': return 'text-green-600 bg-green-100'
      case 'eliminar_direccion': return 'text-red-600 bg-red-100'
      case 'cambio_rol': return 'text-yellow-600 bg-yellow-100'
      case 'suspension': return 'text-red-600 bg-red-100'
      case 'reactivacion': return 'text-green-600 bg-green-100'
      case 'verificacion_email': return 'text-blue-600 bg-blue-100'
      case 'recuperacion_password': return 'text-orange-600 bg-orange-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getTipoMovimientoIcon = (tipo: string) => {
    switch (tipo) {
      case 'registro': return '👤'
      case 'login': return '🔓'
      case 'logout': return '🔒'
      case 'cambio_password': return '🔑'
      case 'actualizacion_perfil': return '✏️'
      case 'agregar_direccion': return '📍'
      case 'eliminar_direccion': return '🗑️'
      case 'cambio_rol': return '👥'
      case 'suspension': return '⛔'
      case 'reactivacion': return '✅'
      case 'verificacion_email': return '📧'
      case 'recuperacion_password': return '🔐'
      default: return '📝'
    }
  }

  const formatJsonData = (data: any) => {
    if (!data) return '-'
    if (typeof data === 'string') {
      try {
        data = JSON.parse(data)
      } catch {
        return data
      }
    }
    return JSON.stringify(data, null, 2)
  }

  return (
    <div className="p-6 space-y-6" style={{ background: colors.light }}>
      {/* Header */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h1 className="text-3xl font-bold mb-2" style={{ color: colors.dark }}>
          Movimientos de Usuarios
        </h1>
        <p className="text-gray-600">
          Registro de todas las acciones realizadas por y sobre los usuarios del sistema
        </p>
      </div>

      {/* Estadísticas Rápidas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full" style={{ backgroundColor: colors.lightRed }}>
              <svg className="w-6 h-6" style={{ color: colors.primary }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Registros Hoy</p>
              <p className="text-2xl font-bold" style={{ color: colors.primary }}>
                {movimientos.filter(m => 
                  new Date(m.created_at).toDateString() === new Date().toDateString() &&
                  m.tipo_movimiento === 'registro'
                ).length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full" style={{ backgroundColor: colors.lightRed }}>
              <svg className="w-6 h-6" style={{ color: colors.primary }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Logins Hoy</p>
              <p className="text-2xl font-bold" style={{ color: colors.primary }}>
                {movimientos.filter(m => 
                  new Date(m.created_at).toDateString() === new Date().toDateString() &&
                  m.tipo_movimiento === 'login'
                ).length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full" style={{ backgroundColor: colors.lightRed }}>
              <svg className="w-6 h-6" style={{ color: colors.primary }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Cambios de Perfil</p>
              <p className="text-2xl font-bold" style={{ color: colors.primary }}>
                {movimientos.filter(m => m.tipo_movimiento === 'actualizacion_perfil').length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full" style={{ backgroundColor: colors.lightRed }}>
              <svg className="w-6 h-6" style={{ color: colors.primary }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Direcciones Agregadas</p>
              <p className="text-2xl font-bold" style={{ color: colors.primary }}>
                {movimientos.filter(m => m.tipo_movimiento === 'agregar_direccion').length}
              </p>
            </div>
          </div>
        </div>
      </div>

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
              Usuario
            </label>
            <select
              value={filters.usuario_id}
              onChange={(e) => setFilters(prev => ({ ...prev, usuario_id: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Todos los usuarios</option>
              {usuarios.map((usuario) => (
                <option key={usuario.id} value={usuario.id}>
                  {usuario.email}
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
              <option value="registro">Registro</option>
              <option value="login">Login</option>
              <option value="logout">Logout</option>
              <option value="cambio_password">Cambio de Contraseña</option>
              <option value="actualizacion_perfil">Actualización de Perfil</option>
              <option value="agregar_direccion">Agregar Dirección</option>
              <option value="eliminar_direccion">Eliminar Dirección</option>
              <option value="cambio_rol">Cambio de Rol</option>
              <option value="suspension">Suspensión</option>
              <option value="reactivacion">Reactivación</option>
              <option value="verificacion_email">Verificación de Email</option>
              <option value="recuperacion_password">Recuperación de Contraseña</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Administrador
            </label>
            <select
              value={filters.administrador_id}
              onChange={(e) => setFilters(prev => ({ ...prev, administrador_id: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Todos los administradores</option>
              {usuarios.map((usuario) => (
                <option key={usuario.id} value={usuario.id}>
                  {usuario.email}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Tabla de Movimientos */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-bold" style={{ color: colors.dark }}>
            Historial de Movimientos de Usuarios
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
                    Tipo de Movimiento
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Administrador
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    IP
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Motivo
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Detalles
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {movimientos.map((movimiento) => (
                  <tr key={movimiento.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(movimiento.created_at).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div>
                        <div className="font-medium">{movimiento.usuario_id.substring(0, 8)}...</div>
                        {movimiento.usuario && (
                          <div className="text-xs text-gray-500">{movimiento.usuario.email}</div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <span className="text-lg mr-2">{getTipoMovimientoIcon(movimiento.tipo_movimiento)}</span>
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getTipoMovimientoColor(movimiento.tipo_movimiento)}`}>
                          {movimiento.tipo_movimiento.replace('_', ' ')}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {movimiento.administrador_id ? (
                        <div>
                          <div className="font-medium">{movimiento.administrador_id.substring(0, 8)}...</div>
                          {movimiento.administrador && (
                            <div className="text-xs text-gray-500">{movimiento.administrador.email}</div>
                          )}
                        </div>
                      ) : (
                        <span className="text-gray-500">Sistema</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {movimiento.ip_address || '-'}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {movimiento.motivo || '-'}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {(movimiento.datos_anteriores || movimiento.datos_nuevos) && (
                        <button
                          className="text-blue-600 hover:text-blue-800"
                          onClick={() => {
                            const details = {
                              datos_anteriores: movimiento.datos_anteriores,
                              datos_nuevos: movimiento.datos_nuevos
                            }
                            alert(formatJsonData(details))
                          }}
                        >
                          Ver detalles
                        </button>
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
