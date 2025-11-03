# Script para verificar y forzar Java 17
# Ejecutar antes de compilar: .\verify-java.ps1

Write-Host "🔍 Verificando configuración de Java..." -ForegroundColor Cyan

# Verificar JAVA_HOME
Write-Host "`n📌 JAVA_HOME actual:" -ForegroundColor Yellow
Write-Host $env:JAVA_HOME

# Verificar versión de Java
Write-Host "`n📌 Versión de Java:" -ForegroundColor Yellow
java -version

# Verificar versión de Maven
Write-Host "`n📌 Versión de Maven:" -ForegroundColor Yellow
.\mvnw.cmd -version

# Verificar pom.xml
Write-Host "`n📌 Configuración en pom.xml:" -ForegroundColor Yellow
Select-String -Path "pom.xml" -Pattern "java.version|<source>|<target>|<release>" | ForEach-Object { $_.Line.Trim() }

Write-Host "`n✅ Verificación completada" -ForegroundColor Green
Write-Host "⚠️  Si ves Java 21 en algún lugar, configura JAVA_HOME manualmente:" -ForegroundColor Yellow
Write-Host '   $env:JAVA_HOME = "C:\Program Files\Java\jdk-17"' -ForegroundColor White
Write-Host '   $env:PATH = "$env:JAVA_HOME\bin;$env:PATH"' -ForegroundColor White
