Write-Host "Rebuilding usuarios service..." -ForegroundColor Cyan

# Ir al directorio raiz del proyecto usuarios
Set-Location "C:\Users\dnb\Documents\Prog_U\Practica\Proyecto\Papeleria_Boyaca"

Write-Host "Building image papeleria-boyaca/usuarios:latest..." -ForegroundColor Yellow
docker build --no-cache -t papeleria-boyaca/usuarios:latest .

if ($LASTEXITCODE -eq 0) {
    Write-Host "[OK] Image built successfully" -ForegroundColor Green

    Write-Host "`nRecreating container..." -ForegroundColor Yellow
    docker stop papeleria-usuarios
    docker rm papeleria-usuarios

    # Get the compose command to recreate
    Write-Host "Please run: docker-compose up -d papeleria-usuarios" -ForegroundColor Cyan
    Write-Host "Or restart all services with: docker-compose up -d" -ForegroundColor Cyan
} else {
    Write-Host "[ERROR] Build failed" -ForegroundColor Red
    exit 1
}
