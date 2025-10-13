'use client'

import Image from 'next/image'
import { useState } from 'react'

interface ProductImageProps {
  producto: {
    id: string
    nombre: string
    codigo_producto: string
    destacado?: boolean
    nuevo?: boolean
    es_bajo_pedido?: boolean
  }
  className?: string
  width?: number
  height?: number
  showBadges?: boolean
}

export default function ProductImage({ 
  producto, 
  className = "", 
  width = 400, 
  height = 250,
  showBadges = true 
}: ProductImageProps) {
  const [imageError, setImageError] = useState(false)

  // Generar imagen basada en el tipo de producto
  const generateImageUrl = (codigo: string, nombre: string) => {
    const code = codigo.toLowerCase()
    const name = nombre.toLowerCase()
    
    // Determinar el tipo de producto y asignar imagen específica
    if (code.includes('bar')) {
      if (code.includes('corrug')) {
        // Barras corrugadas - Imagen real de barras de refuerzo
        return 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=800&h=600&fit=crop&crop=center&auto=format&q=80'
      } else if (code.includes('lis')) {
        // Barras lisas - Imagen de tubos de acero
        return 'https://images.unsplash.com/photo-1609220136736-443140cffec6?w=800&h=600&fit=crop&crop=center&auto=format&q=80'
      } else {
        // Barras generales - Construcción con acero
        return 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&h=600&fit=crop&crop=center&auto=format&q=80'
      }
    } else if (code.includes('ipe') || code.includes('ipn') || name.includes('viga')) {
      // Vigas - Estructura de acero
      return 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=800&h=600&fit=crop&crop=center&auto=format&q=80'
    } else if (code.includes('ang')) {
      // Ángulos - Perfiles metálicos
      return 'https://images.unsplash.com/photo-1587293852726-70cdb56c2866?w=800&h=600&fit=crop&crop=center&auto=format&q=80'
    } else if (code.includes('alam')) {
      // Alambrón - Rollos de metal
      return 'https://images.unsplash.com/photo-1565688534245-05d6b5be184a?w=800&h=600&fit=crop&crop=center&auto=format&q=80'
    } else if (code.includes('malla')) {
      // Mallas - Malla metálica
      return 'https://images.unsplash.com/photo-1565688534245-05d6b5be184a?w=800&h=600&fit=crop&crop=center&auto=format&q=80'
    } else if (code.includes('plan') || code.includes('lam')) {
      // Planchas - Láminas de metal
      return 'https://images.unsplash.com/photo-1565688534245-05d6b5be184a?w=800&h=600&fit=crop&crop=center&auto=format&q=80'
    } else {
      // Default - Materiales de construcción
      return 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&h=600&fit=crop&crop=center&auto=format&q=80'
    }
  }


  // Imagen de fallback
  const fallbackImage = () => {
    return (
      <div className={`bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center ${className}`}>
        <div className="text-center p-4">
          <div className="w-16 h-16 mx-auto mb-2 bg-gray-300 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
          <p className="text-xs text-gray-600 font-medium">{producto.codigo_producto}</p>
          <p className="text-xs text-gray-500 mt-1">{producto.nombre}</p>
        </div>
      </div>
    )
  }

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {!imageError ? (
        <Image
          src={generateImageUrl(producto.codigo_producto, producto.nombre)}
          alt={producto.nombre}
          width={width}
          height={height}
          className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
          onError={() => setImageError(true)}
          onLoad={() => setImageError(false)}
        />
      ) : (
        fallbackImage()
      )}
      
      {showBadges && (
        <>
          {producto.destacado && (
            <div className="absolute top-2 left-2">
              <span className="px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                ⭐ Destacado
              </span>
            </div>
          )}
          {producto.nuevo && (
            <div className="absolute top-2 right-2">
              <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                🆕 Nuevo
              </span>
            </div>
          )}
          {producto.es_bajo_pedido && (
            <div className="absolute bottom-2 left-2">
              <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                📋 Bajo pedido
              </span>
            </div>
          )}
        </>
      )}
    </div>
  )
}
