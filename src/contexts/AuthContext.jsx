import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import Swal from 'sweetalert2'

const AuthContext = createContext({})

export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Verificar sessão atual
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      if (session?.user) fetchProfile(session.user.id)
      setLoading(false)
    })

    // Ouvir mudanças de autenticação
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setUser(session?.user ?? null)
      if (session?.user) {
        await fetchProfile(session.user.id)
      } else {
        setProfile(null)
      }
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  // BUSCAR PERFIL DO USUÁRIO NA TABELA CORRETA
  async function fetchProfile(userId) {
    const { data, error } = await supabase
      .from('profiles')  // ← MUDEI de 'auth.users' para 'profiles'
      .select('role, avatar_url, full_name, is_admin')  // ← ADICIONEI is_admin
      .eq('id', userId)
      .single()
    
    if (!error && data) {
      setProfile(data)
    } else {
      console.error('Erro ao buscar perfil:', error)
    }
  }

  // CADASTRO DE USUÁRIO
  async function signUp(email, password, fullName) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { 
        data: { 
          full_name: fullName, 
          role: 'user',
          is_admin: false
        } 
      }
    })
    
    if (error) {
      Swal.fire('Erro', error.message, 'error')
      return false
    }
    
    Swal.fire('Sucesso!', 'Conta criada! Faça login.', 'success')
    return true
  }

  // LOGIN
  async function signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    
    if (error) {
      Swal.fire('Erro', error.message, 'error')
      return false
    }
    
    Swal.fire('Bem-vindo!', `Olá ${data.user.email}!`, 'success')
    return true
  }

  // LOGOUT
  async function signOut() {
    await supabase.auth.signOut()
    Swal.fire('Até logo!', 'Você saiu da conta.', 'info')
  }

  // ATUALIZAR FOTO DE PERFIL
  async function updateAvatar(file) {
    if (!user) return
    
    const fileExt = file.name.split('.').pop()
    const fileName = `${user.id}-${Date.now()}.${fileExt}`
    const filePath = `avatars/${fileName}`

    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(filePath, file)

    if (uploadError) {
      Swal.fire('Erro', 'Não foi possível enviar a foto.', 'error')
      return
    }

    const { data: { publicUrl } } = supabase.storage
      .from('avatars')
      .getPublicUrl(filePath)

    // ← MUDEI de 'auth.users' para 'profiles'
    const { error: updateError } = await supabase
      .from('profiles')
      .update({ avatar_url: publicUrl })
      .eq('id', user.id)

    if (updateError) {
      Swal.fire('Erro', 'Erro ao atualizar perfil.', 'error')
      return
    }

    setProfile({ ...profile, avatar_url: publicUrl })
    Swal.fire('Sucesso!', 'Foto de perfil atualizada!', 'success')
  }

  // VERIFICAR SE É ADMIN (usando is_admin em vez de role)
  const isAdmin = profile?.is_admin === true

  return (
    <AuthContext.Provider value={{
      user,
      profile,
      loading,
      isAdmin,
      signUp,
      signIn,
      signOut,
      updateAvatar
    }}>
      {children}
    </AuthContext.Provider>
  )
}