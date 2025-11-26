import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Entradas.css';
import Api from '../services/Api';

const Entradas = () => {
  const navigate = useNavigate();
  
  const [entradas, setEntradas] = useState([]);
  const [proveedores, setProveedores] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    proveedorId: '',
    fechaInicio: '',
    fechaFin: ''
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedEntrada, setSelectedEntrada] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  const pageSize = 10;

  useEffect(() => {
    fetchProveedores();
  }, []);

  useEffect(() => {
    fetchEntradas();
  }, [currentPage, filters]);

  const fetchProveedores = async () => {
    try {
      const response = await Api.get('/proveedores', {
        params: { pageSize: 1000 }
      });
      setProveedores(response.data.data || response.data);
    } catch (error) {
      console.error('Error al cargar proveedores:', error);
    }
  };

  const fetchEntradas = async () => {
    setLoading(true);
    try {
      const params = {
        page: currentPage,
        pageSize: pageSize,
        ...filters
      };

      const response = await Api.get('/entradas', { params });
      
      setEntradas(response.data.data || response.data);
      setTotalPages(response.data.totalPages || 1);
    } catch (error) {
      console.error('Error al cargar entradas:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    setFilters({ proveedorId: '', fechaInicio: '', fechaFin: '' });
    setCurrentPage(1);
  };

  const handleViewDetail = async (id) => {
    try {
      const response = await Api.get(`/entradas/${id}`);
      setSelectedEntrada(response.data);
      setShowDetailModal(true);
    } catch (error) {
      console.error('Error al cargar detalle:', error);
      alert('Error al cargar el detalle de la entrada');
    }
  };

  const handleExport = () => {
    // Implementar exportación a Excel
    alert('Funcionalidad de exportación en desarrollo');
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('es-PE');
  };

  const getEstadoBadge = (estado) => {
    const badges = {
      'Completado': 'badge-success',
      'Pendiente': 'badge-warning',
      'Anulado': 'badge-danger'
    };
    return badges[estado] || 'badge-default';
  };

  return (
    <div className="entradas-container">
      <div className="page-header">
        <div>
          <h1>Entradas de Materiales</h1>
          <p className="subtitle">Registro de compras y recepciones</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-secondary" onClick={handleExport}>
            📊 Exportar
          </button>
          <button className="btn btn-primary" onClick={() => navigate('/entradas/crear')}>
            + Nueva Entrada
          </button>
        </div>
      </div>

      <div className="filters-card">
        <div className="filters-grid">
          <div className="filter-group">
            <label>Proveedor</label>
            <select
              name="proveedorId"
              value={filters.proveedorId}
              onChange={handleFilterChange}
            >
              <option value="">Todos los proveedores</option>
              {proveedores.map(prov => (
                <option key={prov.id} value={prov.id}>
                  {prov.razonSocial}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Fecha Inicio</label>
            <input
              type="date"
              name="fechaInicio"
              value={filters.fechaInicio}
              onChange={handleFilterChange}
            />
          </div>

          <div className="filter-group">
            <label>Fecha Fin</label>
            <input
              type="date"
              name="fechaFin"
              value={filters.fechaFin}
              onChange={handleFilterChange}
            />
          </div>

          <div className="filter-actions">
            <button className="btn btn-secondary btn-sm" onClick={handleClearFilters}>
              Limpiar
            </button>
          </div>
        </div>
      </div>

      <div className="table-card">
        {loading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Cargando entradas...</p>
          </div>
        ) : entradas.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📦</div>
            <h3>No hay entradas registradas</h3>
            <p>Comienza registrando tu primera entrada de materiales</p>
            <button className="btn btn-primary" onClick={() => navigate('/entradas/crear')}>
              + Nueva Entrada
            </button>
          </div>
        ) : (
          <>
            <div className="table-responsive">
              <table className="entradas-table">
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>N° Documento</th>
                    <th>Tipo</th>
                    <th>Proveedor</th>
                    <th>Total</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {entradas.map(entrada => (
                    <tr key={entrada.id}>
                      <td>{formatDate(entrada.fecha)}</td>
                      <td className="doc-cell">{entrada.numeroDocumento}</td>
                      <td>
                        <span className="tipo-badge">{entrada.tipoDocumento}</span>
                      </td>
                      <td>{entrada.proveedorRazonSocial}</td>
                      <td className="total-cell">S/ {entrada.total?.toFixed(2)}</td>
                      <td>
                        <span className={`badge ${getEstadoBadge(entrada.estado)}`}>
                          {entrada.estado}
                        </span>
                      </td>
                      <td className="actions-cell">
                        <button
                          className="btn-action btn-view"
                          onClick={() => handleViewDetail(entrada.id)}
                          title="Ver detalle"
                        >
                          👁️
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="pagination">
              <button
                className="pagination-btn"
                onClick={() => setCurrentPage(prev => prev - 1)}
                disabled={currentPage === 1}
              >
                ← Anterior
              </button>
              <span className="pagination-info">
                Página {currentPage} de {totalPages}
              </span>
              <button
                className="pagination-btn"
                onClick={() => setCurrentPage(prev => prev + 1)}
                disabled={currentPage === totalPages}
              >
                Siguiente →
              </button>
            </div>
          </>
        )}
      </div>

      {showDetailModal && selectedEntrada && (
        <div className="modal-overlay" onClick={() => setShowDetailModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Detalle de Entrada</h2>
              <button className="close-btn" onClick={() => setShowDetailModal(false)}>
                ✕
              </button>
            </div>

            <div className="modal-body">
              <div className="detail-grid">
                <div className="detail-item">
                  <label>Proveedor:</label>
                  <span>{selectedEntrada.proveedorRazonSocial}</span>
                </div>
                <div className="detail-item">
                  <label>Fecha:</label>
                  <span>{formatDate(selectedEntrada.fecha)}</span>
                </div>
                <div className="detail-item">
                  <label>Tipo Documento:</label>
                  <span>{selectedEntrada.tipoDocumento}</span>
                </div>
                <div className="detail-item">
                  <label>N° Documento:</label>
                  <span>{selectedEntrada.numeroDocumento}</span>
                </div>
                <div className="detail-item full-width">
                  <label>Observaciones:</label>
                  <span>{selectedEntrada.observaciones || 'Sin observaciones'}</span>
                </div>
              </div>

              <h3>Materiales</h3>
              <table className="detail-table">
                <thead>
                  <tr>
                    <th>Material</th>
                    <th>Cantidad</th>
                    <th>Precio Unit.</th>
                    <th>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedEntrada.detalles?.map((detalle, index) => (
                    <tr key={index}>
                      <td>{detalle.materialNombre}</td>
                      <td>{detalle.cantidad} {detalle.materialUnidad}</td>
                      <td>S/ {detalle.precioUnitario.toFixed(2)}</td>
                      <td>S/ {detalle.subtotal.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan="3" className="total-label">Total:</td>
                    <td className="total-value">S/ {selectedEntrada.total.toFixed(2)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Entradas;
