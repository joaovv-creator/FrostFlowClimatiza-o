import { Routes, Route } from 'react-router-dom'  // ← Só Routes e Route
import { AuthProvider } from './contexts/AuthContext'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Store from './pages/Store'
import Services from './pages/Services'
import Profile from './pages/Profile'

function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-light">
        <Navbar />
        <Routes>  {/* ← Sem BrowserRouter aqui */}
          <Route path="/" element={<Home />} />
          <Route path="/store" element={<Store />} />
          <Route path="/services" element={<Services />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
      </div>
    </AuthProvider>
  )
}

export default App