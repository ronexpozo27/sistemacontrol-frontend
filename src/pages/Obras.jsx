import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Api from '../services/Api';
import ObraForm from '../components/ObraForm';
import './Obras.css';

const Obras = () => {
  const navigate = useNavigate();
  const [obras, setObras] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [estadoFilter, setEstadoFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedObra, setSelectedObra] = useState(null);

  useEffect(() => {
    fetchObras(page, searchQuery, estadoFilter);
  }, [page, searchQuery, estadoFilter]);

  const fetchObras = async (currentPage, query = '', estado = '') => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await Api.get('/obras', {
        params: {
          page: currentPage,
          q: query || undefined,
          estado: estado || undefined,
        },
      });
      
      const obrasData = response.data.data || response.data;
      setObras(obrasData);
      setTotalPages(response.data.totalPages || 1);
      setPage(response.data.currentPage || currentPage);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al cargar las obras');
      console.error('Error fetching obras:', err);
    } finally {
      setLoading(false);
    }
  };

  const getEstadoBadge = (estado) => {
    const badges = {
      'En Planificación': { class: 'badge-planning', text: 'En Planificación' },
      'En Ejecución': { class: 'badge-active', text: 'En Ejecución' },
      'Suspendida': { class: 'badge-suspended', text: 'Suspendida' },
      'Finalizada': { class: 'badge-finished', text: 'Finalizada' },
      'Cancelada': { class: 'badge-cancelled', text: 'Cancelada' }
    };
    return badges[estado] || { class: 'badge-default', text: estado };
  };

  const calcularProgreso = (obra) => {
    if (!obra.presupuestoTotal || obra.presupuestoTotal === 0) return 0;
    const gastado = obra.totalGastado || 0;
    return Math.min((gastado / obra.presupuestoTotal) * 100, 100);
  };

  const getProgresoClass = (progreso) => {
    if (progreso >= 95) return 'progress-danger';
    if (progreso >= 80) return 'progress-warning';
    return 'progress-success';
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setSearchQuery(searchInput);
    setPage(1);
  };

  const handleClearSearch = () => {
    setSearchInput('');
    setSearchQuery('');
    setEstadoFilter('');
    setPage(1);
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
    }
  };

  const handleVerDetalle = (obraId) => {
    navigate(`/obras/${obraId}`);
  };

  const handleNuevaObra = () => {
    setSelectedObra(null);
    setShowModal(true);
  };

  const handleEditarObra = (obra) => {
    setSelectedObra(obra);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedObra(null);
  };

  const handleObraGuardada = () => {
    setShowModal(false);
    setSelectedObra(null);
    fetchObras(page, searchQuery, estadoFilter);
  };

  return (
    <div className="obras-container">
      <div className="header">
        <h2>📋 Gestión de Obras</h2>
        <button className="btn btn-primary" onClick={handleNuevaObra}>
          + Nueva Obra
        </button>
      </div>

      {/* Formulario de búsqueda y filtros */}
      <div className="search-section">
        <form onSubmit={handleSearch} className="search-form">
          <input
            type="text"
            placeholder="Buscar por nombre, cliente, ubicación..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="search-input"
          />
          
          <select
            value={estadoFilter}
            onChange={(e) => setEstadoFilter(e.target.value)}
            className="filter-select"
          >
            <option value="">Todos los estados</option>
            <option value="En Planificación">En Planificación</option>
            <option value="En Ejecución">En Ejecución</option>
            <option value="Suspendida">Suspendida</option>
            <option value="Finalizada">Finalizada</option>
            <option value="Cancelada">Cancelada</option>
          </select>

          <button type="submit" className="btn btn-primary">
            🔍 Buscar
          </button>
          {(searchQuery || estadoFilter) && (
            <button type="button" onClick={handleClearSearch} className="btn btn-secondary">
              ✕ Limpiar
            </button>
          )}
        </form>
      </div>

      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      {loading && (
        <div className="loading">
          Cargando obras...
        </div>
      )}

      {!loading && !error && (
        <>
          <div className="table-container">
            <table className="obras-table">
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Cliente</th>
                  <th>Ubicación</th>
                  <th>Estado</th>
                  <th>Presupuesto</th>
                  <th>Progreso</th>
                  <th>Fechas</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {obras.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="no-data">
                      No se encontraron obras
                    </td>
                  </tr>
                ) : (
                  obras.map((obra) => {
                    const estadoBadge = getEstadoBadge(obra.estado);
                    const progreso = calcularProgreso(obra);
                    const progresoClass = getProgresoClass(progreso);
                    
                    return (
                      <tr key={obra.id}>
                        <td className="nombre-cell">
                          <div className="obra-nombre">{obra.nombre}</div>
                          {obra.descripcion && (
                            <div className="obra-descripcion">{obra.descripcion}</div>
                          )}
                        </td>
                        <td>{obra.cliente || '-'}</td>
                        <td className="ubicacion-cell">
                          {obra.ubicacion || '-'}
                        </td>
                        <td>
                          <span className={`badge ${estadoBadge.class}`}>
                            {estadoBadge.text}
                          </span>
                        </td>
                        <td className="presupuesto-cell">
                          <div className="presupuesto-total">
                            S/ {obra.presupuestoTotal?.toFixed(2) || '0.00'}
                          </div>
                          <div className="presupuesto-gastado">
                            Gastado: S/ {obra.totalGastado?.toFixed(2) || '0.00'}
                          </div>
                        </td>
                        <td>
                          <div className="progress-container">
                            <div className="progress-bar">
                              <div 
                                className={`progress-fill ${progresoClass}`}
                                style={{ width: `${progreso}%` }}
                              ></div>
                            </div>
                            <div className="progress-text">{progreso.toFixed(1)}%</div>
                          </div>
                        </td>
                        <td className="fechas-cell">
                          <div>Inicio: {new Date(obra.fechaInicio).toLocaleDateString('es-PE')}</div>
                          {obra.fechaFinEstimada && (
                            <div>Fin: {new Date(obra.fechaFinEstimada).toLocaleDateString('es-PE')}</div>
                          )}
                        </td>
                        <td className="actions-cell">
                          <button 
                            className="btn btn-sm btn-info" 
                            onClick={() => handleVerDetalle(obra.id)}
                            title="Ver detalles"
                          >
                            👁️
                          </button>
                          <button 
                            className="btn btn-sm btn-warning" 
                            onClick={() => handleEditarObra(obra)}
                            title="Editar"
                          >
                            ✏️
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              <button
                onClick={() => handlePageChange(1)}
                disabled={page === 1}
                className="btn btn-secondary"
              >
                &laquo; Primera
              </button>
              <button
                onClick={() => handlePageChange(page - 1)}
                disabled={page === 1}
                className="btn btn-secondary"
              >
                &lsaquo; Anterior
              </button>
              
              <span className="page-info">
                Página {page} de {totalPages}
              </span>
              
              <button
                onClick={() => handlePageChange(page + 1)}
                disabled={page === totalPages}
                className="btn btn-secondary"
              >
                Siguiente &rsaquo;
              </button>
              <button
                onClick={() => handlePageChange(totalPages)}
                disabled={page === totalPages}
                className="btn btn-secondary"
              >
                Última &raquo;
              </button>
            </div>
          )}
        </>
      )}

      {/* Modal para crear/editar obra */}
      {showModal && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <ObraForm 
              obra={selectedObra}
              onSuccess={handleObraGuardada}
              onCancel={handleCloseModal}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default Obras;
