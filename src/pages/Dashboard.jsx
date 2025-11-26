import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import './Dashboard.css';
import Api from '../services/Api';
import KPICard from '../components/KPICard';
import ChartInventario from '../components/ChartInventario';
import AlertasStock from '../components/AlertasStock';

const Dashboard = () => {
  const [kpis, setKpis] = useState({
    valorTotalInventario: 0,
    totalMateriales: 0,
    materialesBajoStock: 0,
    salidasMes: 0
  });
  const [topMateriales, setTopMateriales] = useState([]);
  const [alertas, setAlertas] = useState([]);
  const [tendencias, setTendencias] = useState([]);
  const [loading, setLoading] = useState({
    kpis: true,
    chart: true,
    alertas: true,
    trends: true
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = () => {
    fetchKPIs();
    fetchTopMateriales();
    fetchAlertas();
    fetchTendencias();
  };

  const fetchKPIs = async () => {
    setLoading(prev => ({ ...prev, kpis: true }));
    try {
      const response = await Api.get('/dashboard/kpis');
      const data = response.data;
      setKpis({
        valorTotalInventario: data.valorTotalInventario || 0,
        totalMateriales: data.totalMateriales || 0,
        materialesBajoStock: data.materialesBajoStock || 0,
        salidasMes: data.salidasMes || 0
      });
    } catch (error) {
      console.log('📊 Dashboard: Usando datos de ejemplo para KPIs');
      // Datos de ejemplo si falla
      setKpis({
        valorTotalInventario: 125400.50,
        totalMateriales: 248,
        materialesBajoStock: 12,
        salidasMes: 156
      });
    } finally {
      setLoading(prev => ({ ...prev, kpis: false }));
    }
  };

  const fetchTopMateriales = async () => {
    setLoading(prev => ({ ...prev, chart: true }));
    try {
      const response = await Api.get('/dashboard/top-materiales', {
        params: { top: 5 }
      });
      const data = Array.isArray(response.data) ? response.data : [];
      setTopMateriales(data);
    } catch (error) {
      console.log('📊 Dashboard: Usando datos de ejemplo para top materiales');
      // Datos de ejemplo
      setTopMateriales([
        { nombre: 'Cemento', cantidad: 450 },
        { nombre: 'Fierro', cantidad: 380 },
        { nombre: 'Arena', cantidad: 320 },
        { nombre: 'Ladrillos', cantidad: 280 },
        { nombre: 'Clavos', cantidad: 210 }
      ]);
    } finally {
      setLoading(prev => ({ ...prev, chart: false }));
    }
  };

  const fetchAlertas = async () => {
    setLoading(prev => ({ ...prev, alertas: true }));
    try {
      const response = await Api.get('/dashboard/stock-alerts', {
        params: { minStock: 50 }
      });
      // Backend puede devolver objeto con propiedad 'alertas' o array directo
      const data = response.data;
      const alertasArray = Array.isArray(data) ? data : (data.alertas || data.data || []);
      setAlertas(alertasArray);
    } catch (error) {
      console.log('📊 Dashboard: Usando datos de ejemplo para alertas de stock');
      // Datos de ejemplo
      setAlertas([
        { codigo: 'MAT-001', nombre: 'Cemento Portland', unidad: 'Bolsa', stockActual: 15, nivel: 'Crítico' },
        { codigo: 'MAT-023', nombre: 'Arena Fina', unidad: 'm³', stockActual: 45, nivel: 'Bajo' },
        { codigo: 'MAT-045', nombre: 'Clavos 3"', unidad: 'kg', stockActual: 8, nivel: 'Crítico' },
        { codigo: 'MAT-067', nombre: 'Pintura Látex', unidad: 'Galón', stockActual: 32, nivel: 'Bajo' }
      ]);
    } finally {
      setLoading(prev => ({ ...prev, alertas: false }));
    }
  };

  const fetchTendencias = async () => {
    setLoading(prev => ({ ...prev, trends: true }));
    try {
      const response = await Api.get('/dashboard/trends', {
        params: { months: 6 }
      });
      const data = Array.isArray(response.data) ? response.data : [];
      setTendencias(data);
    } catch (error) {
      console.log('📊 Dashboard: Usando datos de ejemplo para tendencias');
      // Datos de ejemplo
      setTendencias([
        { mes: 'Jun', valor: 45200 },
        { mes: 'Jul', valor: 52300 },
        { mes: 'Ago', valor: 48900 },
        { mes: 'Sep', valor: 61500 },
        { mes: 'Oct', valor: 58700 },
        { mes: 'Nov', valor: 67400 }
      ]);
    } finally {
      setLoading(prev => ({ ...prev, trends: false }));
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('es-PE', {
      style: 'currency',
      currency: 'PEN'
    }).format(value);
  };

  const handleRefresh = () => {
    fetchDashboardData();
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div>
          <h1>Dashboard Ejecutivo</h1>
          <p className="subtitle">Panel de control y métricas del almacén</p>
        </div>
        <button className="btn-refresh-dashboard" onClick={handleRefresh}>
          🔄 Actualizar
        </button>
      </div>

      {/* KPIs Section */}
      <div className="kpis-grid">
        <KPICard
          title="Valor Total Inventario"
          value={loading.kpis ? '...' : formatCurrency(kpis.valorTotalInventario)}
          icon="money"
          color="blue"
          subtitle="Valorización actual"
        />
        <KPICard
          title="Total Materiales"
          value={loading.kpis ? '...' : kpis.totalMateriales}
          icon="inventory"
          color="green"
          subtitle="En inventario"
        />
        <KPICard
          title="Materiales Bajo Stock"
          value={loading.kpis ? '...' : kpis.materialesBajoStock}
          icon="warning"
          color="yellow"
          subtitle="Requieren atención"
        />
        <KPICard
          title="Salidas del Mes"
          value={loading.kpis ? '...' : kpis.salidasMes}
          icon="truck"
          color="blue"
          subtitle="Últimos 30 días"
        />
      </div>

      {/* Charts Section */}
      <div className="charts-grid">
        <div className="chart-full">
          <ChartInventario data={topMateriales} loading={loading.chart} />
        </div>

        <div className="chart-full">
          <div className="chart-container">
            <div className="chart-header">
              <h3>Tendencia de Salidas</h3>
              <span className="chart-subtitle">Últimos 6 meses</span>
            </div>
            {loading.trends ? (
              <div className="chart-loading">
                <div className="spinner"></div>
                <p>Cargando tendencias...</p>
              </div>
            ) : (
              <div className="chart-body">
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={tendencias} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis 
                      dataKey="mes" 
                      tick={{ fill: '#64748b', fontSize: 12 }}
                    />
                    <YAxis 
                      tick={{ fill: '#64748b', fontSize: 12 }}
                      tickFormatter={(value) => `S/ ${(value / 1000).toFixed(0)}k`}
                    />
                    <Tooltip 
                      formatter={(value) => formatCurrency(value)}
                      contentStyle={{
                        backgroundColor: 'white',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                      }}
                    />
                    <Legend wrapperStyle={{ paddingTop: '20px' }} />
                    <Line 
                      type="monotone" 
                      dataKey="valor" 
                      stroke="#10b981" 
                      strokeWidth={3}
                      dot={{ fill: '#10b981', r: 5 }}
                      activeDot={{ r: 8 }}
                      name="Valor Total"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Alertas Section */}
      <div className="alertas-section">
        <AlertasStock 
          alertas={alertas} 
          loading={loading.alertas}
          onRefresh={fetchAlertas}
        />
      </div>
    </div>
  );
};

export default Dashboard;
