import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Api from '../services/Api';
import './MaterialList.css';

const MaterialList = () => {
  const navigate = useNavigate();
  const [materiales, setMateriales] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [categoriaFilter, setCategoriaFilter] = useState('');
  const [nivelStockFilter, setNivelStockFilter] = useState('');

  // Función para calcular nivel de stock
  const getNivelStock = (material) => {
    const stock = material.stock || 0;
    const stockMinimo = material.stockMinimo || 0;
    const stockMaximo = material.stockMaximo || 0;

    if (stock === 0) return { nivel: 'Sin Stock', class: 'stock-empty', badge: 'danger' };
    if (stock <= stockMinimo) return { nivel: 'Crítico', class: 'stock-critical', badge: 'danger' };
    if (stock <= stockMinimo * 1.5) return { nivel: 'Bajo', class: 'stock-low', badge: 'warning' };
    if (stockMaximo > 0 && stock >= stockMaximo) return { nivel: 'Exceso', class: 'stock-excess', badge: 'info' };
    return { nivel: 'Normal', class: 'stock-normal', badge: 'success' };
  };

  // Datos de ejemplo para fallback
  const getMaterialesEjemplo = () => [
    { id: 1, codigo: 'MAT-001', nombre: 'Cemento Portland', categoria: 'Cemento', marca: 'Sol', unidadMedida: 'Bolsa', precioUnitario: 28.50, stock: 150, stockMinimo: 50, stockMaximo: 300, ubicacion: 'Almacén A - Est. 1' },
    { id: 2, codigo: 'MAT-002', nombre: 'Fierro 1/2"', categoria: 'Fierro', marca: 'Aceros Arequipa', unidadMedida: 'Varilla', precioUnitario: 45.00, stock: 8, stockMinimo: 20, stockMaximo: 100, ubicacion: 'Almacén B - Est. 3' },
    { id: 3, codigo: 'MAT-003', nombre: 'Arena Fina', categoria: 'Cemento', marca: '', unidadMedida: 'm³', precioUnitario: 80.00, stock: 25, stockMinimo: 30, stockMaximo: 80, ubicacion: 'Patio Ext.' },
    { id: 4, codigo: 'MAT-004', nombre: 'Ladrillos King Kong', categoria: 'Cemento', marca: 'Pirámide', unidadMedida: 'Millar', precioUnitario: 850.00, stock: 120, stockMinimo: 50, stockMaximo: 200, ubicacion: 'Almacén A - Est. 5' },
    { id: 5, codigo: 'MAT-005', nombre: 'Pintura Látex', categoria: 'Pintura', marca: 'CPP', unidadMedida: 'Galón', precioUnitario: 75.00, stock: 0, stockMinimo: 10, stockMaximo: 40, ubicacion: 'Almacén C - Est. 2' },
  ];

  // Función para obtener los materiales desde la API
  const fetchMaterials = async (currentPage, query = '', categoria = '', nivelStock = '') => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await Api.get('/materiales', {
        params: {
          page: currentPage,
          q: query || undefined,
          categoria: categoria || undefined,
        },
      });
      
      let materialesData = response.data.data || response.data;
      
      // Si no hay datos, usar datos de ejemplo
      if (!materialesData || materialesData.length === 0) {
        materialesData = getMaterialesEjemplo();
      }
      
      // Filtrar por nivel de stock en el frontend
      if (nivelStock) {
        materialesData = materialesData.filter(material => {
          const nivel = getNivelStock(material);
          return nivel.badge === nivelStock;
        });
      }

      // Ordenar por nivel de stock crítico primero
      materialesData.sort((a, b) => {
        const nivelA = getNivelStock(a);
        const nivelB = getNivelStock(b);
        const prioridadA = nivelA.badge === 'danger' ? 0 : nivelA.badge === 'warning' ? 1 : 2;
        const prioridadB = nivelB.badge === 'danger' ? 0 : nivelB.badge === 'warning' ? 1 : 2;
        return prioridadA - prioridadB;
      });
      
      setMateriales(materialesData);
      setTotalPages(response.data.totalPages || 1);
      setPage(response.data.currentPage || currentPage);
    } catch (err) {
      console.log('📦 Materiales: Usando datos de ejemplo (API no disponible)');
      // Usar datos de ejemplo si falla la API
      let materialesData = getMaterialesEjemplo();
      
      // Aplicar filtros a datos de ejemplo
      if (query) {
        materialesData = materialesData.filter(m => 
          m.nombre.toLowerCase().includes(query.toLowerCase()) ||
          (m.codigo && m.codigo.toLowerCase().includes(query.toLowerCase()))
        );
      }
      if (categoria) {
        materialesData = materialesData.filter(m => m.categoria === categoria);
      }
      if (nivelStock) {
        materialesData = materialesData.filter(material => {
          const nivel = getNivelStock(material);
          return nivel.badge === nivelStock;
        });
      }
      
      // Ordenar por nivel crítico
      materialesData.sort((a, b) => {
        const nivelA = getNivelStock(a);
        const nivelB = getNivelStock(b);
        const prioridadA = nivelA.badge === 'danger' ? 0 : nivelA.badge === 'warning' ? 1 : 2;
        const prioridadB = nivelB.badge === 'danger' ? 0 : nivelB.badge === 'warning' ? 1 : 2;
        return prioridadA - prioridadB;
      });
      
      setMateriales(materialesData);
      setError('Usando datos de ejemplo (API no disponible)');
    } finally {
      setLoading(false);
    }
  };

  // Cargar materiales al montar el componente
  useEffect(() => {
    fetchMaterials(page, searchQuery, categoriaFilter, nivelStockFilter);
  }, [page, searchQuery, categoriaFilter, nivelStockFilter]);

  // Manejar la búsqueda
  const handleSearch = (e) => {
    e.preventDefault();
    setSearchQuery(searchInput);
    setPage(1); // Resetear a la primera página al buscar
  };

  // Manejar cambio de página
  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
    }
  };

  // Limpiar búsqueda
  const handleClearSearch = () => {
    setSearchInput('');
    setSearchQuery('');
    setCategoriaFilter('');
    setNivelStockFilter('');
    setPage(1);
  };

  // Navegar a detalle del material
  const handleVerDetalle = (materialId) => {
    navigate(`/materiales/${materialId}`);
  };

  return (
    <div className="material-list-container">
      <div className="header">
        <h2>Listado de Materiales</h2>
      </div>

      {/* Formulario de búsqueda y filtros */}
      <div className="search-section">
        <form onSubmit={handleSearch} className="search-form">
          <input
            type="text"
            placeholder="Buscar por nombre, código..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="search-input"
          />
          
          <select
            value={categoriaFilter}
            onChange={(e) => setCategoriaFilter(e.target.value)}
            className="filter-select"
          >
            <option value="">Todas las categorías</option>
            <option value="Cemento">Cemento</option>
            <option value="Fierro">Fierro</option>
            <option value="Herramientas">Herramientas</option>
            <option value="Madera">Madera</option>
            <option value="Pintura">Pintura</option>
            <option value="Electricidad">Electricidad</option>
            <option value="Plomería">Plomería</option>
            <option value="Otros">Otros</option>
          </select>

          <select
            value={nivelStockFilter}
            onChange={(e) => setNivelStockFilter(e.target.value)}
            className="filter-select"
          >
            <option value="">Todos los niveles</option>
            <option value="danger">Sin Stock / Crítico</option>
            <option value="warning">Bajo</option>
            <option value="success">Normal</option>
            <option value="info">Exceso</option>
          </select>

          <button type="submit" className="btn btn-primary">
            🔍 Buscar
          </button>
          {(searchQuery || categoriaFilter || nivelStockFilter) && (
            <button type="button" onClick={handleClearSearch} className="btn btn-secondary">
              ✕ Limpiar
            </button>
          )}
        </form>
      </div>

      {/* Mensaje de error */}
      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      {/* Indicador de carga */}
      {loading && (
        <div className="loading">
          Cargando materiales...
        </div>
      )}

      {/* Tabla de materiales */}
      {!loading && !error && (
        <>
          <div className="table-container">
            <table className="materials-table">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Nombre</th>
                  <th>Categoría</th>
                  <th>Marca</th>
                  <th>Precio Unit.</th>
                  <th>Stock</th>
                  <th>Nivel Stock</th>
                  <th>Ubicación</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {materiales.length === 0 ? (
                  <tr>
                    <td colSpan="9" className="no-data">
                      No se encontraron materiales
                    </td>
                  </tr>
                ) : (
                  materiales.map((material) => {
                    const nivelStock = getNivelStock(material);
                    return (
                      <tr key={material.id}>
                        <td className="codigo-cell">{material.codigo || material.id}</td>
                        <td className="nombre-cell">
                          <div className="material-nombre">{material.nombre}</div>
                          <div className="material-unidad">{material.unidadMedida}</div>
                        </td>
                        <td>{material.categoria || 'N/A'}</td>
                        <td>{material.marca || '-'}</td>
                        <td className="precio-cell">S/ {material.precioUnitario?.toFixed(2) || '0.00'}</td>
                        <td className="stock-cell">
                          <span className={`stock-badge ${nivelStock.class}`}>
                            {material.stock || 0}
                          </span>
                        </td>
                        <td>
                          <span className={`badge badge-${nivelStock.badge}`}>
                            {nivelStock.nivel}
                          </span>
                        </td>
                        <td className="ubicacion-cell">{material.ubicacion || '-'}</td>
                        <td className="actions-cell">
                          <button 
                            className="btn btn-sm btn-info" 
                            onClick={() => handleVerDetalle(material.id)}
                            title="Ver detalles"
                          >
                            👁️
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Paginación */}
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
    </div>
  );
};

export default MaterialList;
