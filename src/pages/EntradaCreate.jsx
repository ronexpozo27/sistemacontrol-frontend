import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './EntradaCreate.css';
import Api from '../services/Api';
import EntradaDetalleTable from '../components/EntradaDetalleTable';

const EntradaCreate = () => {
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    proveedorId: '',
    numeroDocumento: '',
    tipoDocumento: 'Factura',
    fecha: new Date().toISOString().split('T')[0],
    observaciones: ''
  });

  const [detalles, setDetalles] = useState([]);
  const [proveedores, setProveedores] = useState([]);
  const [materiales, setMateriales] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    fetchProveedores();
    fetchMateriales();
  }, []);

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

  const fetchMateriales = async () => {
    try {
      const response = await Api.get('/materiales', {
        params: { pageSize: 1000 }
      });
      setMateriales(response.data.data || response.data);
    } catch (error) {
      console.error('Error al cargar materiales:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleDetalleAdd = () => {
    setDetalles(prev => [...prev, {
      materialId: '',
      materialNombre: '',
      materialUnidad: '',
      cantidad: 0,
      precioUnitario: 0,
      subtotal: 0
    }]);
  };

  const handleDetalleChange = (index, changes) => {
    setDetalles(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], ...changes };
      return updated;
    });
  };

  const handleDetalleRemove = (index) => {
    setDetalles(prev => prev.filter((_, i) => i !== index));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.proveedorId) {
      newErrors.proveedorId = 'Selecciona un proveedor';
    }

    if (!formData.numeroDocumento.trim()) {
      newErrors.numeroDocumento = 'Ingresa el número de documento';
    }

    if (!formData.fecha) {
      newErrors.fecha = 'Selecciona una fecha';
    }

    if (detalles.length === 0) {
      newErrors.detalles = 'Agrega al menos un material';
    } else {
      const invalidDetalles = detalles.some(d => 
        !d.materialId || d.cantidad <= 0 || d.precioUnitario <= 0
      );
      if (invalidDetalles) {
        newErrors.detalles = 'Todos los materiales deben tener cantidad y precio válidos';
      }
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
      const payload = {
        proveedorId: parseInt(formData.proveedorId),
        numeroDocumento: formData.numeroDocumento,
        tipoDocumento: formData.tipoDocumento,
        fecha: formData.fecha,
        observaciones: formData.observaciones,
        detalles: detalles.map(d => ({
          materialId: d.materialId,
          cantidad: d.cantidad,
          precioUnitario: d.precioUnitario
        }))
      };

      console.log('Enviando entrada:', payload);

      await Api.post('/entradas', payload);
      
      alert('Entrada registrada exitosamente');
      navigate('/entradas');
      
    } catch (error) {
      console.error('Error al guardar entrada:', error);
      
      if (error.response?.data?.message) {
        setSubmitError(error.response.data.message);
      } else if (error.response?.data?.errors) {
        const backendErrors = {};
        for (const field in error.response.data.errors) {
          backendErrors[field.toLowerCase()] = error.response.data.errors[field].join(', ');
        }
        setErrors(backendErrors);
      } else {
        setSubmitError('Error al registrar la entrada. Intenta nuevamente.');
      }
    } finally {
      setLoading(false);
    }
  };

  const total = detalles.reduce((sum, d) => sum + (d.subtotal || 0), 0);

  return (
    <div className="entrada-create-container">
      <div className="page-header">
        <div>
          <h1>Nueva Entrada de Materiales</h1>
          <p className="subtitle">Registra la compra de materiales</p>
        </div>
        <button 
          type="button" 
          className="btn btn-secondary" 
          onClick={() => navigate('/entradas')}
        >
          ← Volver
        </button>
      </div>

      {submitError && (
        <div className="alert alert-error">
          ⚠️ {submitError}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-card">
          <h3 className="card-title">Información General</h3>
          
          <div className="form-grid">
            <div className="form-group">
              <label>Proveedor <span className="required">*</span></label>
              <select
                name="proveedorId"
                value={formData.proveedorId}
                onChange={handleInputChange}
                className={errors.proveedorId ? 'error' : ''}
                disabled={loading}
                required
              >
                <option value="">Seleccionar proveedor...</option>
                {proveedores.map(prov => (
                  <option key={prov.id} value={prov.id}>
                    {prov.razonSocial} - {prov.ruc}
                  </option>
                ))}
              </select>
              {errors.proveedorId && <span className="error-message">{errors.proveedorId}</span>}
            </div>

            <div className="form-group">
              <label>Tipo de Documento <span className="required">*</span></label>
              <select
                name="tipoDocumento"
                value={formData.tipoDocumento}
                onChange={handleInputChange}
                disabled={loading}
                required
              >
                <option value="Factura">Factura</option>
                <option value="Boleta">Boleta</option>
                <option value="Guia">Guía de Remisión</option>
              </select>
            </div>

            <div className="form-group">
              <label>Número de Documento <span className="required">*</span></label>
              <input
                type="text"
                name="numeroDocumento"
                value={formData.numeroDocumento}
                onChange={handleInputChange}
                placeholder="F001-00001234"
                className={errors.numeroDocumento ? 'error' : ''}
                disabled={loading}
                required
              />
              {errors.numeroDocumento && <span className="error-message">{errors.numeroDocumento}</span>}
            </div>

            <div className="form-group">
              <label>Fecha <span className="required">*</span></label>
              <input
                type="date"
                name="fecha"
                value={formData.fecha}
                onChange={handleInputChange}
                className={errors.fecha ? 'error' : ''}
                disabled={loading}
                required
              />
              {errors.fecha && <span className="error-message">{errors.fecha}</span>}
            </div>

            <div className="form-group full-width">
              <label>Observaciones</label>
              <textarea
                name="observaciones"
                value={formData.observaciones}
                onChange={handleInputChange}
                placeholder="Comentarios adicionales..."
                rows="3"
                disabled={loading}
              />
            </div>
          </div>
        </div>

        {errors.detalles && (
          <div className="alert alert-error">
            ⚠️ {errors.detalles}
          </div>
        )}

        <EntradaDetalleTable
          detalles={detalles}
          materiales={materiales}
          onDetalleAdd={handleDetalleAdd}
          onDetalleChange={handleDetalleChange}
          onDetalleRemove={handleDetalleRemove}
        />

        <div className="form-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/entradas')}
            disabled={loading}
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading || detalles.length === 0}
          >
            {loading ? 'Guardando...' : `Guardar Entrada (S/ ${total.toFixed(2)})`}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EntradaCreate;
