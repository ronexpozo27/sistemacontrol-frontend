import { useState, useEffect } from 'react';
import Api from '../services/Api';
import './SalidaForm.css';

const SalidaForm = ({ onSuccess, onCancel }) => {
  // Estados para datos cargados
  const [obras, setObras] = useState([]);
  const [materiales, setMateriales] = useState([]);
  const [loadingObras, setLoadingObras] = useState(false);
  const [loadingMateriales, setLoadingMateriales] = useState(false);

  // Estados del formulario
  const [obraId, setObraId] = useState('');
  const [carrito, setCarrito] = useState([]);
  const [observaciones, setObservaciones] = useState('');

  // Estados para búsqueda y selección de materiales
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredMateriales, setFilteredMateriales] = useState([]);
  const [selectedMaterial, setSelectedMaterial] = useState(null);
  const [cantidad, setCantidad] = useState('');

  // Estados para mensajes y carga
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [errors, setErrors] = useState({});

  // Cargar obras y materiales al montar el componente
  useEffect(() => {
    loadObras();
    loadMateriales();
  }, []);

  // Filtrar materiales según búsqueda
  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredMateriales([]);
    } else {
      const filtered = materiales.filter((m) =>
        m.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (m.codigo && m.codigo.toLowerCase().includes(searchTerm.toLowerCase()))
      );
      setFilteredMateriales(filtered);
    }
  }, [searchTerm, materiales]);

  // Función para cargar obras
  const loadObras = async () => {
    setLoadingObras(true);
    try {
      const response = await Api.get('/obras');
      setObras(response.data.data || response.data);
    } catch (err) {
      console.error('Error al cargar obras:', err);
      setError('No se pudieron cargar las obras');
    } finally {
      setLoadingObras(false);
    }
  };

  // Función para cargar materiales
  const loadMateriales = async () => {
    setLoadingMateriales(true);
    try {
      const response = await Api.get('/materiales');
      setMateriales(response.data.data || response.data);
    } catch (err) {
      console.error('Error al cargar materiales:', err);
      setError('No se pudieron cargar los materiales');
    } finally {
      setLoadingMateriales(false);
    }
  };

  // Seleccionar material de la búsqueda
  const handleSelectMaterial = (material) => {
    setSelectedMaterial(material);
    setSearchTerm(material.nombre);
    setFilteredMateriales([]);
    setCantidad('');
    setErrors({});
  };

  // Añadir material al carrito
  const handleAddToCart = () => {
    // Validaciones
    if (!selectedMaterial) {
      setErrors({ material: 'Debe seleccionar un material' });
      return;
    }

    const cantidadNum = parseInt(cantidad);
    if (!cantidad || cantidadNum <= 0) {
      setErrors({ cantidad: 'La cantidad debe ser mayor a 0' });
      return;
    }

    if (cantidadNum > selectedMaterial.stock) {
      setErrors({ 
        cantidad: `La cantidad no puede exceder el stock disponible (${selectedMaterial.stock})` 
      });
      return;
    }

    // Verificar si el material ya está en el carrito
    const existingIndex = carrito.findIndex((item) => item.materialId === selectedMaterial.id);
    
    if (existingIndex >= 0) {
      // Actualizar cantidad del material existente
      const updatedCarrito = [...carrito];
      const newCantidad = updatedCarrito[existingIndex].cantidad + cantidadNum;
      
      if (newCantidad > selectedMaterial.stock) {
        setErrors({ 
          cantidad: `La cantidad total no puede exceder el stock disponible (${selectedMaterial.stock})` 
        });
        return;
      }
      
      updatedCarrito[existingIndex].cantidad = newCantidad;
      setCarrito(updatedCarrito);
    } else {
      // Añadir nuevo material al carrito
      const newItem = {
        materialId: selectedMaterial.id,
        materialNombre: selectedMaterial.nombre,
        materialCodigo: selectedMaterial.codigo || selectedMaterial.id,
        cantidad: cantidadNum,
        precioUnitario: selectedMaterial.precioUnitario,
        stockDisponible: selectedMaterial.stock,
      };
      setCarrito([...carrito, newItem]);
    }

    // Limpiar selección
    setSelectedMaterial(null);
    setSearchTerm('');
    setCantidad('');
    setErrors({});
  };

  // Eliminar material del carrito
  const handleRemoveFromCart = (materialId) => {
    setCarrito(carrito.filter((item) => item.materialId !== materialId));
  };

  // Actualizar cantidad en el carrito
  const handleUpdateQuantity = (materialId, newCantidad) => {
    const material = materiales.find((m) => m.id === materialId);
    
    if (newCantidad > material.stock) {
      alert(`La cantidad no puede exceder el stock disponible (${material.stock})`);
      return;
    }

    const updatedCarrito = carrito.map((item) =>
      item.materialId === materialId
        ? { ...item, cantidad: newCantidad }
        : item
    );
    setCarrito(updatedCarrito);
  };

  // Calcular total
  const calcularTotal = () => {
    return carrito.reduce((total, item) => total + (item.cantidad * item.precioUnitario), 0);
  };

  // Validar formulario completo
  const validateForm = () => {
    const newErrors = {};

    if (!obraId) {
      newErrors.obra = 'Debe seleccionar una obra';
    }

    if (carrito.length === 0) {
      newErrors.carrito = 'Debe agregar al menos un material al carrito';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Enviar salida (transacción completa)
  const handleCommit = async () => {
    // Limpiar mensajes
    setError(null);
    setSuccessMessage('');

    // Validar formulario
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      // Construir objeto SalidaCreateDto
      const salidaData = {
        obraId: parseInt(obraId),
        observaciones: observaciones.trim() || null,
        detalles: carrito.map((item) => ({
          materialId: item.materialId,
          cantidad: item.cantidad,
        })),
      };

      // Enviar al backend
      const response = await Api.post('/salidas', salidaData);
      
      setSuccessMessage('Salida registrada exitosamente');
      
      // Limpiar formulario
      setObraId('');
      setCarrito([]);
      setObservaciones('');
      setSearchTerm('');
      setSelectedMaterial(null);
      setCantidad('');
      
      // Recargar materiales para actualizar stock
      loadMateriales();

      // Llamar callback de éxito
      if (onSuccess) {
        setTimeout(() => {
          onSuccess(response.data);
        }, 1500);
      }

    } catch (err) {
      console.error('Error al registrar salida:', err);
      
      // Manejar error 400 (Stock Insuficiente)
      if (err.response?.status === 400) {
        const errorMessage = err.response?.data?.message || 
                            err.response?.data?.title ||
                            'Stock insuficiente para uno o más materiales';
        setError(`❌ ${errorMessage}`);
        
        // Si hay detalles específicos de qué materiales fallaron
        if (err.response?.data?.errors) {
          const errorDetails = Object.values(err.response.data.errors).flat().join(', ');
          setError(`❌ Stock insuficiente: ${errorDetails}`);
        }
      } else {
        setError(err.response?.data?.message || 'Error al registrar la salida');
      }
    } finally {
      setLoading(false);
    }
  };

  // Manejar cancelación
  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    }
  };

  return (
    <div className="salida-form-container">
      <div className="form-header">
        <h2>📦 Nueva Salida de Materiales</h2>
        <p className="subtitle">Asignar materiales a una obra</p>
      </div>

      {/* Mensajes */}
      {successMessage && (
        <div className="alert alert-success">
          ✓ {successMessage}
        </div>
      )}

      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      <div className="salida-form">
        {/* Sección 1: Selección de Obra */}
        <div className="form-section">
          <h3>1. Seleccionar Obra de Destino</h3>
          <div className="form-group">
            <label htmlFor="obra">
              Obra <span className="required">*</span>
            </label>
            <select
              id="obra"
              value={obraId}
              onChange={(e) => {
                setObraId(e.target.value);
                if (errors.obra) setErrors({ ...errors, obra: null });
              }}
              className={errors.obra ? 'input-error' : ''}
              disabled={loadingObras}
            >
              <option value="">-- Seleccione una obra --</option>
              {obras.map((obra) => (
                <option key={obra.id} value={obra.id}>
                  {obra.nombre} - {obra.ubicacion}
                </option>
              ))}
            </select>
            {errors.obra && <span className="error-message">{errors.obra}</span>}
          </div>
        </div>

        {/* Sección 2: Búsqueda y Selección de Materiales */}
        <div className="form-section">
          <h3>2. Buscar y Agregar Materiales</h3>
          
          <div className="material-search-container">
            <div className="search-group">
              <div className="form-group flex-1">
                <label htmlFor="search">Buscar Material</label>
                <input
                  type="text"
                  id="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Buscar por nombre o código..."
                  className={errors.material ? 'input-error' : ''}
                  disabled={loadingMateriales}
                />
                {errors.material && <span className="error-message">{errors.material}</span>}
                
                {/* Dropdown de resultados */}
                {filteredMateriales.length > 0 && (
                  <div className="search-results">
                    {filteredMateriales.map((material) => (
                      <div
                        key={material.id}
                        className="search-result-item"
                        onClick={() => handleSelectMaterial(material)}
                      >
                        <div className="material-info">
                          <strong>{material.nombre}</strong>
                          <span className="material-code">
                            {material.codigo || `#${material.id}`}
                          </span>
                        </div>
                        <div className="material-stock">
                          Stock: <strong>{material.stock}</strong>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="form-group cantidad-group">
                <label htmlFor="cantidad">Cantidad</label>
                <input
                  type="number"
                  id="cantidad"
                  value={cantidad}
                  onChange={(e) => {
                    setCantidad(e.target.value);
                    if (errors.cantidad) setErrors({ ...errors, cantidad: null });
                  }}
                  placeholder="0"
                  min="1"
                  className={errors.cantidad ? 'input-error' : ''}
                  disabled={!selectedMaterial}
                />
                {errors.cantidad && <span className="error-message">{errors.cantidad}</span>}
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                className="btn btn-success btn-add"
                disabled={!selectedMaterial || !cantidad}
              >
                ➕ Agregar
              </button>
            </div>

            {selectedMaterial && (
              <div className="selected-material-info">
                <strong>Seleccionado:</strong> {selectedMaterial.nombre} | 
                <strong> Stock disponible:</strong> {selectedMaterial.stock} | 
                <strong> Precio:</strong> ${selectedMaterial.precioUnitario.toFixed(2)}
              </div>
            )}
          </div>
        </div>

        {/* Sección 3: Carrito */}
        <div className="form-section">
          <h3>3. Carrito de Salida</h3>
          {errors.carrito && <div className="error-message mb-2">{errors.carrito}</div>}
          
          {carrito.length === 0 ? (
            <div className="empty-cart">
              🛒 No hay materiales en el carrito
            </div>
          ) : (
            <>
              <div className="cart-table-container">
                <table className="cart-table">
                  <thead>
                    <tr>
                      <th>Código</th>
                      <th>Material</th>
                      <th>Cantidad</th>
                      <th>Precio Unit.</th>
                      <th>Subtotal</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {carrito.map((item) => (
                      <tr key={item.materialId}>
                        <td>{item.materialCodigo}</td>
                        <td>{item.materialNombre}</td>
                        <td>
                          <input
                            type="number"
                            value={item.cantidad}
                            onChange={(e) => handleUpdateQuantity(item.materialId, parseInt(e.target.value) || 0)}
                            min="1"
                            max={item.stockDisponible}
                            className="quantity-input"
                          />
                          <span className="stock-info">/ {item.stockDisponible}</span>
                        </td>
                        <td>${item.precioUnitario.toFixed(2)}</td>
                        <td className="subtotal">${(item.cantidad * item.precioUnitario).toFixed(2)}</td>
                        <td>
                          <button
                            onClick={() => handleRemoveFromCart(item.materialId)}
                            className="btn-remove"
                            title="Eliminar"
                          >
                            🗑️
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colSpan="4" className="text-right"><strong>TOTAL:</strong></td>
                      <td className="total" colSpan="2">
                        <strong>${calcularTotal().toFixed(2)}</strong>
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </>
          )}
        </div>

        {/* Sección 4: Observaciones */}
        <div className="form-section">
          <div className="form-group">
            <label htmlFor="observaciones">Observaciones</label>
            <textarea
              id="observaciones"
              value={observaciones}
              onChange={(e) => setObservaciones(e.target.value)}
              placeholder="Notas adicionales sobre esta salida..."
              rows="3"
            />
          </div>
        </div>

        {/* Botones de acción */}
        <div className="form-actions">
          <button
            type="button"
            onClick={handleCommit}
            className="btn btn-primary btn-large"
            disabled={loading || carrito.length === 0}
          >
            {loading ? '⏳ Procesando...' : '✓ Registrar Salida'}
          </button>
          {onCancel && (
            <button
              type="button"
              onClick={handleCancel}
              className="btn btn-secondary"
              disabled={loading}
            >
              Cancelar
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default SalidaForm;
