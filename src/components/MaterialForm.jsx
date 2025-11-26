import { useState, useEffect } from 'react';
import Api from '../services/Api';
import './MaterialForm.css';

const MaterialForm = ({ material = null, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    codigo: '',
    nombre: '',
    descripcion: '',
    categoria: 'Cemento',
    unidadMedida: '',
    precioUnitario: '',
    stock: '',
    stockMinimo: '',
    stockMaximo: '',
    ubicacion: '',
    codigoBarras: '',
    marca: '',
    proveedor: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');

  // Cargar datos del material si estamos editando
  useEffect(() => {
    if (material) {
      setFormData({
        codigo: material.codigo || '',
        nombre: material.nombre || '',
        descripcion: material.descripcion || '',
        categoria: material.categoria || 'Cemento',
        unidadMedida: material.unidadMedida || '',
        precioUnitario: material.precioUnitario || '',
        stock: material.stock || '',
        stockMinimo: material.stockMinimo || '',
        stockMaximo: material.stockMaximo || '',
        ubicacion: material.ubicacion || '',
        codigoBarras: material.codigoBarras || '',
        marca: material.marca || '',
        proveedor: material.proveedor || '',
      });
    }
  }, [material]);

  // Manejar cambios en los inputs
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Limpiar error del campo cuando el usuario empiece a escribir
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: null,
      }));
    }
  };

  // Validar formulario
  const validateForm = () => {
    const newErrors = {};

    if (!formData.nombre.trim()) {
      newErrors.nombre = 'El nombre es requerido';
    }

    if (!formData.unidadMedida.trim()) {
      newErrors.unidadMedida = 'La unidad de medida es requerida';
    }

    if (!formData.precioUnitario || parseFloat(formData.precioUnitario) <= 0) {
      newErrors.precioUnitario = 'El precio unitario debe ser mayor a 0';
    }

    if (!formData.stock || parseInt(formData.stock) < 0) {
      newErrors.stock = 'El stock debe ser mayor o igual a 0';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Manejar envío del formulario
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Limpiar mensajes previos
    setError(null);
    setSuccessMessage('');

    // Validar formulario
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      // Preparar datos para enviar
      const dataToSend = {
        ...formData,
        precioUnitario: parseFloat(formData.precioUnitario),
        stock: parseInt(formData.stock),
        stockMinimo: formData.stockMinimo ? parseInt(formData.stockMinimo) : null,
        stockMaximo: formData.stockMaximo ? parseInt(formData.stockMaximo) : null,
      };

      let response;
      
      if (material && material.id) {
        // Editar material existente
        response = await Api.put(`/materiales/${material.id}`, dataToSend);
        setSuccessMessage('Material actualizado exitosamente');
      } else {
        // Crear nuevo material
        response = await Api.post('/materiales', dataToSend);
        setSuccessMessage('Material creado exitosamente');
        
        // Limpiar formulario después de crear
        setFormData({
          codigo: '',
          nombre: '',
          descripcion: '',
          categoria: 'Cemento',
          unidadMedida: '',
          precioUnitario: '',
          stock: '',
          stockMinimo: '',
          stockMaximo: '',
          ubicacion: '',
          codigoBarras: '',
          marca: '',
          proveedor: '',
        });
      }

      // Llamar callback de éxito si existe
      if (onSuccess) {
        setTimeout(() => {
          onSuccess(response.data);
        }, 1500);
      }

    } catch (err) {
      const errorMessage = err.response?.data?.message || 
                          err.response?.data?.title ||
                          'Error al guardar el material';
      setError(errorMessage);
      
      // Si hay errores de validación del backend
      if (err.response?.data?.errors) {
        const backendErrors = {};
        Object.keys(err.response.data.errors).forEach(key => {
          const fieldName = key.charAt(0).toLowerCase() + key.slice(1);
          backendErrors[fieldName] = err.response.data.errors[key][0];
        });
        setErrors(backendErrors);
      }
      
      console.error('Error saving material:', err);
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
    <div className="material-form-container">
      <div className="form-header">
        <h2>{material ? 'Editar Material' : 'Nuevo Material'}</h2>
      </div>

      {/* Mensaje de éxito */}
      {successMessage && (
        <div className="alert alert-success">
          {successMessage}
        </div>
      )}

      {/* Mensaje de error general */}
      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="material-form">
        <div className="form-grid">
          {/* Código */}
          <div className="form-group">
            <label htmlFor="codigo">Código</label>
            <input
              type="text"
              id="codigo"
              name="codigo"
              value={formData.codigo}
              onChange={handleChange}
              className={errors.codigo ? 'input-error' : ''}
              placeholder="Ej: MAT-001"
            />
            {errors.codigo && <span className="error-message">{errors.codigo}</span>}
          </div>

          {/* Nombre */}
          <div className="form-group">
            <label htmlFor="nombre">
              Nombre <span className="required">*</span>
            </label>
            <input
              type="text"
              id="nombre"
              name="nombre"
              value={formData.nombre}
              onChange={handleChange}
              className={errors.nombre ? 'input-error' : ''}
              placeholder="Ej: Cemento Portland"
              required
            />
            {errors.nombre && <span className="error-message">{errors.nombre}</span>}
          </div>

          {/* Categoría */}
          <div className="form-group">
            <label htmlFor="categoria">
              Categoría <span className="required">*</span>
            </label>
            <select
              id="categoria"
              name="categoria"
              value={formData.categoria}
              onChange={handleChange}
              className={errors.categoria ? 'input-error' : ''}
              required
            >
              <option value="Cemento">Cemento</option>
              <option value="Fierro">Fierro</option>
              <option value="Herramientas">Herramientas</option>
              <option value="Madera">Madera</option>
              <option value="Pintura">Pintura</option>
              <option value="Electricidad">Electricidad</option>
              <option value="Plomería">Plomería</option>
              <option value="Otros">Otros</option>
            </select>
            {errors.categoria && <span className="error-message">{errors.categoria}</span>}
          </div>

          {/* Unidad de Medida */}
          <div className="form-group">
            <label htmlFor="unidadMedida">
              Unidad de Medida <span className="required">*</span>
            </label>
            <input
              type="text"
              id="unidadMedida"
              name="unidadMedida"
              value={formData.unidadMedida}
              onChange={handleChange}
              className={errors.unidadMedida ? 'input-error' : ''}
              placeholder="Ej: kg, m, unidad"
              required
            />
            {errors.unidadMedida && <span className="error-message">{errors.unidadMedida}</span>}
          </div>

          {/* Precio Unitario */}
          <div className="form-group">
            <label htmlFor="precioUnitario">
              Precio Unitario <span className="required">*</span>
            </label>
            <input
              type="number"
              id="precioUnitario"
              name="precioUnitario"
              value={formData.precioUnitario}
              onChange={handleChange}
              className={errors.precioUnitario ? 'input-error' : ''}
              placeholder="0.00"
              step="0.01"
              min="0"
              required
            />
            {errors.precioUnitario && <span className="error-message">{errors.precioUnitario}</span>}
          </div>

          {/* Stock */}
          <div className="form-group">
            <label htmlFor="stock">
              Stock <span className="required">*</span>
            </label>
            <input
              type="number"
              id="stock"
              name="stock"
              value={formData.stock}
              onChange={handleChange}
              className={errors.stock ? 'input-error' : ''}
              placeholder="0"
              min="0"
              required
            />
            {errors.stock && <span className="error-message">{errors.stock}</span>}
          </div>

          {/* Stock Mínimo */}
          <div className="form-group">
            <label htmlFor="stockMinimo">Stock Mínimo</label>
            <input
              type="number"
              id="stockMinimo"
              name="stockMinimo"
              value={formData.stockMinimo}
              onChange={handleChange}
              className={errors.stockMinimo ? 'input-error' : ''}
              placeholder="0"
              min="0"
            />
            {errors.stockMinimo && <span className="error-message">{errors.stockMinimo}</span>}
          </div>

          {/* Stock Máximo */}
          <div className="form-group">
            <label htmlFor="stockMaximo">Stock Máximo</label>
            <input
              type="number"
              id="stockMaximo"
              name="stockMaximo"
              value={formData.stockMaximo}
              onChange={handleChange}
              className={errors.stockMaximo ? 'input-error' : ''}
              placeholder="0"
              min="0"
            />
            {errors.stockMaximo && <span className="error-message">{errors.stockMaximo}</span>}
          </div>

          {/* Ubicación */}
          <div className="form-group">
            <label htmlFor="ubicacion">Ubicación</label>
            <input
              type="text"
              id="ubicacion"
              name="ubicacion"
              value={formData.ubicacion}
              onChange={handleChange}
              className={errors.ubicacion ? 'input-error' : ''}
              placeholder="Ej: Almacén A - Estante 3"
            />
            {errors.ubicacion && <span className="error-message">{errors.ubicacion}</span>}
          </div>

          {/* Código de Barras */}
          <div className="form-group">
            <label htmlFor="codigoBarras">Código de Barras</label>
            <input
              type="text"
              id="codigoBarras"
              name="codigoBarras"
              value={formData.codigoBarras}
              onChange={handleChange}
              className={errors.codigoBarras ? 'input-error' : ''}
              placeholder="Ej: 7501234567890"
            />
            {errors.codigoBarras && <span className="error-message">{errors.codigoBarras}</span>}
          </div>

          {/* Marca */}
          <div className="form-group">
            <label htmlFor="marca">Marca</label>
            <input
              type="text"
              id="marca"
              name="marca"
              value={formData.marca}
              onChange={handleChange}
              className={errors.marca ? 'input-error' : ''}
              placeholder="Ej: Sol"
            />
            {errors.marca && <span className="error-message">{errors.marca}</span>}
          </div>

          {/* Proveedor */}
          <div className="form-group">
            <label htmlFor="proveedor">Proveedor</label>
            <input
              type="text"
              id="proveedor"
              name="proveedor"
              value={formData.proveedor}
              onChange={handleChange}
              className={errors.proveedor ? 'input-error' : ''}
              placeholder="Ej: Distribuidora XYZ"
            />
            {errors.proveedor && <span className="error-message">{errors.proveedor}</span>}
          </div>
        </div>

        {/* Descripción (campo completo) */}
        <div className="form-group full-width">
          <label htmlFor="descripcion">Descripción</label>
          <textarea
            id="descripcion"
            name="descripcion"
            value={formData.descripcion}
            onChange={handleChange}
            className={errors.descripcion ? 'input-error' : ''}
            placeholder="Descripción detallada del material..."
            rows="4"
          />
          {errors.descripcion && <span className="error-message">{errors.descripcion}</span>}
        </div>

        {/* Botones */}
        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Guardando...' : (material ? 'Actualizar' : 'Crear')}
          </button>
          {onCancel && (
            <button type="button" onClick={handleCancel} className="btn btn-secondary" disabled={loading}>
              Cancelar
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default MaterialForm;
