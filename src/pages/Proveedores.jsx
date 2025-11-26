import { useState, useEffect } from 'react';
import './Proveedores.css';
import Api from '../services/Api';
import ProveedorForm from '../components/ProveedorForm';

const Proveedores = () => {
  const [proveedores, setProveedores] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editingProveedor, setEditingProveedor] = useState(null);
  const [toast, setToast] = useState({ show: false, message: '', type: '' });

  const pageSize = 10;

  // Datos de ejemplo para fallback
  const getProveedoresEjemplo = () => [
    { id: 1, ruc: '20100123456', razonSocial: 'Distribuidora Los Andes SAC', nombreComercial: 'Los Andes', direccion: 'Av. Industrial 456', telefono: '987654321', email: 'ventas@losandes.com', contacto: 'Juan Pérez' },
    { id: 2, ruc: '20100234567', razonSocial: 'Ferreterías del Sur EIRL', nombreComercial: 'Ferretería Sur', direccion: 'Jr. Comercio 123', telefono: '998765432', email: 'info@ferreteriasur.com', contacto: 'María García' },
    { id: 3, ruc: '20100345678', razonSocial: 'Materiales de Construcción SAC', nombreComercial: 'Matcon', direccion: 'Av. Los Constructores 789', telefono: '976543210', email: 'ventas@matcon.pe', contacto: 'Pedro López' },
    { id: 4, ruc: '20100456789', razonSocial: 'Aceros y Metales del Perú SA', nombreComercial: 'Aceros Peru', direccion: 'Calle Industrial 321', telefono: '965432109', email: 'contacto@acerosperu.com', contacto: 'Ana Torres' },
    { id: 5, ruc: '20100567890', razonSocial: 'Pinturas Decorativas SAC', nombreComercial: 'Pinturas Deco', direccion: 'Av. Los Pintores 555', telefono: '954321098', email: 'ventas@pinturasdeco.pe', contacto: 'Carlos Ruiz' },
  ];

  useEffect(() => {
    fetchProveedores();
  }, [currentPage, searchQuery]);

  const fetchProveedores = async () => {
    setLoading(true);
    try {
      const response = await Api.get('/proveedores', {
        params: {
          q: searchQuery,
          page: currentPage,
          pageSize: pageSize
        }
      });

      let proveedoresData = response.data.data || response.data;
      
      // Si no hay datos, usar datos de ejemplo
      if (!proveedoresData || proveedoresData.length === 0) {
        proveedoresData = getProveedoresEjemplo();
      }
      
      setProveedores(proveedoresData);
      setTotalPages(response.data.totalPages || 1);
    } catch (error) {
      console.log('🏢 Proveedores: Usando datos de ejemplo (API no disponible)');
      
      // Usar datos de ejemplo si falla la API
      let proveedoresData = getProveedoresEjemplo();
      
      // Aplicar filtro de búsqueda a datos de ejemplo
      if (searchQuery) {
        proveedoresData = proveedoresData.filter(p => 
          p.razonSocial.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.nombreComercial.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.ruc.includes(searchQuery)
        );
      }
      
      setProveedores(proveedoresData);
      showToast('Usando datos de ejemplo (API no disponible)', 'info');
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast({ show: false, message: '', type: '' });
    }, 3000);
  };

  const handleSearch = (e) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  const handleNewProveedor = () => {
    setEditingProveedor(null);
    setShowForm(true);
  };

  const handleEditProveedor = (proveedor) => {
    setEditingProveedor(proveedor);
    setShowForm(true);
  };

  const handleDeleteProveedor = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar este proveedor?')) {
      return;
    }

    try {
      await Api.delete(`/proveedores/${id}`);
      showToast('Proveedor eliminado exitosamente', 'success');
      fetchProveedores();
    } catch (error) {
      console.error('Error al eliminar proveedor:', error);
      showToast('Error al eliminar proveedor', 'error');
    }
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingProveedor(null);
    showToast(
      editingProveedor ? 'Proveedor actualizado exitosamente' : 'Proveedor creado exitosamente',
      'success'
    );
    fetchProveedores();
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingProveedor(null);
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  return (
    <div className="proveedores-container">
      {toast.show && (
        <div className={`toast toast-${toast.type}`}>
          {toast.type === 'success' ? '✓' : '⚠'} {toast.message}
        </div>
      )}

      <div className="proveedores-header">
        <div>
          <h1>Gestión de Proveedores</h1>
          <p className="subtitle">Administra la información de tus proveedores</p>
        </div>
        <button className="btn btn-primary" onClick={handleNewProveedor}>
          + Nuevo Proveedor
        </button>
      </div>

      <div className="proveedores-controls">
        <div className="search-box">
          <input
            type="text"
            placeholder="Buscar por RUC o razón social..."
            value={searchQuery}
            onChange={handleSearch}
            className="search-input"
          />
          <span className="search-icon">🔍</span>
        </div>
      </div>

      <div className="table-container">
        {loading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Cargando proveedores...</p>
          </div>
        ) : proveedores.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <h3>No hay proveedores registrados</h3>
            <p>Comienza agregando tu primer proveedor</p>
            <button className="btn btn-primary" onClick={handleNewProveedor}>
              + Nuevo Proveedor
            </button>
          </div>
        ) : (
          <>
            <table className="proveedores-table">
              <thead>
                <tr>
                  <th>RUC</th>
                  <th>Razón Social</th>
                  <th>Contacto</th>
                  <th>Teléfono</th>
                  <th>Email</th>
                  <th className="actions-column">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {proveedores.map((proveedor) => (
                  <tr key={proveedor.id}>
                    <td className="ruc-cell">{proveedor.ruc}</td>
                    <td className="razon-social-cell">
                      <div className="razon-social-main">{proveedor.razonSocial}</div>
                      {proveedor.nombreComercial && (
                        <div className="nombre-comercial">{proveedor.nombreComercial}</div>
                      )}
                    </td>
                    <td>{proveedor.contacto}</td>
                    <td>{proveedor.telefono || '-'}</td>
                    <td className="email-cell">{proveedor.email}</td>
                    <td className="actions-cell">
                      <button
                        className="btn-action btn-edit"
                        onClick={() => handleEditProveedor(proveedor)}
                        title="Editar"
                      >
                        ✏️
                      </button>
                      <button
                        className="btn-action btn-delete"
                        onClick={() => handleDeleteProveedor(proveedor.id)}
                        title="Eliminar"
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="pagination">
              <button
                className="pagination-btn"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
              >
                ← Anterior
              </button>
              <span className="pagination-info">
                Página {currentPage} de {totalPages}
              </span>
              <button
                className="pagination-btn"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                Siguiente →
              </button>
            </div>
          </>
        )}
      </div>

      {showForm && (
        <ProveedorForm
          proveedor={editingProveedor}
          onSuccess={handleFormSuccess}
          onCancel={handleFormCancel}
        />
      )}
    </div>
  );
};

export default Proveedores;
