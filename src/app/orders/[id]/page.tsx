'use client'

import React, { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useParams } from 'next/navigation'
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
  User,
  Phone,
  Mail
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

interface PedidoDetalle {
  id: string
  numero_pedido: string
  estado: string
  subtotal: number
  impuestos: number
  descuento: number
  costo_transporte: number
  total: number
  metodo_pago: string
  tipo_entrega: string
  created_at: string
  fecha_entrega_estimada?: string
  fecha_entrega_real?: string
  notas_cliente?: string
  direcciones?: {
    id: string
    nombre_contacto: string
    telefono_contacto: string
    provincia: string
    ciudad: string
    direccion_completa: string
    referencia?: string
  }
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

export default function OrderDetailPage() {
  const [pedido, setPedido] = useState<PedidoDetalle | null>(null)
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)
  const router = useRouter()
  const params = useParams()
  const orderId = params.id as string

  useEffect(() => {
    const getUserAndOrder = async () => {
      try {
        const supabase = createClient()
        const { data: { user } } = await supabase.auth.getUser()
        
        if (!user) {
          router.push('/sign-in')
          return
        }

        setUser(user)

        // Cargar detalles del pedido
        const { data: pedidoData, error } = await supabase
          .from('pedidos')
          .select(`
            *,
            direcciones (
              id,
              nombre_contacto,
              telefono_contacto,
              provincia,
              ciudad,
              direccion_completa,
              referencia
            ),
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
          .eq('id', orderId)
          .eq('user_id', user.id)
          .single()

        if (error) {
          console.error('Error al cargar pedido:', error)
          router.push('/orders')
          return
        }

        setPedido(pedidoData)
      } catch (error) {
        console.error('Error:', error)
        router.push('/orders')
      } finally {
        setLoading(false)
      }
    }

    getUserAndOrder()
  }, [router, orderId])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.light }}>
        <div className="text-center">
          <div className="animate-spin w-12 h-12 mx-auto mb-4 rounded-full border-4 border-gray-300 border-t-red-600"></div>
          <p className="text-gray-600">Cargando detalles de la orden...</p>
        </div>
      </div>
    )
  }

  if (!pedido) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.light }}>
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">Orden no encontrada</h2>
          <p className="text-lg text-gray-600 mb-6">La orden que buscas no existe o no tienes permisos para verla.</p>
          <Link href="/orders" className="inline-block px-8 py-4 rounded-lg font-bold text-white transition-transform hover:scale-105" style={{ backgroundColor: colors.primary }}>
            Volver a Mis Órdenes
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.light }}>
      {/* Header */}
      <header className="bg-white shadow-sm" style={{ backgroundColor: colors.primary }}>
        <div className="max-w-screen-2xl mx-auto px-4 py-3 flex justify-between items-center">
          <Link href="/orders" className="text-white text-lg font-bold flex items-center gap-2">
            <ArrowLeft className="w-6 h-6" />
            Volver a Mis Órdenes
          </Link>
          <h1 className="text-white text-2xl font-bold flex items-center gap-2">
            <ShoppingBag className="w-7 h-7" />
            Orden #{pedido.numero_pedido}
          </h1>
          <Link href="/profile" className="text-white hover:text-gray-200 transition-colors flex items-center gap-2">
            <User className="w-6 h-6" />
            Mi Perfil
          </Link>
        </div>
      </header>

      <main className="max-w-screen-2xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Información Principal */}
          <div className="lg:col-span-2 space-y-6">
            {/* Estado y Resumen */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold" style={{ color: colors.primary }}>
                    Orden #{pedido.numero_pedido}
                  </h2>
                  <p className="text-gray-600">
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
                
                <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-lg font-medium ${getEstadoColor(pedido.estado)}`}>
                  {getEstadoText(pedido.estado)}
                </span>
              </div>

              {/* Información del Pedido */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-gray-500" />
                  <span><strong>Método de Pago:</strong> {
                    pedido.metodo_pago === 'transferencia' ? 'Transferencia Bancaria' : 
                    pedido.metodo_pago === 'credito' ? 'Crédito Directo' : 
                    pedido.metodo_pago === 'efectivo' ? 'Efectivo' : pedido.metodo_pago
                  }</span>
                </div>
                
                <div className="flex items-center gap-2">
                  <Truck className="w-5 h-5 text-gray-500" />
                  <span><strong>Tipo de Entrega:</strong> {
                    pedido.tipo_entrega === 'envio_direccion' ? 'Envío a Domicilio' : 'Retiro en Planta'
                  }</span>
                </div>
                
                {pedido.fecha_entrega_estimada && (
                  <div className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-gray-500" />
                    <span><strong>Entrega Estimada:</strong> {new Date(pedido.fecha_entrega_estimada).toLocaleDateString()}</span>
                  </div>
                )}
                
                {pedido.fecha_entrega_real && (
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <span><strong>Entregado:</strong> {new Date(pedido.fecha_entrega_real).toLocaleDateString()}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Productos */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-xl font-bold mb-4" style={{ color: colors.dark }}>
                Productos ({pedido.items_pedido.length})
              </h3>
              
              <div className="space-y-4">
                {pedido.items_pedido.map((item) => (
                  <div key={item.id} className="flex justify-between items-center p-4 border rounded-lg">
                    <div>
                      <h4 className="font-semibold">{item.productos.nombre}</h4>
                      <p className="text-sm text-gray-600">{item.productos.codigo_producto}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{item.cantidad} {item.productos.unidad_medida}</p>
                      <p className="text-sm text-gray-600">${item.precio_unitario.toFixed(2)} c/u</p>
                      <p className="font-bold text-lg" style={{ color: colors.primary }}>
                        ${item.subtotal.toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Notas del Cliente */}
            {pedido.notas_cliente && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-xl font-bold mb-4" style={{ color: colors.dark }}>
                  Notas del Cliente
                </h3>
                <p className="text-gray-700">{pedido.notas_cliente}</p>
              </div>
            )}
          </div>

          {/* Sidebar con Resumen */}
          <div className="space-y-6">
            {/* Resumen de Costos */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-xl font-bold mb-4" style={{ color: colors.dark }}>
                Resumen del Pedido
              </h3>
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>${pedido.subtotal.toFixed(2)}</span>
                </div>
                
                {pedido.descuento > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Descuento:</span>
                    <span>-${pedido.descuento.toFixed(2)}</span>
                  </div>
                )}
                
                <div className="flex justify-between">
                  <span>IVA (12%):</span>
                  <span>${pedido.impuestos.toFixed(2)}</span>
                </div>
                
                <div className="flex justify-between">
                  <span>Transporte:</span>
                  <span>${pedido.costo_transporte.toFixed(2)}</span>
                </div>
                
                <div className="border-t pt-3">
                  <div className="flex justify-between text-xl font-bold" style={{ color: colors.primary }}>
                    <span>Total:</span>
                    <span>${pedido.total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Dirección de Entrega */}
            {pedido.direcciones && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-xl font-bold mb-4" style={{ color: colors.dark }}>
                  Dirección de Entrega
                </h3>
                
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-gray-500" />
                    <span>{pedido.direcciones.nombre_contacto}</span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-gray-500" />
                    <span>{pedido.direcciones.telefono_contacto}</span>
                  </div>
                  
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-gray-500 mt-1" />
                    <div>
                      <p>{pedido.direcciones.direccion_completa}</p>
                      <p>{pedido.direcciones.ciudad}, {pedido.direcciones.provincia}</p>
                      {pedido.direcciones.referencia && (
                        <p className="text-sm text-gray-600">
                          <strong>Ref:</strong> {pedido.direcciones.referencia}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Botones de Acción */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-xl font-bold mb-4" style={{ color: colors.dark }}>
                Acciones
              </h3>
              
              <div className="space-y-3">
                <Link
                  href="/products"
                  className="block w-full py-3 px-4 rounded-lg font-semibold text-white text-center transition-colors"
                  style={{ backgroundColor: colors.primary }}
                >
                  Continuar Comprando
                </Link>
                
                {pedido.estado === 'entregado' && (
                  <button className="block w-full py-3 px-4 rounded-lg font-semibold text-white text-center transition-colors bg-green-600 hover:bg-green-700">
                    Reordenar Productos
                  </button>
                )}
                
                <Link
                  href="/orders"
                  className="block w-full py-3 px-4 border border-gray-300 rounded-lg font-semibold text-gray-700 text-center hover:bg-gray-50 transition-colors">
                  Ver Todas las Órdenes
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
