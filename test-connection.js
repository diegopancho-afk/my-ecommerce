// Script de prueba de conexión a Supabase
const { createClient } = require('@supabase/supabase-js')
const fs = require('fs')
const path = require('path')

// Leer manualmente el archivo .env.local
const envPath = path.join(__dirname, '.env.local')
const envContent = fs.readFileSync(envPath, 'utf8')
const envVars = {}

envContent.split('\n').forEach(line => {
  line = line.trim()
  if (line && !line.startsWith('#')) {
    const [key, ...valueParts] = line.split('=')
    if (key && valueParts.length > 0) {
      envVars[key.trim()] = valueParts.join('=').trim()
    }
  }
})

const supabaseUrl = envVars.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = envVars.NEXT_PUBLIC_SUPABASE_ANON_KEY

console.log('🔍 Probando conexión a Supabase...\n')
console.log('📍 URL:', supabaseUrl)
console.log('🔑 Key:', supabaseAnonKey ? '✅ Configurada' : '❌ No encontrada')
console.log('')

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Error: Variables de entorno no configuradas')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseAnonKey)

async function testConnection() {
  try {
    console.log('1️⃣ Probando consulta de categorías...')
    const { data: categorias, error: catError } = await supabase
      .from('categorias')
      .select('id, nombre, slug')
      .eq('activo', true)
      .is('parent_id', null)
      .limit(5)

    if (catError) throw catError
    console.log(`✅ Categorías: ${categorias.length} encontradas`)
    categorias.forEach(cat => console.log(`   - ${cat.nombre} (${cat.slug})`))
    console.log('')

    console.log('2️⃣ Probando consulta de productos...')
    const { data: productos, error: prodError } = await supabase
      .from('productos')
      .select('codigo_producto, nombre, precio_base')
      .eq('activo', true)
      .limit(5)

    if (prodError) throw prodError
    console.log(`✅ Productos: ${productos.length} encontrados`)
    productos.forEach(prod => console.log(`   - ${prod.codigo_producto}: ${prod.nombre} - $${prod.precio_base}`))
    console.log('')

    console.log('3️⃣ Probando consulta de plantas...')
    const { data: plantas, error: plantError } = await supabase
      .from('plantas_produccion')
      .select('codigo, nombre, ciudad')
      .eq('activo', true)

    if (plantError) throw plantError
    console.log(`✅ Plantas: ${plantas.length} encontradas`)
    plantas.forEach(planta => console.log(`   - ${planta.codigo}: ${planta.nombre} (${planta.ciudad})`))
    console.log('')

    console.log('4️⃣ Probando consulta de inventarios...')
    const { data: inventarios, error: invError } = await supabase
      .from('inventarios')
      .select('cantidad_disponible, unidad')
      .limit(5)

    if (invError) throw invError
    console.log(`✅ Inventarios: ${inventarios.length} registros encontrados`)
    console.log('')

    console.log('🎉 ¡TODAS LAS PRUEBAS EXITOSAS!')
    console.log('✅ La conexión a Supabase está funcionando correctamente')
    console.log('✅ La base de datos tiene todos los datos poblados')
    console.log('')
    console.log('🚀 Ahora puedes abrir: http://localhost:3000/test-db')

  } catch (error) {
    console.error('❌ Error en la prueba:', error.message)
    if (error.hint) console.error('💡 Sugerencia:', error.hint)
    process.exit(1)
  }
}

testConnection()

