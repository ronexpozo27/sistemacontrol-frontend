import { useState, useEffect } from 'react';
import './ProveedorForm.css';
import Api from '../services/Api';

const ProveedorForm = ({ proveedor, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    ruc: '',
    razonSocial: '',
    nombreComercial: '',
    contacto: '',
    telefono: '',
    email: '',
    direccion: '',
    banco: '',
    numeroCuenta: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (proveedor) {
      setFormData({
        ruc: proveedor.ruc || '',
        razonSocial: proveedor.razonSocial || '',
        nombreComercial: proveedor.nombreComercial || '',
        contacto: proveedor.contacto || '',
        telefono: proveedor.telefono || '',
        email: proveedor.email || '',
        direccion: proveedor.direccion || '',
        banco: proveedor.banco || '',
        numeroCuenta: proveedor.numeroCuenta || ''
      });
    }
  }, [proveedor]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Limpiar error del campo al escribir
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
    setSubmitError('');
  };

  const validateForm = () => {
    const newErrors = {};

    // Validar RUC (11 dígitos)
    if (!formData.ruc.trim()) {
      newErrors.ruc = 'El RUC es requerido';
    } else if (!/^\d{11}$/.test(formData.ruc)) {
      newErrors.ruc = 'El RUC debe tener exactamente 11 dígitos';
    }

    // Validar Razón Social
    if (!formData.razonSocial.trim()) {
      newErrors.razonSocial = 'La razón social es requerida';
    } else if (formData.razonSocial.trim().length < 3) {
      newErrors.razonSocial = 'La razón social debe tener al menos 3 caracteres';
    }

    // Validar Email
    if (!formData.email.trim()) {
      newErrors.email = 'El email es requerido';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Email inválido';
    }

    // Validar Teléfono (opcional pero si se ingresa, debe ser válido)
    if (formData.telefono && !/^\d{7,15}$/.test(formData.telefono.replace(/\s/g, ''))) {
      newErrors.telefono = 'Teléfono inválido (7-15 dígitos)';
    }

    // Validar Contacto
    if (!formData.contacto.trim()) {
      newErrors.contacto = 'El contacto es requerido';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      if (proveedor) {
        // Editar proveedor existente
        await Api.put(`/proveedores/${proveedor.id}`, {
          id: proveedor.id,
          ...formData
        });
      } else {
        // Crear nuevo proveedor
        await Api.post('/proveedores', formData);
      }

      onSuccess();
    } catch (err) {
      console.error('Error al guardar proveedor:', err);
      
      if (err.response?.data?.message) {
        setSubmitError(err.response.data.message);
      } else if (err.response?.data?.errors) {
        const backendErrors = {};
        for (const field in err.response.data.errors) {
          backendErrors[field.toLowerCase()] = err.response.data.errors[field].join(', ');
        }
        setErrors(backendErrors);
      } else {
        setSubmitError('Error al guardar el proveedor. Intenta nuevamente.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="proveedor-form-overlay">
      <div className="proveedor-form-modal">
        <div className="form-header">
          <h2>{proveedor ? 'Editar Proveedor' : 'Nuevo Proveedor'}</h2>
          <button className="close-btn" onClick={onCancel} disabled={loading}>
            ✕
          </button>
        </div>

        {submitError && (
          <div className="alert alert-error">
            {submitError}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>RUC <span className="required">*</span></label>
              <input
                type="text"
                name="ruc"
                value={formData.ruc}
                onChange={handleChange}
                disabled={loading}
                placeholder="12345678901"
                maxLength="11"
                className={errors.ruc ? 'error' : ''}
              />
              {errors.ruc && <span className="error-message">{errors.ruc}</span>}
            </div>

            <div className="form-group">
              <label>Razón Social <span className="required">*</span></label>
              <input
                type="text"
                name="razonSocial"
                value={formData.razonSocial}
                onChange={handleChange}
                disabled={loading}
                placeholder="Empresa S.A.C."
                className={errors.razonSocial ? 'error' : ''}
              />
              {errors.razonSocial && <span className="error-message">{errors.razonSocial}</span>}
            </div>

            <div className="form-group">
              <label>Nombre Comercial</label>
              <input
                type="text"
                name="nombreComercial"
                value={formData.nombreComercial}
                onChange={handleChange}
                disabled={loading}
                placeholder="Nombre comercial"
              />
            </div>

            <div className="form-group">
              <label>Contacto <span className="required">*</span></label>
              <input
                type="text"
                name="contacto"
                value={formData.contacto}
                onChange={handleChange}
                disabled={loading}
                placeholder="Nombre del contacto"
                className={errors.contacto ? 'error' : ''}
              />
              {errors.contacto && <span className="error-message">{errors.contacto}</span>}
            </div>

            <div className="form-group">
              <label>Teléfono</label>
              <input
                type="text"
                name="telefono"
                value={formData.telefono}
                onChange={handleChange}
                disabled={loading}
                placeholder="987654321"
                className={errors.telefono ? 'error' : ''}
              />
              {errors.telefono && <span className="error-message">{errors.telefono}</span>}
            </div>

            <div className="form-group">
              <label>Email <span className="required">*</span></label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                disabled={loading}
                placeholder="contacto@empresa.com"
                className={errors.email ? 'error' : ''}
              />
              {errors.email && <span className="error-message">{errors.email}</span>}
            </div>

            <div className="form-group full-width">
              <label>Dirección</label>
              <input
                type="text"
                name="direccion"
                value={formData.direccion}
                onChange={handleChange}
                disabled={loading}
                placeholder="Av. Principal 123"
              />
            </div>

            <div className="form-group">
              <label>Banco</label>
              <input
                type="text"
                name="banco"
                value={formData.banco}
                onChange={handleChange}
                disabled={loading}
                placeholder="Banco XYZ"
              />
            </div>

            <div className="form-group">
              <label>Número de Cuenta</label>
              <input
                type="text"
                name="numeroCuenta"
                value={formData.numeroCuenta}
                onChange={handleChange}
                disabled={loading}
                placeholder="1234567890"
              />
            </div>
          </div>

          <div className="form-actions">
            <button 
              type="button" 
              className="btn btn-secondary" 
              onClick={onCancel}
              disabled={loading}
            >
              Cancelar
            </button>
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? 'Guardando...' : (proveedor ? 'Actualizar' : 'Crear')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProveedorForm;
