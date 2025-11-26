import { useState } from 'react';
import './Login.css';
import Api from '../services/Api';

const Login = ({ onLoginSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    nombreCompleto: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
    setSuccess('');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await Api.post('/accountjwt/login', {
        email: formData.email,
        password: formData.password,
        rememberMe: false
      });

      if (response.data.token) {
        localStorage.setItem('authToken', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user || { email: formData.email }));
        Api.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`;
      }

      if (onLoginSuccess) {
        onLoginSuccess(response.data);
      }

    } catch (err) {
      if (err.response?.status === 401) {
        setError('Email o contraseña incorrectos');
      } else if (!err.response) {
        setError('No se pudo conectar con el servidor');
      } else {
        setError('Error al iniciar sesión');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (formData.password !== formData.confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    if (formData.password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      return;
    }

    setLoading(true);

    try {
      // Formato exacto que espera el backend (camelCase)
      const requestData = {
        email: formData.email.trim(),
        password: formData.password,
        confirmPassword: formData.confirmPassword,
        nombreCompleto: formData.nombreCompleto.trim()
      };
      
      console.log('Enviando datos de registro:', requestData);
      
      const response = await Api.post('/accountjwt/register', requestData);
      
      console.log('Respuesta de registro:', response.data);

      setSuccess('Cuenta creada exitosamente. Ahora puedes iniciar sesión.');
      setTimeout(() => {
        setIsLogin(true);
        setSuccess('');
        setFormData({ email: formData.email, password: '', confirmPassword: '', nombreCompleto: '' });
      }, 2000);

    } catch (err) {
      console.error('Error en registro:', err);
      console.error('Response data:', err.response?.data);
      console.error('Response status:', err.response?.status);
      console.error('Response headers:', err.response?.headers);
      
      if (err.response?.data?.errors) {
        // Manejo de errores de validación de .NET (ModelState)
        const errorMessages = [];
        const errors = err.response.data.errors;
        
        for (const field in errors) {
          if (Array.isArray(errors[field])) {
            errorMessages.push(...errors[field]);
          } else {
            errorMessages.push(errors[field]);
          }
        }
        
        setError(errorMessages.join('. '));
      } else if (err.response?.data?.title) {
        // Formato ProblemDetails de .NET
        setError(err.response.data.title);
      } else if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else if (err.response?.status === 400) {
        setError('El email ya está registrado o los datos son inválidos');
      } else if (!err.response) {
        setError('No se pudo conectar con el servidor. Verifica que el backend esté corriendo.');
      } else {
        setError(`Error al crear la cuenta: ${err.response?.status || 'desconocido'}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setError('');
    setSuccess('');
    setFormData({ email: '', password: '', confirmPassword: '', nombreCompleto: '' });
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <div className="logo">
              <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                <rect width="40" height="40" rx="8" fill="#667eea"/>
                <path d="M12 28V16L20 12L28 16V28" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                <path d="M12 16L20 20L28 16" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                <path d="M20 20V28" stroke="white" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </div>
            <h1>{isLogin ? 'Bienvenido' : 'Crear Cuenta'}</h1>
            <p>Sistema de Control de Materiales</p>
          </div>

          {error && (
            <div className="alert alert-error">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd"/>
              </svg>
              {error}
            </div>
          )}

          {success && (
            <div className="alert alert-success">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
              </svg>
              {success}
            </div>
          )}

          <form onSubmit={isLogin ? handleLogin : handleRegister}>
            {!isLogin && (
              <div className="input-group">
                <label>Nombre Completo</label>
                <input
                  type="text"
                  name="nombreCompleto"
                  placeholder="Juan Pérez"
                  value={formData.nombreCompleto}
                  onChange={handleChange}
                  disabled={loading}
                  required
                />
              </div>
            )}

            <div className="input-group">
              <label>Email</label>
              <input
                type="email"
                name="email"
                placeholder="tu@email.com"
                value={formData.email}
                onChange={handleChange}
                disabled={loading}
                required
              />
            </div>

            <div className="input-group">
              <label>Contraseña</label>
              <input
                type="password"
                name="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
                disabled={loading}
                required
                minLength="6"
              />
            </div>

            {!isLogin && (
              <div className="input-group">
                <label>Confirmar Contraseña</label>
                <input
                  type="password"
                  name="confirmPassword"
                  placeholder="••••••••"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  disabled={loading}
                  required
                  minLength="6"
                />
              </div>
            )}

            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? (
                <span className="loading-spinner"></span>
              ) : (
                isLogin ? 'Iniciar Sesión' : 'Crear Cuenta'
              )}
            </button>
          </form>

          <div className="auth-footer">
            <p>
              {isLogin ? '¿No tienes cuenta?' : '¿Ya tienes cuenta?'}
              <button onClick={toggleMode} className="toggle-btn" disabled={loading}>
                {isLogin ? 'Regístrate' : 'Inicia Sesión'}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
