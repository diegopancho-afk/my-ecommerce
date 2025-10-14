# Test Suite - ADELCA E-commerce

Esta suite de tests cubre todas las funcionalidades principales de la aplicación ADELCA E-commerce.

## 📁 Estructura de Tests

```
src/__tests__/
├── components/          # Tests de componentes UI
├── pages/              # Tests de páginas
├── contexts/           # Tests de contextos React
├── utils/              # Tests de utilidades y helpers
├── integration/        # Tests de integración
└── README.md          # Este archivo
```

## 🧪 Tipos de Tests

### Component Tests
- **CartContext.test.tsx** - Manejo del estado del carrito
- **AddToCartButton.test.tsx** - Botón de agregar al carrito
- **CartIcon.test.tsx** - Icono del carrito con contador
- **ProductImage.test.tsx** - Componente de imagen de producto

### Page Tests
- **HomeAuthenticated.test.tsx** - Página principal autenticada
- **SignIn.test.tsx** - Página de inicio de sesión
- **CheckoutError.test.tsx** - Página de error de checkout

### Utility Tests
- **audit-helpers.test.ts** - Funciones de auditoría

### Integration Tests
- **CartFlow.test.tsx** - Flujo completo del carrito

## 🚀 Ejecutar Tests

### Comandos Disponibles

```bash
# Ejecutar todos los tests
npm test

# Ejecutar tests en modo watch
npm run test:watch

# Ejecutar tests con coverage
npm run test:coverage

# Ejecutar tests para CI/CD
npm run test:ci
```

### Ejecutar Tests Específicos

```bash
# Tests de componentes
npm test -- --testPathPattern=components

# Tests de páginas
npm test -- --testPathPattern=pages

# Tests de contextos
npm test -- --testPathPattern=contexts

# Tests de utilidades
npm test -- --testPathPattern=utils

# Tests de integración
npm test -- --testPathPattern=integration
```

## 📊 Coverage

Los tests están configurados para mantener un coverage mínimo del 70% en:
- **Branches**: 70%
- **Functions**: 70%
- **Lines**: 70%
- **Statements**: 70%

## 🔧 Configuración

### Jest Configuration
- **Environment**: jsdom (simula DOM del navegador)
- **Setup**: jest.setup.js (configuración global)
- **Module Mapping**: Soporte para alias @/ (src/)

### Mocks Incluidos
- **Next.js Router** - useRouter, useSearchParams
- **Supabase Client** - Autenticación y base de datos
- **Audit Helpers** - Funciones de auditoría
- **Window APIs** - matchMedia, ResizeObserver

## 📝 Escribir Nuevos Tests

### Estructura de un Test

```typescript
import React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ComponentToTest } from '@/path/to/component'

describe('ComponentToTest', () => {
  beforeEach(() => {
    // Setup antes de cada test
  })

  it('should render correctly', () => {
    render(<ComponentToTest />)
    expect(screen.getByText('Expected Text')).toBeInTheDocument()
  })

  it('should handle user interactions', async () => {
    const user = userEvent.setup()
    render(<ComponentToTest />)
    
    await user.click(screen.getByRole('button'))
    expect(screen.getByText('Updated Text')).toBeInTheDocument()
  })
})
```

### Mejores Prácticas

1. **Descriptive Test Names** - Usar nombres descriptivos
2. **Arrange-Act-Assert** - Estructura clara de tests
3. **Mock External Dependencies** - Mockear Supabase, router, etc.
4. **Test User Interactions** - Usar userEvent para interacciones
5. **Async Testing** - Usar waitFor para operaciones asíncronas

### Testing React Context

```typescript
const renderWithProvider = (component: React.ReactElement) => {
  return render(
    <CartProvider>
      {component}
    </CartProvider>
  )
}
```

### Testing Next.js Pages

```typescript
// Mock router
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn() }),
}))

// Mock Supabase
jest.mock('@/lib/supabase', () => ({
  supabase: mockSupabase,
}))
```

## 🐛 Debugging Tests

### Verbose Output
```bash
npm test -- --verbose
```

### Run Specific Test
```bash
npm test -- --testNamePattern="should add item to cart"
```

### Debug Mode
```bash
npm test -- --runInBand --detectOpenHandles
```

## 📈 Métricas de Calidad

### Coverage Reports
Los reports de coverage se generan en:
- **HTML**: `coverage/lcov-report/index.html`
- **JSON**: `coverage/coverage-final.json`
- **LCOV**: `coverage/lcov.info`

### CI/CD Integration
Los tests están configurados para ejecutarse en:
- **GitHub Actions**
- **Vercel Deployments**
- **Local Development**

## 🔄 Continuous Testing

### Pre-commit Hooks
```bash
# Instalar husky (opcional)
npm install --save-dev husky

# Configurar pre-commit
npx husky add .husky/pre-commit "npm run test:ci"
```

### Watch Mode
```bash
# Desarrollo con tests en watch
npm run test:watch
```

## 📚 Recursos Adicionales

- [Testing Library Documentation](https://testing-library.com/)
- [Jest Documentation](https://jestjs.io/)
- [Next.js Testing Guide](https://nextjs.org/docs/testing)
- [React Testing Best Practices](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)

## 🤝 Contribuir

Al agregar nuevas funcionalidades:

1. **Escribir tests primero** (TDD)
2. **Mantener coverage > 70%**
3. **Incluir tests de integración**
4. **Documentar casos edge**
5. **Actualizar este README**
