# Mini To-Do (Cosmos DB + Azure Functions + HTML/CSS/JS)

Proyecto base para guardar tareas en **Azure Cosmos DB (Core/NoSQL)** usando un backend mínimo de **Azure Functions** (Node.js 18).

## Arquitectura
- **Frontend** estático (HTML/CSS/JS) → llama a endpoints HTTP de **Azure Functions**.
- **Azure Functions** usa SDK `@azure/cosmos` para CRUD.
- **Cosmos DB**: DB `todo`, contenedor `tasks`, *partition key* `/userId`.

> Esta demo NO implementa autenticación real. Para producción: Microsoft Entra ID, Azure Static Web Apps Auth o Azure AD B2C + funciones con autorización.

## 1) Requisitos
- Node.js 18+
- Azure Functions Core Tools (local) o despliegue a Azure
- Una cuenta de Cosmos DB (Core/NoSQL)

## 2) Configuración (local)
1. Instala dependencias y variables locales:
   ```bash
   cd api
   npm install
   cp local.settings.example.json local.settings.json
   # Edita local.settings.json con tus valores de COSMOS_DB_ENDPOINT y COSMOS_DB_KEY
   ```
2. Inicia Functions en local:
   ```bash
   func start
   # Servirá en http://localhost:7071
   ```
3. Sirve el frontend (otra terminal):
   ```bash
   cd ../frontend
   python3 -m http.server 5500
   # Abre http://localhost:5500/
   ```
4. En la UI, escribe un **userId** (correo o nombre) y úsalo. Agrega/edita/borra tareas.

## 3) Endpoints
- `GET    /api/tasks-list?userId=...&showDone=1|0`
- `POST   /api/tasks-create` (JSON: `{ "title": "...", "userId": "..." }`)
- `PATCH  /api/tasks-update?id=...` (JSON: `{ "isDone": true|false, "title": "...", "userId": "..." }`)
- `DELETE /api/tasks-delete?id=...&userId=...`

## 4) Variables de entorno
- `COSMOS_DB_ENDPOINT`
- `COSMOS_DB_KEY`
- `COSMOS_DB_DATABASE` (por defecto `todo`)
- `COSMOS_DB_CONTAINER` (por defecto `tasks`)

El código creará DB/Contenedor si no existen (útil en desarrollo). En producción, crea recursos por IaC (Bicep/Terraform).

## 5) Modelo de datos
```jsonc
{
  "id": "uuid",
  "userId": "string",        // partition key
  "title": "string",
  "isDone": false,
  "insertedAt": "2025-01-01T12:34:56.000Z"
}
```

## 6) Despliegue rápido
- **Azure Functions**: crea una Function App (Node 18), configura App Settings con las variables anteriores y publica `api/`.
- **Frontend**: súbelo como sitio estático (Storage Static Website, Static Web Apps, etc.).
- Si usas **Static Web Apps**, puedes alojar ambos en el mismo host y usar rutas `/api/*` directamente.

## 7) Seguridad y mejores prácticas
- Implementa **auth** (Entra ID/Static Web Apps) y pasa el *userId* desde el *token* en el backend (no desde el cliente).
- No expongas claves de Cosmos en el frontend.
- Usa **TTL** si quieres purgar tareas viejas automáticamente.
- Habilita **autoscale RU/s** y partición adecuada (`/userId`) para escalar por usuario.
