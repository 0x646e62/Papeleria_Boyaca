// ========================================
// App.tsx - Papelería Boyacá
// ========================================

import { AuthProvider } from './contexts/AuthContext';
import { ApiMonitorPage } from './pages/ApiMonitorPage';
import './index.css';

function App() {
  return (
    <AuthProvider>
      <ApiMonitorPage />
    </AuthProvider>
  );
}

export default App;
