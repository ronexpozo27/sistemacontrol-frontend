import './KPICard.css';

const KPICard = ({ title, value, icon, color = 'blue', trend, subtitle }) => {
  const getIconComponent = (iconName) => {
    const icons = {
      money: '💰',
      inventory: '📦',
      warning: '⚠️',
      trending: '📈',
      truck: '🚚',
      box: '📊'
    };
    return icons[iconName] || '📊';
  };

  return (
    <div className={`kpi-card kpi-${color}`}>
      <div className="kpi-icon">
        {getIconComponent(icon)}
      </div>
      <div className="kpi-content">
        <div className="kpi-title">{title}</div>
        <div className="kpi-value">{value}</div>
        {subtitle && <div className="kpi-subtitle">{subtitle}</div>}
        {trend && (
          <div className={`kpi-trend ${trend.direction}`}>
            {trend.direction === 'up' ? '↗' : '↘'} {trend.value}
          </div>
        )}
      </div>
    </div>
  );
};

export default KPICard;
