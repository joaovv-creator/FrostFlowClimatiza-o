import { useState, useRef } from 'react'
import { useAuth } from '../contexts/AuthContext'
import AuthForm from '../components/AuthForm'
import { User, Camera, Mail, Shield, Calendar } from 'lucide-react'
import { motion } from 'framer-motion'

export default function Profile() {
  const { user, profile, isAdmin, updateAvatar } = useAuth()
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef(null)

  async function handleAvatarUpload(e) {
    const file = e.target.files[0]
    if (!file) return
    
    setUploading(true)
    await updateAvatar(file)
    setUploading(false)
  }

  if (!user) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center bg-light p-4">
        <AuthForm />
      </div>
    )
  }

  return (
    <div className="pt-16 min-h-screen bg-light">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-xl overflow-hidden"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-primary to-secondary p-6 text-white">
            <h1 className="text-2xl font-bold">Meu Perfil</h1>
            <p className="opacity-90">Gerencie suas informações</p>
          </div>

          {/* Avatar Section */}
          <div className="flex flex-col items-center -mt-12 mb-6">
            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-white p-1 shadow-lg">
                {profile?.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt="Avatar"
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                    <User className="w-12 h-12 text-white" />
                  </div>
                )}
              </div>
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="absolute bottom-0 right-0 bg-primary text-white p-1.5 rounded-full shadow-lg hover:bg-primary/90 transition-colors"
              >
                <Camera size={16} />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                className="hidden"
              />
            </div>
            {uploading && <p className="text-sm text-gray-500 mt-2">Enviando...</p>}
          </div>

          {/* Info Cards */}
          <div className="p-6 space-y-4">
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <Mail className="text-primary" size={20} />
              <div>
                <p className="text-xs text-gray-500">Email</p>
                <p className="font-medium">{user.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <Shield className="text-primary" size={20} />
              <div>
                <p className="text-xs text-gray-500">Tipo de Conta</p>
                <p className="font-medium capitalize">{profile?.role || 'Usuário'}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <Calendar className="text-primary" size={20} />
              <div>
                <p className="text-xs text-gray-500">ID do Usuário</p>
                <p className="font-mono text-sm">{user.id.slice(0, 16)}...</p>
              </div>
            </div>

            {isAdmin && (
              <div className="mt-4 p-4 bg-primary/10 rounded-lg border border-primary/20">
                <h3 className="font-bold text-primary mb-2">🔧 Área Administrativa</h3>
                <p className="text-sm text-gray-600">
                  Você tem acesso para gerenciar produtos e pedidos.
                </p>
                <button className="mt-3 bg-primary text-white px-4 py-2 rounded-lg text-sm hover:bg-primary/90 transition-colors">
                  Gerenciar Estoque
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  )
}