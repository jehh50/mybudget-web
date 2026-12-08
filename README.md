# Mis Cuentas Web

Frontend React + Vite, instalable como PWA. Requiere Node.js 22 (indicado en
`.nvmrc`).

`package.json` incluye overrides de seguridad para las dependencias transitivas
de Workbox y Capacitor que todavía declaran rangos vulnerables. Si actualizas
esas herramientas, conserva los overrides hasta que sus dependencias upstream
publiquen versiones corregidas.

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

## Desplegar en Vercel

Conecta el repositorio `mybudget-web` como un proyecto separado. Vercel debe
usar la raíz del repositorio, detectar Vite y compilar con `npm run build`;
el directorio de salida es `dist/`. `vercel.json` habilita las rutas directas
de la SPA, como `/reportes`.

En Project Settings → Environment Variables configura `VITE_API_URL` con el
origen público del servicio de Render, por ejemplo
`https://mybudget-api.onrender.com`, sin `/api` al final. Es una variable de
compilación: vuelve a desplegar después de cambiarla. En Render, configura
`CORS_ORIGIN` con el dominio exacto de producción de Vercel.
