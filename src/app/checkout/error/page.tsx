'use client'

import React, { Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { AlertCircle, RefreshCw, Home, ShoppingCart } from 'lucide-react'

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

function CheckoutErrorContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const mensaje = searchParams.get('mensaje') || 'Ocurrió un error inesperado al procesar tu pedido'

  const handleReintentar = () => {
    router.push('/checkout')
  }

  const handleVolverCarrito = () => {
    router.push('/cart')
  }

  const handleVolverInicio = () => {
    router.push('/home-authenticated')
  }

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.light }}>
      <div className="max-w-md w-full mx-4">
        <div className="bg-white rounded-lg shadow-lg p-8 text-center">
          {/* Icono de Error */}
          <div className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center" style={{ backgroundColor: '#fef2f2' }}>
            <AlertCircle className="w-12 h-12" style={{ color: '#dc2626' }} />
          </div>

          {/* Título */}
          <h1 className="text-2xl font-bold mb-4" style={{ color: colors.dark }}>
            Error al Procesar Pedido
          </h1>

          {/* Mensaje de Error */}
          <div className="mb-6 p-4 rounded-lg" style={{ backgroundColor: '#fef2f2' }}>
            <p className="text-gray-700 text-sm">
              {mensaje}
            </p>
          </div>

          {/* Información Adicional */}
          <div className="mb-6 text-sm text-gray-600">
            <p className="mb-2">
              <strong>¿Qué puedes hacer?</strong>
            </p>
            <ul className="text-left space-y-1">
              <li>• Verificar tu conexión a internet</li>
              <li>• Revisar que todos los datos estén correctos</li>
              <li>• Intentar nuevamente en unos minutos</li>
              <li>• Contactarnos si el problema persiste</li>
            </ul>
          </div>

          {/* Información de Contacto */}
          <div className="mb-6 p-4 rounded-lg" style={{ backgroundColor: colors.light }}>
            <p className="text-sm font-medium mb-2" style={{ color: colors.dark }}>
              ¿Necesitas ayuda?
            </p>
            <div className="text-sm text-gray-600 space-y-1">
              <p>📧 soporte@adelca.com</p>
              <p>📞 (02) 234-5678</p>
              <p>🕒 Lunes a Viernes 8:00-17:00</p>
            </div>
          </div>

          {/* Botones de Acción */}
          <div className="space-y-3">
            <button
              onClick={handleReintentar}
              className="w-full px-6 py-3 rounded-lg font-bold text-white transition-transform hover:scale-105 flex items-center justify-center gap-2"
              style={{ backgroundColor: colors.primary }}
            >
              <RefreshCw className="w-5 h-5" />
              Intentar Nuevamente
            </button>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleVolverCarrito}
                className="px-4 py-3 rounded-lg font-bold text-gray-700 border border-gray-300 hover:bg-gray-100 transition-colors flex items-center justify-center gap-2"
              >
                <ShoppingCart className="w-4 h-4" />
                Carrito
              </button>

              <button
                onClick={handleVolverInicio}
                className="px-4 py-3 rounded-lg font-bold text-gray-700 border border-gray-300 hover:bg-gray-100 transition-colors flex items-center justify-center gap-2"
              >
                <Home className="w-4 h-4" />
                Inicio
              </button>
            </div>
          </div>

          {/* Información Adicional */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-xs text-gray-500">
              Si el problema persiste, por favor guarda este número de referencia y contáctanos:
            </p>
            <p className="text-xs font-mono mt-1" style={{ color: colors.primary }}>
              ERR-{Date.now().toString().slice(-8)}
            </p>
          </div>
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

export default function CheckoutErrorPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <CheckoutErrorContent />
    </Suspense>
  )
}
