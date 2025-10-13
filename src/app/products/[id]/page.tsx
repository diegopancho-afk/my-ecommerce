'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import ProductImage from '@/components/ProductImage'
import AddToCartButton from '@/components/AddToCartButton'
import CartIcon from '@/components/CartIcon'
import CartSidebar from '@/components/CartSidebar'
import { registrarProductView, registrarAgregarCarrito } from '@/lib/audit-helpers'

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
    id: string
    nombre: string
    slug: string
  }
  inventarios?: Array<{
    planta_id: string
    cantidad_disponible: number
    planta?: {
      id: string
      nombre: string
      codigo: string
    }
  }>
  especificaciones_tecnicas?: Array<{
    id: string
    norma_tecnica?: string
    grado_acero?: string
    diametro?: string
    longitud?: string
    espesor?: string
    ancho?: string
    resistencia?: string
    acabado?: string
    composicion_quimica?: string
    propiedades_mecanicas?: string
  }>
  imagenes?: Array<{
    id: string
    url: string
    alt_text?: string
    orden: number
    es_principal: boolean
  }>
  documentos?: Array<{
    id: string
    nombre_archivo: string
    url_documento: string
    tipo: string
    tamanio_bytes?: number
  }>
}

interface ProductoRelacionado {
  id: string
  codigo_producto: string
  nombre: string
  precio_base: number
  unidad_medida: string
  destacado: boolean
  nuevo: boolean
}

export default function ProductDetailPage({ params }: { params: { id: string } }) {
  const [user, setUser] = useState<any>(null)
  const [producto, setProducto] = useState<Producto | null>(null)
  const [productosRelacionados, setProductosRelacionados] = useState<ProductoRelacionado[]>([])
  const [loading, setLoading] = useState(true)
  const [cantidad, setCantidad] = useState(1)
  const [plantaSeleccionada, setPlantaSeleccionada] = useState<string>('')
  const [addingToCart, setAddingToCart] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  const router = useRouter()

  useEffect(() => {
    checkAuth()
  }, [])

  useEffect(() => {
    if (user && params.id) {
      loadProductData()
    }
  }, [user, params.id])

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

  const loadProductData = async () => {
    setLoading(true)
    try {
      // Cargar producto con toda la información relacionada
      const { data: productoData, error } = await supabase
        .from('productos')
        .select(`
          *,
          categoria:categorias(id, nombre, slug),
          inventarios(
            planta_id,
            cantidad_disponible,
            plantas:planta_id(id, nombre, codigo)
          ),
          especificaciones_tecnicas(*),
          imagenes_productos(*),
          documentos_productos(*)
        `)
        .eq('id', params.id)
        .eq('activo', true)
        .single()

      if (error) throw error

      setProducto(productoData)

      // Cargar productos relacionados de la misma categoría
      if (productoData.categoria_id) {
        const { data: relacionadosData } = await supabase
          .from('productos')
          .select('id, codigo_producto, nombre, precio_base, unidad_medida, destacado, nuevo')
          .eq('categoria_id', productoData.categoria_id)
          .eq('activo', true)
          .neq('id', params.id)
          .limit(4)

        setProductosRelacionados(relacionadosData || [])
      }

      // Establecer primera planta disponible como seleccionada
      if (productoData.inventarios && productoData.inventarios.length > 0) {
        setPlantaSeleccionada(productoData.inventarios[0].planta_id)
      }

      // Registrar visualización del producto en auditoría
      await registrarProductView(params.id, 'Detalle Producto', `/products/${params.id}`)

    } catch (error) {
      console.error('Error cargando producto:', error)
      setMessage({ type: 'error', text: 'Error al cargar el producto' })
    } finally {
      setLoading(false)
    }
  }

  const handleAddToCart = async () => {
    if (!producto || !user) return

    setAddingToCart(true)
    setMessage(null)

    try {
      // Registrar agregar al carrito en auditoría
      await registrarAgregarCarrito(producto.id, cantidad, producto.precio_base)

      // TODO: Implementar lógica real de carrito
      // Por ahora solo mostramos un mensaje de éxito
      setMessage({ 
        type: 'success', 
        text: `${cantidad} ${producto.unidad_medida}(s) de ${producto.nombre} agregado(s) al carrito` 
      })

    } catch (error: any) {
      console.error('Error agregando al carrito:', error)
      setMessage({ type: 'error', text: 'Error al agregar al carrito: ' + error.message })
    } finally {
      setAddingToCart(false)
    }
  }

  const getStockTotal = () => {
    return producto?.inventarios?.reduce((total, inv) => total + inv.cantidad_disponible, 0) || 0
  }

  const getStockByPlanta = (plantaId: string) => {
    return producto?.inventarios?.find(inv => inv.planta_id === plantaId)?.cantidad_disponible || 0
  }

  const isDisponible = () => {
    return getStockTotal() > 0
  }

  const getStockSeleccionado = () => {
    return plantaSeleccionada ? getStockByPlanta(plantaSeleccionada) : getStockTotal()
  }

  if (!user) {
    return null
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: colors.light }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 mx-auto mb-4" style={{ borderColor: colors.primary }}></div>
          <p style={{ color: colors.steel }}>Cargando producto...</p>
        </div>
      </div>
    )
  }

  if (!producto) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: colors.light }}>
        <div className="text-center">
          <div className="text-6xl mb-4">❌</div>
          <h2 className="text-2xl font-bold mb-4" style={{ color: colors.dark }}>
            Producto no encontrado
          </h2>
          <Link
            href="/products"
            className="px-6 py-3 rounded-lg font-bold transition-all hover:scale-105"
            style={{ backgroundColor: colors.primary, color: colors.white }}
          >
            Volver al catálogo
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ background: colors.light }}>
      {/* Header */}
      <div className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/products" className="text-gray-500 hover:text-gray-700">
                ← Volver al catálogo
              </Link>
            </div>
            <div className="flex items-center gap-4">
              <CartIcon />
              <Link
                href="/profile"
                className="px-4 py-2 rounded-lg font-bold transition-all hover:scale-105"
                style={{ backgroundColor: colors.primary, color: colors.white }}
              >
                👤 Mi Perfil
              </Link>
              <Link href="/profile/addresses" className="text-gray-500 hover:text-gray-700">
                📍 Mis Direcciones
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {message && (
          <div className={`mb-6 p-4 rounded-lg ${
            message.type === 'success' 
              ? 'bg-green-100 text-green-800 border border-green-200' 
              : 'bg-red-100 text-red-800 border border-red-200'
          }`}>
            {message.text}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Imagen del Producto */}
          <div className="space-y-4">
            <div className="relative h-96 w-full bg-gray-100 rounded-lg overflow-hidden">
              <ProductImage
                producto={producto}
                className="w-full h-full rounded-lg"
                width={600}
                height={400}
                showBadges={true}
              />
            </div>

            {/* Miniaturas adicionales */}
            <div className="grid grid-cols-4 gap-2">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="relative h-20 w-full rounded cursor-pointer hover:opacity-75">
                  <ProductImage
                    producto={{
                      ...producto,
                      codigo_producto: `${producto.codigo_producto}-${i}`,
                      nombre: `${producto.nombre} - Vista ${i}`
                    }}
                    className="w-full h-full rounded"
                    width={150}
                    height={100}
                    showBadges={false}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Información del Producto */}
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <h1 className="text-3xl font-bold" style={{ color: colors.dark }}>
                  {producto.nombre}
                </h1>
              </div>
              
              <p className="text-lg text-gray-600 mb-2">{producto.codigo_producto}</p>
              
              {producto.categoria && (
                <Link 
                  href={`/products?categoria_id=${producto.categoria.id}`}
                  className="inline-block px-3 py-1 text-sm bg-blue-100 text-blue-800 rounded-full hover:bg-blue-200 transition-colors"
                >
                  {producto.categoria.nombre}
                </Link>
              )}
            </div>

            <div className="flex items-baseline gap-4">
              <span className="text-4xl font-bold" style={{ color: colors.primary }}>
                ${producto.precio_base.toFixed(2)}
              </span>
              <span className="text-lg text-gray-600">/{producto.unidad_medida}</span>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-3" style={{ color: colors.dark }}>
                Descripción
              </h3>
              <p className="text-gray-700 leading-relaxed">
                {producto.descripcion}
              </p>
            </div>

            {producto.descripcion_tecnica && (
              <div>
                <h3 className="text-lg font-semibold mb-3" style={{ color: colors.dark }}>
                  Descripción Técnica
                </h3>
                <p className="text-gray-700 leading-relaxed">
                  {producto.descripcion_tecnica}
                </p>
              </div>
            )}

            {/* Stock y Disponibilidad */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold mb-3" style={{ color: colors.dark }}>
                Disponibilidad
              </h3>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-medium">Stock Total:</span>
                  <span className={`font-bold ${
                    isDisponible() ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {getStockTotal().toLocaleString()} {producto.unidad_medida}
                  </span>
                </div>

                {producto.inventarios && producto.inventarios.length > 1 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Seleccionar Planta:
                    </label>
                    <select
                      value={plantaSeleccionada}
                      onChange={(e) => setPlantaSeleccionada(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {producto.inventarios.map((inv) => (
                        <option key={inv.planta_id} value={inv.planta_id}>
                          {inv.planta?.nombre} - {inv.cantidad_disponible.toLocaleString()} {producto.unidad_medida}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <span className="font-medium">Stock Seleccionado:</span>
                  <span className={`font-bold ${
                    getStockSeleccionado() > 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {getStockSeleccionado().toLocaleString()} {producto.unidad_medida}
                  </span>
                </div>
              </div>
            </div>

            {/* Agregar al Carrito */}
            {isDisponible() && (
              <div className="bg-white border-2 rounded-lg p-6" style={{ borderColor: colors.primary }}>
                <h3 className="text-lg font-semibold mb-4" style={{ color: colors.dark }}>
                  Agregar al Carrito
                </h3>
                
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <label className="text-sm font-medium text-gray-700">Cantidad:</label>
                    <input
                      type="number"
                      min="1"
                      max={getStockSeleccionado()}
                      value={cantidad}
                      onChange={(e) => setCantidad(parseInt(e.target.value) || 1)}
                      className="w-20 px-2 py-1 border border-gray-300 rounded text-center"
                    />
                    <span className="text-sm text-gray-600">{producto.unidad_medida}</span>
                  </div>

                  <AddToCartButton 
                    producto={producto} 
                    variant="default"
                    className="flex-1"
                  />
                </div>

                <div className="mt-4 text-sm text-gray-600">
                  <p>
                    <strong>Subtotal:</strong> ${(producto.precio_base * cantidad).toFixed(2)} USD
                  </p>
                  {producto.peso_unitario_kg && (
                    <p>
                      <strong>Peso total:</strong> {(producto.peso_unitario_kg * cantidad).toFixed(2)} kg
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Información Adicional */}
            <div className="space-y-4">
              {producto.peso_unitario_kg && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Peso unitario:</span>
                  <span className="font-medium">{producto.peso_unitario_kg} kg</span>
                </div>
              )}
              
              <div className="flex justify-between">
                <span className="text-gray-600">Moneda:</span>
                <span className="font-medium">{producto.moneda}</span>
              </div>

              {producto.margen_negociacion && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Margen de negociación:</span>
                  <span className="font-medium">{producto.margen_negociacion}%</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Especificaciones Técnicas */}
        {producto.especificaciones_tecnicas && producto.especificaciones_tecnicas.length > 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-bold mb-6" style={{ color: colors.dark }}>
              Especificaciones Técnicas
            </h2>
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {producto.especificaciones_tecnicas.map((spec, index) => (
                  <div key={index} className="space-y-3">
                    {spec.norma_tecnica && (
                      <div>
                        <span className="text-sm font-medium text-gray-600">Norma Técnica:</span>
                        <p className="font-medium">{spec.norma_tecnica}</p>
                      </div>
                    )}
                    {spec.grado_acero && (
                      <div>
                        <span className="text-sm font-medium text-gray-600">Grado de Acero:</span>
                        <p className="font-medium">{spec.grado_acero}</p>
                      </div>
                    )}
                    {spec.diametro && (
                      <div>
                        <span className="text-sm font-medium text-gray-600">Diámetro:</span>
                        <p className="font-medium">{spec.diametro}</p>
                      </div>
                    )}
                    {spec.longitud && (
                      <div>
                        <span className="text-sm font-medium text-gray-600">Longitud:</span>
                        <p className="font-medium">{spec.longitud}</p>
                      </div>
                    )}
                    {spec.resistencia && (
                      <div>
                        <span className="text-sm font-medium text-gray-600">Resistencia:</span>
                        <p className="font-medium">{spec.resistencia}</p>
                      </div>
                    )}
                    {spec.acabado && (
                      <div>
                        <span className="text-sm font-medium text-gray-600">Acabado:</span>
                        <p className="font-medium">{spec.acabado}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Productos Relacionados */}
        {productosRelacionados.length > 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-bold mb-6" style={{ color: colors.dark }}>
              Productos Relacionados
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
              {productosRelacionados.map((prod) => (
                <Link
                  key={prod.id}
                  href={`/products/${prod.id}`}
                  className="block bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300"
                >
                  <div className="relative h-48 w-full">
                    <ProductImage
                      producto={prod}
                      className="w-full h-full"
                      width={400}
                      height={250}
                      showBadges={true}
                    />
                  </div>
                  
                  <div className="p-4">
                    <h3 className="text-lg font-semibold line-clamp-2 mb-2" style={{ color: colors.dark }}>
                      {prod.nombre}
                    </h3>
                    <p className="text-sm text-gray-600 mb-2">{prod.codigo_producto}</p>
                    <p className="text-xl font-bold" style={{ color: colors.primary }}>
                      ${prod.precio_base.toFixed(2)} <span className="text-sm font-normal text-gray-500">/{prod.unidad_medida}</span>
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Sidebar del Carrito */}
      <CartSidebar />
    </div>
  )
}
