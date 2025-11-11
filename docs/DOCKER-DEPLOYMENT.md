# Docker Deployment (concise)

Guía rápida para desplegar con Docker:

1. Construye imágenes locales (si no usas registry):

   ```bash
   ./build-images-worktree.sh
   # o en PowerShell
   .\build-images-worktree.ps1
   ```

2. Verifica que las imágenes `papeleria-boyaca/*:latest` existan:

   ```bash
   docker images | grep papeleria-boyaca
   ```

3. Levanta la pila:

   ```bash
   docker-compose up -d
   ```

4. Logs y debugging:

   - `docker-compose logs -f` para ver logs agregados.
   - `docker ps` para verificar contenedores activos.

Recomendación: en producción usa un registry privado y tags por versión en vez de `latest`.
