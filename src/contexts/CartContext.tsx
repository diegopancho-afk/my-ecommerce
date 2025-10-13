'use client'

import { createContext, useContext, useReducer, ReactNode } from 'react'

// Tipos para el carrito
export interface CartItem {
  id: string
  producto_id: string
  codigo_producto: string
  nombre: string
  cantidad: number
  unidad_medida: string
  precio_unitario: number
  planta_origen_id?: string
  notas_especiales?: string
  imagen_url?: string
}

interface CartState {
  items: CartItem[]
  isOpen: boolean
}

interface CartContextType {
  state: CartState
  addToCart: (producto: any, cantidad?: number, planta_origen_id?: string, notas_especiales?: string) => void
  removeFromCart: (producto_id: string) => void
  updateQuantity: (producto_id: string, cantidad: number) => void
  clearCart: () => void
  toggleCart: () => void
  closeCart: () => void
  getTotalItems: () => number
  getTotalPrice: () => number
}

// Acciones del carrito
type CartAction =
  | { type: 'ADD_TO_CART'; payload: CartItem }
  | { type: 'REMOVE_FROM_CART'; payload: string }
  | { type: 'UPDATE_QUANTITY'; payload: { producto_id: string; cantidad: number } }
  | { type: 'CLEAR_CART' }
  | { type: 'TOGGLE_CART' }
  | { type: 'CLOSE_CART' }

// Reducer del carrito
const cartReducer = (state: CartState, action: CartAction): CartState => {
  switch (action.type) {
    case 'ADD_TO_CART':
      const existingItem = state.items.find(item => item.producto_id === action.payload.producto_id)
      
      if (existingItem) {
        return {
          ...state,
          items: state.items.map(item =>
            item.producto_id === action.payload.producto_id
              ? { ...item, cantidad: item.cantidad + action.payload.cantidad }
              : item
          )
        }
      } else {
        return {
          ...state,
          items: [...state.items, action.payload]
        }
      }

    case 'REMOVE_FROM_CART':
      return {
        ...state,
        items: state.items.filter(item => item.producto_id !== action.payload)
      }

    case 'UPDATE_QUANTITY':
      return {
        ...state,
        items: state.items.map(item =>
          item.producto_id === action.payload.producto_id
            ? { ...item, cantidad: action.payload.cantidad }
            : item
        ).filter(item => item.cantidad > 0) // Eliminar items con cantidad 0
      }

    case 'CLEAR_CART':
      return {
        ...state,
        items: []
      }

    case 'TOGGLE_CART':
      return {
        ...state,
        isOpen: !state.isOpen
      }

    case 'CLOSE_CART':
      return {
        ...state,
        isOpen: false
      }

    default:
      return state
  }
}

// Estado inicial
const initialState: CartState = {
  items: [],
  isOpen: false
}

// Crear el contexto
const CartContext = createContext<CartContextType | undefined>(undefined)

// Proveedor del contexto
export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(cartReducer, initialState)

  const addToCart = (producto: any, cantidad = 1, planta_origen_id?: string, notas_especiales?: string) => {
    const cartItem: CartItem = {
      id: `${producto.id}-${Date.now()}`, // ID único para el item del carrito
      producto_id: producto.id,
      codigo_producto: producto.codigo_producto,
      nombre: producto.nombre,
      cantidad,
      unidad_medida: producto.unidad_medida,
      precio_unitario: producto.precio_base,
      planta_origen_id,
      notas_especiales,
      imagen_url: producto.imagen_url
    }

    dispatch({ type: 'ADD_TO_CART', payload: cartItem })
  }

  const removeFromCart = (producto_id: string) => {
    dispatch({ type: 'REMOVE_FROM_CART', payload: producto_id })
  }

  const updateQuantity = (producto_id: string, cantidad: number) => {
    dispatch({ type: 'UPDATE_QUANTITY', payload: { producto_id, cantidad } })
  }

  const clearCart = () => {
    dispatch({ type: 'CLEAR_CART' })
  }

  const toggleCart = () => {
    dispatch({ type: 'TOGGLE_CART' })
  }

  const closeCart = () => {
    dispatch({ type: 'CLOSE_CART' })
  }

  const getTotalItems = () => {
    return state.items.reduce((total, item) => total + item.cantidad, 0)
  }

  const getTotalPrice = () => {
    return state.items.reduce((total, item) => total + (item.precio_unitario * item.cantidad), 0)
  }

  const value: CartContextType = {
    state,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    toggleCart,
    closeCart,
    getTotalItems,
    getTotalPrice
  }

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  )
}

// Hook personalizado para usar el contexto
export const useCart = () => {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}
