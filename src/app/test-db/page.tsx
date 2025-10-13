'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

// Colores oficiales de ADELCA - basados en https://www.adelca.com/
const colors = {
  primary: '#c41e3a', // Rojo corporativo ADELCA
  secondary: '#8b0000', // Rojo oscuro/burdeo
  accent: '#ff6b6b', // Rojo claro/coral
  dark: '#1a1a1a', // Negro/gris muy oscuro
  light: '#f5f5f5', // Gris muy claro
  steel: '#6c757d', // Gris metálico
  white: '#ffffff',
  lightRed: '#fff5f5', // Rojo muy claro para fondos
  gold: '#ffd700', // Dorado para acentos
}

interface Categoria {
  id: string
  nombre: string
  slug: string
  descripcion: string | null
}

interface Producto {
  id: string
  codigo_producto: string
  nombre: string
  descripcion: string
  precio_base: number
  unidad_medida: string
  activo: boolean
}

interface PlantaProduccion {
  id: string
  nombre: string
  codigo: string
  ciudad: string
  atiende_retiros: boolean
}

export default function TestDatabasePage() {
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [productos, setProductos] = useState<Producto[]>([])
  const [plantas, setPlantas] = useState<PlantaProduccion[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true)
        setError(null)

        // Obtener categorías
        const { data: categoriasData, error: categoriasError } = await supabase
          .from('categorias')
          .select('id, nombre, slug, descripcion')
          .eq('activo', true)
          .is('parent_id', null)
          .order('orden')

        if (categoriasError) throw categoriasError
        setCategorias(categoriasData || [])

        // Obtener productos
        const { data: productosData, error: productosError } = await supabase
          .from('productos')
          .select('id, codigo_producto, nombre, descripcion, precio_base, unidad_medida, activo')
          .eq('activo', true)
          .order('nombre')
          .limit(10)

        if (productosError) throw productosError
        setProductos(productosData || [])

        // Obtener plantas de producción
        const { data: plantasData, error: plantasError } = await supabase
          .from('plantas_produccion')
          .select('id, nombre, codigo, ciudad, atiende_retiros')
          .eq('activo', true)
          .order('nombre')

        if (plantasError) throw plantasError
        setPlantas(plantasData || [])

      } catch (err: any) {
        console.error('Error fetching data:', err)
        setError(err.message || 'Error al cargar los datos')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.secondary} 100%)` }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-white mx-auto"></div>
          <p className="mt-6 text-white text-lg font-semibold">Cargando datos de ADELCA...</p>
          <p className="mt-2 text-gray-200">Conectando con Supabase</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: colors.lightRed }}>
        <div className="bg-white border-2 rounded-xl p-8 max-w-2xl shadow-xl" style={{ borderColor: colors.primary }}>
          <h2 className="text-2xl font-bold mb-3" style={{ color: colors.primary }}>⚠️ Error de Conexión</h2>
          <p className="mb-4" style={{ color: colors.dark }}>{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 rounded-lg font-semibold text-white transition-all hover:shadow-lg"
            style={{ backgroundColor: colors.primary }}
          >
            🔄 Reintentar Conexión
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-8" style={{ background: colors.lightRed }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header con diseño ADELCA - colores oficiales rojos */}
        <div className="rounded-2xl shadow-2xl p-8 mb-8 relative overflow-hidden" style={{ 
          background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.secondary} 100%)`,
        }}>
          <div className="absolute top-0 right-0 opacity-5 text-white text-9xl font-bold tracking-wider">ADELCA</div>
          <div className="relative z-10">
            <div className="flex items-center gap-4 mb-4">
              <div className="bg-white p-3 rounded-xl shadow-lg">
                <svg className="w-12 h-12" style={{ color: colors.primary }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h1 className="text-4xl font-bold text-white mb-2 tracking-tight">
                  Sistema E-commerce ADELCA
                </h1>
                <p className="text-xl text-white/90">
                  🏭 Construyendo el progreso desde 1963
                </p>
              </div>
            </div>
            <div className="bg-white/15 backdrop-blur-sm rounded-xl p-4 mt-4 border border-white/20">
              <p className="text-white font-semibold">
                ✅ Conexión a Base de Datos: <span className="font-bold" style={{ color: colors.gold }}>ACTIVA</span>
              </p>
              <p className="text-white/90 text-sm mt-1">
                Plantas: Alóag & Milagro | 13 Oficinas comerciales | Sistema integrado de inventario
              </p>
            </div>
          </div>
        </div>

        {/* Estadísticas con colores rojos corporativos ADELCA */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow-xl p-6 border-t-4 transform hover:scale-105 transition-all duration-300 hover:shadow-2xl" style={{ borderTopColor: colors.primary }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wide" style={{ color: colors.steel }}>Categorías</p>
                <p className="text-5xl font-bold mt-2" style={{ color: colors.primary }}>{categorias.length}</p>
                <p className="text-xs mt-1 font-medium" style={{ color: colors.steel }}>Líneas de productos</p>
              </div>
              <div className="rounded-full p-4 shadow-lg" style={{ backgroundColor: colors.lightRed }}>
                <svg className="w-10 h-10" style={{ color: colors.primary }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-6 border-t-4 transform hover:scale-105 transition-all duration-300 hover:shadow-2xl" style={{ borderTopColor: colors.secondary }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wide" style={{ color: colors.steel }}>Productos</p>
                <p className="text-5xl font-bold mt-2" style={{ color: colors.secondary }}>{productos.length}</p>
                <p className="text-xs mt-1 font-medium" style={{ color: colors.steel }}>En catálogo</p>
              </div>
              <div className="rounded-full p-4 shadow-lg" style={{ backgroundColor: colors.lightRed }}>
                <svg className="w-10 h-10" style={{ color: colors.secondary }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-6 border-t-4 transform hover:scale-105 transition-all duration-300 hover:shadow-2xl" style={{ borderTopColor: colors.gold }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wide" style={{ color: colors.steel }}>Plantas</p>
                <p className="text-5xl font-bold mt-2" style={{ color: colors.gold }}>{plantas.length}</p>
                <p className="text-xs mt-1 font-medium" style={{ color: colors.steel }}>En operación</p>
              </div>
              <div className="rounded-full p-4 shadow-lg" style={{ backgroundColor: '#fffbf0' }}>
                <svg className="w-10 h-10" style={{ color: colors.gold }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Categorías */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8 border-l-8" style={{ borderLeftColor: colors.primary }}>
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-xl shadow-md" style={{ backgroundColor: colors.lightRed }}>
              <svg className="w-8 h-8" style={{ color: colors.primary }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
            </div>
            <h2 className="text-3xl font-bold" style={{ color: colors.primary }}>Categorías de Productos</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categorias.map((categoria) => (
              <div
                key={categoria.id}
                className="border-2 rounded-xl p-5 hover:shadow-xl transition-all transform hover:-translate-y-1 cursor-pointer bg-white"
                style={{ borderColor: colors.lightRed }}
              >
                <div className="flex items-start gap-3">
                  <div className="rounded-lg p-2" style={{ backgroundColor: colors.lightRed }}>
                    <svg className="w-6 h-6" style={{ color: colors.primary }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-lg" style={{ color: colors.dark }}>{categoria.nombre}</h3>
                    <p className="text-sm mt-1" style={{ color: colors.steel }}>{categoria.descripcion || 'Sin descripción'}</p>
                    <span className="inline-block mt-3 text-xs font-semibold px-3 py-1 rounded-full" style={{ backgroundColor: colors.lightRed, color: colors.primary }}>
                      {categoria.slug}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Productos */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8 border-l-8" style={{ borderLeftColor: colors.secondary }}>
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-xl shadow-md" style={{ backgroundColor: colors.lightRed }}>
              <svg className="w-8 h-8" style={{ color: colors.secondary }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
            <h2 className="text-3xl font-bold" style={{ color: colors.secondary }}>Catálogo de Productos de Acero</h2>
          </div>
          <div className="overflow-x-auto rounded-lg border-2" style={{ borderColor: colors.light }}>
            <table className="min-w-full divide-y-2" style={{ borderColor: colors.light }}>
              <thead style={{ backgroundColor: colors.secondary }}>
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">
                    Código SKU
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">
                    Producto de Acero
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">
                    Precio (USD)
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">
                    Unidad
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y" style={{ borderColor: colors.light }}>
                {productos.map((producto, index) => (
                  <tr key={producto.id} className="hover:shadow-md transition-shadow" style={{ 
                    backgroundColor: index % 2 === 0 ? 'white' : colors.light 
                  }}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-bold px-3 py-1 rounded-full" style={{ 
                        backgroundColor: `${colors.primary}20`, 
                        color: colors.primary 
                      }}>
                        {producto.codigo_producto}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-base" style={{ color: colors.dark }}>{producto.nombre}</div>
                      <div className="text-sm mt-1" style={{ color: colors.steel }}>{producto.descripcion}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-lg font-bold" style={{ color: colors.primary }}>
                        ${producto.precio_base.toFixed(2)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-medium px-2 py-1 rounded" style={{ 
                        backgroundColor: colors.lightRed, 
                        color: colors.secondary 
                      }}>
                        {producto.unidad_medida}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Plantas de Producción */}
        <div className="bg-white rounded-2xl shadow-xl p-8 border-l-8" style={{ borderLeftColor: colors.gold }}>
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-xl shadow-md" style={{ backgroundColor: '#fffbf0' }}>
              <svg className="w-8 h-8" style={{ color: colors.gold }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <h2 className="text-3xl font-bold" style={{ color: colors.dark }}>Plantas de Producción ADELCA</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {plantas.map((planta) => (
              <div
                key={planta.id}
                className="border-2 rounded-xl p-6 hover:shadow-2xl transition-all transform hover:-translate-y-2 bg-white"
                style={{ borderColor: colors.lightRed }}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-lg" style={{ backgroundColor: '#fffbf0' }}>
                      <svg className="w-8 h-8" style={{ color: colors.gold }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="font-bold text-xl" style={{ color: colors.dark }}>{planta.nombre}</h3>
                      <p className="text-sm mt-1 font-medium" style={{ color: colors.steel }}>
                        Código: <span style={{ color: colors.gold }}>{planta.codigo}</span>
                      </p>
                    </div>
                  </div>
                  {planta.atiende_retiros && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold text-white" style={{ 
                      backgroundColor: colors.primary
                    }}>
                      ✓ Retiros
                    </span>
                  )}
                </div>
                <div className="mt-4 pt-4 border-t-2" style={{ borderColor: colors.light }}>
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5" style={{ color: colors.steel }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <p className="text-sm font-medium" style={{ color: colors.steel }}>
                      {planta.ciudad}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer corporativo ADELCA */}
        <div className="mt-12 text-center">
          <div className="rounded-2xl p-6 mb-6 shadow-lg" style={{ background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.secondary} 100%)` }}>
            <p className="text-white font-bold text-xl mb-2">🏭 ADELCA - Aceros del Ecuador</p>
            <p className="text-white/90 text-sm font-medium">Líder en reciclaje y fabricación de acero desde 1963</p>
            <p className="text-white/80 text-xs mt-2">Plantas en Alóag y Milagro | Oficinas a nivel nacional</p>
          </div>
          <a
            href="/"
            className="inline-flex items-center px-8 py-4 text-base font-bold rounded-xl text-white transition-all transform hover:scale-105 hover:shadow-2xl shadow-lg"
            style={{ backgroundColor: colors.primary }}
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Volver al Inicio
          </a>
        </div>
      </div>
    </div>
  )
}



