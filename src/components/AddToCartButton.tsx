'use client'

import { useState } from 'react'
import { useCart } from '@/contexts/CartContext'
import { ShoppingCart, Plus, Check } from 'lucide-react'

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

interface AddToCartButtonProps {
  producto: {
    id: string
    codigo_producto: string
    nombre: string
    precio_base: number
    unidad_medida: string
    es_bajo_pedido?: boolean
  }
  variant?: 'default' | 'icon' | 'small'
  className?: string
}

export default function AddToCartButton({ 
  producto, 
  variant = 'default', 
  className = '' 
}: AddToCartButtonProps) {
  const { addToCart } = useCart()
  const [isAdding, setIsAdding] = useState(false)
  const [added, setAdded] = useState(false)

  const handleAddToCart = async () => {
    setIsAdding(true)
    
    try {
      // Simular delay para feedback visual
      await new Promise(resolve => setTimeout(resolve, 300))
      
      addToCart(producto, 1)
      
      setIsAdding(false)
      setAdded(true)
      
      // Reset después de 2 segundos
      setTimeout(() => setAdded(false), 2000)
    } catch (error) {
      console.error('Error agregando producto al carrito:', error)
      setIsAdding(false)
    }
  }

  if (variant === 'icon') {
    return (
      <button
        onClick={handleAddToCart}
        disabled={isAdding || added}
        className={`p-2 rounded-full transition-all duration-200 hover:scale-110 ${
          added 
            ? 'bg-green-100 text-green-600' 
            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
        } ${className}`}
      >
        {added ? (
          <Check className="w-4 h-4" />
        ) : isAdding ? (
          <div className="w-4 h-4 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin" />
        ) : (
          <ShoppingCart className="w-4 h-4" />
        )}
      </button>
    )
  }

  if (variant === 'small') {
    return (
      <button
        onClick={handleAddToCart}
        disabled={isAdding || added || producto.es_bajo_pedido}
        className={`px-3 py-1 text-xs font-semibold rounded-full transition-all duration-200 ${
          producto.es_bajo_pedido
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
            : added
            ? 'bg-green-100 text-green-600'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
        } ${className}`}
      >
        {producto.es_bajo_pedido ? (
          'Bajo pedido'
        ) : added ? (
          <>
            <Check className="w-3 h-3 inline mr-1" />
            Agregado
          </>
        ) : isAdding ? (
          'Agregando...'
        ) : (
          <>
            <Plus className="w-3 h-3 inline mr-1" />
            Agregar
          </>
        )}
      </button>
    )
  }

  return (
    <button
      onClick={handleAddToCart}
      disabled={isAdding || added || producto.es_bajo_pedido}
      className={`w-full py-3 px-4 rounded-lg font-semibold transition-all duration-200 flex items-center justify-center gap-2 ${
        producto.es_bajo_pedido
          ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
          : added
          ? 'bg-green-100 text-green-600'
          : 'text-white hover:opacity-90'
      } ${className}`}
      style={!producto.es_bajo_pedido && !added ? { backgroundColor: colors.primary } : {}}
    >
      {producto.es_bajo_pedido ? (
        <>
          <ShoppingCart className="w-4 h-4" />
          Disponible bajo pedido
        </>
      ) : added ? (
        <>
          <Check className="w-4 h-4" />
          ¡Agregado al carrito!
        </>
      ) : isAdding ? (
        <>
          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          Agregando...
        </>
      ) : (
        <>
          <ShoppingCart className="w-4 h-4" />
          Agregar al Carrito
        </>
      )}
    </button>
  )
}
