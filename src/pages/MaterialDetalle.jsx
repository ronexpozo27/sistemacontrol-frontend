import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';
import Api from '../services/Api';
import './MaterialDetalle.css';

const MaterialDetalle = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [material, setMaterial] = useState(null);
  const [movimientos, setMovimientos] = useState([]);
  const [historialPrecios, setHistorialPrecios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchMaterialDetalle();
  }, [id]);

  const fetchMaterialDetalle = async () => {
    setLoading(true);
    setError(null);

    try {
      // Obtener detalles del material
      const materialResponse = await Api.get(`/materiales/${id}`);
      setMaterial(materialResponse.data);

      // Obtener movimientos (últimos 30 días)
      try {
        const movimientosResponse = await Api.get(`/materiales/${id}/movimientos`, {
          params: { dias: 30 }
        });
        setMovimientos(movimientosResponse.data || []);
      } catch (err) {
        console.log('Endpoint de movimientos no disponible, usando datos de ejemplo');
        setMovimientos(generarDatosEjemploMovimientos());
      }

      // Obtener historial de precios
      try {
        const preciosResponse = await Api.get(`/materiales/${id}/historial-precios`);
        setHistorialPrecios(preciosResponse.data || []);
      } catch (err) {
        console.log('Endpoint de historial no disponible, usando datos de ejemplo');
        setHistorialPrecios(generarDatosEjemploPrecios());
      }

    } catch (err) {
      setError(err.response?.data?.message || 'Error al cargar el material');
      console.error('Error fetching material:', err);
    } finally {
      setLoading(false);
    }
  };

  const generarDatosEjemploMovimientos = () => {
    const datos = [];
    const hoy = new Date();
    for (let i = 29; i >= 0; i--) {
      const fecha = new Date(hoy);
      fecha.setDate(fecha.getDate() - i);
      datos.push({
        fecha: fecha.toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit' }),
        entradas: Math.floor(Math.random() * 50),
        salidas: Math.floor(Math.random() * 40)
      });
    }
    return datos;
  };

  const generarDatosEjemploPrecios = () => {
    return [
      { fecha: '2024-06', precio: 25.50 },
      { fecha: '2024-07', precio: 26.00 },
      { fecha: '2024-08', precio: 25.80 },
      { fecha: '2024-09', precio: 27.20 },
      { fecha: '2024-10', precio: 28.00 },
      { fecha: '2024-11', precio: 28.50 }
    ];
  };

  const getNivelStock = () => {
    if (!material) return { nivel: 'N/A', class: 'stock-normal' };
    
    const stock = material.stock || 0;
    const stockMinimo = material.stockMinimo || 0;
    const stockMaximo = material.stockMaximo || 0;

    if (stock === 0) return { nivel: 'Sin Stock', class: 'stock-empty' };
    if (stock <= stockMinimo) return { nivel: 'Crítico', class: 'stock-critical' };
    if (stock <= stockMinimo * 1.5) return { nivel: 'Bajo', class: 'stock-low' };
    if (stockMaximo > 0 && stock >= stockMaximo) return { nivel: 'Exceso', class: 'stock-excess' };
    return { nivel: 'Normal', class: 'stock-normal' };
  };

  const handleImprimirEtiqueta = () => {
    if (!material) return;

    // Crear ventana de impresión con etiqueta
    const ventana = window.open('', '_blank', 'width=400,height=300');
    ventana.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Etiqueta - ${material.nombre}</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            padding: 20px;
            text-align: center;
          }
          .etiqueta {
            border: 2px solid #000;
            padding: 20px;
            display: inline-block;
            width: 300px;
          }
          .codigo {
            font-size: 24px;
            font-weight: bold;
            margin: 10px 0;
          }
          .nombre {
            font-size: 18px;
            margin: 10px 0;
          }
          .barcode {
            font-family: 'Courier New', monospace;
            font-size: 32px;
            letter-spacing: 2px;
            margin: 20px 0;
          }
          .info {
            font-size: 12px;
            color: #666;
          }
        </style>
      </head>
      <body>
        <div class="etiqueta">
          <div class="codigo">${material.codigo || material.id}</div>
          <div class="nombre">${material.nombre}</div>
          ${material.codigoBarras ? `<div class="barcode">||||| ${material.codigoBarras} |||||</div>` : ''}
          <div class="info">Ubicación: ${material.ubicacion || 'N/A'}</div>
          <div class="info">Stock: ${material.stock || 0} ${material.unidadMedida}</div>
        </div>
      </body>
      </html>
    `);
    ventana.document.close();
    setTimeout(() => {
      ventana.print();
    }, 250);
  };

  if (loading) {
    return (
      <div className="material-detalle-container">
        <div className="loading">
          <div className="spinner"></div>
          <p>Cargando detalles del material...</p>
        </div>
      </div>
    );
  }

  if (error || !material) {
    return (
      <div className="material-detalle-container">
        <div className="error-container">
          <h2>❌ Error</h2>
          <p>{error || 'Material no encontrado'}</p>
          <button className="btn btn-primary" onClick={() => navigate('/materiales')}>
            ← Volver a Materiales
          </button>
        </div>
      </div>
    );
  }

  const nivelStock = getNivelStock();

  return (
    <div className="material-detalle-container">
      {/* Header */}
      <div className="detalle-header">
        <button className="btn-back" onClick={() => navigate('/materiales')}>
          ← Volver
        </button>
        <h1>{material.nombre}</h1>
        <button className="btn-print" onClick={handleImprimirEtiqueta}>
          🖨️ Imprimir Etiqueta
        </button>
      </div>

      {/* Información Principal */}
      <div className="info-grid">
        <div className="info-card">
          <div className="info-label">Código</div>
          <div className="info-value">{material.codigo || material.id}</div>
        </div>
        <div className="info-card">
          <div className="info-label">Categoría</div>
          <div className="info-value">{material.categoria || 'N/A'}</div>
        </div>
        <div className="info-card">
          <div className="info-label">Marca</div>
          <div className="info-value">{material.marca || '-'}</div>
        </div>
        <div className="info-card">
          <div className="info-label">Unidad de Medida</div>
          <div className="info-value">{material.unidadMedida}</div>
        </div>
      </div>

      {/* Stock y Precios */}
      <div className="stock-precio-grid">
        <div className="stock-card">
          <h3>Estado del Stock</h3>
          <div className="stock-info">
            <div className="stock-actual">
              <span className="label">Stock Actual</span>
              <span className={`value ${nivelStock.class}`}>{material.stock || 0}</span>
            </div>
            <div className="stock-nivel">
              <span className={`badge badge-${nivelStock.class}`}>{nivelStock.nivel}</span>
            </div>
          </div>
          <div className="stock-limites">
            <div className="limite">
              <span className="limite-label">Mínimo:</span>
              <span className="limite-value">{material.stockMinimo || 0}</span>
            </div>
            <div className="limite">
              <span className="limite-label">Máximo:</span>
              <span className="limite-value">{material.stockMaximo || '-'}</span>
            </div>
          </div>
        </div>

        <div className="precio-card">
          <h3>Información de Precios</h3>
          <div className="precio-actual">
            <span className="label">Precio Unitario</span>
            <span className="value">S/ {material.precioUnitario?.toFixed(2) || '0.00'}</span>
          </div>
          <div className="precio-total">
            <span className="label">Valor Total en Stock</span>
            <span className="value">
              S/ {((material.stock || 0) * (material.precioUnitario || 0)).toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* Ubicación y Código de Barras */}
      <div className="ubicacion-grid">
        <div className="ubicacion-card">
          <h3>📍 Ubicación</h3>
          <div className="ubicacion-info">
            {material.ubicacion || 'No especificada'}
          </div>
        </div>
        {material.codigoBarras && (
          <div className="barcode-card">
            <h3>📊 Código de Barras</h3>
            <div className="barcode-display">
              <div className="barcode-lines">||||||||||||</div>
              <div className="barcode-number">{material.codigoBarras}</div>
            </div>
          </div>
        )}
      </div>

      {/* Descripción */}
      {material.descripcion && (
        <div className="descripcion-card">
          <h3>Descripción</h3>
          <p>{material.descripcion}</p>
        </div>
      )}

      {/* Gráfico de Movimientos */}
      <div className="chart-section">
        <h3>Movimientos (Últimos 30 días)</h3>
        <div className="chart-container">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={movimientos} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="fecha" tick={{ fill: '#64748b', fontSize: 12 }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="entradas" fill="#10b981" name="Entradas" />
              <Bar dataKey="salidas" fill="#ef4444" name="Salidas" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Historial de Precios */}
      <div className="chart-section">
        <h3>Historial de Precios</h3>
        <div className="chart-container">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={historialPrecios} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="fecha" tick={{ fill: '#64748b', fontSize: 12 }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 12 }} />
              <Tooltip formatter={(value) => `S/ ${value.toFixed(2)}`} />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="precio" 
                stroke="#3b82f6" 
                strokeWidth={3}
                dot={{ fill: '#3b82f6', r: 5 }}
                name="Precio Unitario"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default MaterialDetalle;
