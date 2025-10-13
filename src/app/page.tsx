'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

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

export default function Home() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [productos, setProductos] = useState<Product[]>([])
  const [categorias, setCategorias] = useState<Category[]>([])
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    // Verificar sesión actual
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
      
      // Si está autenticado, redirigir a home-authenticated
      if (session) {
        router.push('/home-authenticated')
      }
    })

    // Escuchar cambios de autenticación
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      if (session) {
        router.push('/home-authenticated')
      }
    })

    // Cargar productos y categorías
    loadData()

    return () => subscription.unsubscribe()
  }, [router])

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
    // TODO: Implementar búsqueda
    console.log('Buscar:', searchQuery)
  }

  // Si no está autenticado, mostrar landing page
  if (!loading && !user) {
  return (
      <main className="min-h-screen" style={{ background: colors.lightRed }}>
      {/* Header/Navbar */}
      <nav className="shadow-lg" style={{ background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.secondary} 100%)` }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-3">
              <div className="bg-white p-2 rounded-lg shadow-lg">
                <svg className="w-8 h-8" style={{ color: colors.primary }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">ADELCA</h1>
                <p className="text-xs text-white/80">E-commerce de Acero</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {loading ? (
                <div className="text-white">Cargando...</div>
              ) : user ? (
                <>
                  <div className="text-white text-sm hidden md:block">
                    <p className="font-semibold">{user.email}</p>
                    <p className="text-xs text-white/80">Usuario autenticado</p>
                  </div>
                  <Link
                    href="/profile"
                    className="px-4 py-2 bg-white/10 backdrop-blur-sm text-white rounded-lg font-bold border-2 border-white/30 transition-all hover:bg-white/20 hover:scale-105"
                  >
                    👤 Mi Perfil
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="px-6 py-2 bg-white rounded-lg font-bold transition-all hover:scale-105 hover:shadow-xl"
                    style={{ color: colors.primary }}
                  >
                    🚪 Cerrar Sesión
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/sign-in"
                    className="px-6 py-2 bg-white/10 backdrop-blur-sm text-white rounded-lg font-bold border-2 border-white/30 transition-all hover:bg-white/20 hover:scale-105"
                  >
                    🔓 Iniciar Sesión
                  </Link>
                  <Link
                    href="/sign-up"
                    className="px-6 py-2 bg-white rounded-lg font-bold transition-all hover:scale-105 hover:shadow-xl"
                    style={{ color: colors.primary }}
                  >
                    📝 Registrarse
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h2 className="text-6xl font-bold mb-4" style={{ color: colors.primary }}>
            Bienvenido a ADELCA
          </h2>
          <p className="text-2xl mb-2" style={{ color: colors.dark }}>
            🏭 Construyendo el progreso desde 1963
          </p>
          <p className="text-lg" style={{ color: colors.steel }}>
            Líder en reciclaje y fabricación de acero en Ecuador
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <div className="bg-white rounded-2xl shadow-xl p-8 border-t-4 hover:scale-105 transition-all" style={{ borderTopColor: colors.primary }}>
            <div className="text-center">
              <div className="mx-auto w-16 h-16 rounded-xl flex items-center justify-center mb-4" style={{ backgroundColor: colors.lightRed }}>
                <svg className="w-10 h-10" style={{ color: colors.primary }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-2" style={{ color: colors.dark }}>2 Plantas</h3>
              <p style={{ color: colors.steel }}>Alóag y Milagro</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-8 border-t-4 hover:scale-105 transition-all" style={{ borderTopColor: colors.secondary }}>
            <div className="text-center">
              <div className="mx-auto w-16 h-16 rounded-xl flex items-center justify-center mb-4" style={{ backgroundColor: colors.lightRed }}>
                <svg className="w-10 h-10" style={{ color: colors.secondary }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-2" style={{ color: colors.dark }}>13 Oficinas</h3>
              <p style={{ color: colors.steel }}>A nivel nacional</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-8 border-t-4 hover:scale-105 transition-all" style={{ borderTopColor: colors.gold }}>
            <div className="text-center">
              <div className="mx-auto w-16 h-16 rounded-xl flex items-center justify-center mb-4" style={{ backgroundColor: '#fffbf0' }}>
                <svg className="w-10 h-10" style={{ color: colors.gold }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-2" style={{ color: colors.dark }}>Calidad ISO</h3>
              <p style={{ color: colors.steel }}>Certificada</p>
            </div>
          </div>
        </div>

        {/* CTA Sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          <Link
            href="/test-db"
            className="block bg-white rounded-2xl shadow-xl p-8 hover:shadow-2xl transition-all border-l-8 hover:scale-105"
            style={{ borderLeftColor: colors.primary }}
          >
            <div className="flex items-center gap-4">
              <div className="p-4 rounded-xl" style={{ backgroundColor: colors.lightRed }}>
                <svg className="w-12 h-12" style={{ color: colors.primary }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
                </svg>
              </div>
              <div>
                <h3 className="text-2xl font-bold mb-2" style={{ color: colors.primary }}>
                  Ver Catálogo
                </h3>
                <p style={{ color: colors.steel }}>
                  Explora nuestros productos de acero de alta calidad
                </p>
              </div>
            </div>
          </Link>

          {!user && (
            <Link
              href="/sign-up"
              className="block bg-white rounded-2xl shadow-xl p-8 hover:shadow-2xl transition-all border-l-8 hover:scale-105"
              style={{ borderLeftColor: colors.gold }}
            >
              <div className="flex items-center gap-4">
                <div className="p-4 rounded-xl" style={{ backgroundColor: '#fffbf0' }}>
                  <svg className="w-12 h-12" style={{ color: colors.gold }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-2xl font-bold mb-2" style={{ color: colors.gold }}>
                    Crear Cuenta
                  </h3>
                  <p style={{ color: colors.steel }}>
                    Únete a ADELCA y accede a beneficios exclusivos
                  </p>
                </div>
              </div>
            </Link>
          )}
        </div>

        {/* Footer Info */}
        <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="mb-4">
            <h3 className="text-2xl font-bold mb-2" style={{ color: colors.dark }}>
              💼 Nuestros Productos
            </h3>
            <div className="flex flex-wrap justify-center gap-3 mt-4">
              {['Construcción', 'Metalmecánica', 'Seguridad Perimetral', 'Agropecuario', 'Industrial'].map((cat) => (
                <span
                  key={cat}
                  className="px-4 py-2 rounded-full text-sm font-semibold"
                  style={{ backgroundColor: colors.lightRed, color: colors.primary }}
                >
                  {cat}
                </span>
              ))}
            </div>
          </div>
          <p className="mt-6" style={{ color: colors.steel }}>
            © 2024 ADELCA - Aceros del Ecuador. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </main>
  )
}
}
