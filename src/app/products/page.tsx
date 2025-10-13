'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import ProductImage from '@/components/ProductImage'
import AddToCartButton from '@/components/AddToCartButton'
import CartIcon from '@/components/CartIcon'
import CartSidebar from '@/components/CartSidebar'
import { registrarBusqueda, registrarProductView } from '@/lib/audit-helpers'

// Colores oficiales de ADELCA
const colors = {
  primary: '#c41e3a',
  secondary: '#8b0000',
  accent: '#ff6b6b',
  dark: '#1a1a1a',
  light: '#f5f5f5',
  steel: '#6c757d',
  white: '#ffffff',
  lightRed: '#fff5f5',
  gold: '#ffd700',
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
  categoria?: {
    nombre: string
    slug: string
  }
  inventarios?: Array<{
    planta_id: string
    cantidad_disponible: number
    planta?: {
      nombre: string
    }
  }>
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
}

interface Filtros {
  busqueda: string
  categoria_id: string
  precio_min: string
  precio_max: string
  solo_disponibles: boolean
  solo_destacados: boolean
  orden: 'nombre' | 'precio_asc' | 'precio_desc' | 'fecha_desc'
}

export default function ProductsPage() {
  const [user, setUser] = useState<any>(null)
  const [productos, setProductos] = useState<Producto[]>([])
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [loading, setLoading] = useState(true)
  const [filtros, setFiltros] = useState<Filtros>({
    busqueda: '',
    categoria_id: '',
    precio_min: '',
    precio_max: '',
    solo_disponibles: false,
    solo_destacados: false,
    orden: 'nombre'
  })
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalProductos, setTotalProductos] = useState(0)
  const itemsPerPage = 12

  const router = useRouter()

  useEffect(() => {
    checkAuth()
  }, [])

  useEffect(() => {
    if (user) {
      loadData()
    }
  }, [filtros, currentPage, user])

  const checkAuth = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session) {
        router.push('/sign-in')
        return
      }

      setUser(session.user)
    } catch (error) {
      console.error('Error verificando autenticación:', error)
      router.push('/sign-in')
    }
  }

  const loadData = async () => {
    setLoading(true)
    try {
      // Cargar categorías
      const { data: categoriasData } = await supabase
        .from('categorias')
        .select('*')
        .eq('activo', true)
        .order('orden')

      setCategorias(categoriasData || [])

      // Construir query de productos
      let query = supabase
        .from('productos')
        .select(`
          *,
          categoria:categorias(nombre, slug),
          inventarios(
            planta_id,
            cantidad_disponible,
            plantas:planta_id(nombre)
          )
        `, { count: 'exact' })
        .eq('activo', true)

      // Aplicar filtros
      if (filtros.busqueda) {
        query = query.or(`nombre.ilike.%${filtros.busqueda}%,codigo_producto.ilike.%${filtros.busqueda}%,descripcion.ilike.%${filtros.busqueda}%`)
      }

      if (filtros.categoria_id) {
        query = query.eq('categoria_id', filtros.categoria_id)
      }

      if (filtros.precio_min) {
        query = query.gte('precio_base', parseFloat(filtros.precio_min))
      }

      if (filtros.precio_max) {
        query = query.lte('precio_base', parseFloat(filtros.precio_max))
      }

      if (filtros.solo_destacados) {
        query = query.eq('destacado', true)
      }

      // Ordenamiento
      switch (filtros.orden) {
        case 'precio_asc':
          query = query.order('precio_base', { ascending: true })
          break
        case 'precio_desc':
          query = query.order('precio_base', { ascending: false })
          break
        case 'fecha_desc':
          query = query.order('created_at', { ascending: false })
          break
        default:
          query = query.order('nombre', { ascending: true })
      }

      // Paginación
      const from = (currentPage - 1) * itemsPerPage
      const to = from + itemsPerPage - 1
      query = query.range(from, to)

      const { data, error, count } = await query

      if (error) throw error

      setProductos(data || [])
      setTotalProductos(count || 0)
      setTotalPages(Math.ceil((count || 0) / itemsPerPage))

      // Registrar búsqueda en auditoría si hay filtros aplicados
      if (filtros.busqueda || filtros.categoria_id || filtros.precio_min || filtros.precio_max) {
        await registrarBusqueda(
          filtros.busqueda || 'filtros aplicados',
          data?.length || 0,
          {
            categoria_id: filtros.categoria_id,
            precio_min: filtros.precio_min,
            precio_max: filtros.precio_max,
            solo_disponibles: filtros.solo_disponibles,
            solo_destacados: filtros.solo_destacados
          }
        )
      }

    } catch (error) {
      console.error('Error cargando productos:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleFiltroChange = (key: keyof Filtros, value: string | boolean) => {
    setFiltros(prev => ({ ...prev, [key]: value }))
    setCurrentPage(1)
  }

  const clearFiltros = () => {
    setFiltros({
      busqueda: '',
      categoria_id: '',
      precio_min: '',
      precio_max: '',
      solo_disponibles: false,
      solo_destacados: false,
      orden: 'nombre'
    })
    setCurrentPage(1)
  }

  const getStockTotal = (producto: Producto) => {
    return producto.inventarios?.reduce((total, inv) => total + inv.cantidad_disponible, 0) || 0
  }

  const isDisponible = (producto: Producto) => {
    return getStockTotal(producto) > 0
  }

  const handleProductClick = async (producto: Producto) => {
    // Registrar visualización del producto
    await registrarProductView(producto.id, 'Productos', '/products')
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen" style={{ background: colors.light }}>
      {/* Header */}
      <div className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-2 rounded-lg" style={{ backgroundColor: colors.lightRed }}>
                <svg className="w-8 h-8" style={{ color: colors.primary }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <div>
                <h1 className="text-2xl font-bold" style={{ color: colors.dark }}>
                  Catálogo de Productos
                </h1>
                <p className="text-sm" style={{ color: colors.steel }}>
                  {totalProductos} productos disponibles
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <CartIcon />
              <Link
                href="/orders"
                className="px-4 py-2 rounded-lg font-bold transition-all hover:scale-105 bg-green-600 hover:bg-green-700 text-white"
              >
                📋 Mis Órdenes
              </Link>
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

      {/* Filtros */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4">
            <div className="lg:col-span-2">
              <input
                type="text"
                placeholder="Buscar productos..."
                value={filtros.busqueda}
                onChange={(e) => handleFiltroChange('busqueda', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <select
                value={filtros.categoria_id}
                onChange={(e) => handleFiltroChange('categoria_id', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Todas las categorías</option>
                {categorias.map((categoria) => (
                  <option key={categoria.id} value={categoria.id}>
                    {categoria.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <input
                type="number"
                placeholder="Precio min"
                value={filtros.precio_min}
                onChange={(e) => handleFiltroChange('precio_min', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <input
                type="number"
                placeholder="Precio max"
                value={filtros.precio_max}
                onChange={(e) => handleFiltroChange('precio_max', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <select
                value={filtros.orden}
                onChange={(e) => handleFiltroChange('orden', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="nombre">Ordenar por nombre</option>
                <option value="precio_asc">Precio: menor a mayor</option>
                <option value="precio_desc">Precio: mayor a menor</option>
                <option value="fecha_desc">Más recientes</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-4 mt-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={filtros.solo_disponibles}
                onChange={(e) => handleFiltroChange('solo_disponibles', e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm text-gray-700">Solo disponibles</span>
            </label>

            <label className="flex items-center">
              <input
                type="checkbox"
                checked={filtros.solo_destacados}
                onChange={(e) => handleFiltroChange('solo_destacados', e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm text-gray-700">Solo destacados</span>
            </label>

            <button
              onClick={clearFiltros}
              className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition-colors text-sm"
            >
              Limpiar filtros
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2" style={{ borderColor: colors.primary }}></div>
          </div>
        ) : (
          <>
            {/* Grid de Productos */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {productos.map((producto) => (
                <div
                  key={producto.id}
                  className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300"
                >
                  <Link
                    href={`/products/${producto.id}`}
                    onClick={() => handleProductClick(producto)}
                    className="block"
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
                  </Link>
                  
                  <div className="p-4">
                    <Link
                      href={`/products/${producto.id}`}
                      onClick={() => handleProductClick(producto)}
                      className="block"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="text-lg font-semibold line-clamp-2" style={{ color: colors.dark }}>
                          {producto.nombre}
                        </h3>
                      </div>
                      
                      <p className="text-sm text-gray-600 mb-2">{producto.codigo_producto}</p>
                      
                      {producto.categoria && (
                        <p className="text-xs text-gray-500 mb-2">{producto.categoria.nombre}</p>
                      )}
                      
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-xl font-bold" style={{ color: colors.primary }}>
                          ${producto.precio_base.toFixed(2)}
                        </p>
                        <p className="text-sm text-gray-500">/{producto.unidad_medida}</p>
                      </div>

                      <div className="flex items-center justify-between text-sm mb-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          isDisponible(producto)
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {isDisponible(producto) 
                            ? `Stock: ${getStockTotal(producto).toLocaleString()}` 
                            : 'Sin stock'
                          }
                        </span>
                        
                        {producto.peso_unitario_kg && (
                          <span className="text-xs text-gray-500">
                            {producto.peso_unitario_kg}kg
                          </span>
                        )}
                      </div>
                    </Link>

                    {/* Botón Agregar al Carrito */}
                    <AddToCartButton 
                      producto={producto} 
                      variant="default"
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Paginación */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center mt-8 space-x-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300"
                >
                  Anterior
                </button>
                
                <div className="flex space-x-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    const page = i + 1
                    return (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`px-3 py-2 rounded ${
                          currentPage === page
                            ? 'bg-blue-500 text-white'
                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                        }`}
                      >
                        {page}
                      </button>
                    )
                  })}
                </div>

                <button
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300"
                >
                  Siguiente
                </button>
              </div>
            )}

            {productos.length === 0 && !loading && (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-xl font-bold mb-2" style={{ color: colors.dark }}>
                  No se encontraron productos
                </h3>
                <p className="text-gray-600 mb-6">
                  Intenta ajustar los filtros de búsqueda
                </p>
                <button
                  onClick={clearFiltros}
                  className="px-6 py-3 rounded-lg font-bold transition-all hover:scale-105"
                  style={{ backgroundColor: colors.primary, color: colors.white }}
                >
                  Limpiar Filtros
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Sidebar del Carrito */}
      <CartSidebar />
    </div>
  )
}
