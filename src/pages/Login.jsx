import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Login.css';
import Api from '../services/Api';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validaciones básicas
    if (!email || !password) {
      setError('Por favor, completa todos los campos');
      return;
    }

    if (!email.includes('@')) {
      setError('Por favor, ingresa un email válido');
      return;
    }

    setLoading(true);

    try {
      const response = await Api.post('/account/login', {
        email,
        password,
      });

      // Guardar token si existe
      if (response.data.token) {
        localStorage.setItem('authToken', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user || { email }));
      }

      // Actualizar contexto de autenticación
      login(response.data.user || { email });
      
      // Redirigir a materiales
      navigate('/materiales');

    } catch (err) {
      console.error('Error al iniciar sesión:', err);
      
      let errorMessage = 'Error al iniciar sesión. Intenta nuevamente.';
      
      if (err.response?.status === 401) {
        errorMessage = 'Email o contraseña incorrectos';
      } else if (err.response?.status === 400) {
        errorMessage = err.response?.data?.message || 'Datos inválidos';
      } else if (!err.response) {
        errorMessage = 'No se pudo conectar con el servidor. Verifica tu backend.';
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="login-icon">🏗️</div>
          <h1>Bienvenido</h1>
          <p>Sistema de Control de Materiales</p>
        </div>

        {error && (
          <div className="alert alert-error">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <div className="input-group">
              <span className="input-icon">📧</span>
              <input
                type="email"
                id="email"
                placeholder="tu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password">Contraseña</label>
            <div className="input-group">
              <span className="input-icon">🔒</span>
              <input
                type="password"
                id="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                required
              />
            </div>
          </div>

          <button 
            type="submit" 
            className="btn-login"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner"></span>
                Iniciando sesión...
              </>
            ) : (
              'Iniciar Sesión'
            )}
          </button>
        </form>

        <div className="login-footer">
          <p className="text-small">
            ¿Olvidaste tu contraseña? <span className="link">Recuperar</span>
          </p>
          <div className="divider"></div>
          <p className="text-tiny">© 2025 Sistema de Control. Todos los derechos reservados.</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
