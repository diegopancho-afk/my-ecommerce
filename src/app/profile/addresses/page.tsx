'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { registrarAgregarDireccion, registrarEliminarDireccion } from '@/lib/audit-helpers'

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

interface Direccion {
  id: string
  user_id: string
  tipo: 'facturacion' | 'entrega'
  nombre_contacto: string
  telefono_contacto: string
  provincia: string
  ciudad: string
  direccion_completa: string
  referencia?: string
  codigo_postal?: string
  latitud?: number
  longitud?: number
  is_default: boolean
  activo: boolean
  created_at: string
  updated_at: string
}

interface NuevaDireccion {
  tipo: 'facturacion' | 'entrega'
  nombre_contacto: string
  telefono_contacto: string
  provincia: string
  ciudad: string
  direccion_completa: string
  referencia: string
  codigo_postal: string
  is_default: boolean
}

export default function AddressesPage() {
  const [user, setUser] = useState<any>(null)
  const [direcciones, setDirecciones] = useState<Direccion[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  const router = useRouter()

  const [nuevaDireccion, setNuevaDireccion] = useState<NuevaDireccion>({
    tipo: 'entrega',
    nombre_contacto: '',
    telefono_contacto: '',
    provincia: '',
    ciudad: '',
    direccion_completa: '',
    referencia: '',
    codigo_postal: '',
    is_default: false
  })

  const provinciasEcuador = [
    'Azuay', 'Bolívar', 'Cañar', 'Carchi', 'Chimborazo', 'Cotopaxi',
    'El Oro', 'Esmeraldas', 'Galápagos', 'Guayas', 'Imbabura',
    'Loja', 'Los Ríos', 'Manabí', 'Morona Santiago', 'Napo',
    'Orellana', 'Pastaza', 'Pichincha', 'Santa Elena', 'Santo Domingo',
    'Sucumbíos', 'Tungurahua', 'Zamora Chinchipe'
  ]

  useEffect(() => {
    loadUserData()
  }, [])

  const loadUserData = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session) {
        router.push('/sign-in')
        return
      }

      setUser(session.user)

      // Cargar direcciones del usuario
      const { data: direccionesData, error } = await supabase
        .from('direcciones')
        .select('*')
        .eq('user_id', session.user.id)
        .eq('activo', true)
        .order('created_at', { ascending: false })

      if (error) throw error

      setDirecciones(direccionesData || [])

    } catch (error) {
      console.error('Error cargando direcciones:', error)
      setMessage({ type: 'error', text: 'Error al cargar las direcciones' })
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setMessage(null)

    try {
      // Si es dirección por defecto, desactivar las demás del mismo tipo
      if (nuevaDireccion.is_default) {
        await supabase
          .from('direcciones')
          .update({ is_default: false })
          .eq('user_id', user.id)
          .eq('tipo', nuevaDireccion.tipo)
      }

      const { data, error } = await supabase
        .from('direcciones')
        .insert({
          user_id: user.id,
          ...nuevaDireccion,
          activo: true
        })
        .select()
        .single()

      if (error) throw error

      // Registrar en auditoría
      await registrarAgregarDireccion(user.id, {
        direccion_id: data.id,
        tipo: nuevaDireccion.tipo,
        provincia: nuevaDireccion.provincia,
        ciudad: nuevaDireccion.ciudad
      })

      setMessage({ type: 'success', text: 'Dirección agregada exitosamente' })
      setShowForm(false)
      setNuevaDireccion({
        tipo: 'entrega',
        nombre_contacto: '',
        telefono_contacto: '',
        provincia: '',
        ciudad: '',
        direccion_completa: '',
        referencia: '',
        codigo_postal: '',
        is_default: false
      })
      
      // Recargar direcciones
      await loadUserData()

    } catch (error: any) {
      console.error('Error agregando dirección:', error)
      setMessage({ type: 'error', text: 'Error al agregar la dirección: ' + error.message })
    } finally {
      setSaving(false)
    }
  }

  const handleEliminar = async (direccionId: string) => {
    if (!confirm('¿Estás seguro de que quieres eliminar esta dirección?')) {
      return
    }

    try {
      const direccion = direcciones.find(d => d.id === direccionId)
      
      const { error } = await supabase
        .from('direcciones')
        .update({ activo: false })
        .eq('id', direccionId)

      if (error) throw error

      // Registrar en auditoría
      await registrarEliminarDireccion(user.id, {
        direccion_id: direccionId,
        tipo: direccion?.tipo,
        provincia: direccion?.provincia,
        ciudad: direccion?.ciudad
      })

      setMessage({ type: 'success', text: 'Dirección eliminada exitosamente' })
      
      // Recargar direcciones
      await loadUserData()

    } catch (error: any) {
      console.error('Error eliminando dirección:', error)
      setMessage({ type: 'error', text: 'Error al eliminar la dirección: ' + error.message })
    }
  }

  const handleSetDefault = async (direccionId: string, tipo: string) => {
    try {
      // Desactivar todas las direcciones del mismo tipo como default
      await supabase
        .from('direcciones')
        .update({ is_default: false })
        .eq('user_id', user.id)
        .eq('tipo', tipo)
        .eq('activo', true)

      // Activar la nueva dirección como default
      const { error } = await supabase
        .from('direcciones')
        .update({ is_default: true })
        .eq('id', direccionId)

      if (error) throw error

      setMessage({ type: 'success', text: 'Dirección por defecto actualizada' })
      
      // Recargar direcciones
      await loadUserData()

    } catch (error: any) {
      console.error('Error actualizando dirección por defecto:', error)
      setMessage({ type: 'error', text: 'Error al actualizar la dirección por defecto' })
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    const checked = (e.target as HTMLInputElement).checked

    setNuevaDireccion(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: colors.light }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 mx-auto mb-4" style={{ borderColor: colors.primary }}></div>
          <p style={{ color: colors.steel }}>Cargando direcciones...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ background: colors.light }}>
      {/* Header */}
      <div className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-2 rounded-lg" style={{ backgroundColor: colors.lightRed }}>
                <svg className="w-8 h-8" style={{ color: colors.primary }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <div>
                <h1 className="text-2xl font-bold" style={{ color: colors.dark }}>
                  Mis Direcciones
                </h1>
                <p className="text-sm" style={{ color: colors.steel }}>
                  Gestiona tus direcciones de facturación y entrega
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setShowForm(!showForm)}
                className="px-4 py-2 rounded-lg font-bold transition-all hover:scale-105"
                style={{ backgroundColor: colors.primary, color: colors.white }}
              >
                + Nueva Dirección
              </button>
              <Link
                href="/profile"
                className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition-colors"
              >
                ← Mi Perfil
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        {message && (
          <div className={`mb-6 p-4 rounded-lg ${
            message.type === 'success' 
              ? 'bg-green-100 text-green-800 border border-green-200' 
              : 'bg-red-100 text-red-800 border border-red-200'
          }`}>
            {message.text}
          </div>
        )}

        {/* Formulario de Nueva Dirección */}
        {showForm && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <h2 className="text-xl font-bold mb-6" style={{ color: colors.dark }}>
              Agregar Nueva Dirección
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tipo de Dirección *
                  </label>
                  <select
                    name="tipo"
                    value={nuevaDireccion.tipo}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="entrega">Entrega</option>
                    <option value="facturacion">Facturación</option>
                  </select>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    name="is_default"
                    checked={nuevaDireccion.is_default}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label className="ml-2 block text-sm text-gray-700">
                    Establecer como dirección por defecto
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nombre de Contacto *
                  </label>
                  <input
                    type="text"
                    name="nombre_contacto"
                    value={nuevaDireccion.nombre_contacto}
                    onChange={handleInputChange}
                    required
                    placeholder="Ej: Juan Pérez"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Teléfono de Contacto *
                  </label>
                  <input
                    type="tel"
                    name="telefono_contacto"
                    value={nuevaDireccion.telefono_contacto}
                    onChange={handleInputChange}
                    required
                    placeholder="Ej: 0987654321"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Provincia *
                  </label>
                  <select
                    name="provincia"
                    value={nuevaDireccion.provincia}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Seleccionar provincia</option>
                    {provinciasEcuador.map((provincia) => (
                      <option key={provincia} value={provincia}>
                        {provincia}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ciudad *
                  </label>
                  <input
                    type="text"
                    name="ciudad"
                    value={nuevaDireccion.ciudad}
                    onChange={handleInputChange}
                    required
                    placeholder="Ej: Quito, Guayaquil"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Dirección Completa *
                </label>
                <textarea
                  name="direccion_completa"
                  value={nuevaDireccion.direccion_completa}
                  onChange={(e) => setNuevaDireccion(prev => ({ ...prev, direccion_completa: e.target.value }))}
                  required
                  rows={3}
                  placeholder="Ej: Av. Amazonas N12-345 y Colón, Edificio Central, Piso 3, Oficina 301"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Referencia
                  </label>
                  <input
                    type="text"
                    name="referencia"
                    value={nuevaDireccion.referencia}
                    onChange={handleInputChange}
                    placeholder="Ej: Frente al parque central"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Código Postal
                  </label>
                  <input
                    type="text"
                    name="codigo_postal"
                    value={nuevaDireccion.codigo_postal}
                    onChange={handleInputChange}
                    placeholder="Ej: 170150"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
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
                  disabled={saving}
                  className="px-6 py-2 rounded-md font-bold transition-all hover:scale-105 disabled:opacity-50"
                  style={{ backgroundColor: colors.primary, color: colors.white }}
                >
                  {saving ? 'Guardando...' : 'Agregar Dirección'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Lista de Direcciones */}
        <div className="space-y-6">
          {direcciones.length === 0 ? (
            <div className="bg-white rounded-lg shadow-md p-12 text-center">
              <div className="text-6xl mb-4">📍</div>
              <h3 className="text-xl font-bold mb-2" style={{ color: colors.dark }}>
                No tienes direcciones registradas
              </h3>
              <p className="text-gray-600 mb-6">
                Agrega una dirección para facilitar tus compras y envíos
              </p>
              <button
                onClick={() => setShowForm(true)}
                className="px-6 py-3 rounded-lg font-bold transition-all hover:scale-105"
                style={{ backgroundColor: colors.primary, color: colors.white }}
              >
                Agregar Primera Dirección
              </button>
            </div>
          ) : (
            direcciones.map((direccion) => (
              <div key={direccion.id} className="bg-white rounded-lg shadow-md p-6">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                        direccion.tipo === 'facturacion' 
                          ? 'bg-blue-100 text-blue-800' 
                          : 'bg-green-100 text-green-800'
                      }`}>
                        {direccion.tipo === 'facturacion' ? '📄 Facturación' : '🚚 Entrega'}
                      </span>
                      {direccion.is_default && (
                        <span className="px-3 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                          ⭐ Por Defecto
                        </span>
                      )}
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{direccion.nombre_contacto}</span>
                        <span className="text-gray-500">•</span>
                        <span className="text-gray-600">{direccion.telefono_contacto}</span>
                      </div>

                      <div className="text-gray-800">
                        <div className="font-medium">{direccion.direccion_completa}</div>
                        <div className="text-sm text-gray-600">
                          {direccion.ciudad}, {direccion.provincia}
                          {direccion.codigo_postal && ` • ${direccion.codigo_postal}`}
                        </div>
                        {direccion.referencia && (
                          <div className="text-sm text-gray-500 mt-1">
                            <span className="font-medium">Ref:</span> {direccion.referencia}
                          </div>
                        )}
                      </div>

                      <div className="text-xs text-gray-500">
                        Agregada el {new Date(direccion.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 ml-4">
                    {!direccion.is_default && (
                      <button
                        onClick={() => handleSetDefault(direccion.id, direccion.tipo)}
                        className="px-3 py-1 text-xs bg-yellow-100 text-yellow-800 rounded hover:bg-yellow-200 transition-colors"
                      >
                        Establecer por defecto
                      </button>
                    )}
                    <button
                      onClick={() => handleEliminar(direccion.id)}
                      className="px-3 py-1 text-xs bg-red-100 text-red-800 rounded hover:bg-red-200 transition-colors"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
