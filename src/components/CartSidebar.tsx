'use client'

import { useCart } from '@/contexts/CartContext'
import { X, Plus, Minus, Trash2, ShoppingCart } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import ProductImage from './ProductImage'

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

export default function CartSidebar() {
  const { state, removeFromCart, updateQuantity, clearCart, closeCart, getTotalPrice } = useCart()
  const router = useRouter()

  const handleQuantityChange = (producto_id: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeFromCart(producto_id)
    } else {
      updateQuantity(producto_id, newQuantity)
    }
  }

  return (
    <>
      {/* Overlay */}
      {state.isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={closeCart}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-xl transform transition-transform duration-300 ease-in-out z-50 ${
        state.isOpen ? 'translate-x-0' : 'translate-x-full'
      }`}>
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b" style={{ backgroundColor: colors.lightRed }}>
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-6 h-6" style={{ color: colors.primary }} />
            <h2 className="text-xl font-bold" style={{ color: colors.dark }}>
              Carrito de Compras ({state.items.length})
            </h2>
          </div>
          <button
            onClick={closeCart}
            className="p-2 hover:bg-gray-200 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex flex-col h-full">
          {state.items.length === 0 ? (
            /* Empty Cart */
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
              <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                <ShoppingCart className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">Tu carrito está vacío</h3>
              <p className="text-gray-500 mb-6">Agrega algunos productos de acero para comenzar</p>
              <Link
                href="/products"
                onClick={closeCart}
                className="px-6 py-3 rounded-lg font-semibold text-white transition-colors"
                style={{ backgroundColor: colors.primary }}
              >
                Ver Productos
              </Link>
            </div>
          ) : (
            <>
              {/* Items */}
              <div className="flex-1 overflow-y-auto p-4" style={{ maxHeight: 'calc(100vh - 200px)' }}>
                <div className="space-y-4">
                  {state.items.map((item) => (
                    <div key={item.id} className="flex gap-4 p-4 border rounded-lg" style={{ borderColor: colors.light }}>
                      {/* Product Image */}
                      <div className="w-20 h-20 flex-shrink-0">
                        <ProductImage
                          producto={{
                            id: item.producto_id,
                            nombre: item.nombre,
                            codigo_producto: item.codigo_producto,
                            destacado: false,
                            nuevo: false,
                            es_bajo_pedido: false
                          }}
                          className="w-full h-full rounded"
                          width={80}
                          height={80}
                          showBadges={false}
                        />
                      </div>

                      {/* Product Info */}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-sm mb-1 line-clamp-2" style={{ color: colors.dark }}>
                          {item.nombre}
                        </h3>
                        <p className="text-xs text-gray-500 mb-2">{item.codigo_producto}</p>
                        
                        {/* Price */}
                        <div className="flex items-baseline gap-1 mb-3">
                          <span className="text-xs">$</span>
                          <span className="font-bold" style={{ color: colors.primary }}>
                            {item.precio_unitario.toFixed(2)}
                          </span>
                          <span className="text-xs text-gray-500">/{item.unidad_medida}</span>
                        </div>

                        {/* Quantity Controls */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleQuantityChange(item.producto_id, item.cantidad - 1)}
                              className="p-1 rounded-full hover:bg-gray-200 transition-colors"
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <span className="w-8 text-center font-semibold">{item.cantidad}</span>
                            <button
                              onClick={() => handleQuantityChange(item.producto_id, item.cantidad + 1)}
                              className="p-1 rounded-full hover:bg-gray-200 transition-colors"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                          
                          <button
                            onClick={() => removeFromCart(item.producto_id)}
                            className="p-1 text-red-500 hover:bg-red-50 rounded-full transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Subtotal */}
                        <div className="mt-2 text-right">
                          <span className="text-sm font-semibold" style={{ color: colors.primary }}>
                            ${(item.precio_unitario * item.cantidad).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Footer - Fixed at Bottom */}
              <div className="border-t p-4 bg-white -mt-5" style={{ borderColor: colors.light }}>
                {/* Total */}
                <div className="flex justify-between items-center mb-3">
                  <span className="text-lg font-semibold" style={{ color: colors.dark }}>
                    Total:
                  </span>
                  <span className="text-2xl font-bold" style={{ color: colors.primary }}>
                    ${getTotalPrice().toFixed(2)}
                  </span>
                </div>

                {/* Actions */}
                <div className="space-y-2">
                  <button
                    onClick={clearCart}
                    className="w-full py-1.5 px-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors text-sm"
                  >
                    Limpiar Carrito
                  </button>
                  
                  <button
                    onClick={() => {
                      closeCart()
                      router.push('/checkout')
                    }}
                    className="block w-full py-2 px-4 rounded-lg font-semibold text-white text-center transition-colors text-sm"
                    style={{ backgroundColor: colors.primary }}
                  >
                    Proceder al Pago
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  )
}
