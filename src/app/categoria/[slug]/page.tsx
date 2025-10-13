'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import ProductImage from '@/components/ProductImage'
import { registrarProductView, registrarBusqueda } from '@/lib/audit-helpers'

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

interface Categoria {
  id: string
  nombre: string
  slug: string
  descripcion?: string
  parent_id?: string
  imagen_url?: string
  orden: number
  activo: boolean
  created_at: string
  updated_at: string
}

interface Producto {
  id: string
  categoria_id: string
  codigo_producto: string
  nombre: string
  descripcion: string
  descripcion_tecnica?: string
  es_bajo_pedido: boolean
  peso_unitario_kg?: number
  unidad_medida: string
  precio_base: number
  moneda: string
  margen_negociacion?: number
  activo: boolean
  destacado: boolean
  nuevo: boolean
  stock_minimo?: number
  created_at: string
  updated_at: string
  categoria?: Categoria
  inventarios?: Array<{
    planta_id: string
    cantidad_disponible: number
    plantas?: { nombre: string }
  }>
}

export default function CategoriaPage({ params }: { params: { slug: string } }) {
  const router = useRouter()
  const [categoria, setCategoria] = useState<Categoria | null>(null)
  const [productos, setProductos] = useState<Producto[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)
  const [message, setMessage] = useState<{ type: 'error' | 'success', text: string } | null>(null)

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      if (!user) {
        router.push('/sign-in')
        return
      }
    }

    getUser()
  }, [router])

  useEffect(() => {
    if (user) {
      loadCategoria()
    }
  }, [user, params.slug])

  const loadCategoria = async () => {
    try {
      setLoading(true)

      // Buscar la categoría por slug
      const { data: categoriaData, error: categoriaError } = await supabase
        .from('categorias')
        .select('*')
        .eq('slug', params.slug)
        .eq('activo', true)
        .single()

      if (categoriaError) {
        console.error('Error cargando categoría:', categoriaError)
        setMessage({ type: 'error', text: 'Categoría no encontrada' })
        return
      }

      setCategoria(categoriaData)

      // Cargar productos de esta categoría
      const { data: productosData, error: productosError } = await supabase
        .from('productos')
        .select(`
          *,
          categoria:categorias(nombre, slug),
          inventarios(
            planta_id,
            cantidad_disponible,
            plantas:planta_id(nombre)
          )
        `)
        .eq('categoria_id', categoriaData.id)
        .eq('activo', true)
        .order('destacado', { ascending: false })
        .order('nombre')

      if (productosError) {
        console.error('Error cargando productos:', productosError)
        return
      }

      setProductos(productosData || [])

      // Registrar navegación a categoría
      await registrarBusqueda(`categoria:${params.slug}`, productosData?.length || 0)

    } catch (error) {
      console.error('Error cargando datos:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleProductClick = async (producto: Producto) => {
    // Registrar visualización del producto
    await registrarProductView(producto.id, 'Categoría', `/categoria/${params.slug}`)
  }

  const getStockTotal = (producto: Producto) => {
    return producto.inventarios?.reduce((total, inv) => total + inv.cantidad_disponible, 0) || 0
  }

  const isDisponible = (producto: Producto) => {
    return getStockTotal(producto) > 0
  }

  if (!user) {
    return null
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: colors.lightRed }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto mb-4" style={{ borderColor: colors.primary }}></div>
          <p className="text-gray-600">Cargando categoría...</p>
        </div>
      </div>
    )
  }

  if (!categoria) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: colors.lightRed }}>
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Categoría no encontrada</h1>
          <Link href="/home-authenticated" className="text-blue-600 hover:underline">
            Volver al inicio
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ background: colors.light }}>
      {/* Header */}
      <div className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg" style={{ backgroundColor: colors.lightRed }}>
                <svg className="w-8 h-8" style={{ color: colors.primary }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <div>
                <h1 className="text-3xl font-bold" style={{ color: colors.dark }}>
                  {categoria.nombre}
                </h1>
                {categoria.descripcion && (
                  <p className="text-gray-600 mt-1">{categoria.descripcion}</p>
                )}
                <p className="text-sm text-gray-500 mt-1">
                  {productos.length} productos disponibles
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/profile"
                className="px-4 py-2 rounded-lg font-bold transition-all hover:scale-105"
                style={{ backgroundColor: colors.primary, color: colors.white }}
              >
                👤 Mi Perfil
              </Link>
              <Link
                href="/home-authenticated"
                className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition-colors"
              >
                ← Volver
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {productos.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-24 h-24 mx-auto mb-6 bg-gray-200 rounded-full flex items-center justify-center">
              <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">No hay productos disponibles</h2>
            <p className="text-gray-600 mb-6">Esta categoría no tiene productos disponibles en este momento.</p>
            <Link
              href="/products"
              className="inline-block px-6 py-3 rounded-lg font-bold transition-all hover:scale-105"
              style={{ backgroundColor: colors.primary, color: colors.white }}
            >
              Ver todos los productos
            </Link>
          </div>
        ) : (
          <>
            {/* Grid de productos */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {productos.map((producto) => (
                <Link
                  key={producto.id}
                  href={`/products/${producto.id}`}
                  onClick={() => handleProductClick(producto)}
                  className="block bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300"
                >
                  <div className="relative h-48 w-full">
                    <ProductImage
                      producto={producto}
                      className="w-full h-full"
                      width={400}
                      height={250}
                      showBadges={true}
                    />
                  </div>
                  
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="text-lg font-semibold line-clamp-2 flex-1" style={{ color: colors.dark }}>
                        {producto.nombre}
                      </h3>
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-2">{producto.codigo_producto}</p>
                    
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-baseline gap-1">
                        <span className="text-sm">$</span>
                        <span className="text-2xl font-bold" style={{ color: colors.primary }}>
                          {producto.precio_base.toFixed(2)}
                        </span>
                        <span className="text-sm text-gray-500">/{producto.unidad_medida}</span>
                      </div>
                      
                      {isDisponible(producto) ? (
                        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                          ✓ Disponible
                        </span>
                      ) : (
                        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                          ⚠ Agotado
                        </span>
                      )}
                    </div>
                    
                    <div className="text-xs text-gray-500">
                      Stock: {getStockTotal(producto)} {producto.unidad_medida}
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {/* Acciones adicionales */}
            <div className="mt-12 text-center">
              <Link
                href="/products"
                className="inline-block px-8 py-3 rounded-lg font-bold transition-all hover:scale-105"
                style={{ backgroundColor: colors.primary, color: colors.white }}
              >
                Ver todos los productos
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
