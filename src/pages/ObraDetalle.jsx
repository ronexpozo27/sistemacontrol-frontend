import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import Api from '../services/Api';
import './ObraDetalle.css';

const ObraDetalle = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [obra, setObra] = useState(null);
  const [salidas, setSalidas] = useState([]);
  const [gastosAcumulados, setGastosAcumulados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchObraDetalle();
  }, [id]);

  const fetchObraDetalle = async () => {
    setLoading(true);
    setError(null);

    try {
      // Obtener detalles de la obra
      const obraResponse = await Api.get(`/obras/${id}`);
      setObra(obraResponse.data);

      // Obtener salidas de esta obra
      try {
        const salidasResponse = await Api.get(`/salidas`, {
          params: { obraId: id }
        });
        setSalidas(salidasResponse.data || []);
      } catch (err) {
        console.log('Endpoint de salidas no disponible, usando datos de ejemplo');
        setSalidas(generarDatosEjemploSalidas());
      }

      // Obtener gastos acumulados
      try {
        const gastosResponse = await Api.get(`/obras/${id}/gastos-acumulados`);
        setGastosAcumulados(gastosResponse.data || []);
      } catch (err) {
        console.log('Endpoint de gastos no disponible, usando datos de ejemplo');
        setGastosAcumulados(generarDatosEjemploGastos(obraResponse.data.presupuestoTotal));
      }

    } catch (err) {
      setError(err.response?.data?.message || 'Error al cargar la obra');
      console.error('Error fetching obra:', err);
    } finally {
      setLoading(false);
    }
  };

  const generarDatosEjemploSalidas = () => {
    return [
      { id: 1, fecha: '2024-11-01', materiales: 'Cemento, Arena, Fierro', total: 4500.00 },
      { id: 2, fecha: '2024-11-05', materiales: 'Ladrillos, Cemento', total: 3200.00 },
      { id: 3, fecha: '2024-11-10', materiales: 'Pintura, Herramientas', total: 1800.00 },
      { id: 4, fecha: '2024-11-15', materiales: 'Fierro, Clavos', total: 2100.00 },
    ];
  };

  const generarDatosEjemploGastos = (presupuesto) => {
    const presup = presupuesto || 50000;
    return [
      { mes: 'Ago', gastado: 5200, presupuesto: presup },
      { mes: 'Sep', gastado: 11800, presupuesto: presup },
      { mes: 'Oct', gastado: 19300, presupuesto: presup },
      { mes: 'Nov', gastado: 30900, presupuesto: presup },
    ];
  };

  const calcularKPIs = () => {
    if (!obra) return { totalGastado: 0, saldo: 0, diasTranscurridos: 0, diasRestantes: 0 };

    const totalGastado = salidas.reduce((sum, s) => sum + (s.total || 0), 0);
    const saldo = (obra.presupuestoTotal || 0) - totalGastado;
    
    const fechaInicio = new Date(obra.fechaInicio);
    const hoy = new Date();
    const diasTranscurridos = Math.floor((hoy - fechaInicio) / (1000 * 60 * 60 * 24));
    
    let diasRestantes = 0;
    if (obra.fechaFinEstimada) {
      const fechaFin = new Date(obra.fechaFinEstimada);
      diasRestantes = Math.floor((fechaFin - hoy) / (1000 * 60 * 60 * 24));
    }

    return { totalGastado, saldo, diasTranscurridos, diasRestantes: Math.max(0, diasRestantes) };
  };

  const calcularProgreso = () => {
    if (!obra || !obra.presupuestoTotal || obra.presupuestoTotal === 0) return 0;
    const kpis = calcularKPIs();
    return Math.min((kpis.totalGastado / obra.presupuestoTotal) * 100, 100);
  };

  const getSemaforoClass = (progreso) => {
    if (progreso >= 95) return 'semaforo-rojo';
    if (progreso >= 80) return 'semaforo-amarillo';
    return 'semaforo-verde';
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

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('es-PE', {
      style: 'currency',
      currency: 'PEN'
    }).format(value);
  };

  if (loading) {
    return (
      <div className="obra-detalle-container">
        <div className="loading">
          <div className="spinner"></div>
          <p>Cargando detalles de la obra...</p>
        </div>
      </div>
    );
  }

  if (error || !obra) {
    return (
      <div className="obra-detalle-container">
        <div className="error-container">
          <h2>❌ Error</h2>
          <p>{error || 'Obra no encontrada'}</p>
          <button className="btn btn-primary" onClick={() => navigate('/obras')}>
            ← Volver a Obras
          </button>
        </div>
      </div>
    );
  }

  const kpis = calcularKPIs();
  const progreso = calcularProgreso();
  const semaforoClass = getSemaforoClass(progreso);
  const estadoBadge = getEstadoBadge(obra.estado);

  return (
    <div className="obra-detalle-container">
      {/* Header */}
      <div className="detalle-header">
        <button className="btn-back" onClick={() => navigate('/obras')}>
          ← Volver
        </button>
        <div className="header-info">
          <h1>{obra.nombre}</h1>
          <span className={`badge ${estadoBadge.class}`}>{estadoBadge.text}</span>
        </div>
      </div>

      {/* Información General */}
      <div className="info-general-card">
        <h3>📋 Información General</h3>
        <div className="info-grid">
          <div className="info-item">
            <span className="info-label">Cliente:</span>
            <span className="info-value">{obra.cliente || 'N/A'}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Ubicación:</span>
            <span className="info-value">{obra.ubicacion}</span>
          </div>
          {obra.distrito && (
            <div className="info-item">
              <span className="info-label">Distrito:</span>
              <span className="info-value">{obra.distrito}</span>
            </div>
          )}
          {obra.provincia && (
            <div className="info-item">
              <span className="info-label">Provincia:</span>
              <span className="info-value">{obra.provincia}</span>
            </div>
          )}
          {obra.departamento && (
            <div className="info-item">
              <span className="info-label">Departamento:</span>
              <span className="info-value">{obra.departamento}</span>
            </div>
          )}
          {obra.responsable && (
            <div className="info-item">
              <span className="info-label">Responsable:</span>
              <span className="info-value">{obra.responsable}</span>
            </div>
          )}
          {obra.telefonoResponsable && (
            <div className="info-item">
              <span className="info-label">Teléfono:</span>
              <span className="info-value">{obra.telefonoResponsable}</span>
            </div>
          )}
          {obra.emailResponsable && (
            <div className="info-item">
              <span className="info-label">Email:</span>
              <span className="info-value">{obra.emailResponsable}</span>
            </div>
          )}
        </div>
        {obra.descripcion && (
          <div className="descripcion-section">
            <span className="info-label">Descripción:</span>
            <p>{obra.descripcion}</p>
          </div>
        )}
      </div>

      {/* KPIs de la Obra */}
      <div className="kpis-grid">
        <div className="kpi-card kpi-gastado">
          <div className="kpi-icon">💰</div>
          <div className="kpi-content">
            <div className="kpi-label">Total Gastado</div>
            <div className="kpi-value">{formatCurrency(kpis.totalGastado)}</div>
          </div>
        </div>
        <div className="kpi-card kpi-saldo">
          <div className="kpi-icon">💵</div>
          <div className="kpi-content">
            <div className="kpi-label">Saldo Presupuesto</div>
            <div className="kpi-value">{formatCurrency(kpis.saldo)}</div>
          </div>
        </div>
        <div className="kpi-card kpi-dias">
          <div className="kpi-icon">📅</div>
          <div className="kpi-content">
            <div className="kpi-label">Días Transcurridos</div>
            <div className="kpi-value">{kpis.diasTranscurridos}</div>
          </div>
        </div>
        <div className="kpi-card kpi-restantes">
          <div className="kpi-icon">⏳</div>
          <div className="kpi-content">
            <div className="kpi-label">Días Restantes</div>
            <div className="kpi-value">{kpis.diasRestantes}</div>
          </div>
        </div>
      </div>

      {/* Progreso de Presupuesto */}
      <div className="progreso-card">
        <h3>📊 Progreso de Presupuesto</h3>
        <div className="progreso-content">
          <div className="progreso-bar-container">
            <div className="progreso-bar">
              <div 
                className={`progreso-fill ${semaforoClass}`}
                style={{ width: `${progreso}%` }}
              ></div>
            </div>
            <div className="progreso-info">
              <span className={`progreso-porcentaje ${semaforoClass}`}>
                {progreso.toFixed(1)}% utilizado
              </span>
              <span className="progreso-semaforo">
                {progreso < 80 && '🟢 Estado Normal'}
                {progreso >= 80 && progreso < 95 && '🟡 Precaución'}
                {progreso >= 95 && '🔴 Crítico'}
              </span>
            </div>
          </div>
          <div className="progreso-detalles">
            <div className="detalle-item">
              <span>Presupuesto Total:</span>
              <strong>{formatCurrency(obra.presupuestoTotal || 0)}</strong>
            </div>
            <div className="detalle-item">
              <span>Presupuesto Materiales:</span>
              <strong>{formatCurrency(obra.presupuestoMateriales || 0)}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Gráfico de Gastos Acumulados */}
      <div className="chart-section">
        <h3>📈 Gastos Acumulados por Mes</h3>
        <div className="chart-container">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={gastosAcumulados} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="mes" tick={{ fill: '#64748b', fontSize: 12 }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 12 }} />
              <Tooltip formatter={(value) => formatCurrency(value)} />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="presupuesto" 
                stroke="#94a3b8" 
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={false}
                name="Presupuesto"
              />
              <Line 
                type="monotone" 
                dataKey="gastado" 
                stroke="#ef4444" 
                strokeWidth={3}
                dot={{ fill: '#ef4444', r: 5 }}
                activeDot={{ r: 8 }}
                name="Gasto Acumulado"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Lista de Salidas */}
      <div className="salidas-section">
        <h3>🚚 Salidas de Materiales</h3>
        {salidas.length === 0 ? (
          <div className="empty-state">
            <p>No hay salidas registradas para esta obra</p>
          </div>
        ) : (
          <div className="salidas-table-container">
            <table className="salidas-table">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Materiales</th>
                  <th>Total</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody>
                {salidas.map((salida) => (
                  <tr key={salida.id}>
                    <td>{new Date(salida.fecha).toLocaleDateString('es-PE')}</td>
                    <td className="materiales-cell">{salida.materiales}</td>
                    <td className="total-cell">{formatCurrency(salida.total)}</td>
                    <td>
                      <button className="btn-view" onClick={() => navigate(`/salidas/${salida.id}`)}>
                        Ver Detalle
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ObraDetalle;
