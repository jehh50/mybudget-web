# Mis Cuentas Web

Frontend React + Vite, instalable como PWA. Requiere Node.js 22 (indicado en
`.nvmrc`).

## Desarrollo local

```bash
cp .env.example .env
npm ci
npm run dev
```

Abre `http://localhost:5173`. Si `VITE_API_URL` está vacío, Vite reenvía las
llamadas `/api` a `http://localhost:3000`; inicia también el proyecto API.

## Compilar y publicar

Para desplegar web y API en dominios distintos, define `VITE_API_URL` como el
origen público de la API, por ejemplo `https://api.tudominio.com`, sin `/api`
al final. Es una variable de compilación; después ejecuta:

```bash
npm ci
npm run build
```

Publica el contenido de `dist/` en el directorio web público. El archivo
`public/.htaccess` se copia al build y configura el fallback de rutas SPA para
Apache/cPanel. La API debe permitir el origen web mediante `CORS_ORIGIN`.
Para un build de Android, configura `VITE_API_URL` en `.env.app` y sigue las
instrucciones de Capacitor del README principal del proyecto.
