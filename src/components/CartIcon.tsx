'use client'

import { useCart } from '@/contexts/CartContext'
import { ShoppingCart } from 'lucide-react'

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

export default function CartIcon() {
  const { getTotalItems, toggleCart } = useCart()
  const totalItems = getTotalItems()

  return (
    <button
      onClick={toggleCart}
      className="relative p-2 text-white hover:bg-white hover:bg-opacity-10 rounded-full transition-colors"
    >
      <ShoppingCart className="w-6 h-6" />
      
      {totalItems > 0 && (
        <span 
          className="absolute -top-1 -right-1 w-5 h-5 rounded-full text-xs font-bold flex items-center justify-center text-white"
          style={{ backgroundColor: colors.primary }}
        >
          {totalItems > 99 ? '99+' : totalItems}
        </span>
      )}
    </button>
  )
}
