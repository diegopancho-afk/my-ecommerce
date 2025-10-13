'use client'

import React, { useState, useEffect } from 'react'
import { useCart } from '@/contexts/CartContext'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { registrarCrearPedido } from '@/lib/audit-helpers'
import { Check, CreditCard, Truck, MapPin, User, Phone, Mail } from 'lucide-react'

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
  is_default: boolean
  activo: boolean
}

export default function CheckoutPage() {
  const { state, clearCart, getTotalPrice } = useCart()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [initialLoading, setInitialLoading] = useState(true)
  const [direcciones, setDirecciones] = useState<Direccion[]>([])
  const [direccionEntrega, setDireccionEntrega] = useState<string>('')
  const [metodoPago, setMetodoPago] = useState<'transferencia' | 'credito' | 'efectivo'>('transferencia')
  const [tipoEntrega, setTipoEntrega] = useState<'retiro_planta' | 'envio_direccion'>('envio_direccion')
  const [notasCliente, setNotasCliente] = useState('')
  const [user, setUser] = useState<any>(null)

  // Calcular valores del carrito
  const items = state.items
  const subtotal = getTotalPrice()
  const iva = subtotal * 0.12 // IVA 12% para Ecuador
  const total = subtotal + iva
  const totalItems = items.reduce((sum, item) => sum + item.cantidad, 0)

  useEffect(() => {
    const getUser = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      
      if (user) {
        // Cargar direcciones del usuario
        const { data: direcciones } = await supabase
          .from('direcciones')
          .select('*')
          .eq('user_id', user.id)
          .eq('activo', true)
        
        setDirecciones(direcciones || [])
        
        // Seleccionar dirección por defecto
        const defaultAddress = direcciones?.find(d => d.is_default)
        if (defaultAddress) {
          setDireccionEntrega(defaultAddress.id)
        }
      }
      
      setInitialLoading(false)
    }
    getUser()
  }, [])

  // Mostrar loading mientras se cargan los datos iniciales
  if (initialLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.light }}>
        <div className="text-center">
          <div className="animate-spin w-12 h-12 mx-auto mb-4 rounded-full border-4 border-gray-300 border-t-red-600"></div>
          <p className="text-gray-600">Cargando checkout...</p>
        </div>
      </div>
    )
  }

  const handleProcesarOrden = async () => {
    if (!items || items.length === 0) {
      alert('No hay productos en el carrito')
      return
    }

    if (tipoEntrega === 'envio_direccion' && !direccionEntrega) {
      alert('Por favor selecciona una dirección de entrega')
      return
    }

    setLoading(true)
    
    try {
      const supabase = createClient()
      
      // Crear número de pedido único
      const numeroPedido = `PED-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`
      
      // Crear el pedido
      const { data: pedido, error: pedidoError } = await supabase
        .from('pedidos')
        .insert({
          numero_pedido: numeroPedido,
          user_id: user.id,
          estado: 'confirmado',
          subtotal: subtotal,
          impuestos: iva,
          descuento: 0,
          costo_transporte: tipoEntrega === 'envio_direccion' ? 25 : 0, // Costo estimado de envío
          total: total + (tipoEntrega === 'envio_direccion' ? 25 : 0),
          metodo_pago: metodoPago,
          tipo_entrega: tipoEntrega,
          direccion_entrega_id: tipoEntrega === 'envio_direccion' ? direccionEntrega : null,
          notas_cliente: notasCliente,
        })
        .select()
        .single()

      if (pedidoError) throw pedidoError

      // Crear items del pedido
      const itemsPedido = items.map(item => ({
        pedido_id: pedido.id,
        producto_id: item.producto_id,
        cantidad: item.cantidad,
        unidad: item.unidad_medida,
        precio_unitario: item.precio_unitario,
        descuento: 0,
        subtotal: item.precio_unitario * item.cantidad,
        planta_origen_id: item.planta_origen_id || '1', // Planta por defecto
        peso_total_kg: 0, // Calcular peso si es necesario
      }))

      const { error: itemsError } = await supabase
        .from('items_pedido')
        .insert(itemsPedido)

      if (itemsError) throw itemsError

      // Registrar auditoría
      await registrarCrearPedido(pedido.id, numeroPedido, total, items.length)

      // Limpiar carrito
      clearCart()

      // Redirigir a página de éxito
      router.push(`/checkout/success?pedido=${numeroPedido}`)

    } catch (error) {
      console.error('Error procesando orden:', error)
      router.push('/checkout/error?mensaje=Error al procesar la orden')
    } finally {
      setLoading(false)
    }
  }

  if (!items || items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.light }}>
        <div className="text-center">
          <div className="w-24 h-24 mx-auto mb-4 rounded-full flex items-center justify-center" style={{ backgroundColor: colors.lightRed }}>
            <CreditCard className="w-12 h-12" style={{ color: colors.primary }} />
          </div>
          <h1 className="text-2xl font-bold mb-4" style={{ color: colors.dark }}>Carrito Vacío</h1>
          <p className="text-gray-600 mb-6">No hay productos en tu carrito para procesar.</p>
          <button
            onClick={() => router.push('/products')}
            className="px-6 py-3 rounded-lg font-bold text-white transition-transform hover:scale-105"
            style={{ backgroundColor: colors.primary }}
          >
            Ver Productos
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
              Finalizar Compra
            </h1>
            <button
              onClick={() => router.push('/cart')}
              className="text-gray-500 hover:text-gray-700"
            >
              ← Volver al Carrito
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Formulario Principal */}
          <div className="lg:col-span-2 space-y-6">
            {/* Información de Entrega */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2" style={{ color: colors.dark }}>
                <Truck className="w-6 h-6" />
                Información de Entrega
              </h2>
              
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2" style={{ color: colors.dark }}>
                  Tipo de Entrega
                </label>
                <div className="space-y-2">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="tipoEntrega"
                      value="envio_direccion"
                      checked={tipoEntrega === 'envio_direccion'}
                      onChange={(e) => setTipoEntrega(e.target.value as 'envio_direccion' | 'retiro_planta')}
                      className="mr-2"
                    />
                    <span>Envío a domicilio (+$25.00)</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="tipoEntrega"
                      value="retiro_planta"
                      checked={tipoEntrega === 'retiro_planta'}
                      onChange={(e) => setTipoEntrega(e.target.value as 'envio_direccion' | 'retiro_planta')}
                      className="mr-2"
                    />
                    <span>Retiro en planta (Gratis)</span>
                  </label>
                </div>
              </div>

              {tipoEntrega === 'envio_direccion' && (
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: colors.dark }}>
                    Dirección de Entrega
                  </label>
                  {direcciones.length > 0 ? (
                    <select
                      value={direccionEntrega}
                      onChange={(e) => setDireccionEntrega(e.target.value)}
                      className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    >
                      <option value="">Selecciona una dirección</option>
                      {direcciones.map((dir) => (
                        <option key={dir.id} value={dir.id}>
                          {dir.direccion_completa}, {dir.ciudad}, {dir.provincia}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="text-center py-4">
                      <p className="text-gray-600 mb-4">No tienes direcciones guardadas</p>
                      <button
                        onClick={() => router.push('/profile/addresses')}
                        className="px-4 py-2 rounded-lg font-bold text-white"
                        style={{ backgroundColor: colors.primary }}
                      >
                        Agregar Dirección
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Método de Pago */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2" style={{ color: colors.dark }}>
                <CreditCard className="w-6 h-6" />
                Método de Pago
              </h2>
              
              <div className="space-y-2">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="metodoPago"
                    value="transferencia"
                    checked={metodoPago === 'transferencia'}
                    onChange={(e) => setMetodoPago(e.target.value as 'transferencia' | 'credito' | 'efectivo')}
                    className="mr-2"
                  />
                  <span>Transferencia Bancaria</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="metodoPago"
                    value="credito"
                    checked={metodoPago === 'credito'}
                    onChange={(e) => setMetodoPago(e.target.value as 'transferencia' | 'credito' | 'efectivo')}
                    className="mr-2"
                  />
                  <span>Crédito (Aprobación requerida)</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="metodoPago"
                    value="efectivo"
                    checked={metodoPago === 'efectivo'}
                    onChange={(e) => setMetodoPago(e.target.value as 'transferencia' | 'credito' | 'efectivo')}
                    className="mr-2"
                  />
                  <span>Efectivo (Solo retiro en planta)</span>
                </label>
              </div>
            </div>

            {/* Notas Adicionales */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold mb-4" style={{ color: colors.dark }}>
                Notas Adicionales
              </h2>
              <textarea
                value={notasCliente}
                onChange={(e) => setNotasCliente(e.target.value)}
                placeholder="Instrucciones especiales para la entrega, horarios preferidos, etc."
                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                rows={4}
              />
            </div>
          </div>

          {/* Resumen del Pedido */}
          <div className="bg-white rounded-lg shadow-md p-6 h-fit sticky top-4">
            <h2 className="text-xl font-bold mb-4" style={{ color: colors.dark }}>
              Resumen del Pedido
            </h2>
            
            <div className="space-y-3 mb-4">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <div>
                    <span className="font-medium">{item.nombre}</span>
                    <p className="text-gray-600 text-xs">{item.codigo_producto}</p>
                    <p className="text-gray-600 text-xs">Cantidad: {item.cantidad} {item.unidad_medida}</p>
                  </div>
                  <span className="font-bold">${(item.precio_unitario * item.cantidad).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="border-t pt-3 space-y-2">
              <div className="flex justify-between text-sm">
                <span>Subtotal:</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>IVA (12%):</span>
                <span>${iva.toFixed(2)}</span>
              </div>
              {tipoEntrega === 'envio_direccion' && (
                <div className="flex justify-between text-sm">
                  <span>Envío:</span>
                  <span>$25.00</span>
                </div>
              )}
              <div className="flex justify-between text-lg font-bold pt-2 border-t" style={{ color: colors.primary }}>
                <span>Total:</span>
                <span>${(total + (tipoEntrega === 'envio_direccion' ? 25 : 0)).toFixed(2)} USD</span>
              </div>
            </div>

            <button
              onClick={handleProcesarOrden}
              disabled={loading || (tipoEntrega === 'envio_direccion' && !direccionEntrega)}
              className="w-full mt-6 px-6 py-4 rounded-lg font-bold text-white text-lg transition-transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ backgroundColor: colors.primary }}
            >
              {loading ? 'Procesando...' : 'Confirmar Pedido'}
            </button>

            <p className="text-xs text-gray-600 mt-4 text-center">
              Al confirmar, recibirás un email con los detalles de tu pedido y las instrucciones de pago.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
