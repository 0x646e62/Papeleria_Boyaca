// ========================================
// API Monitor Page - Papelería Boyacá
// ========================================

import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
  ApiService,
  ApiTestRequest,
  ApiTestResponse,
  LoginCredentials,
} from '../types';
import { monitorService, crudService, apiClient } from '../services';
import {
  ENDPOINTS,
  formatJSON,
  getResponseTimeColor,
  getResponseTimeLabel,
  getRelativeTime,
} from '../utils';
import '../styles/ApiMonitor.css';

export const ApiMonitorPage = () => {
  const { user, isAuthenticated, login, logout } = useAuth();
  
  // Auth state
  const [loginForm, setLoginForm] = useState<LoginCredentials>({
    email: '',
    password: '',
  });
  const [authError, setAuthError] = useState<string>('');

  // Services monitoring
  const [services, setServices] = useState<ApiService[]>([]);
  const [isCheckingServices, setIsCheckingServices] = useState(false);
  const [lastCheck, setLastCheck] = useState<Date | null>(null);

  // API Testing
  const [testRequest, setTestRequest] = useState<ApiTestRequest>({
    method: 'GET',
    endpoint: ENDPOINTS.CATEGORIAS,
    requiresAuth: true,
  });
  const [testResponse, setTestResponse] = useState<ApiTestResponse | null>(null);
  const [isTesting, setIsTesting] = useState(false);

  // Entity data for display
  const [categorias, setCategorias] = useState<unknown[]>([]);
  const [productos, setProductos] = useState<unknown[]>([]);

  /**
   * Check all services health
   */
  const checkAllServices = async () => {
    setIsCheckingServices(true);
    try {
      const servicesStatus = await monitorService.getAllServicesStatus();
      setServices(servicesStatus);
      setLastCheck(new Date());
    } catch (error) {
      console.error('Error checking services:', error);
    } finally {
      setIsCheckingServices(false);
    }
  };

  /**
   * Handle login
   */
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    
    try {
      await login(loginForm);
      // Auto-check services after login
      checkAllServices();
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Error al iniciar sesión');
    }
  };

  /**
   * Handle API test
   */
  const handleTestApi = async () => {
    setIsTesting(true);
    setTestResponse(null);

    const startTime = performance.now();

    try {
      const config = {
        method: testRequest.method,
        url: testRequest.endpoint,
        data: testRequest.body ? JSON.parse(JSON.stringify(testRequest.body)) : undefined,
      };

      const { data, responseTime } = await apiClient.request(config);

      setTestResponse({
        status: 200,
        statusText: 'OK',
        data,
        responseTime,
      });
    } catch (error: unknown) {
      const endTime = performance.now();
      const err = error as { response?: { status: number; statusText: string; data: unknown }; message?: string };
      
      setTestResponse({
        status: err.response?.status || 500,
        statusText: err.response?.statusText || 'Error',
        data: err.response?.data || null,
        responseTime: Math.round(endTime - startTime),
        error: err.message || 'Request failed',
      });
    } finally {
      setIsTesting(false);
    }
  };

  /**
   * Load sample data
   */
  const loadSampleData = async () => {
    if (!isAuthenticated) return;

    try {
      const [categoriasData, productosData] = await Promise.all([
        crudService.getAll(ENDPOINTS.CATEGORIAS).catch(() => []),
        crudService.getAll(ENDPOINTS.PRODUCTOS).catch(() => []),
      ]);

      setCategorias(categoriasData);
      setProductos(productosData);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  // Auto-refresh services every 30 seconds
  useEffect(() => {
    if (isAuthenticated) {
      checkAllServices();
      const interval = setInterval(checkAllServices, 30000);
      return () => clearInterval(interval);
    }
  }, [isAuthenticated]);

  // Render: Login form
  if (!isAuthenticated) {
    return (
      <div className="api-monitor">
        <div className="login-container">
          <div className="login-card">
            <h1>🔐 Papelería Boyacá</h1>
            <h2>Panel de Monitoreo de APIs</h2>
            
            <form onSubmit={handleLogin} className="login-form">
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={loginForm.email}
                  onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                  placeholder="usuario@example.com"
                  required
                />
              </div>

              <div className="form-group">
                <label>Contraseña</label>
                <input
                  type="password"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  placeholder="••••••••"
                  required
                />
              </div>

              {authError && (
                <div className="error-message">{authError}</div>
              )}

              <button type="submit" className="btn-primary">
                Iniciar Sesión
              </button>
            </form>

            <div className="login-info">
              <p>Este panel permite monitorear el estado de todos los microservicios y probar endpoints con autenticación JWT.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Render: Main dashboard
  return (
    <div className="api-monitor">
      {/* Header */}
      <header className="monitor-header">
        <div className="header-content">
          <h1>🔍 Monitor de APIs - Papelería Boyacá</h1>
          <div className="user-info">
            <span>👤 {user?.email}</span>
            <button onClick={logout} className="btn-secondary">
              Cerrar Sesión
            </button>
          </div>
        </div>
      </header>

      {/* Services Status */}
      <section className="services-section">
        <div className="section-header">
          <h2>📊 Estado de Microservicios</h2>
          <div className="section-actions">
            {lastCheck && (
              <span className="last-check">
                Última actualización: {getRelativeTime(lastCheck)}
              </span>
            )}
            <button
              onClick={checkAllServices}
              className="btn-primary"
              disabled={isCheckingServices}
            >
              {isCheckingServices ? '⏳ Verificando...' : '🔄 Actualizar'}
            </button>
          </div>
        </div>

        <div className="services-grid">
          {services.map((service) => (
            <div
              key={service.name}
              className={`service-card status-${service.status}`}
            >
              <div className="service-header">
                <h3>{service.name}</h3>
                <span className={`status-badge ${service.status}`}>
                  {service.status === 'healthy' && '✅ Healthy'}
                  {service.status === 'unhealthy' && '❌ Unhealthy'}
                  {service.status === 'checking' && '⏳ Checking...'}
                  {service.status === 'error' && '🔴 Error'}
                </span>
              </div>

              <div className="service-details">
                <p>
                  <strong>URL:</strong> {service.url}
                </p>
                <p>
                  <strong>Puerto:</strong> {service.port}
                </p>
                {service.responseTime !== undefined && (
                  <p>
                    <strong>Tiempo:</strong>{' '}
                    <span
                      style={{
                        color: getResponseTimeColor(service.responseTime),
                        fontWeight: 'bold',
                      }}
                    >
                      {service.responseTime}ms ({getResponseTimeLabel(service.responseTime)})
                    </span>
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* API Tester */}
      <section className="api-tester-section">
        <div className="section-header">
          <h2>🧪 Probador de Endpoints</h2>
        </div>

        <div className="tester-container">
          <div className="tester-form">
            <div className="form-row">
              <select
                value={testRequest.method}
                onChange={(e) =>
                  setTestRequest({
                    ...testRequest,
                    method: e.target.value as ApiTestRequest['method'],
                  })
                }
                className="method-select"
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="DELETE">DELETE</option>
              </select>

              <input
                type="text"
                value={testRequest.endpoint}
                onChange={(e) =>
                  setTestRequest({ ...testRequest, endpoint: e.target.value })
                }
                placeholder="/categorias"
                className="endpoint-input"
              />

              <button
                onClick={handleTestApi}
                className="btn-primary"
                disabled={isTesting}
              >
                {isTesting ? '⏳ Probando...' : '▶️ Ejecutar'}
              </button>
            </div>

            <div className="quick-tests">
              <span>Tests rápidos:</span>
              <button onClick={() => setTestRequest({ ...testRequest, endpoint: ENDPOINTS.CATEGORIAS, method: 'GET' })}>
                Categorías
              </button>
              <button onClick={() => setTestRequest({ ...testRequest, endpoint: ENDPOINTS.PRODUCTOS, method: 'GET' })}>
                Productos
              </button>
              <button onClick={() => setTestRequest({ ...testRequest, endpoint: ENDPOINTS.PEDIDOS, method: 'GET' })}>
                Pedidos
              </button>
              <button onClick={() => setTestRequest({ ...testRequest, endpoint: ENDPOINTS.USUARIOS, method: 'GET' })}>
                Usuarios
              </button>
            </div>

            {testRequest.method !== 'GET' && (
              <div className="form-group">
                <label>Request Body (JSON)</label>
                <textarea
                  value={typeof testRequest.body === 'string' ? testRequest.body : ''}
                  onChange={(e) =>
                    setTestRequest({ ...testRequest, body: e.target.value })
                  }
                  placeholder='{"nombre": "Ejemplo"}'
                  rows={5}
                  className="body-textarea"
                />
              </div>
            )}
          </div>

          {testResponse && (
            <div className={`response-container ${testResponse.error ? 'error' : 'success'}`}>
              <div className="response-header">
                <h3>Respuesta</h3>
                <div className="response-meta">
                  <span className={`status-code status-${Math.floor(testResponse.status / 100)}xx`}>
                    {testResponse.status} {testResponse.statusText}
                  </span>
                  <span
                    style={{ color: getResponseTimeColor(testResponse.responseTime) }}
                  >
                    {testResponse.responseTime}ms
                  </span>
                </div>
              </div>

              {testResponse.error && (
                <div className="error-banner">
                  ❌ Error: {testResponse.error}
                </div>
              )}

              <pre className="response-body">
                {formatJSON(testResponse.data)}
              </pre>
            </div>
          )}
        </div>
      </section>

      {/* Sample Data Display */}
      <section className="data-section">
        <div className="section-header">
          <h2>📦 Datos de Ejemplo</h2>
          <button onClick={loadSampleData} className="btn-secondary">
            Cargar Datos
          </button>
        </div>

        <div className="data-grid">
          <div className="data-card">
            <h3>Categorías ({categorias.length})</h3>
            <pre className="data-preview">
              {formatJSON(categorias.slice(0, 3))}
            </pre>
          </div>

          <div className="data-card">
            <h3>Productos ({productos.length})</h3>
            <pre className="data-preview">
              {formatJSON(productos.slice(0, 3))}
            </pre>
          </div>
        </div>
      </section>
    </div>
  );
};
