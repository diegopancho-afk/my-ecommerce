export default function SimpleTestPage() {
  return (
    <div style={{ padding: '40px', fontFamily: 'sans-serif' }}>
      <h1>✅ Página Simple de Prueba</h1>
      <p>Si ves esto, Next.js está funcionando correctamente.</p>
      
      <div style={{ marginTop: '20px', padding: '20px', background: '#f0f0f0', borderRadius: '8px' }}>
        <h2>Prueba la API:</h2>
        <p>Abre esta URL en una nueva pestaña:</p>
        <a href="/api/test" target="_blank" style={{ color: 'blue', textDecoration: 'underline' }}>
          http://localhost:3001/api/test
        </a>
        <p style={{ marginTop: '10px', fontSize: '14px', color: '#666' }}>
          Deberías ver un JSON con categorías de la base de datos
        </p>
      </div>

      <div style={{ marginTop: '20px' }}>
        <a href="/test-db" style={{ padding: '10px 20px', background: '#0070f3', color: 'white', borderRadius: '5px', textDecoration: 'none', display: 'inline-block' }}>
          Ir a la página de prueba completa →
        </a>
      </div>
    </div>
  )
}

