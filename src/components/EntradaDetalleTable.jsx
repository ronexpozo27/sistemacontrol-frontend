import { useState } from 'react';
import './EntradaDetalleTable.css';

const EntradaDetalleTable = ({ 
  detalles, 
  materiales, 
  onDetalleChange, 
  onDetalleRemove, 
  onDetalleAdd 
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  const handleMaterialChange = (index, materialId) => {
    const material = materiales.find(m => m.id === parseInt(materialId));
    if (material) {
      onDetalleChange(index, {
        materialId: material.id,
        materialNombre: material.nombre,
        materialUnidad: material.unidad
      });
    }
  };

  const handleCantidadChange = (index, cantidad) => {
    const cant = parseFloat(cantidad) || 0;
    const detalle = detalles[index];
    onDetalleChange(index, {
      cantidad: cant,
      subtotal: cant * detalle.precioUnitario
    });
  };

  const handlePrecioChange = (index, precio) => {
    const prec = parseFloat(precio) || 0;
    const detalle = detalles[index];
    onDetalleChange(index, {
      precioUnitario: prec,
      subtotal: detalle.cantidad * prec
    });
  };

  const filteredMateriales = materiales.filter(m =>
    m.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.codigo?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="entrada-detalle-container">
      <div className="detalle-header">
        <h3>Detalle de Materiales</h3>
        <button type="button" className="btn btn-add" onClick={onDetalleAdd}>
          + Agregar Material
        </button>
      </div>

      <div className="table-responsive">
        <table className="detalle-table">
          <thead>
            <tr>
              <th style={{ width: '40%' }}>Material</th>
              <th style={{ width: '15%' }}>Cantidad</th>
              <th style={{ width: '15%' }}>Precio Unit.</th>
              <th style={{ width: '15%' }}>Subtotal</th>
              <th style={{ width: '10%' }}>Acción</th>
            </tr>
          </thead>
          <tbody>
            {detalles.length === 0 ? (
              <tr>
                <td colSpan="5" className="empty-row">
                  No hay materiales agregados. Haz clic en "Agregar Material"
                </td>
              </tr>
            ) : (
              detalles.map((detalle, index) => (
                <tr key={index}>
                  <td>
                    <select
                      value={detalle.materialId || ''}
                      onChange={(e) => handleMaterialChange(index, e.target.value)}
                      className="material-select"
                      required
                    >
                      <option value="">Seleccionar material...</option>
                      {materiales.map(material => (
                        <option key={material.id} value={material.id}>
                          {material.nombre} ({material.unidad})
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <input
                      type="number"
                      value={detalle.cantidad || ''}
                      onChange={(e) => handleCantidadChange(index, e.target.value)}
                      className="input-number"
                      placeholder="0"
                      min="0.01"
                      step="0.01"
                      required
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={detalle.precioUnitario || ''}
                      onChange={(e) => handlePrecioChange(index, e.target.value)}
                      className="input-number"
                      placeholder="0.00"
                      min="0.01"
                      step="0.01"
                      required
                    />
                  </td>
                  <td className="subtotal-cell">
                    S/ {detalle.subtotal?.toFixed(2) || '0.00'}
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn-remove"
                      onClick={() => onDetalleRemove(index)}
                      title="Eliminar"
                    >
                      🗑️
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {detalles.length > 0 && (
        <div className="total-section">
          <div className="total-row">
            <span className="total-label">Total:</span>
            <span className="total-amount">
              S/ {detalles.reduce((sum, d) => sum + (d.subtotal || 0), 0).toFixed(2)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default EntradaDetalleTable;
