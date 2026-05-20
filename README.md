# POLICAMBIOS

Sistema web para comparar cotizaciones de casas de cambio del centro de Ciudad del Este, Paraguay.

Las cotizaciones pueden venir de fuentes oficiales cuando el backend logra leerlas. Si una fuente no responde, el sistema conserva datos de ejemplo para presentación académica y lo aclara en la interfaz.

## Tecnologías

Frontend:
- React
- Vite
- Tailwind CSS

Backend:
- Node.js
- Express.js

Base de datos:
- PostgreSQL

Deploy:
- Frontend: Vercel
- Backend: Render
- Base de datos: Render PostgreSQL

## Estructura

```text
policambios/
├── frontend/
├── backend/
├── .gitignore
└── README.md
```

## Ejecutar localmente

Frontend:

```powershell
cd frontend
npm install
npm run dev
```

Backend:

```powershell
cd backend
npm install
npm run dev
```

## Variables de entorno

Frontend, crear `frontend/.env` si se necesita:

```text
VITE_API_URL=http://localhost:4000
```

Backend, crear `backend/.env` si se necesita:

```text
PORT=4000
DATABASE_URL=postgresql://usuario:password@host:puerto/database
FRONTEND_URL=http://localhost:5173
DB_SSL=false
```

No subir archivos `.env` reales a GitHub. Usar `.env.example` como guía.

## Base de datos

Script principal:

```text
backend/database/schema.sql
```

Guía completa:

```text
backend/database/README.md
```

Para cargar el schema en Render PostgreSQL desde tu computadora:

```powershell
psql "EXTERNAL_DATABASE_URL" -f backend/database/schema.sql
```

Reemplazar `EXTERNAL_DATABASE_URL` por la URL real de Render.

## Deploy en Vercel

Configuración del frontend:

- Root Directory: `frontend`
- Framework Preset: `Vite`
- Build Command: `npm run build`
- Output Directory: `dist`
- Environment Variable:

```text
VITE_API_URL=https://URL-DEL-BACKEND-EN-RENDER
```

## Deploy en Render

Configuración del backend:

- Root Directory: `backend`
- Runtime: `Node`
- Build Command: `npm install`
- Start Command: `npm start`

Variables recomendadas:

```text
DATABASE_URL=INTERNAL_DATABASE_URL_DE_RENDER_POSTGRESQL
FRONTEND_URL=https://URL-DEL-FRONTEND-EN-VERCEL
DB_SSL=true
```

Render asigna `PORT` automáticamente. El backend usa `process.env.PORT || 4000`, por eso está listo para Render.

## Orden recomendado de deploy

1. Subir el proyecto a GitHub.
2. Crear PostgreSQL en Render.
3. Ejecutar `backend/database/schema.sql` usando la External Database URL.
4. Crear el Web Service del backend en Render.
5. Configurar `DATABASE_URL`, `FRONTEND_URL` y `DB_SSL`.
6. Deploy del backend.
7. Probar `https://URL-BACKEND.onrender.com/api/cotizaciones`.
8. Crear el frontend en Vercel.
9. Configurar `VITE_API_URL` con la URL del backend.
10. Deploy del frontend.
11. Copiar la URL de Vercel.
12. Volver a Render, actualizar `FRONTEND_URL` y redeploy del backend.
13. Probar la página completa.

## Comandos para GitHub

Desde la raíz del proyecto:

```powershell
git init
git add .
git commit -m "Proyecto POLICAMBIOS listo para deploy"
git branch -M main
git remote add origin https://github.com/MI_USUARIO/policambios.git
git push -u origin main
```

Si ya existe `origin`:

```powershell
git remote -v
git remote set-url origin https://github.com/MI_USUARIO/policambios.git
```

## Endpoints principales

```text
GET  /api/health
GET  /api/cotizaciones
POST /api/cotizaciones/actualizar
GET  /api/monedas
GET  /api/casas-cambio
GET  /api/avisos
GET  /api/mejor-opcion
```
