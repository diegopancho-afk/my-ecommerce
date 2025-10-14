import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import SignIn from '@/app/sign-in/page'

// Mock para next/navigation
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn(),
    back: jest.fn(),
  }),
  useSearchParams: () => ({
    get: jest.fn(),
  }),
  usePathname: () => '/',
}))

// Mock de Supabase
const mockSupabase = {
  auth: {
    signInWithPassword: jest.fn(),
    signInWithOtp: jest.fn(),
    signInWithOAuth: jest.fn(),
    signOut: jest.fn(),
    getSession: jest.fn(() => Promise.resolve({ data: { session: null }, error: null })),
  },
  from: jest.fn(() => ({
    select: jest.fn(() => ({
      eq: jest.fn().mockReturnThis(),
      single: jest.fn(() => Promise.resolve({ data: null, error: null })),
    })),
  })),
}

// Mock para @supabase/supabase-js
jest.mock('@supabase/supabase-js', () => ({
  createClient: jest.fn(() => mockSupabase),
}))

// Mock para @/lib/supabase
jest.mock('@/lib/supabase', () => ({
  supabase: mockSupabase,
}))

describe('SignIn Page', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should render sign in form', () => {
    render(<SignIn />)
    
    expect(screen.getByText('Iniciar Sesión')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Correo electrónico')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Contraseña')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /iniciar sesión/i })).toBeInTheDocument()
  })

  it('should render toggle between password and OTP modes', async () => {
    const user = userEvent.setup()
    
    render(<SignIn />)
    
    // Initially should show password mode
    expect(screen.getByPlaceholderText('Contraseña')).toBeInTheDocument()
    
    // Click toggle to OTP mode
    await user.click(screen.getByText('Usar código de verificación'))
    
    expect(screen.getByText('Código de verificación')).toBeInTheDocument()
    expect(screen.queryByPlaceholderText('Contraseña')).not.toBeInTheDocument()
    
    // Click toggle back to password mode
    await user.click(screen.getByText('Usar contraseña'))
    
    expect(screen.getByPlaceholderText('Contraseña')).toBeInTheDocument()
    expect(screen.queryByText('Código de verificación')).not.toBeInTheDocument()
  })

  it('should handle email/password login', async () => {
    const user = userEvent.setup()
    mockSupabase.auth.signInWithPassword.mockResolvedValueOnce({
      data: { user: { id: '1', email: 'test@test.com' } },
      error: null,
    })
    
    render(<SignIn />)
    
    const emailInput = screen.getByPlaceholderText('Correo electrónico')
    const passwordInput = screen.getByPlaceholderText('Contraseña')
    const submitButton = screen.getByRole('button', { name: /iniciar sesión/i })
    
    await user.type(emailInput, 'test@test.com')
    await user.type(passwordInput, 'password123')
    await user.click(submitButton)
    
    expect(mockSupabase.auth.signInWithPassword).toHaveBeenCalledWith({
      email: 'test@test.com',
      password: 'password123',
    })
  })

  it('should handle OTP login', async () => {
    const user = userEvent.setup()
    mockSupabase.auth.signInWithOtp.mockResolvedValueOnce({
      data: {},
      error: null,
    })
    
    render(<SignIn />)
    
    // Switch to OTP mode
    await user.click(screen.getByText('Usar código de verificación'))
    
    const emailInput = screen.getByPlaceholderText('Correo electrónico')
    const submitButton = screen.getByRole('button', { name: /enviar código/i })
    
    await user.type(emailInput, 'test@test.com')
    await user.click(submitButton)
    
    expect(mockSupabase.auth.signInWithOtp).toHaveBeenCalledWith({
      email: 'test@test.com',
    })
  })

  it('should handle Google OAuth login', async () => {
    const user = userEvent.setup()
    mockSupabase.auth.signInWithOAuth.mockResolvedValueOnce({
      data: { url: 'http://google-oauth-url.com' },
      error: null,
    })
    
    render(<SignIn />)
    
    const googleButton = screen.getByRole('button', { name: /iniciar sesión con google/i })
    await user.click(googleButton)
    
    expect(mockSupabase.auth.signInWithOAuth).toHaveBeenCalledWith({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    })
  })

  it('should display error messages', async () => {
    const user = userEvent.setup()
    mockSupabase.auth.signInWithPassword.mockResolvedValueOnce({
      data: { user: null },
      error: { message: 'Invalid credentials' },
    })
    
    render(<SignIn />)
    
    const emailInput = screen.getByPlaceholderText('Correo electrónico')
    const passwordInput = screen.getByPlaceholderText('Contraseña')
    const submitButton = screen.getByRole('button', { name: /iniciar sesión/i })
    
    await user.type(emailInput, 'test@test.com')
    await user.type(passwordInput, 'wrongpassword')
    await user.click(submitButton)
    
    await waitFor(() => {
      expect(screen.getByText('Error: Invalid credentials')).toBeInTheDocument()
    })
  })

  it('should display success messages for OTP', async () => {
    const user = userEvent.setup()
    mockSupabase.auth.signInWithOtp.mockResolvedValueOnce({
      data: {},
      error: null,
    })
    
    render(<SignIn />)
    
    // Switch to OTP mode
    await user.click(screen.getByText('Usar código de verificación'))
    
    const emailInput = screen.getByPlaceholderText('Correo electrónico')
    const submitButton = screen.getByRole('button', { name: /enviar código/i })
    
    await user.type(emailInput, 'test@test.com')
    await user.click(submitButton)
    
    await waitFor(() => {
      expect(screen.getByText('Código enviado a test@test.com')).toBeInTheDocument()
    })
  })

  it('should show loading state during login', async () => {
    const user = userEvent.setup()
    mockSupabase.auth.signInWithPassword.mockImplementationOnce(
      () => new Promise(resolve => setTimeout(resolve, 100))
    )
    
    render(<SignIn />)
    
    const emailInput = screen.getByPlaceholderText('Correo electrónico')
    const passwordInput = screen.getByPlaceholderText('Contraseña')
    const submitButton = screen.getByRole('button', { name: /iniciar sesión/i })
    
    await user.type(emailInput, 'test@test.com')
    await user.type(passwordInput, 'password123')
    await user.click(submitButton)
    
    expect(screen.getByText('Iniciando sesión...')).toBeInTheDocument()
  })

  it('should have link to sign up page', () => {
    render(<SignIn />)
    
    const signUpLink = screen.getByRole('link', { name: /crear cuenta/i })
    expect(signUpLink).toHaveAttribute('href', '/sign-up')
  })

  it('should have link to home page', () => {
    render(<SignIn />)
    
    const homeLink = screen.getByRole('link', { name: /adelca/i })
    expect(homeLink).toHaveAttribute('href', '/')
  })

  it('should validate required fields', async () => {
    const user = userEvent.setup()
    
    render(<SignIn />)
    
    const submitButton = screen.getByRole('button', { name: /iniciar sesión/i })
    await user.click(submitButton)
    
    // Should show validation errors or prevent submission
    expect(mockSupabase.auth.signInWithPassword).not.toHaveBeenCalled()
  })

  it('should handle form validation', async () => {
    const user = userEvent.setup()
    
    render(<SignIn />)
    
    const emailInput = screen.getByPlaceholderText('Correo electrónico')
    const passwordInput = screen.getByPlaceholderText('Contraseña')
    const submitButton = screen.getByRole('button', { name: /iniciar sesión/i })
    
    // Test invalid email
    await user.type(emailInput, 'invalid-email')
    await user.type(passwordInput, 'password123')
    await user.click(submitButton)
    
    // Should not call Supabase with invalid email
    expect(mockSupabase.auth.signInWithPassword).not.toHaveBeenCalled()
  })
})
