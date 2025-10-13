'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { registrarProductView } from '@/lib/audit-helpers'
import ProductImage from '@/components/ProductImage'
import CartIcon from '@/components/CartIcon'
import CartSidebar from '@/components/CartSidebar'
import AddToCartButton from '@/components/AddToCartButton'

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

interface Product {
  id: string
  nombre: string
  codigo_producto: string
  precio_base: number
  unidad_medida: string
  descripcion: string
  destacado: boolean
}

interface Category {
  id: string
  nombre: string
  slug: string
  descripcion: string
}

export default function HomeAuthenticated() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [productos, setProductos] = useState<Product[]>([])
  const [categorias, setCategorias] = useState<Category[]>([])
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    // Verificar sesión
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
      
      if (!session) {
        router.push('/sign-in')
      }
    })

    // Cargar datos
    loadData()
  }, [])

  const loadData = async () => {
    // Cargar categorías
    const { data: cats } = await supabase
      .from('categorias')
      .select('*')
      .eq('activo', true)
      .order('orden')
      .limit(8)

    if (cats) setCategorias(cats)

    // Cargar productos destacados
    const { data: prods } = await supabase
      .from('productos')
      .select('*')
      .eq('activo', true)
      .eq('destacado', true)
      .limit(12)

    if (prods) setProductos(prods)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/sign-in')
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    console.log('Buscar:', searchQuery)
  }

  const handleProductClick = async (producto: Product) => {
    // Registrar visualización del producto desde home
    await registrarProductView(producto.id, 'Home', '/home-authenticated')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: colors.lightRed }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 mx-auto mb-4" style={{ borderColor: colors.primary }}></div>
          <p style={{ color: colors.steel }}>Cargando...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ background: colors.light }}>
      {/* Navbar Superior - Estilo Amazon */}
      <nav className="shadow-md" style={{ backgroundColor: colors.primary }}>
        <div className="max-w-screen-2xl mx-auto px-4">
          <div className="flex items-center justify-between h-14">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              <div className="bg-white p-1.5 rounded">
                <svg className="w-6 h-6" style={{ color: colors.primary }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
              <span className="text-white font-bold text-xl hidden md:block">ADELCA</span>
            </Link>

            {/* Barra de Búsqueda */}
            <form onSubmit={handleSearch} className="flex-1 max-w-2xl mx-4">
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar productos de acero..."
                  className="w-full px-4 py-2 pr-12 rounded-md focus:outline-none focus:ring-2"
                  style={{ focusRingColor: colors.gold }}
                />
                <button
                  type="submit"
                  className="absolute right-0 top-0 h-full px-4 rounded-r-md transition-colors"
                  style={{ backgroundColor: colors.gold, color: colors.dark }}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </button>
              </div>
            </form>

            {/* Menú Usuario */}
            <div className="flex items-center gap-4">
              <Link href="/profile" className="text-white hover:opacity-80 transition-opacity hidden md:block">
                <div className="text-xs">Hola, {user?.user_metadata?.full_name || user?.email?.split('@')[0]}</div>
                <div className="font-bold text-sm">Mi Perfil</div>
              </Link>

              <Link href="/pedidos" className="text-white hover:opacity-80 transition-opacity hidden md:block">
                <div className="text-xs">Devoluciones</div>
                <div className="font-bold text-sm">y Pedidos</div>
              </Link>

              <Link href="/products" className="text-white hover:opacity-80 transition-opacity flex items-center gap-1">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
                <span className="font-bold hidden md:block">Productos</span>
              </Link>

              {/* Carrito */}
              <CartIcon />

              <button
                onClick={handleLogout}
                className="text-white hover:opacity-80 transition-opacity hidden md:block text-sm"
              >
                Salir
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Navbar de Categorías */}
      <div className="shadow-sm" style={{ backgroundColor: colors.secondary }}>
        <div className="max-w-screen-2xl mx-auto px-4">
          <div className="flex items-center gap-4 h-10 overflow-x-auto">
            <Link href="/categorias" className="text-white hover:underline text-sm whitespace-nowrap flex items-center gap-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
              Todas las Categorías
            </Link>
            {categorias.map((cat) => (
              <Link key={cat.id} href={`/categoria/${cat.slug}`} className="text-white hover:underline text-sm whitespace-nowrap">
                {cat.nombre}
              </Link>
            ))}
            <Link href="/ofertas" className="text-white hover:underline text-sm whitespace-nowrap font-bold" style={{ color: colors.gold }}>
              🔥 Ofertas
            </Link>
          </div>
        </div>
      </div>

      {/* Banner Principal */}
      <div className="relative h-96 overflow-hidden">
        <div className="absolute inset-0" style={{ 
          background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.secondary} 50%, ${colors.dark} 100%)` 
        }}>
          <div className="max-w-screen-2xl mx-auto px-4 h-full flex items-center">
            <div className="flex items-center gap-6 -mt-8">
              {/* Logo ADELCA redondo */}
              <div className="flex-shrink-0 -mt-12">
                <div className="w-40 h-40 bg-white rounded-full p-4 shadow-lg">
                  <img 
                    src="/images/adelca_logo.jpg" 
                    alt="ADELCA Logo" 
                    className="w-full h-full object-contain rounded-full"
                  />
                </div>
              </div>
              
              {/* Texto */}
              <div className="text-white max-w-2xl -mt-8">
                <h1 className="text-5xl font-bold mb-4">Acero de Alta Calidad</h1>
                <p className="text-xl">Construyendo el progreso del Ecuador desde 1963</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Contenido Principal */}
      <div className="max-w-screen-2xl mx-auto px-4 -mt-32 relative z-10">
        {/* Grid de Categorías */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {categorias.slice(0, 4).map((cat) => (
            <Link
              key={cat.id}
              href={`/categoria/${cat.slug}`}
              className="bg-white rounded-lg p-6 shadow-md hover:shadow-xl transition-shadow"
            >
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-3 rounded-full flex items-center justify-center" style={{ backgroundColor: colors.lightRed }}>
                  <svg className="w-8 h-8" style={{ color: colors.primary }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                </div>
                <h3 className="font-bold mb-1" style={{ color: colors.dark }}>{cat.nombre}</h3>
                <p className="text-xs" style={{ color: colors.steel }}>Ver productos →</p>
              </div>
            </Link>
          ))}
        </div>

        {/* Productos Destacados */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-2xl font-bold mb-4" style={{ color: colors.dark }}>Productos Destacados</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {productos.slice(0, 6).map((prod) => (
              <Link
                key={prod.id}
                href={`/products/${prod.id}`}
                onClick={() => handleProductClick(prod)}
                className="border rounded-lg p-4 hover:shadow-lg transition-shadow"
                style={{ borderColor: colors.light }}
              >
                <div className="aspect-square rounded mb-3">
                  <ProductImage
                    producto={prod}
                    className="w-full h-full rounded"
                    width={200}
                    height={200}
                    showBadges={true}
                  />
                </div>
                <h3 className="text-sm font-semibold mb-1 line-clamp-2" style={{ color: colors.dark }}>
                  {prod.nombre}
                </h3>
                <p className="text-xs mb-2" style={{ color: colors.steel }}>{prod.codigo_producto}</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-xs">$</span>
                  <span className="text-xl font-bold" style={{ color: colors.primary }}>
                    {prod.precio_base.toFixed(2)}
                  </span>
                </div>
                <p className="text-xs mb-3" style={{ color: colors.steel }}>Por {prod.unidad_medida}</p>
                
                {/* Botón Agregar al Carrito */}
                <AddToCartButton 
                  producto={prod} 
                  variant="small" 
                  className="w-full"
                />
              </Link>
            ))}
          </div>
          <div className="text-center mt-6">
            <Link href="/products" className="text-sm font-semibold hover:underline" style={{ color: colors.primary }}>
              Ver todos los productos destacados →
            </Link>
          </div>
        </div>

        {/* Sección por Categoría */}
        {categorias.slice(0, 3).map((cat) => (
          <div key={cat.id} className="bg-white rounded-lg shadow-md p-6 mb-8">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold" style={{ color: colors.dark }}>{cat.nombre}</h2>
              <Link href={`/categoria/${cat.slug}`} className="text-sm font-semibold hover:underline" style={{ color: colors.primary }}>
                Ver más →
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {productos.slice(0, 5).map((prod) => (
                <Link
                  key={prod.id}
                  href={`/products/${prod.id}`}
                  onClick={() => handleProductClick(prod)}
                  className="border rounded-lg p-3 hover:shadow-lg transition-shadow"
                  style={{ borderColor: colors.light }}
                >
                  <div className="aspect-square rounded mb-2">
                    <ProductImage
                      producto={prod}
                      className="w-full h-full rounded"
                      width={150}
                      height={150}
                      showBadges={false}
                    />
                  </div>
                  <h3 className="text-sm font-semibold mb-1 line-clamp-2" style={{ color: colors.dark }}>
                    {prod.nombre}
                  </h3>
                  <div className="text-lg font-bold" style={{ color: colors.primary }}>
                    ${prod.precio_base.toFixed(2)}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ))}

        {/* Banner Secundario */}
        <div className="rounded-lg shadow-md p-8 mb-8 text-center text-white" style={{ 
          background: `linear-gradient(135deg, ${colors.secondary} 0%, ${colors.primary} 100%)` 
        }}>
          <h2 className="text-3xl font-bold mb-4">¿Eres Constructor o Empresa?</h2>
          <p className="text-xl mb-6">Accede a precios especiales y crédito corporativo</p>
          <Link
            href="/empresas"
            className="inline-block px-8 py-3 bg-white rounded-lg font-bold transition-transform hover:scale-105"
            style={{ color: colors.primary }}
          >
            Solicitar Información
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-16" style={{ backgroundColor: colors.dark }}>
        <div className="max-w-screen-2xl mx-auto px-4 py-12">
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h3 className="text-white font-bold mb-4">Conócenos</h3>
              <ul className="space-y-2">
                <li><Link href="/nosotros" className="text-gray-300 hover:text-white text-sm">Sobre ADELCA</Link></li>
                <li><Link href="/plantas" className="text-gray-300 hover:text-white text-sm">Nuestras Plantas</Link></li>
                <li><Link href="/sostenibilidad" className="text-gray-300 hover:text-white text-sm">Sostenibilidad</Link></li>
                <li><Link href="/reciclaje" className="text-gray-300 hover:text-white text-sm">Reciclaje</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-white font-bold mb-4">Gana con ADELCA</h3>
              <ul className="space-y-2">
                <li><Link href="/afiliados" className="text-gray-300 hover:text-white text-sm">Programa de Afiliados</Link></li>
                <li><Link href="/vendedores" className="text-gray-300 hover:text-white text-sm">Vende en ADELCA</Link></li>
                <li><Link href="/trabaja" className="text-gray-300 hover:text-white text-sm">Trabaja con Nosotros</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-white font-bold mb-4">Métodos de Pago</h3>
              <ul className="space-y-2">
                <li><span className="text-gray-300 text-sm">Tarjeta de Crédito/Débito</span></li>
                <li><span className="text-gray-300 text-sm">Transferencia Bancaria</span></li>
                <li><span className="text-gray-300 text-sm">Crédito Corporativo</span></li>
                <li><span className="text-gray-300 text-sm">Cheque</span></li>
              </ul>
            </div>
            <div>
              <h3 className="text-white font-bold mb-4">Déjanos Ayudarte</h3>
              <ul className="space-y-2">
                <li><Link href="/mi-cuenta" className="text-gray-300 hover:text-white text-sm">Tu Cuenta</Link></li>
                <li><Link href="/pedidos" className="text-gray-300 hover:text-white text-sm">Tus Pedidos</Link></li>
                <li><Link href="/envios" className="text-gray-300 hover:text-white text-sm">Envíos y Tarifas</Link></li>
                <li><Link href="/ayuda" className="text-gray-300 hover:text-white text-sm">Ayuda</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-700 pt-8 text-center text-gray-400 text-sm">
            <p>© 2024 ADELCA - Aceros del Ecuador. Todos los derechos reservados.</p>
            <p className="mt-2">Construyendo el progreso desde 1963 🏭</p>
          </div>
        </div>
      </footer>

      {/* Sidebar del Carrito */}
      <CartSidebar />
    </div>
  )
}

