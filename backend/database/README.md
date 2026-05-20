# Base de datos PostgreSQL para POLICAMBIOS

El backend puede funcionar con datos de ejemplo, pero para deploy en Render se recomienda usar Render PostgreSQL.

## Crear PostgreSQL en Render

1. Entrar a Render.
2. Elegir `New +`.
3. Elegir `PostgreSQL`.
4. Nombre recomendado: `policambios-db`.
5. Crear la base de datos.
6. Copiar las URLs que Render entrega.

## Internal Database URL vs External Database URL

- `Internal Database URL`: usarla dentro del backend desplegado en Render. Es la mejor opción para `DATABASE_URL` del Web Service.
- `External Database URL`: usarla desde tu computadora para ejecutar `schema.sql` con `psql`.

## Configurar el backend en Render

En el Web Service del backend, agregar:

```text
DATABASE_URL=INTERNAL_DATABASE_URL_DE_RENDER
FRONTEND_URL=https://URL-DEL-FRONTEND-EN-VERCEL
DB_SSL=true
```

Render asigna `PORT` automáticamente. El código usa `process.env.PORT`, por eso no hace falta fijarlo manualmente, aunque `PORT=10000` también funciona si querés dejarlo explícito.

## Cargar schema.sql desde tu computadora

Necesitás tener `psql` instalado.

Desde la raíz del proyecto:

```powershell
psql "EXTERNAL_DATABASE_URL" -f backend/database/schema.sql
```

Reemplazá `EXTERNAL_DATABASE_URL` por la URL real de Render.

Ejemplo de forma:

```powershell
psql "postgresql://usuario:password@host.render.com:5432/policambios" -f backend/database/schema.sql
```

## Qué crea schema.sql

- `casas_cambio`
- `monedas`
- `cotizaciones`
- `avisos`
- `integrantes`

También carga datos de ejemplo para presentación académica y deja la estructura preparada para cotizaciones actualizadas desde el backend.
