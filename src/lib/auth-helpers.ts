import { supabase } from './supabase'

/**
 * Obtiene el usuario autenticado actual
 */
export async function getCurrentUser() {
  const { data: { user }, error } = await supabase.auth.getUser()
  
  if (error) {
    console.error('Error getting user:', error)
    return null
  }
  
  return user
}

/**
 * Verifica si hay una sesión activa
 */
export async function checkAuth() {
  const { data: { session }, error } = await supabase.auth.getSession()
  
  if (error) {
    console.error('Error checking session:', error)
    return false
  }
  
  return !!session
}

/**
 * Cierra la sesión del usuario
 */
export async function signOut() {
  const { error } = await supabase.auth.signOut()
  
  if (error) {
    console.error('Error signing out:', error)
    throw error
  }
  
  return true
}

/**
 * Obtiene el perfil extendido del usuario
 */
export async function getUserProfile(userId: string) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()
  
  if (error) {
    console.error('Error getting profile:', error)
    return null
  }
  
  return data
}

