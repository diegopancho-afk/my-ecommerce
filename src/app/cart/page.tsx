'use client'

import { useCart } from '@/contexts/CartContext'
import { Minus, Plus, Trash2, ShoppingCart, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import ProductImage from '@/components/ProductImage'

// Colores oficiales de ADELCA
const colors = {
  primary: '#c41e3a',
  secondary: '#8b0000',
  light: '#f8f9fa',
  lightRed: '#fdf2f2',
  steel: '#6b7280',
  dark: '#1f2937',
  white: '#ffffff'
}

export default function CartPage() {
  const { state, removeFromCart, updateQuantity, clearCart, getTotalPrice } = useCart()

  const handleQuantityChange = (producto_id: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeFromCart(producto_id)
    } else {
      updateQuantity(producto_id, newQuantity)
    }
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.light }}>
      {/* Header */}
      <header className="bg-white shadow-sm" style={{ backgroundColor: colors.primary }}>
        <div className="max-w-screen-2xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/home-authenticated" className="text-white hover:text-gray-200 transition-colors flex items-center gap-2">
                <ArrowLeft className="w-5 h-5" />
                Volver
              </Link>
              <h1 className="text-2xl font-bold text-white">Carrito de Compras</h1>
            </div>
            
            <Link href="/profile" className="text-white hover:text-gray-200 transition-colors flex items-center gap-2">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              Mi Perfil
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-screen-2xl mx-auto px-4 py-8">
        {state.items.length === 0 ? (
          /* Empty Cart */
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
              <ShoppingCart className="w-12 h-12 text-gray-400" />
            </div>
            <h2 className="text-2xl font-bold text-gray-700 mb-4">Tu carrito está vacío</h2>
            <p className="text-gray-500 mb-8 text-lg">Agrega algunos productos de acero para comenzar tu pedido</p>
            <Link
              href="/products"
              className="inline-block px-8 py-3 rounded-lg font-semibold text-white transition-colors"
              style={{ backgroundColor: colors.primary }}
            >
              Explorar Productos
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Items del Carrito */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold" style={{ color: colors.dark }}>
                    Productos en el Carrito ({state.items.length})
                  </h2>
                  <button
                    onClick={clearCart}
                    className="text-red-500 hover:text-red-700 text-sm font-medium transition-colors"
                  >
                    Limpiar Carrito
                  </button>
                </div>

                <div className="space-y-6">
                  {state.items.map((item) => (
                    <div key={item.id} className="flex gap-6 p-4 border rounded-lg" style={{ borderColor: colors.light }}>
                      {/* Product Image */}
                      <div className="w-24 h-24 flex-shrink-0">
                        <ProductImage
                          producto={{
                            id: item.producto_id,
                            nombre: item.nombre,
                            codigo_producto: item.codigo_producto,
                            destacado: false,
                            nuevo: false,
                            es_bajo_pedido: false
                          }}
                          className="w-full h-full rounded-lg"
                          width={96}
                          height={96}
                          showBadges={false}
                        />
                      </div>

                      {/* Product Info */}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-lg mb-2" style={{ color: colors.dark }}>
                          {item.nombre}
                        </h3>
                        <p className="text-sm text-gray-500 mb-2">{item.codigo_producto}</p>
                        
                        {/* Price */}
                        <div className="flex items-baseline gap-1 mb-4">
                          <span className="text-sm">$</span>
                          <span className="text-xl font-bold" style={{ color: colors.primary }}>
                            {item.precio_unitario.toFixed(2)}
                          </span>
                          <span className="text-sm text-gray-500">/{item.unidad_medida}</span>
                        </div>

                        {/* Quantity Controls */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-medium text-gray-700">Cantidad:</span>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleQuantityChange(item.producto_id, item.cantidad - 1)}
                                className="p-2 rounded-full hover:bg-gray-200 transition-colors"
                              >
                                <Minus className="w-4 h-4" />
                              </button>
                              <span className="w-12 text-center font-semibold text-lg">{item.cantidad}</span>
                              <button
                                onClick={() => handleQuantityChange(item.producto_id, item.cantidad + 1)}
                                className="p-2 rounded-full hover:bg-gray-200 transition-colors"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-4">
                            {/* Subtotal */}
                            <div className="text-right">
                              <div className="text-sm text-gray-500">Subtotal</div>
                              <div className="text-xl font-bold" style={{ color: colors.primary }}>
                                ${(item.precio_unitario * item.cantidad).toFixed(2)}
                              </div>
                            </div>
                            
                            <button
                              onClick={() => removeFromCart(item.producto_id)}
                              className="p-2 text-red-500 hover:bg-red-50 rounded-full transition-colors"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Resumen del Pedido */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-md p-6 sticky top-4">
                <h3 className="text-xl font-bold mb-6" style={{ color: colors.dark }}>
                  Resumen del Pedido
                </h3>

                {/* Items Summary */}
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal ({state.items.reduce((total, item) => total + item.cantidad, 0)} items)</span>
                    <span>${getTotalPrice().toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Envío</span>
                    <span className="text-green-600">Gratis</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>IVA (12%)</span>
                    <span>${(getTotalPrice() * 0.12).toFixed(2)}</span>
                  </div>
                  <hr className="border-gray-200" />
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span style={{ color: colors.primary }}>
                      ${(getTotalPrice() * 1.12).toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-3">
                  <Link
                    href="/checkout"
                    className="block w-full py-3 px-4 rounded-lg font-semibold text-white text-center transition-colors"
                    style={{ backgroundColor: colors.primary }}
                  >
                    Proceder al Pago
                  </Link>
                  
                  <Link
                    href="/products"
                    className="block w-full py-3 px-4 border border-gray-300 rounded-lg font-semibold text-gray-700 text-center hover:bg-gray-50 transition-colors"
                  >
                    Continuar Comprando
                  </Link>
                </div>

                {/* Additional Info */}
                <div className="mt-6 p-4 rounded-lg" style={{ backgroundColor: colors.lightRed }}>
                  <h4 className="font-semibold mb-2" style={{ color: colors.dark }}>
                    Información Importante
                  </h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Los precios incluyen IVA</li>
                    <li>• Envío gratuito en pedidos mayores a $500</li>
                    <li>• Tiempo de entrega: 3-5 días hábiles</li>
                    <li>• Productos bajo pedido: 7-15 días</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
