'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { registrarActualizacionPerfil } from '@/lib/audit-helpers'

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

interface UserProfile {
  id: string
  email: string
  tipo_cliente: string
  razon_social?: string
  ruc?: string
  telefono: string
  cargo_contacto?: string
  credito_aprobado: boolean
  limite_credito?: number
  credito_disponible?: number
  email_facturacion?: string
  observaciones?: string
  created_at: string
  updated_at: string
}

export default function ProfilePage() {
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  const router = useRouter()

  const [formData, setFormData] = useState({
    tipo_cliente: 'particular',
    razon_social: '',
    ruc: '',
    telefono: '',
    cargo_contacto: '',
    email_facturacion: '',
    observaciones: ''
  })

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

      // Cargar perfil del usuario
      const { data: profileData, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single()

      if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
        throw error
      }

      if (profileData) {
        setProfile(profileData)
        setFormData({
          tipo_cliente: profileData.tipo_cliente || 'particular',
          razon_social: profileData.razon_social || '',
          ruc: profileData.ruc || '',
          telefono: profileData.telefono || '',
          cargo_contacto: profileData.cargo_contacto || '',
          email_facturacion: profileData.email_facturacion || '',
          observaciones: profileData.observaciones || ''
        })
      }

    } catch (error) {
      console.error('Error cargando datos del usuario:', error)
      setMessage({ type: 'error', text: 'Error al cargar los datos del usuario' })
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setMessage(null)

    try {
      const datosAnteriores = profile ? {
        tipo_cliente: profile.tipo_cliente,
        razon_social: profile.razon_social,
        ruc: profile.ruc,
        telefono: profile.telefono,
        cargo_contacto: profile.cargo_contacto,
        email_facturacion: profile.email_facturacion,
        observaciones: profile.observaciones
      } : {}

      let error = null
      
      if (profile) {
        // Si el perfil existe, actualizarlo
        const { error: updateError } = await supabase
          .from('profiles')
          .update({
            ...formData,
            updated_at: new Date().toISOString()
          })
          .eq('id', user.id)
        
        error = updateError
      } else {
        // Si el perfil no existe, crearlo
        const { error: insertError } = await supabase
          .from('profiles')
          .insert({
            id: user.id,
            ...formData,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })
        
        error = insertError
      }

      if (error) throw error

      // Registrar en auditoría
      await registrarActualizacionPerfil(
        user.id,
        datosAnteriores,
        formData
      )

      setMessage({ type: 'success', text: 'Perfil actualizado exitosamente' })
      
      // Recargar datos
      await loadUserData()

    } catch (error: any) {
      console.error('Error actualizando perfil:', error)
      setMessage({ type: 'error', text: 'Error al actualizar el perfil: ' + error.message })
    } finally {
      setSaving(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: colors.light }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 mx-auto mb-4" style={{ borderColor: colors.primary }}></div>
          <p style={{ color: colors.steel }}>Cargando perfil...</p>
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
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div>
                <h1 className="text-2xl font-bold" style={{ color: colors.dark }}>
                  Mi Perfil
                </h1>
                <p className="text-sm" style={{ color: colors.steel }}>
                  Gestiona tu información personal y de contacto
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Link
                href="/profile/addresses"
                className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition-colors"
              >
                📍 Mis Direcciones
              </Link>
              <Link
                href="/home-authenticated"
                className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition-colors"
              >
                ← Volver
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Información del Usuario */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold mb-4" style={{ color: colors.dark }}>
                Información de Cuenta
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">
                    {user?.email}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    El email no se puede cambiar
                  </p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tipo de Cliente
                  </label>
                  <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">
                    {profile?.tipo_cliente || 'particular'}
                  </p>
                </div>

                {profile?.credito_aprobado && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Límite de Crédito
                    </label>
                    <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">
                      ${profile.limite_credito?.toLocaleString() || 0} USD
                    </p>
                    <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded mt-1">
                      Disponible: ${profile.credito_disponible?.toLocaleString() || 0} USD
                    </p>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Miembro desde
                  </label>
                  <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">
                    {profile?.created_at ? new Date(profile.created_at).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Formulario de Edición */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold mb-6" style={{ color: colors.dark }}>
                Editar Información Personal
              </h2>

              {message && (
                <div className={`mb-6 p-4 rounded-lg ${
                  message.type === 'success' 
                    ? 'bg-green-100 text-green-800 border border-green-200' 
                    : 'bg-red-100 text-red-800 border border-red-200'
                }`}>
                  {message.text}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Tipo de Cliente *
                    </label>
                    <select
                      name="tipo_cliente"
                      value={formData.tipo_cliente}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="particular">Particular</option>
                      <option value="empresa">Empresa</option>
                      <option value="constructor">Constructor</option>
                      <option value="distribuidor">Distribuidor</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Teléfono *
                    </label>
                    <input
                      type="tel"
                      name="telefono"
                      value={formData.telefono}
                      onChange={handleInputChange}
                      required
                      placeholder="Ej: 0987654321"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                {formData.tipo_cliente !== 'particular' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Razón Social *
                      </label>
                      <input
                        type="text"
                        name="razon_social"
                        value={formData.razon_social}
                        onChange={handleInputChange}
                        required={formData.tipo_cliente !== 'particular'}
                        placeholder="Nombre de la empresa"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        RUC *
                      </label>
                      <input
                        type="text"
                        name="ruc"
                        value={formData.ruc}
                        onChange={handleInputChange}
                        required={formData.tipo_cliente !== 'particular'}
                        placeholder="Ej: 1234567890001"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Cargo de Contacto
                    </label>
                    <input
                      type="text"
                      name="cargo_contacto"
                      value={formData.cargo_contacto}
                      onChange={handleInputChange}
                      placeholder="Ej: Gerente General"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email de Facturación
                    </label>
                    <input
                      type="email"
                      name="email_facturacion"
                      value={formData.email_facturacion}
                      onChange={handleInputChange}
                      placeholder="facturacion@empresa.com"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Observaciones
                  </label>
                  <textarea
                    name="observaciones"
                    value={formData.observaciones}
                    onChange={handleInputChange}
                    rows={4}
                    placeholder="Información adicional o comentarios..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="flex justify-end space-x-4">
                  <button
                    type="button"
                    onClick={() => setFormData({
                      tipo_cliente: profile?.tipo_cliente || 'particular',
                      razon_social: profile?.razon_social || '',
                      ruc: profile?.ruc || '',
                      telefono: profile?.telefono || '',
                      cargo_contacto: profile?.cargo_contacto || '',
                      email_facturacion: profile?.email_facturacion || '',
                      observaciones: profile?.observaciones || ''
                    })}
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
                    {saving ? 'Guardando...' : 'Guardar Cambios'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
