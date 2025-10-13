'use client'

import React, { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { CheckCircle, Download, Mail, Phone, Calendar, MapPin, Package } from 'lucide-react'

// Colores oficiales de ADELCA
const colors = {
  primary: '#c41e3a',
  secondary: '#8b0000',
  light: '#f8f9fa',
  lightRed: '#fdf2f2',
  steel: '#6b7280',
  dark: '#1f2937',
  white: '#ffffff',
  gold: '#ffd700',
}

interface PedidoDetalle {
  id: string
  numero_pedido: string
  estado: string
  total: number
  metodo_pago: string
  tipo_entrega: string
  fecha_creacion: string
  direccion_entrega?: {
    direccion_completa: string
    ciudad: string
    provincia: string
    telefono_contacto: string
  }
  items: Array<{
    producto: {
      nombre: string
      codigo_producto: string
    }
    cantidad: number
    unidad: string
    precio_unitario: number
    subtotal: number
  }>
}

function CheckoutSuccessContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const numeroPedido = searchParams.get('pedido')
  const [pedido, setPedido] = useState<PedidoDetalle | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (numeroPedido) {
      cargarDetallePedido(numeroPedido)
    }
  }, [numeroPedido])

  const cargarDetallePedido = async (pedidoNum: string) => {
    try {
      const supabase = createClient()
      
      // Obtener pedido con sus relaciones
      const { data: pedidoData, error } = await supabase
        .from('pedidos')
        .select(`
          *,
          direcciones_entrega:direcciones(*),
          items_pedido(
            *,
            producto:productos(nombre, codigo_producto)
          )
        `)
        .eq('numero_pedido', pedidoNum)
        .single()

      if (error) throw error

      setPedido(pedidoData)
    } catch (error) {
      console.error('Error cargando pedido:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatearFecha = (fecha: string) => {
    return new Date(fecha).toLocaleDateString('es-EC', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const formatearMetodoPago = (metodo: string) => {
    const metodos: { [key: string]: string } = {
      'transferencia': 'Transferencia Bancaria',
      'credito': 'Crédito',
      'efectivo': 'Efectivo'
    }
    return metodos[metodo] || metodo
  }

  const formatearTipoEntrega = (tipo: string) => {
    const tipos: { [key: string]: string } = {
      'envio_direccion': 'Envío a Domicilio',
      'retiro_planta': 'Retiro en Planta'
    }
    return tipos[tipo] || tipo
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.light }}>
        <div className="text-center">
          <div className="animate-spin w-12 h-12 mx-auto mb-4 rounded-full border-4 border-gray-300 border-t-red-600"></div>
          <p className="text-gray-600">Cargando detalles del pedido...</p>
        </div>
      </div>
    )
  }

  if (!pedido) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.light }}>
        <div className="text-center">
          <div className="w-24 h-24 mx-auto mb-4 rounded-full flex items-center justify-center bg-red-100">
            <Package className="w-12 h-12 text-red-600" />
          </div>
          <h1 className="text-2xl font-bold mb-4" style={{ color: colors.dark }}>Pedido No Encontrado</h1>
          <p className="text-gray-600 mb-6">No se pudo encontrar el pedido especificado.</p>
          <button
            onClick={() => router.push('/home-authenticated')}
            className="px-6 py-3 rounded-lg font-bold text-white transition-transform hover:scale-105"
            style={{ backgroundColor: colors.primary }}
          >
            Volver al Inicio
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.light }}>
      {/* Header */}
      <div className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold" style={{ color: colors.dark }}>
              ¡Pedido Confirmado!
            </h1>
            <button
              onClick={() => router.push('/home-authenticated')}
              className="text-gray-500 hover:text-gray-700"
            >
              ← Volver al Inicio
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Mensaje de Éxito */}
        <div className="bg-white rounded-lg shadow-md p-8 mb-6 text-center">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center" style={{ backgroundColor: '#dcfce7' }}>
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>
          <h2 className="text-3xl font-bold mb-2" style={{ color: colors.dark }}>
            ¡Gracias por tu compra!
          </h2>
          <p className="text-lg text-gray-600 mb-4">
            Tu pedido <span className="font-bold" style={{ color: colors.primary }}>{pedido.numero_pedido}</span> ha sido confirmado exitosamente.
          </p>
          <p className="text-gray-600">
            Recibirás un email con todos los detalles y las instrucciones de pago en los próximos minutos.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Información del Pedido */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2" style={{ color: colors.dark }}>
              <Package className="w-6 h-6" />
              Detalles del Pedido
            </h3>
            
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Número de Pedido:</span>
                <span className="font-bold">{pedido.numero_pedido}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Estado:</span>
                <span className="px-2 py-1 rounded-full text-sm font-medium" style={{ backgroundColor: colors.lightRed, color: colors.primary }}>
                  {pedido.estado.charAt(0).toUpperCase() + pedido.estado.slice(1)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Fecha:</span>
                <span className="font-medium">{formatearFecha(pedido.fecha_creacion)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Método de Pago:</span>
                <span className="font-medium">{formatearMetodoPago(pedido.metodo_pago)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Tipo de Entrega:</span>
                <span className="font-medium">{formatearTipoEntrega(pedido.tipo_entrega)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold pt-3 border-t" style={{ color: colors.primary }}>
                <span>Total:</span>
                <span>${pedido.total.toFixed(2)} USD</span>
              </div>
            </div>
          </div>

          {/* Información de Contacto */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2" style={{ color: colors.dark }}>
              <Phone className="w-6 h-6" />
              Información de Contacto
            </h3>
            
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-gray-400" />
                <span className="text-gray-600">Te contactaremos en tu email registrado</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-gray-400" />
                <span className="text-gray-600">Tel: (02) 234-5678</span>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-gray-400" />
                <span className="text-gray-600">Plantas en Alóag y Milagro</span>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-gray-400" />
                <span className="text-gray-600">Horario: Lunes a Viernes 8:00-17:00</span>
              </div>
            </div>
          </div>
        </div>

        {/* Dirección de Entrega */}
        {pedido.tipo_entrega === 'envio_direccion' && pedido.direccion_entrega && (
          <div className="bg-white rounded-lg shadow-md p-6 mt-6">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2" style={{ color: colors.dark }}>
              <MapPin className="w-6 h-6" />
              Dirección de Entrega
            </h3>
            
            <div className="space-y-2">
              <p className="font-medium">{pedido.direccion_entrega.direccion_completa}</p>
              <p className="text-gray-600">{pedido.direccion_entrega.ciudad}, {pedido.direccion_entrega.provincia}</p>
              <p className="text-gray-600">Tel: {pedido.direccion_entrega.telefono_contacto}</p>
            </div>
          </div>
        )}

        {/* Productos del Pedido */}
        <div className="bg-white rounded-lg shadow-md p-6 mt-6">
          <h3 className="text-xl font-bold mb-4" style={{ color: colors.dark }}>
            Productos Pedidos
          </h3>
          
          <div className="space-y-3">
            {pedido.items.map((item, index) => (
              <div key={index} className="flex justify-between items-center py-2 border-b last:border-b-0">
                <div>
                  <p className="font-medium">{item.producto.nombre}</p>
                  <p className="text-sm text-gray-600">{item.producto.codigo_producto}</p>
                  <p className="text-sm text-gray-600">{item.cantidad} {item.unidad}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold">${item.subtotal.toFixed(2)}</p>
                  <p className="text-sm text-gray-600">${item.precio_unitario.toFixed(2)} c/u</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Próximos Pasos */}
        <div className="bg-white rounded-lg shadow-md p-6 mt-6">
          <h3 className="text-xl font-bold mb-4" style={{ color: colors.dark }}>
            Próximos Pasos
          </h3>
          
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-xs font-bold text-blue-600">1</span>
              </div>
              <div>
                <p className="font-medium">Revisa tu email</p>
                <p className="text-sm text-gray-600">Te enviamos los detalles del pedido y las instrucciones de pago.</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-xs font-bold text-blue-600">2</span>
              </div>
              <div>
                <p className="font-medium">Realiza el pago</p>
                <p className="text-sm text-gray-600">Sigue las instrucciones en el email para completar el pago.</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-xs font-bold text-blue-600">3</span>
              </div>
              <div>
                <p className="font-medium">Procesamiento</p>
                <p className="text-sm text-gray-600">Una vez confirmado el pago, procesaremos tu pedido.</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-xs font-bold text-blue-600">4</span>
              </div>
              <div>
                <p className="font-medium">Entrega</p>
                <p className="text-sm text-gray-600">Te contactaremos para coordinar la entrega.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Botones de Acción */}
        <div className="flex flex-col sm:flex-row gap-4 mt-8">
          <button
            onClick={() => router.push('/home-authenticated')}
            className="flex-1 px-6 py-3 rounded-lg font-bold text-white transition-transform hover:scale-105"
            style={{ backgroundColor: colors.primary }}
          >
            Continuar Comprando
          </button>
          
          <button
            onClick={() => window.print()}
            className="flex-1 px-6 py-3 rounded-lg font-bold text-gray-700 border border-gray-300 hover:bg-gray-100 flex items-center justify-center gap-2"
          >
            <Download className="w-5 h-5" />
            Imprimir Recibo
          </button>
        </div>
      </div>
    </div>
  )
}

function LoadingFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.light }}>
      <div className="text-center">
        <div className="animate-spin w-12 h-12 mx-auto mb-4 rounded-full border-4 border-gray-300 border-t-red-600"></div>
        <p className="text-gray-600">Cargando...</p>
      </div>
    </div>
  )
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <CheckoutSuccessContent />
    </Suspense>
  )
}
