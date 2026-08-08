# SaaS Project Management — FASE 1: Entorno base

Esta fase deja el repositorio listo para levantarse en Docker, aunque el
backend y frontend todavía son "esqueletos" (se llenan de lógica real en
FASE 2 y FASE 3). El objetivo de FASE 1 es que puedas verificar que **todo
el entorno arranca correctamente antes de escribir una sola línea de
lógica de negocio**.

## 0. Requisitos previos

- Tener instalado **Docker Desktop** (incluye Docker Compose v2).
- Verifica la instalación:
  ```bash
  docker --version
  docker compose version
  ```

## 1. Clonar/crear la carpeta del proyecto

Si ya tienes esta estructura de carpetas descargada, entra a la raíz:

```bash
cd project-management-saas
```

## 2. Crear los archivos `.env` reales a partir de los `.env.example`

Docker Compose necesita archivos `.env` reales (no solo `.env.example`).
Cópialos así:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

> En desarrollo puedes dejar los valores por defecto. En producción,
> SIEMPRE cambia `SECRET_KEY` y las contraseñas de PostgreSQL.

## 3. Generar el `package-lock.json` del frontend (solo la primera vez)

Como fijamos versiones exactas en `package.json`, es recomendable generar
el lockfile de forma local antes de construir la imagen, para que
`npm ci` sea 100% reproducible en el futuro:

```bash
cd frontend
npm install
cd ..
```

Esto crea `frontend/package-lock.json`. Este archivo **sí debe** subirse
a git (a diferencia de `node_modules`).

## 4. Construir e iniciar todos los contenedores

Desde la raíz del proyecto (donde está `docker-compose.yml`):

```bash
docker compose up --build
```

Qué hace cada palabra de este comando:
- `docker compose`: usa el archivo `docker-compose.yml` de la carpeta actual.
- `up`: crea y arranca los contenedores de los 3 servicios (`db`, `backend`, `frontend`).
- `--build`: fuerza a reconstruir las imágenes de `backend` y `frontend`
  a partir de sus Dockerfiles (necesario la primera vez o tras cambiar
  `requirements.txt` / `package.json`).

Si quieres correrlo en segundo plano (sin bloquear la terminal):

```bash
docker compose up --build -d
```

Y para ver los logs en vivo cuando corre en segundo plano:

```bash
docker compose logs -f
# o solo un servicio:
docker compose logs -f backend
```

## 5. Verificar que todo funciona

- Backend (healthcheck): abre en el navegador o usa `curl`:
  ```bash
  curl http://localhost:8000/api/v1/health
  ```
  Deberías ver: `{"status":"ok","phase":"1 - entorno base"}`

- Documentación automática de FastAPI (Swagger UI):
  ```
  http://localhost:8000/docs
  ```

- Frontend (Vite + React):
  ```
  http://localhost:5173
  ```
  Deberías ver la pantalla "SaaS Project Management — FASE 1: entorno base
  funcionando correctamente".

- Base de datos (opcional, para confirmar que Postgres está sana):
  ```bash
  docker compose exec db pg_isready -U saas_user -d saas_projects_db
  ```

## 6. Comandos de Alembic (se usarán a partir de FASE 2)

Aún no hay modelos, así que no hay nada que migrar todavía, pero así se
ejecutarán las migraciones **dentro** del contenedor del backend cuando
existan:

```bash
# Generar una nueva migración automática comparando modelos vs BD
docker compose exec backend alembic revision --autogenerate -m "descripcion_del_cambio"

# Aplicar todas las migraciones pendientes
docker compose exec backend alembic upgrade head

# Revertir la última migración
docker compose exec backend alembic downgrade -1
```

## 7. Comandos de testing (se usarán a partir de FASE 2/3/4)

```bash
# Pytest (backend) dentro del contenedor
docker compose exec backend pytest -v

# Pytest con reporte de cobertura
docker compose exec backend pytest --cov=app --cov-report=term-missing

# Jest (frontend) — puede correr local, sin Docker, dentro de frontend/
cd frontend
npm run test

# Cypress E2E (frontend) — requiere que backend y frontend estén corriendo
cd frontend
npm run cypress:open   # modo interactivo (abre navegador)
npm run cypress:run    # modo headless (para CI)
```

## 8. Detener, limpiar y reiniciar servicios

```bash
# Detener los contenedores sin borrar nada (los datos de Postgres persisten)
docker compose stop

# Volver a iniciarlos sin reconstruir
docker compose start

# Detener y ELIMINAR los contenedores (los volúmenes/datos persisten)
docker compose down

# Detener y ELIMINAR también el volumen de datos de Postgres
# (⚠️ esto borra TODA la base de datos, úsalo solo si quieres empezar de cero)
docker compose down -v

# Reiniciar un único servicio (por ejemplo tras editar requirements.txt)
docker compose up -d --build backend

# Ver el estado de los contenedores
docker compose ps

# Entrar a una shell dentro de un contenedor (debug)
docker compose exec backend bash
docker compose exec frontend sh
```

## 9. Resolución de problemas comunes

| Problema | Causa probable | Solución |
|---|---|---|
| `port is already allocated` | Ya tienes algo corriendo en el puerto 5432/8000/5173 | Detén ese proceso o cambia el puerto en `docker-compose.yml` (ej. `"5433:5432"`) |
| El backend no conecta a la BD | El contenedor `db` aún no está "healthy" | Espera unos segundos; `depends_on: condition: service_healthy` ya se encarga de esto automáticamente |
| Cambios en el código no se reflejan | El volumen no está montado o falta `--reload` | Verifica que estás usando `docker compose up` (no una imagen vieja) y que el comando del backend incluye `--reload` |
| `npm ci` falla en el build | No existe `package-lock.json` | Ejecuta el paso 3 de este README antes de `docker compose up --build` |

---

## 10. FASE 2 — Backend completo: primera migración y pruebas

Como agregamos `requirements.txt` sin cambios y solo código nuevo, con el
entorno de FASE 1 ya corriendo basta con reconstruir el backend:

```bash
docker compose up -d --build backend
```

### 10.1 Generar y aplicar la primera migración de Alembic

Ahora sí existen modelos (`User`, `Project`, `ProjectMember`, `Task`,
`Subscription`), así que generamos la migración inicial:

```bash
docker compose exec backend alembic revision --autogenerate -m "initial schema: users, projects, tasks, subscriptions"
docker compose exec backend alembic upgrade head
```

Verifica que las tablas se crearon:

```bash
docker compose exec db psql -U saas_user -d saas_projects_db -c "\dt"
```

### 10.2 Configurar tu API key gratuita de OpenWeather (opcional en esta fase)

1. Crea una cuenta gratuita en https://openweathermap.org/api
2. Copia tu API key y pégala en `backend/.env`:
   ```
   OPENWEATHER_API_KEY=tu_api_key_real
   ```
3. Reinicia el backend: `docker compose up -d --build backend`

Si no configuras la key, el endpoint `/api/v1/weather` responderá `503`
(el resto de la API funciona igual).

### 10.3 Probar el flujo completo con curl

```bash
# 1. Registro
curl -X POST http://localhost:8000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@example.com","full_name":"Usuario Demo","password":"supersecret123"}'

# 2. Login (nota: es application/x-www-form-urlencoded, no JSON)
curl -X POST http://localhost:8000/api/v1/auth/login \
  -d "username=demo@example.com&password=supersecret123"
# Copia el "access_token" de la respuesta y úsalo en los siguientes comandos:
TOKEN="pega_aqui_el_token"

# 3. Intentar crear un proyecto SIN suscripción -> debe dar 402 Payment Required
curl -X POST http://localhost:8000/api/v1/projects \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"name":"Mi primer proyecto"}'

# 4. Suscribirse con la tarjeta de éxito simulada (4242...)
curl -X POST http://localhost:8000/api/v1/subscriptions/subscribe \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"plan":"monthly","card_number":"4242424242424242","card_expiry":"12/30","card_cvc":"123"}'

# 5. Ahora sí, crear el proyecto -> 201 Created
curl -X POST http://localhost:8000/api/v1/projects \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"name":"Mi primer proyecto"}'

# 6. Forzar expiración de la suscripción (endpoint de utilería para demo)
curl -X POST http://localhost:8000/api/v1/subscriptions/mock-expire \
  -H "Authorization: Bearer $TOKEN"

# 7. Intentar crear otro proyecto -> vuelve a dar 402
curl -X POST http://localhost:8000/api/v1/projects \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"name":"Otro proyecto"}'
```

### 10.4 Correr la suite de Pytest

Los tests usan una base de datos SQLite en memoria (no tocan tu Postgres
de desarrollo), así que puedes correrlos cuantas veces quieras:

```bash
docker compose exec backend pytest -v
docker compose exec backend pytest --cov=app --cov-report=term-missing
```

Cubren: registro/login/JWT, la pasarela de pago simulada (tarjeta de
éxito vs rechazo), el bloqueo freemium (402 sin suscripción), el
endpoint `mock-expire`, CRUD de proyectos/tareas, permisos de
propietario vs colaborador, y el cálculo de `progress`.

---

## 11. FASE 3 — Frontend completo (React + TypeScript + Tailwind)

Esta fase sí agrega una dependencia nueva a `package.json`
(`identity-obj-proxy`, usada por Jest), así que **hay que reconstruir la
imagen del frontend**:

```bash
docker compose up -d --build frontend
```

### 11.1 Verifica que el frontend real cargó

```
http://localhost:5173
```

Deberías ver la pantalla de **login** (ya no el placeholder de FASE 1).
Si el navegador seguía abierto en la pantalla vieja, haz un refresh forzado
(`Ctrl+Shift+R` / `Cmd+Shift+R`) para descartar el caché de Vite.

### 11.2 Prueba el flujo completo desde el navegador

1. Entra a `http://localhost:5173/register` y crea una cuenta.
2. Verás el **Dashboard** vacío, con el botón "Nuevo proyecto" **bloqueado**
   (opaco, candado, badge "Pro") porque todavía no tienes suscripción — y
   el banner amarillo arriba invitándote a actualizar de plan.
3. Ve a **Suscripción** → elige un plan → en el checkout usa la tarjeta de
   demo `4242 4242 4242 4242`, cualquier fecha futura (ej. `12/30`) y
   cualquier CVC de 3 dígitos. Espera el spinner (~1.5s) → verás "¡Pago
   aprobado!".
4. Vuelve al **Dashboard**: el banner desapareció y "Nuevo proyecto" ya
   está desbloqueado. Además debería aparecer el widget de clima (si
   configuraste `OPENWEATHER_API_KEY` en `backend/.env`; si no, el widget
   simplemente no se muestra, sin romper nada).
5. Crea un proyecto, entra a su detalle, agrega un par de tareas y cambia
   el estado de una a "Completada" — verás la barra de progreso animarse.
6. Abre el mismo proyecto en **dos pestañas** del navegador: al cambiar el
   estado de una tarea en una pestaña, la otra se actualiza sola (eso es
   el WebSocket de tiempo real).
7. En **Suscripción**, prueba el botón "Simular expiración (demo)" — verás
   que el banner de "suscripción vencida" reaparece y los botones de crear
   se vuelven a bloquear.

### 11.3 Correr las pruebas con Jest + React Testing Library

```bash
docker compose exec frontend npm run test
```

Cubren: `Badge` (variantes de color), `ProgressBar` (los valores se acotan
entre 0-100%), `LockedButton` (dispara el callback al hacer clic),
`ProjectCard` (muestra nombre/progreso y enlaza al detalle correcto), y
`LoginPage` (muestra el error cuando el login es rechazado, y llama a
`login()` con las credenciales correctas).

Si prefieres correrlo fuera de Docker (más rápido en modo watch mientras
programas):

```bash
cd frontend
npm install
npm run test:watch
```

### 11.4 Build de producción (opcional, para validar que no hay errores de TypeScript)

```bash
docker compose exec frontend npm run build
```

Esto corre `tsc -b` (chequeo estricto de tipos) seguido de `vite build`.
Si algo no tipa bien, aquí es donde se vería antes que en producción.

### 11.5 Notas sobre el diseño

- Paleta: neutros en slate, marca en violet/indigo (botones primarios,
  enlaces activos), éxito en emerald (suscripción activa, tareas
  completadas), alertas en amber (banner de vencimiento) y rose (acciones
  destructivas, tarjeta rechazada).
- El bloqueo freemium es *visual y funcional a la vez*: los botones
  restringidos no solo se ven apagados, además el backend los rechazaría
  con 402 si alguien se saltara la UI (por ejemplo, llamando a la API
  directo con curl).
- El WebSocket se conecta a `/ws/projects/:id` a través del proxy de Vite
  (`vite.config.ts`), así que en desarrollo no necesitas configurar CORS
  para WebSockets por separado.

---

## 12. FASE 4 — Testing E2E con Cypress

Cypress ya estaba en tu `package.json` desde FASE 1 (como parte de las
versiones fijadas), así que si ya corriste `npm install` en `frontend/`
no necesitas instalar nada nuevo. Si acabas de descomprimir este zip,
corre `npm install` una vez dentro de `frontend/`.

### 12.1 Requisito: la app tiene que estar corriendo

Cypress no levanta Docker por ti — necesita que `docker compose up -d`
(el de desarrollo, FASE 1-3) ya esté corriendo, porque las pruebas visitan
`http://localhost:5173` de verdad.

```bash
docker compose ps   # confirma que db, backend y frontend estén "running"
```

### 12.2 Modo interactivo (recomendado la primera vez)

Abre la ventana de Cypress, donde ves el navegador ejecutando cada paso
en vivo — ideal para depurar:

```bash
cd frontend
npm run cypress:open
```

Elige "E2E Testing" → elige un navegador → haz clic en
`auth.cy.ts` o `freemium-paywall.cy.ts` para correrlos.

### 12.3 Modo headless (para CI o para correr todo de un jalón)

```bash
cd frontend
npm run cypress:run
```

### 12.4 Qué cubre cada archivo

**`cypress/e2e/auth.cy.ts`**
- Registro exitoso → aterriza en el dashboard
- Registro con correo duplicado → muestra error, no navega
- Login con credenciales incorrectas → muestra error
- Logout → regresa a `/login`
- Acceder a `/` sin sesión → redirige a `/login`

**`cypress/e2e/freemium-paywall.cy.ts`** (el flujo que originalmente
pediste: Registro → Simulación de Pago → Crear Proyecto)
- Usuario recién registrado ve el paywall y el botón "Nuevo proyecto"
  bloqueado
- Un pago con tarjeta rechazada NO desbloquea nada
- Un pago con la tarjeta de éxito (`4242...`) sí desbloquea la creación
- Crea un proyecto, crea una tarea, la marca como completada y verifica
  que la barra de progreso llegue a 100%
- Simula la expiración de la suscripción (endpoint `mock-expire`) y
  confirma que el paywall vuelve a aparecer — pero el proyecto ya creado
  sigue siendo visible (modo lectura, como se especificó)

### 12.5 Nota sobre `data-testid`

Para esta fase agregué atributos `data-testid` a los botones/inputs clave
(en vez de seleccionar por texto o clases CSS, que cambian seguido). Si
en el futuro modificas textos o estilos de la UI, las pruebas E2E no se
rompen mientras conserves esos `data-testid`.

---

## 13. Despliegue a producción

Esta sección asume que vas a desplegar en **un solo servidor** (VPS tipo
DigitalOcean/Linode/EC2) con Docker instalado. Si usas un proveedor
gestionado (Render, Railway, Fly.io, etc.) los pasos conceptuales son los
mismos, pero la mecánica de "un solo servidor + Docker Compose" cambia.

### 13.1 Diferencias clave vs. desarrollo

| | Desarrollo (`docker-compose.yml`) | Producción (`docker-compose.prod.yml`) |
|---|---|---|
| Frontend | Vite dev server (hot-reload) | Build estático servido por **Nginx** |
| Backend | `uvicorn --reload`, 1 proceso | `uvicorn --workers 4`, sin reload |
| Puertos expuestos | 5432, 8000, 5173 (todos al host) | Solo el 80 (Nginx). BD y backend quedan en la red interna |
| Volúmenes de código | Bind-mount (`./backend:/app`) | Ninguno — el código vive *dentro* de la imagen ya construida |
| CORS | Necesario (dominios distintos) | Casi irrelevante — Nginx sirve todo bajo el mismo dominio |

### 13.2 Checklist de seguridad OBLIGATORIO antes de desplegar

- [ ] `SECRET_KEY` real y aleatoria (`openssl rand -hex 32`), diferente a
      la de desarrollo — nunca reutilices la de `.env.example`.
- [ ] `POSTGRES_PASSWORD` fuerte y única, diferente a `saas_password_dev`.
- [ ] `FRONTEND_ORIGIN` apuntando a tu dominio real (no `localhost`).
- [ ] HTTPS habilitado (ver 13.5) — nunca sirvas JWTs sobre HTTP plano.
- [ ] Los archivos `.env`, `.env.production`, `backend/.env.production`
      **no están en git** (deben estar en `.gitignore`).
- [ ] El endpoint `POST /api/v1/subscriptions/mock-expire` es una utilería
      de demo — considera protegerlo con el rol admin o eliminarlo del
      router antes de un despliegue real orientado a usuarios finales.

### 13.3 Preparar los archivos de entorno de producción

```bash
# En la raíz del proyecto
cp .env.production.example .env
cp backend/.env.production.example backend/.env.production

# Edita ambos archivos y reemplaza TODOS los valores de ejemplo:
# - POSTGRES_PASSWORD (en los dos archivos, deben coincidir)
# - SECRET_KEY (genera una nueva)
# - FRONTEND_ORIGIN (tu dominio real)
# - OPENWEATHER_API_KEY
```

### 13.4 Construir y levantar en el servidor

```bash
docker compose -f docker-compose.prod.yml up -d --build
```

Aplica las migraciones (igual que en desarrollo, pero contra el
contenedor de producción):

```bash
docker compose -f docker-compose.prod.yml exec backend alembic upgrade head
```

Verifica:

```bash
docker compose -f docker-compose.prod.yml ps
curl http://TU_SERVIDOR/api/v1/health
```

Abre `http://TU_SERVIDOR` en el navegador — deberías ver la app completa
sirviéndose desde Nginx en el puerto 80.

### 13.5 HTTPS (obligatorio para un dominio real)

La forma más simple es poner **Caddy** o **Nginx + Certbot** delante del
contenedor `frontend` (que hoy escucha en el puerto 80), para que él
maneje el certificado TLS y le pase el tráfico. Ejemplo con Caddy
(auto-renueva certificados de Let's Encrypt sin configuración extra):

```bash
# En el servidor, fuera de este docker-compose:
sudo apt install -y caddy
```

`/etc/caddy/Caddyfile`:
```
tu-dominio-real.com {
    reverse_proxy localhost:80
}
```

```bash
sudo systemctl reload caddy
```

Con eso, `https://tu-dominio-real.com` queda servido con TLS válido, y
Caddy reenvía todo al contenedor Nginx del frontend (que a su vez le hace
proxy a `/api` y `/ws` hacia el backend, como ya vimos en 13.1).

### 13.6 Respaldos de la base de datos

```bash
# Backup manual
docker compose -f docker-compose.prod.yml exec db pg_dump -U saas_user_prod saas_projects_db > backup_$(date +%Y%m%d).sql

# Restaurar desde un backup
cat backup_20260803.sql | docker compose -f docker-compose.prod.yml exec -T db psql -U saas_user_prod -d saas_projects_db
```

Considera automatizar esto con un cron job diario en el servidor.

### 13.7 Actualizar la app tras un cambio de código

```bash
git pull   # o sube tus archivos nuevos al servidor
docker compose -f docker-compose.prod.yml up -d --build
docker compose -f docker-compose.prod.yml exec backend alembic upgrade head
```

---

## Resumen del proyecto completo

| Fase | Contenido | Estado |
|---|---|---|
| 1 | Entorno Docker (Postgres + FastAPI + Vite), estructura de carpetas | ✅ |
| 2 | Backend completo: modelos, auth JWT/RBAC, suscripciones, WebSockets, 18 tests Pytest | ✅ |
| 3 | Frontend completo: React + TS + Tailwind, gating freemium, 13 tests Jest | ✅ |
| 4 | Pruebas E2E con Cypress, guía de despliegue a producción | ✅ |

Este es un buen punto de portafolio: cubre el ciclo completo de un SaaS
freemium — desde el modelo de datos hasta un despliegue en producción con
HTTPS, pasando por autenticación, pagos simulados, tiempo real, y tres
niveles de testing (unitario, de integración y E2E).
