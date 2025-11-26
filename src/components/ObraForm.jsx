import { useState, useEffect } from 'react';
import Api from '../services/Api';
import './ObraForm.css';

const ObraForm = ({ obra = null, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    nombre: '',
    cliente: '',
    descripcion: '',
    ubicacion: '',
    distrito: '',
    provincia: '',
    departamento: '',
    telefonoResponsable: '',
    emailResponsable: '',
    fechaInicio: '',
    fechaFinEstimada: '',
    presupuestoTotal: '',
    presupuestoMateriales: '',
    estado: 'En Planificación',
    responsable: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (obra) {
      setFormData({
        nombre: obra.nombre || '',
        cliente: obra.cliente || '',
        descripcion: obra.descripcion || '',
        ubicacion: obra.ubicacion || '',
        distrito: obra.distrito || '',
        provincia: obra.provincia || '',
        departamento: obra.departamento || '',
        telefonoResponsable: obra.telefonoResponsable || '',
        emailResponsable: obra.emailResponsable || '',
        fechaInicio: obra.fechaInicio ? new Date(obra.fechaInicio).toISOString().split('T')[0] : '',
        fechaFinEstimada: obra.fechaFinEstimada ? new Date(obra.fechaFinEstimada).toISOString().split('T')[0] : '',
        presupuestoTotal: obra.presupuestoTotal || '',
        presupuestoMateriales: obra.presupuestoMateriales || '',
        estado: obra.estado || 'En Planificación',
        responsable: obra.responsable || '',
      });
    }
  }, [obra]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: null,
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.nombre.trim()) {
      newErrors.nombre = 'El nombre es requerido';
    }

    if (!formData.ubicacion.trim()) {
      newErrors.ubicacion = 'La ubicación es requerida';
    }

    if (!formData.fechaInicio) {
      newErrors.fechaInicio = 'La fecha de inicio es requerida';
    }

    if (formData.emailResponsable && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.emailResponsable)) {
      newErrors.emailResponsable = 'Email inválido';
    }

    if (formData.presupuestoTotal && parseFloat(formData.presupuestoTotal) <= 0) {
      newErrors.presupuestoTotal = 'El presupuesto debe ser mayor a 0';
    }

    if (formData.presupuestoMateriales && formData.presupuestoTotal) {
      if (parseFloat(formData.presupuestoMateriales) > parseFloat(formData.presupuestoTotal)) {
        newErrors.presupuestoMateriales = 'No puede ser mayor al presupuesto total';
      }
    }

    if (formData.fechaFinEstimada && formData.fechaInicio) {
      if (new Date(formData.fechaFinEstimada) < new Date(formData.fechaInicio)) {
        newErrors.fechaFinEstimada = 'La fecha fin debe ser posterior a la fecha inicio';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    setError(null);
    setSuccessMessage('');

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const dataToSend = {
        ...formData,
        presupuestoTotal: formData.presupuestoTotal ? parseFloat(formData.presupuestoTotal) : null,
        presupuestoMateriales: formData.presupuestoMateriales ? parseFloat(formData.presupuestoMateriales) : null,
      };

      let response;
      
      if (obra && obra.id) {
        response = await Api.put(`/obras/${obra.id}`, dataToSend);
        setSuccessMessage('Obra actualizada exitosamente');
      } else {
        response = await Api.post('/obras', dataToSend);
        setSuccessMessage('Obra creada exitosamente');
        
        setFormData({
          nombre: '',
          cliente: '',
          descripcion: '',
          ubicacion: '',
          distrito: '',
          provincia: '',
          departamento: '',
          telefonoResponsable: '',
          emailResponsable: '',
          fechaInicio: '',
          fechaFinEstimada: '',
          presupuestoTotal: '',
          presupuestoMateriales: '',
          estado: 'En Planificación',
          responsable: '',
        });
      }

      if (onSuccess) {
        setTimeout(() => {
          onSuccess(response.data);
        }, 1500);
      }

    } catch (err) {
      const errorMessage = err.response?.data?.message || 
                          err.response?.data?.title ||
                          'Error al guardar la obra';
      setError(errorMessage);
      
      if (err.response?.data?.errors) {
        const backendErrors = {};
        Object.keys(err.response.data.errors).forEach(key => {
          const fieldName = key.charAt(0).toLowerCase() + key.slice(1);
          backendErrors[fieldName] = err.response.data.errors[key][0];
        });
        setErrors(backendErrors);
      }
      
      console.error('Error saving obra:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    }
  };

  return (
    <div className="obra-form-container">
      <div className="form-header">
        <h2>{obra ? 'Editar Obra' : 'Nueva Obra'}</h2>
      </div>

      {successMessage && (
        <div className="alert alert-success">
          {successMessage}
        </div>
      )}

      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="obra-form">
        <div className="form-grid">
          {/* Nombre */}
          <div className="form-group">
            <label htmlFor="nombre">
              Nombre de la Obra <span className="required">*</span>
            </label>
            <input
              type="text"
              id="nombre"
              name="nombre"
              value={formData.nombre}
              onChange={handleChange}
              className={errors.nombre ? 'input-error' : ''}
              placeholder="Ej: Construcción Edificio Central"
              required
            />
            {errors.nombre && <span className="error-message">{errors.nombre}</span>}
          </div>

          {/* Cliente */}
          <div className="form-group">
            <label htmlFor="cliente">Cliente</label>
            <input
              type="text"
              id="cliente"
              name="cliente"
              value={formData.cliente}
              onChange={handleChange}
              className={errors.cliente ? 'input-error' : ''}
              placeholder="Nombre del cliente"
            />
            {errors.cliente && <span className="error-message">{errors.cliente}</span>}
          </div>

          {/* Ubicación */}
          <div className="form-group full-width">
            <label htmlFor="ubicacion">
              Dirección/Ubicación <span className="required">*</span>
            </label>
            <input
              type="text"
              id="ubicacion"
              name="ubicacion"
              value={formData.ubicacion}
              onChange={handleChange}
              className={errors.ubicacion ? 'input-error' : ''}
              placeholder="Ej: Av. Principal 123"
              required
            />
            {errors.ubicacion && <span className="error-message">{errors.ubicacion}</span>}
          </div>

          {/* Distrito */}
          <div className="form-group">
            <label htmlFor="distrito">Distrito</label>
            <input
              type="text"
              id="distrito"
              name="distrito"
              value={formData.distrito}
              onChange={handleChange}
              placeholder="Ej: San Isidro"
            />
          </div>

          {/* Provincia */}
          <div className="form-group">
            <label htmlFor="provincia">Provincia</label>
            <input
              type="text"
              id="provincia"
              name="provincia"
              value={formData.provincia}
              onChange={handleChange}
              placeholder="Ej: Lima"
            />
          </div>

          {/* Departamento */}
          <div className="form-group">
            <label htmlFor="departamento">Departamento</label>
            <input
              type="text"
              id="departamento"
              name="departamento"
              value={formData.departamento}
              onChange={handleChange}
              placeholder="Ej: Lima"
            />
          </div>

          {/* Responsable */}
          <div className="form-group">
            <label htmlFor="responsable">Responsable</label>
            <input
              type="text"
              id="responsable"
              name="responsable"
              value={formData.responsable}
              onChange={handleChange}
              placeholder="Nombre del responsable"
            />
          </div>

          {/* Teléfono Responsable */}
          <div className="form-group">
            <label htmlFor="telefonoResponsable">Teléfono</label>
            <input
              type="tel"
              id="telefonoResponsable"
              name="telefonoResponsable"
              value={formData.telefonoResponsable}
              onChange={handleChange}
              placeholder="999 999 999"
            />
          </div>

          {/* Email Responsable */}
          <div className="form-group">
            <label htmlFor="emailResponsable">Email</label>
            <input
              type="email"
              id="emailResponsable"
              name="emailResponsable"
              value={formData.emailResponsable}
              onChange={handleChange}
              className={errors.emailResponsable ? 'input-error' : ''}
              placeholder="correo@ejemplo.com"
            />
            {errors.emailResponsable && <span className="error-message">{errors.emailResponsable}</span>}
          </div>

          {/* Fecha Inicio */}
          <div className="form-group">
            <label htmlFor="fechaInicio">
              Fecha de Inicio <span className="required">*</span>
            </label>
            <input
              type="date"
              id="fechaInicio"
              name="fechaInicio"
              value={formData.fechaInicio}
              onChange={handleChange}
              className={errors.fechaInicio ? 'input-error' : ''}
              required
            />
            {errors.fechaInicio && <span className="error-message">{errors.fechaInicio}</span>}
          </div>

          {/* Fecha Fin Estimada */}
          <div className="form-group">
            <label htmlFor="fechaFinEstimada">Fecha Fin Estimada</label>
            <input
              type="date"
              id="fechaFinEstimada"
              name="fechaFinEstimada"
              value={formData.fechaFinEstimada}
              onChange={handleChange}
              className={errors.fechaFinEstimada ? 'input-error' : ''}
            />
            {errors.fechaFinEstimada && <span className="error-message">{errors.fechaFinEstimada}</span>}
          </div>

          {/* Presupuesto Total */}
          <div className="form-group">
            <label htmlFor="presupuestoTotal">Presupuesto Total (S/)</label>
            <input
              type="number"
              id="presupuestoTotal"
              name="presupuestoTotal"
              value={formData.presupuestoTotal}
              onChange={handleChange}
              className={errors.presupuestoTotal ? 'input-error' : ''}
              placeholder="0.00"
              step="0.01"
              min="0"
            />
            {errors.presupuestoTotal && <span className="error-message">{errors.presupuestoTotal}</span>}
          </div>

          {/* Presupuesto Materiales */}
          <div className="form-group">
            <label htmlFor="presupuestoMateriales">Presupuesto Materiales (S/)</label>
            <input
              type="number"
              id="presupuestoMateriales"
              name="presupuestoMateriales"
              value={formData.presupuestoMateriales}
              onChange={handleChange}
              className={errors.presupuestoMateriales ? 'input-error' : ''}
              placeholder="0.00"
              step="0.01"
              min="0"
            />
            {errors.presupuestoMateriales && <span className="error-message">{errors.presupuestoMateriales}</span>}
          </div>

          {/* Estado */}
          <div className="form-group">
            <label htmlFor="estado">
              Estado <span className="required">*</span>
            </label>
            <select
              id="estado"
              name="estado"
              value={formData.estado}
              onChange={handleChange}
              className={errors.estado ? 'input-error' : ''}
              required
            >
              <option value="En Planificación">En Planificación</option>
              <option value="En Ejecución">En Ejecución</option>
              <option value="Suspendida">Suspendida</option>
              <option value="Finalizada">Finalizada</option>
              <option value="Cancelada">Cancelada</option>
            </select>
            {errors.estado && <span className="error-message">{errors.estado}</span>}
          </div>
        </div>

        {/* Descripción */}
        <div className="form-group full-width">
          <label htmlFor="descripcion">Descripción</label>
          <textarea
            id="descripcion"
            name="descripcion"
            value={formData.descripcion}
            onChange={handleChange}
            className={errors.descripcion ? 'input-error' : ''}
            placeholder="Descripción detallada de la obra..."
            rows="4"
          />
          {errors.descripcion && <span className="error-message">{errors.descripcion}</span>}
        </div>

        {/* Botones */}
        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Guardando...' : (obra ? 'Actualizar Obra' : 'Crear Obra')}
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

export default ObraForm;
