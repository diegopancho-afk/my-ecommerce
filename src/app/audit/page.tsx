'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import AuditDashboard from '@/components/audit/AuditDashboard'
import InventoryMovements from '@/components/audit/InventoryMovements'
import UserMovements from '@/components/audit/UserMovements'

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

type AuditTab = 'dashboard' | 'inventario' | 'usuarios' | 'financieros' | 'navegacion'

export default function AuditPage() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [userRole, setUserRole] = useState<string>('')
  const [activeTab, setActiveTab] = useState<AuditTab>('dashboard')
  const router = useRouter()

  useEffect(() => {
    checkAuthAndRole()
  }, [])

  const checkAuthAndRole = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session) {
        router.push('/sign-in')
        return
      }

      setUser(session.user)

      // Verificar rol del usuario
      const { data: roleData } = await supabase
        .rpc('get_user_role', { user_email: session.user.email })

      setUserRole(roleData || 'cliente')

      // Solo administradores y vendedores pueden acceder a auditoría
      if (!['admin', 'vendedor'].includes(roleData)) {
        router.push('/home-authenticated')
        return
      }

    } catch (error) {
      console.error('Error verificando autenticación:', error)
      router.push('/sign-in')
    } finally {
      setLoading(false)
    }
  }

  const tabs = [
    {
      id: 'dashboard' as AuditTab,
      name: 'Dashboard',
      icon: '📊',
      description: 'Vista general de auditoría'
    },
    {
      id: 'inventario' as AuditTab,
      name: 'Inventario',
      icon: '📦',
      description: 'Movimientos de stock'
    },
    {
      id: 'usuarios' as AuditTab,
      name: 'Usuarios',
      icon: '👥',
      description: 'Actividad de usuarios'
    },
    {
      id: 'financieros' as AuditTab,
      name: 'Financieros',
      icon: '💰',
      description: 'Movimientos financieros'
    },
    {
      id: 'navegacion' as AuditTab,
      name: 'Navegación',
      icon: '🌐',
      description: 'Actividad web'
    }
  ]

  const renderTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <AuditDashboard />
      case 'inventario':
        return <InventoryMovements />
      case 'usuarios':
        return <UserMovements />
      case 'financieros':
        return (
          <div className="p-6 text-center">
            <div className="bg-white rounded-lg shadow-md p-12">
              <div className="text-6xl mb-4">💰</div>
              <h2 className="text-2xl font-bold mb-4" style={{ color: colors.dark }}>
                Movimientos Financieros
              </h2>
              <p className="text-gray-600 mb-6">
                Módulo en desarrollo. Próximamente podrás gestionar todos los movimientos financieros.
              </p>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-blue-800 text-sm">
                  <strong>Funcionalidades planificadas:</strong><br />
                  • Registro de pagos y reembolsos<br />
                  • Seguimiento de comisiones<br />
                  • Reportes financieros<br />
                  • Conciliación bancaria
                </p>
              </div>
            </div>
          </div>
        )
      case 'navegacion':
        return (
          <div className="p-6 text-center">
            <div className="bg-white rounded-lg shadow-md p-12">
              <div className="text-6xl mb-4">🌐</div>
              <h2 className="text-2xl font-bold mb-4" style={{ color: colors.dark }}>
                Actividad de Navegación
              </h2>
              <p className="text-gray-600 mb-6">
                Módulo en desarrollo. Próximamente podrás analizar la actividad web de los usuarios.
              </p>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-blue-800 text-sm">
                  <strong>Funcionalidades planificadas:</strong><br />
                  • Páginas más visitadas<br />
                  • Tiempo de navegación<br />
                  • Productos más vistos<br />
                  • Análisis de comportamiento
                </p>
              </div>
            </div>
          </div>
        )
      default:
        return <AuditDashboard />
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: colors.light }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 mx-auto mb-4" style={{ borderColor: colors.primary }}></div>
          <p style={{ color: colors.steel }}>Verificando permisos...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ background: colors.light }}>
      {/* Header */}
      <div className="bg-white shadow-md">
        <div className="max-w-screen-2xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-2 rounded-lg" style={{ backgroundColor: colors.lightRed }}>
                <svg className="w-8 h-8" style={{ color: colors.primary }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div>
                <h1 className="text-2xl font-bold" style={{ color: colors.dark }}>
                  Centro de Auditoría ADELCA
                </h1>
                <p className="text-sm" style={{ color: colors.steel }}>
                  Monitoreo y control de actividades del sistema
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium" style={{ color: colors.dark }}>
                  {user?.email}
                </p>
                <p className="text-xs" style={{ color: colors.steel }}>
                  Rol: {userRole}
                </p>
              </div>
              <button
                onClick={() => router.push('/home-authenticated')}
                className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition-colors"
              >
                ← Volver
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white shadow-sm">
        <div className="max-w-screen-2xl mx-auto px-4">
          <div className="flex space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? `border-${colors.primary} text-${colors.primary}`
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
                style={{
                  borderBottomColor: activeTab === tab.id ? colors.primary : 'transparent',
                  color: activeTab === tab.id ? colors.primary : '#6b7280'
                }}
              >
                <div className="flex items-center gap-2">
                  <span className="text-lg">{tab.icon}</span>
                  <div className="text-left">
                    <div>{tab.name}</div>
                    <div className="text-xs opacity-75">{tab.description}</div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className="max-w-screen-2xl mx-auto">
        {renderTabContent()}
      </div>

      {/* Footer */}
      <footer className="mt-12 py-6 border-t border-gray-200">
        <div className="max-w-screen-2xl mx-auto px-4 text-center">
          <p className="text-sm" style={{ color: colors.steel }}>
            Sistema de Auditoría ADELCA - Todos los movimientos son registrados automáticamente
          </p>
          <p className="text-xs mt-2" style={{ color: colors.steel }}>
            © 2024 ADELCA - Construyendo el progreso desde 1963
          </p>
        </div>
      </footer>
    </div>
  )
}
