# Deployment (concise)

Este documento resume los pasos esenciales para desplegar los microservicios y el frontend.

1. Construir imágenes (local o CI):

   - Usando worktrees (recomendado, reproduce cada rama de servicio):

     - Linux/macOS: `./build-images-worktree.sh`
     - Windows (PowerShell): `./build-images-worktree.ps1`

   - Los scripts crean worktrees por rama `QA-*` y ejecutan `docker build` dentro de cada worktree.

2. Preparar entorno: copiar `.env.example` a `.env` y ajustar variables (base de datos, URLs, credenciales).

3. Levantar orquestación:

   ```bash
   docker-compose up -d
   ```

4. Health checks y verificación:

   - Actuator health: `http://host:port/actuator/health` para cada servicio Spring Boot.
   - Frontend: `http://localhost:3000` (Nginx sirve `/` en el contenedor frontend).

Notas:
- Asegura permisos de Docker y espacio en disco.
- Si un servicio falla en build, revisa el Dockerfile dentro del worktree correspondiente.
