import { useState, useEffect } from 'react'
import './App.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

function App() {
  const [health, setHealth] = useState<string>('Checking...');

  useEffect(() => {
    // Test API Gateway connection
    fetch(`${API_URL}/gateway/health`)
      .then(res => res.text())
      .then(data => setHealth(data))
      .catch(() => setHealth('API Gateway not available'));
  }, []);

  return (
    <div className="App">
      <header className="App-header">
        <h1>🏪 Papelería Boyacá</h1>
        <p>Sistema de Gestión - Frontend de Prueba</p>
        
        <div className="status-card">
          <h2>Estado del Sistema</h2>
          <p>API Gateway: <span className={health === 'OK' ? 'status-ok' : 'status-error'}>{health}</span></p>
        </div>

        <div className="info-card">
          <h3>Microservicios Disponibles:</h3>
          <ul>
            <li>📦 Categorías (8081)</li>
            <li>📝 Productos (8082)</li>
            <li>🛒 Pedidos (8083)</li>
            <li>📍 Direcciones de Envío (8084)</li>
            <li>🔐 Autenticación (8085)</li>
            <li>👥 Usuarios (8086)</li>
            <li>🎭 Roles (8087)</li>
          </ul>
          <p className="note">Todos accesibles a través del API Gateway en puerto 8080</p>
        </div>

        <div className="note">
          <p>🚧 Frontend básico para pruebas - Reemplazar con mockups de diseño</p>
        </div>
      </header>
    </div>
  )
}

export default App
