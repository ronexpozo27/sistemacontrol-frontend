import './AlertasStock.css';

const AlertasStock = ({ alertas, loading, onRefresh }) => {
  const getNivelBadge = (nivel) => {
    const badges = {
      'Crítico': { class: 'badge-danger', text: 'Crítico' },
      'Bajo': { class: 'badge-warning', text: 'Bajo Stock' },
      'Normal': { class: 'badge-success', text: 'Normal' }
    };
    return badges[nivel] || badges['Normal'];
  };

  if (loading) {
    return (
      <div className="alertas-container">
        <div className="alertas-header">
          <h3>Alertas de Stock</h3>
        </div>
        <div className="alertas-loading">
          <div className="spinner"></div>
          <p>Cargando alertas...</p>
        </div>
      </div>
    );
  }

  if (!alertas || alertas.length === 0) {
    return (
      <div className="alertas-container">
        <div className="alertas-header">
          <h3>Alertas de Stock</h3>
          <button className="btn-refresh" onClick={onRefresh} title="Actualizar">
            🔄
          </button>
        </div>
        <div className="alertas-empty">
          <div className="empty-icon">✅</div>
          <p>No hay alertas de stock</p>
          <span className="empty-subtitle">Todos los materiales tienen stock adecuado</span>
        </div>
      </div>
    );
  }

  return (
    <div className="alertas-container">
      <div className="alertas-header">
        <div>
          <h3>Alertas de Stock</h3>
          <span className="alertas-count">{alertas.length} alertas activas</span>
        </div>
        <button className="btn-refresh" onClick={onRefresh} title="Actualizar">
          🔄
        </button>
      </div>

      <div className="alertas-table-container">
        <table className="alertas-table">
          <thead>
            <tr>
              <th>Código</th>
              <th>Material</th>
              <th>Stock Actual</th>
              <th>Nivel</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            {alertas.map((alerta, index) => {
              const badge = getNivelBadge(alerta.nivel);
              return (
                <tr key={index}>
                  <td className="codigo-cell">{alerta.codigo}</td>
                  <td className="material-cell">
                    <div className="material-name">{alerta.nombre}</div>
                    <div className="material-unidad">{alerta.unidad}</div>
                  </td>
                  <td className="stock-cell">
                    <span className={`stock-value ${alerta.nivel.toLowerCase()}`}>
                      {alerta.stockActual}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${badge.class}`}>
                      {badge.text}
                    </span>
                  </td>
                  <td>
                    <button className="btn-action" title="Solicitar reposición">
                      📝 Reponer
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AlertasStock;
