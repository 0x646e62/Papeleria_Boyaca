# Frontend (concise)

Carpeta `frontend/` con la app React + Vite y Dockerfile para producción (Nginx).

Quickstart:

```bash
cd frontend
npm install
npm run dev      # desarrollo (Vite)
npm run build    # producción
docker build -t papeleria-boyaca/frontend:latest .
```

Variables de entorno: copia `.env.example` a `.env` y ajusta `VITE_API_GATEWAY_URL`.

Arquitectura (resumen):
- `src/services` — cliente Axios y servicios de monitor / auth.
- `src/contexts` — AuthContext para JWT.
- `src/pages/ApiMonitorPage.tsx` — página principal de monitoreo y pruebas.

Si necesitas más detalles, los mantenemos en este `docs/` y en los archivos fuente.
