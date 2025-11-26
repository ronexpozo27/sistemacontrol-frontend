import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Box, Container } from '@chakra-ui/react';
import '../App.css';
import MaterialList from '../components/MaterialList';
import MaterialForm from '../components/MaterialForm';
import SalidaForm from '../components/SalidaForm';

function Materiales() {
  const [activeView, setActiveView] = useState('list');
  const [editingMaterial, setEditingMaterial] = useState(null);
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const renderView = () => {
    switch (activeView) {
      case 'list':
        return <MaterialList />;
      case 'form':
        return (
          <MaterialForm
            material={editingMaterial}
            onSuccess={() => {
              setActiveView('list');
              setEditingMaterial(null);
            }}
            onCancel={() => {
              setActiveView('list');
              setEditingMaterial(null);
            }}
          />
        );
      case 'salida':
        return (
          <SalidaForm
            onSuccess={() => setActiveView('list')}
            onCancel={() => setActiveView('list')}
          />
        );
      default:
        return (
          <div className="home-container">
            <h1>🏗️ Sistema de Control de Materiales</h1>
            <p className="subtitle">Gestión de materiales y obras</p>
            <div className="menu-cards">
              <div className="menu-card" onClick={() => setActiveView('list')}>
                <div className="card-icon">📦</div>
                <h3>Materiales</h3>
                <p>Ver y gestionar materiales</p>
              </div>
              <div className="menu-card" onClick={() => setActiveView('form')}>
                <div className="card-icon">➕</div>
                <h3>Nuevo Material</h3>
                <p>Agregar material al inventario</p>
              </div>
              <div className="menu-card" onClick={() => setActiveView('salida')}>
                <div className="card-icon">🚚</div>
                <h3>Registrar Salida</h3>
                <p>Asignar materiales a obras</p>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <Box minH="100vh" bg="gray.50">
      <nav className="navbar">
        <div className="nav-brand" onClick={() => setActiveView('home')}>
          🏗️ Sistema Control
        </div>
        <div className="nav-links">
          <button 
            className={activeView === 'list' ? 'active' : ''} 
            onClick={() => setActiveView('list')}
          >
            Materiales
          </button>
          <button 
            className={activeView === 'salida' ? 'active' : ''} 
            onClick={() => setActiveView('salida')}
          >
            Nueva Salida
          </button>
          <button onClick={handleLogout} className="logout-btn">
            Cerrar Sesión
          </button>
        </div>
      </nav>
      <Container maxW="container.xl" py={6}>
        {renderView()}
      </Container>
    </Box>
  );
}

export default Materiales;
