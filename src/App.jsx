import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import './App.css'
import Login from './pages/LoginSimple'
import Dashboard from './pages/Dashboard'
import MaterialList from './components/MaterialList'
import MaterialDetalle from './pages/MaterialDetalle'
import MaterialForm from './components/MaterialForm'
import SalidaForm from './components/SalidaForm'
import Proveedores from './pages/Proveedores'
import Entradas from './pages/Entradas'
import EntradaCreate from './pages/EntradaCreate'
import Obras from './pages/Obras'
import ObraDetalle from './pages/ObraDetalle'

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  // Verificar si hay token al cargar
  useEffect(() => {
    const token = localStorage.getItem('authToken')
    if (token) {
      setIsAuthenticated(true)
    }
  }, [])

  const handleLoginSuccess = () => {
    setIsAuthenticated(true)
  }

  // Si no está autenticado, mostrar Login
  if (!isAuthenticated) {
    return <Login onLoginSuccess={handleLoginSuccess} />
  }

  return (
    <BrowserRouter>
      <MainApp />
    </BrowserRouter>
  )
}

function MainApp() {
  const navigate = useNavigate()

  const handleLogout = () => {
    localStorage.removeItem('authToken')
    localStorage.removeItem('user')
    window.location.href = '/'
  }

  const handleNavClick = (path) => {
    navigate(path)
  }

  return (
    <div className="app">
      <nav className="navbar">
        <div className="nav-brand" onClick={() => handleNavClick('/')}>
          🏗️ Sistema Control
        </div>
        <div className="nav-links">
          <button onClick={() => handleNavClick('/')}>
            Dashboard
          </button>
          <button onClick={() => handleNavClick('/materiales')}>
            Materiales
          </button>
          <button onClick={() => handleNavClick('/proveedores')}>
            Proveedores
          </button>
          <button onClick={() => handleNavClick('/entradas')}>
            Entradas
          </button>
          <button onClick={() => handleNavClick('/salidas')}>
            Salidas
          </button>
          <button onClick={() => handleNavClick('/obras')}>
            Obras
          </button>
          <button onClick={handleLogout} className="logout-btn">
            Cerrar Sesión
          </button>
        </div>
      </nav>
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/materiales" element={<MaterialList />} />
          <Route path="/materiales/:id" element={<MaterialDetalle />} />
          <Route path="/proveedores" element={<Proveedores />} />
          <Route path="/entradas" element={<Entradas />} />
          <Route path="/entradas/crear" element={<EntradaCreate />} />
          <Route path="/salidas" element={<SalidaForm />} />
          <Route path="/obras" element={<Obras />} />
          <Route path="/obras/:id" element={<ObraDetalle />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
