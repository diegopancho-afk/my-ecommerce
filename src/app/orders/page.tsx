'use client'

import React, { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { 
  ArrowLeft, 
  ShoppingBag, 
  Calendar, 
  MapPin, 
  CreditCard, 
  Truck, 
  CheckCircle, 
  Clock,
  Package,
  Eye
} from 'lucide-react'

// Colores oficiales de ADELCA
const colors = {
  primary: '#c41e3a',
  secondary: '#8b0000',
  dark: '#1a1a1a',
  steel: '#6c757d',
  light: '#f5f5f5',
  white: '#ffffff',
  gold: '#ffd700',
}

interface PedidoConItems {
  id: string
  numero_pedido: string
  estado: string
  total: number
  metodo_pago: string
  tipo_entrega: string
  created_at: string
  fecha_entrega_estimada?: string
  fecha_entrega_real?: string
  items_pedido: Array<{
    id: string
    cantidad: number
    precio_unitario: number
    subtotal: number
    productos: {
      id: string
      nombre: string
      codigo_producto: string
      unidad_medida: string
    }
  }>
}

const getEstadoColor = (estado: string) => {
  switch (estado) {
    case 'confirmado':
      return 'bg-blue-100 text-blue-800'
    case 'en_produccion':
      return 'bg-yellow-100 text-yellow-800'
    case 'listo_despacho':
      return 'bg-purple-100 text-purple-800'
    case 'en_transito':
      return 'bg-orange-100 text-orange-800'
    case 'entregado':
      return 'bg-green-100 text-green-800'
    case 'cancelado':
      return 'bg-red-100 text-red-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

const getEstadoIcon = (estado: string) => {
  switch (estado) {
    case 'confirmado':
      return <CheckCircle className="w-4 h-4" />
    case 'en_produccion':
      return <Package className="w-4 h-4" />
    case 'listo_despacho':
      return <Clock className="w-4 h-4" />
    case 'en_transito':
      return <Truck className="w-4 h-4" />
    case 'entregado':
      return <CheckCircle className="w-4 h-4" />
    case 'cancelado':
      return <Clock className="w-4 h-4" />
    default:
      return <Clock className="w-4 h-4" />
  }
}

const getEstadoText = (estado: string) => {
  switch (estado) {
    case 'confirmado':
      return 'Confirmado'
    case 'en_produccion':
      return 'En Producción'
    case 'listo_despacho':
      return 'Listo para Despacho'
    case 'en_transito':
      return 'En Tránsito'
    case 'entregado':
      return 'Entregado'
    case 'cancelado':
      return 'Cancelado'
    default:
      return estado
  }
}

export default function OrdersPage() {
  const [pedidos, setPedidos] = useState<PedidoConItems[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)
  const router = useRouter()

  useEffect(() => {
    const getUserAndOrders = async () => {
      try {
        const supabase = createClient()
        const { data: { user } } = await supabase.auth.getUser()
        
        if (!user) {
          router.push('/sign-in')
          return
        }

        setUser(user)

        // Cargar pedidos del usuario
        const { data: pedidosData, error } = await supabase
          .from('pedidos')
          .select(`
            *,
            items_pedido (
              id,
              cantidad,
              precio_unitario,
              subtotal,
              productos (
                id,
                nombre,
                codigo_producto,
                unidad_medida
              )
            )
          `)
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })

        if (error) {
          console.error('Error al cargar pedidos:', error)
        } else {
          setPedidos(pedidosData || [])
        }
      } catch (error) {
        console.error('Error:', error)
      } finally {
        setLoading(false)
      }
    }

    getUserAndOrders()
  }, [router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.light }}>
        <div className="text-center">
          <div className="animate-spin w-12 h-12 mx-auto mb-4 rounded-full border-4 border-gray-300 border-t-red-600"></div>
          <p className="text-gray-600">Cargando historial de órdenes...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.light }}>
      {/* Header */}
      <header className="bg-white shadow-sm" style={{ backgroundColor: colors.primary }}>
        <div className="max-w-screen-2xl mx-auto px-4 py-3 flex justify-between items-center">
          <Link href="/products" className="text-white text-lg font-bold flex items-center gap-2">
            <ArrowLeft className="w-6 h-6" />
            Volver a Productos
          </Link>
          <h1 className="text-white text-2xl font-bold flex items-center gap-2">
            <ShoppingBag className="w-7 h-7" />
            Historial de Órdenes
          </h1>
          <Link href="/profile" className="text-white hover:text-gray-200 transition-colors flex items-center gap-2">
            <Eye className="w-6 h-6" />
            Mi Perfil
          </Link>
        </div>
      </header>

      <main className="max-w-screen-2xl mx-auto px-4 py-8">
        {pedidos.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow-md">
            <ShoppingBag className="w-24 h-24 mx-auto mb-6" style={{ color: colors.steel }} />
            <h2 className="text-3xl font-bold text-gray-800 mb-4">No tienes órdenes aún</h2>
            <p className="text-lg text-gray-600 mb-6">Cuando realices tu primera compra, aparecerá aquí.</p>
            <Link href="/products" className="inline-block px-8 py-4 rounded-lg font-bold text-white transition-transform hover:scale-105" style={{ backgroundColor: colors.primary }}>
              Ver Productos
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold mb-6" style={{ color: colors.dark }}>
                Tus Órdenes ({pedidos.length})
              </h2>
              
              <div className="space-y-4">
                {pedidos.map((pedido) => (
                  <div key={pedido.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                    {/* Header del Pedido */}
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
                      <div>
                        <h3 className="text-xl font-bold" style={{ color: colors.primary }}>
                          Orden #{pedido.numero_pedido}
                        </h3>
                        <p className="text-sm text-gray-600">
                          <Calendar className="w-4 h-4 inline mr-1" />
                          {new Date(pedido.created_at).toLocaleDateString('es-ES', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                      
                      <div className="flex flex-col md:items-end gap-2">
                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${getEstadoColor(pedido.estado)}`}>
                          {getEstadoIcon(pedido.estado)}
                          {getEstadoText(pedido.estado)}
                        </span>
                        <p className="text-2xl font-bold" style={{ color: colors.primary }}>
                          ${pedido.total.toFixed(2)}
                        </p>
                      </div>
                    </div>

                    {/* Información del Pedido */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <CreditCard className="w-4 h-4" />
                        <span>
                          <strong>Pago:</strong> {pedido.metodo_pago === 'transferencia' ? 'Transferencia Bancaria' : 
                                              pedido.metodo_pago === 'credito' ? 'Crédito Directo' : 
                                              pedido.metodo_pago === 'efectivo' ? 'Efectivo' : pedido.metodo_pago}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Truck className="w-4 h-4" />
                        <span>
                          <strong>Entrega:</strong> {pedido.tipo_entrega === 'envio_direccion' ? 'Envío a Domicilio' : 'Retiro en Planta'}
                        </span>
                      </div>
                      
                      {pedido.fecha_entrega_estimada && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Clock className="w-4 h-4" />
                          <span>
                            <strong>Entrega Estimada:</strong> {new Date(pedido.fecha_entrega_estimada).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Items del Pedido */}
                    <div className="border-t pt-4">
                      <h4 className="font-semibold mb-3" style={{ color: colors.dark }}>
                        Productos ({pedido.items_pedido.length})
                      </h4>
                      <div className="space-y-2">
                        {pedido.items_pedido.map((item) => (
                          <div key={item.id} className="flex justify-between items-center py-2 px-3 bg-gray-50 rounded">
                            <div>
                              <p className="font-medium text-sm">{item.productos.nombre}</p>
                              <p className="text-xs text-gray-500">{item.productos.codigo_producto}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-medium">{item.cantidad} {item.productos.unidad_medida}</p>
                              <p className="text-sm font-bold" style={{ color: colors.primary }}>
                                ${item.subtotal.toFixed(2)}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Botones de Acción */}
                    <div className="flex gap-3 mt-4 pt-4 border-t">
                      <Link
                        href={`/orders/${pedido.id}`}
                        className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                        Ver Detalles
                      </Link>
                      
                      {pedido.estado === 'confirmado' && (
                        <button className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-600 rounded-lg cursor-not-allowed">
                          <Clock className="w-4 h-4" />
                          En Proceso
                        </button>
                      )}
                      
                      {pedido.estado === 'entregado' && (
                        <button className="flex items-center gap-2 px-4 py-2 rounded-lg text-white transition-colors" style={{ backgroundColor: colors.primary }}>
                          <CheckCircle className="w-4 h-4" />
                          Reordenar
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
