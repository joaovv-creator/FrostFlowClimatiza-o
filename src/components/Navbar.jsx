import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Snowflake, Store, Wrench, User, LogOut, Shield, LayoutDashboard } from 'lucide-react'
import { motion } from 'framer-motion'

export default function Navbar() {
  const { user, isAdmin, signOut } = useAuth()
  const navigate = useNavigate()

  return (
    <nav className="fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-md shadow-sm z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center gap-2 group">
            <Snowflake className="w-8 h-8 text-primary group-hover:rotate-12 transition-transform" />
            <span className="font-bold text-xl text-dark">
              FrostFlow <span className="text-primary">Climatização</span>
            </span>
          </Link>

          <div className="flex items-center gap-6">
            <NavLink to="/" icon={<Snowflake size={18} />} text="Início" />
            <NavLink to="/store" icon={<Store size={18} />} text="Loja" />
            <NavLink to="/services" icon={<Wrench size={18} />} text="Serviços" />
            
            {user ? (
              <>
                <NavLink to="/profile" icon={<User size={18} />} text="Perfil" />
                
                {/* LINK DO ADMIN - SÓ APARECE SE FOR ADMIN */}
                {isAdmin && (
                  <NavLink to="/admin" icon={<LayoutDashboard size={18} />} text="Admin" />
                )}
                
                {/* BADGE DE ADMIN */}
                {isAdmin && (
                  <span className="flex items-center gap-1 text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">
                    <Shield size={14} /> Admin
                  </span>
                )}
                
                <button
                  onClick={() => signOut()}
                  className="flex items-center gap-2 text-gray-600 hover:text-primary transition-colors"
                >
                  <LogOut size={18} />
                  <span className="hidden sm:inline">Sair</span>
                </button>
              </>
            ) : (
              <Link
                to="/profile"
                className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary/90 transition-all shadow-md hover:shadow-lg"
              >
                Entrar
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}

function NavLink({ to, icon, text }) {
  return (
    <Link
      to={to}
      className="flex items-center gap-2 text-gray-600 hover:text-primary transition-colors group"
    >
      <span className="group-hover:scale-110 transition-transform">{icon}</span>
      <span className="hidden sm:inline">{text}</span>
    </Link>
  )
}