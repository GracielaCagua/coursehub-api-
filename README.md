## CourseHub API — Cursos, Estudiantes y Matrículas

API construida con NestJS y PostgreSQL que administra **Cursos**, **Estudiantes**, **Matrículas** y autenticación JWT. Los endpoints de negocio usan el prefijo de versión `/v1`. Incluye `ValidationPipe` global (`whitelist`, `forbidNonWhitelisted`, `transform`) y Pipes para validar identificadores de ruta.

### Endpoints

| Módulo          | Método | Ruta                   | Acceso                                               |
| --------------- | ------ | ---------------------- | ---------------------------------------------------- |
| Estado          | GET    | `/v1`                  | Público                                              |
| Bienvenida      | GET    | `/v1/welcome`          | Público                                              |
| Autenticación   | POST   | `/v1/auth/register`    | Público                                              |
| Autenticación   | POST   | `/v1/auth/login`       | Público                                              |
| Autenticación   | GET    | `/v1/auth/me`          | Bearer JWT                                           |
| Cursos          | GET    | `/v1/courses`          | Público; filtros y paginación                        |
| Cursos          | GET    | `/v1/courses/:id`      | Público                                              |
| Cursos          | POST   | `/v1/courses`          | Bearer JWT; docente o admin                          |
| Cursos          | PATCH  | `/v1/courses/:id`      | Bearer JWT; docente propietario o admin              |
| Cursos          | DELETE | `/v1/courses/:id`      | Bearer JWT; admin                                    |
| Estudiantes     | POST   | `/v1/students`         | Público                                              |
| Estudiantes     | GET    | `/v1/students`         | Público; filtros                                     |
| Estudiantes     | GET    | `/v1/students/:id`     | Público                                              |
| Estudiantes     | PATCH  | `/v1/students/:id`     | Público                                              |
| Estudiantes     | DELETE | `/v1/students/:id`     | Público                                              |
| Estudiantes     | PATCH  | `/v1/students/:id/status` | Público                                           |
| Matrículas      | POST   | `/v1/enrollments`      | Bearer JWT                                           |
| Matrículas      | GET    | `/v1/enrollments`      | Público; filtros y paginación                        |
| Matrículas      | DELETE | `/v1/enrollments/:id`  | Público                                              |

### Reglas de negocio de Matrículas

Antes de registrar una matrícula (`POST /v1/enrollments`), el servicio valida en orden:

1. Que el **estudiante exista** (404 si no).
2. Que el **curso exista** (404 si no).
3. Que el **estudiante esté activo** (400 si está inactivo).
4. Que **no exista ya** la misma combinación `studentId` + `courseId` (409 si está duplicada).

### Ejemplos de request / response

**Matrícula válida**

```http
POST /v1/enrollments
Content-Type: application/json

{ "studentId": 1, "courseId": 1 }
```

```json
// 201 Created
{ "id": 1, "studentId": 1, "courseId": 1 }
```

**Matrícula duplicada**

```http
POST /v1/enrollments
{ "studentId": 1, "courseId": 1 }
```

```json
// 409 Conflict
{
  "message": "El estudiante ya se encuentra matriculado en este curso",
  "error": "Conflict",
  "statusCode": 409
}
```

**Estudiante inactivo**

```http
POST /v1/enrollments
{ "studentId": 2, "courseId": 1 }
```

```json
// 400 Bad Request
{
  "message": "No se puede matricular a un estudiante inactivo",
  "error": "Bad Request",
  "statusCode": 400
}
```

**Curso inexistente**

```http
POST /v1/enrollments
{ "studentId": 1, "courseId": 999 }
```

```json
// 404 Not Found
{
  "message": "No existe un curso con el ID 999",
  "error": "Not Found",
  "statusCode": 404
}
```

**Filtros combinables**

```http
GET /v1/enrollments?studentId=1
```

```json
// 200 OK
[{ "id": 1, "studentId": 1, "courseId": 1 }]
```

**Cancelar una matrícula**

```http
DELETE /v1/enrollments/1
```

```json
// 200 OK
{ "id": 1, "studentId": 1, "courseId": 1 }
```

**Cancelar una matrícula inexistente**

```http
DELETE /v1/enrollments/1
```

```json
// 404 Not Found
{
  "message": "No existe una matrícula con el ID 1",
  "error": "Not Found",
  "statusCode": 404
}
```

### Historial de integración

- Se unificó la rama `practica` (gestión de Estudiantes) sobre `main` (Cursos) mediante `git merge`.
- Se registraron `CoursesModule`, `StudentsModule` y `EnrollmentsModule` en `AppModule`.
- Se creó `EnrollmentsModule` con `EnrollmentsController` y `EnrollmentsService`, manteniendo el controlador libre de reglas de negocio.

## Sesión 11 · Filtros, paginación y ordenamiento

`GET /v1/courses` acepta: `level`, `isPublished`, `page` (≥1, por defecto 1), `limit` (1–50, por defecto 10), `sortBy` (`id` | `title` | `level`) y `order` (`ASC` | `DESC`).

```http
GET /v1/courses?page=1&limit=3&sortBy=title&order=asc
```

```json
{
  "items": [
    {
      "id": 3,
      "title": "Arquitectura NestJS",
      "level": "intermediate",
      "isPublished": true
    }
  ],
  "meta": {
    "total": 9,
    "page": 1,
    "limit": 3,
    "totalPages": 3,
    "nextPage": 2,
    "previousPage": null
  }
}
```

Los parámetros inválidos responden 400 sin llegar al repositorio.

---

## Instalación y configuración (Semana 7)

### Requisitos

- Node.js 22.15 o superior
- PostgreSQL 14 o superior, con una base de datos llamada `coursehub`

### Pasos para iniciar

1. Clonar el repositorio e instalar dependencias:

```bash
   npm install
```

2. Copiar la plantilla de variables y completar la contraseña local de PostgreSQL:

```bash
   cp .env.example .env
```

3. Iniciar la API:

```bash
   npm run start:dev
```

> El archivo `.env` contiene credenciales reales y **nunca** debe subirse al repositorio (está en `.gitignore`).

### Variables de entorno

| Variable         | Obligatoria | Por defecto             | Descripción                                                 |
| ---------------- | ----------- | ----------------------- | ----------------------------------------------------------- |
| `NODE_ENV`       | No          | `development`           | `development`, `test` o `production`                        |
| `PORT`           | No          | `3000`                  | Puerto de la API                                            |
| `LOG_LEVEL`      | No          | `log`                   | `debug`, `log`, `warn` o `error`                            |
| `CORS_ORIGINS`   | No          | `http://localhost:5173` | Orígenes web permitidos, separados por comas                |
| `DB_HOST`        | Sí          | —                       | Host de PostgreSQL                                          |
| `DB_PORT`        | No          | `5432`                  | Puerto de PostgreSQL                                        |
| `DB_NAME`        | Sí          | —                       | Nombre de la base de datos                                  |
| `DB_USER`        | Sí          | —                       | Usuario de PostgreSQL                                       |
| `DB_PASSWORD`    | Sí          | —                       | Contraseña de PostgreSQL                                    |
| `JWT_SECRET`     | Sí          | —                       | Secreto aleatorio de al menos 32 caracteres; no se comparte |
| `JWT_EXPIRES_IN` | No          | `15m`                   | Duración del token de acceso                                |

Las variables se validan con Joi al iniciar. Si falta una obligatoria o tiene un valor inválido, la API no arranca e indica cuál es.

## Sesión 29 · Imagen Docker multietapa

La imagen separa compilación y ejecución: la etapa final instala únicamente dependencias de producción, copia `dist` y ejecuta el proceso con el usuario no privilegiado `node`. `.dockerignore` excluye dependencias locales, pruebas, resultados de compilación y archivos de entorno del contexto de construcción.

### Ejecutar el entorno local de práctica

Se requiere Docker Desktop con Docker Compose. Desde la raíz de `coursehub-api`:

1. Crea el archivo local de variables:

   ```powershell
   Copy-Item .env.example .env
   ```

2. Edita `.env`: reemplaza `DB_PASSWORD` y `JWT_SECRET` por valores locales de práctica. Usa un secreto JWT aleatorio de al menos 32 caracteres. No compartas ni confirmes `.env`.
3. Construye la imagen e inicia la API junto con PostgreSQL:

   ```powershell
   docker compose up --build -d
   ```

4. Comprueba el endpoint público y consulta los logs:

   ```powershell
   curl.exe -i http://localhost:3000/v1
   docker compose logs -f api
   ```

   La ruta `/v1` debe responder `200`. Detén el flujo de logs con `Ctrl+C`; los contenedores continúan ejecutándose.

5. Para detener el entorno conserva los datos de PostgreSQL:

   ```powershell
   docker compose down
   ```

   Para reiniciar la base de práctica desde cero, elimina también el volumen con `docker compose down --volumes`.

El Compose de esta sesión es solo para práctica local: usa `NODE_ENV=development` para crear el esquema automáticamente en la base desechable. La imagen final establece `NODE_ENV=production`, donde `synchronize` queda desactivado; antes de usarla con una base nueva se debe aplicar el esquema de producción mediante un proceso de migraciones. El proyecto todavía no incluye migraciones.

### Construcción y configuración externa

Para construir solo la imagen:

```powershell
docker build -t coursehub-api:local .
```

Al ejecutar la imagen fuera de Compose, proporciona las mismas variables requeridas por Joi (`DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` y `JWT_SECRET`) junto con las opcionales documentadas arriba. Por ejemplo, configura `DB_HOST` con un host alcanzable desde el contenedor (no `localhost` si PostgreSQL está en el host) y ejecuta `docker run --env-file .env -e NODE_ENV=production -p 3000:3000 coursehub-api:local`. La imagen no contiene `.env` ni valores de secretos.

No uses las credenciales de práctica en producción. Configura los secretos desde el entorno de ejecución autorizado y usa TLS para las conexiones externas.

### Política por ambiente

| Ambiente              | `synchronize`                                                               |
| --------------------- | --------------------------------------------------------------------------- |
| `development`         | `true`: TypeORM crea y actualiza las tablas automáticamente                 |
| `test` / `production` | `false`: el esquema no se modifica automáticamente (se usarían migraciones) |

### Propuesta de migración (tarea opcional)

Nombre: `AddCreditsToCourses1729200000000`

```ts
export class AddCreditsToCourses1729200000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "courses" ADD "credits" integer NOT NULL DEFAULT 3`,
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "courses" DROP COLUMN "credits"`);
  }
}
```

`up` agrega la columna `credits` a la tabla de cursos y `down` la elimina para revertir el cambio. No se ejecuta en esta etapa.
---

## Etapa 3 · Semana 8 · Cuentas y autenticación inicial

### Endpoints de acceso

| Método | Ruta             | Éxito                                                       | Errores                                         |
| ------ | ---------------- | ----------------------------------------------------------- | ----------------------------------------------- |
| POST   | `/v1/auth/register` | 201 `{ id, email, role, createdAt }`                        | 400 cuerpo inválido · 409 correo ya registrado  |
| POST   | `/v1/auth/login`    | 200 `{ accessToken, user: { id, email, role, createdAt } }` | 400 cuerpo inválido · 401 `Invalid credentials` |
| GET    | `/v1/auth/me`       | 200 `{ id, email, role }` con JWT Bearer válido             | 401 token ausente, inválido o expirado          |

Ambas rutas reciben `{ "email": string, "password": string }`. El correo se recorta y pasa a minúsculas; la contraseña debe tener entre 8 y 72 caracteres (bcrypt solo usa los primeros 72 bytes).
`POST /v1/enrollments` también requiere un JWT Bearer. Las rutas de lectura y cancelación de matrículas no se protegen en esta etapa.

## Sesión 18 · Verificación JWT y rutas protegidas

| Método      | Ruta                                                    | Acceso                 |
| ----------- | ------------------------------------------------------- | ---------------------- |
| POST        | `/v1/auth/register`                                        | Pública                |
| POST        | `/v1/auth/login`                                           | Pública                |
| GET         | `/v1/auth/me`                                              | Requiere JWT Bearer    |
| POST        | `/v1/enrollments`                                          | Requiere JWT Bearer    |
| Otras rutas | Cursos, estudiantes y lectura/cancelación de matrículas | Públicas en esta etapa |

La tabla y las decisiones de esta sección describen el cierre de la Sesión 18; la política vigente de cursos está en la Sesión 19.

`JwtAuthGuard` reutiliza la estrategia `jwt` de Passport. Esta extrae el Bearer del encabezado `Authorization`, verifica la firma y la expiración usando `JWT_SECRET`, y transforma `sub` y `email` en la identidad segura `{ id, email }` disponible en `req.user`. Un encabezado ausente, un esquema incorrecto, un token inválido o expirado, o una carga inválida producen `401`; el método protegido no se ejecuta. Los DTOs y las reglas de negocio siguen aplicándose a las solicitudes autenticadas.

La autenticación confirma la identidad, no los permisos: no se aplican roles ni se responde `403` por autorización en esta etapa.

### Decisiones de seguridad

- La contraseña se guarda solo como hash `bcrypt` (costo 12) en la columna `password_hash`.
- `passwordHash` tiene `select: false`: solo `UsersService.findByEmailWithPassword`, usado por el login, lo carga.
- Las respuestas se arman con `id`, `email` y `createdAt`; nunca se devuelve la entidad completa.
- El login usa `bcrypt.compare`. Correo inexistente y contraseña incorrecta devuelven el mismo 401 para no revelar qué cuentas existen.
- Después de validar las credenciales, el login emite un JWT de acceso con `sub` y `email`; el payload no contiene el hash ni la contraseña.
- `JWT_SECRET` (mínimo 32 caracteres) y `JWT_EXPIRES_IN` (por defecto `15m`) se configuran mediante variables de entorno. Genera un secreto aleatorio para el `.env` local; no uses el valor de ejemplo ni lo subas a Git. El JWT está firmado, no cifrado: su payload se puede leer.
- `GET /v1/auth/me` valida el JWT Bearer y devuelve la identidad del token. `POST /v1/enrollments` requiere autenticación; mantiene la validación del DTO y las reglas de existencia, estado activo y matrícula duplicada.
- `users.email` tiene restricción `UNIQUE`. Si dos registros simultáneos pasan la comprobación previa, el error `23505` de PostgreSQL se traduce a 409 sin exponer detalles del motor.
- `AuthModule` coordina el acceso y `UsersModule` administra la persistencia. `User` se mantiene separado de `Student`.
- Todavía no hay autorización por roles: se agrega en la semana 10.

### Demostración

Para demostrar el flujo de JWT (Sesión 17):

1. Inicia la API con `npm run start:dev`; no imprimas ni compartas el contenido de `.env`.
2. Señala en `.env.example` los nombres `JWT_SECRET` y `JWT_EXPIRES_IN`. El primero debe tener al menos 32 caracteres y el segundo usa `15m` por defecto. Los valores reales se mantienen en el entorno local.
3. Registra una cuenta de práctica o utiliza una cuenta existente mediante [`requests/v1/auth.http`](requests/v1/auth.http).
4. Haz login. Explica que la respuesta contiene `accessToken` y un `user` sin contraseña ni hash. El payload JWT transporta `sub`, `email`, `role`, `iat` y `exp`; está firmado, no cifrado. No incluyas el token completo en capturas o evidencia pública.
5. Ejecuta el login nombrado al inicio de [`requests/v1/auth-jwt.http`](requests/v1/auth-jwt.http). El cliente HTTP reutiliza su respuesta localmente en las solicitudes siguientes. Ejecuta `GET /v1/auth/me`: debe responder 200 con la identidad.
6. Ejecuta las solicitudes sin encabezado y con el token alterado: ambas deben responder 401.
7. Elige un estudiante y curso de práctica ya matriculados. Consulta su matrícula, intenta repetir `POST /v1/enrollments` sin token (401), y vuelve a consultar para verificar que no cambió. Con token válido, un cuerpo DTO inválido responde 400; la combinación duplicada responde 409. Esto comprueba que la autenticación no omite los DTOs ni las reglas de negocio y que el intento rechazado no duplica datos.
8. Revisa la estrategia Passport/JWT y el `JwtAuthGuard` compartido: `GET /v1/auth/me` y `POST /v1/enrollments` son las dos rutas protegidas de la práctica.

## Sesión 19 · Roles, permisos y propiedad de cursos

`User.role` usa el enum `admin`, `teacher` o `student` y las cuentas nuevas quedan como `student`. El rol se incluye en el JWT y en `GET /v1/auth/me`; los tokens de sesiones anteriores que no tengan rol se consideran `student`. No se acepta un rol fuera del enum.

| Acción                | Regla                                              | Resultado si no cumple                             |
| --------------------- | -------------------------------------------------- | -------------------------------------------------- |
| `POST /v1/courses`       | Admin o docente; quien crea queda como propietario | 401 sin token, 403 para estudiante                 |
| `PATCH /v1/courses/:id`  | Admin o docente propietario                        | 401 sin token, 403 para estudiante o docente ajeno |
| `DELETE /v1/courses/:id` | Solo admin                                         | 401 sin token, 403 para cualquier otro rol         |

`JwtAuthGuard` comprueba primero identidad; `RolesGuard` aplica los metadatos de `@Roles()`. La modificación también valida en `CoursesService` que el `id` del usuario autenticado sea el propietario. Los cursos antiguos sin propietario solo los puede actualizar un admin. El propietario se asigna desde `req.user`, nunca desde el cuerpo del cliente.

Para asignar de forma controlada los roles a cuentas locales ya registradas, ejecuta en tu base de práctica:

```sql
UPDATE users SET role = 'admin' WHERE email = 'admin.practice@example.local';
UPDATE users SET role = 'teacher' WHERE email = 'teacher.practice@example.local';
UPDATE users SET role = 'student' WHERE email = 'student.practice@example.local';
```

Inicia sesión de nuevo después de cambiar roles para obtener tokens actualizados. Configura contraseñas de práctica y `practiceOtherCourseId` (el id de un curso local existente) en el entorno local del cliente HTTP y ejecuta [`requests/roles-permissions.http`](requests/roles-permissions.http). Para probar la eliminación, establece ese id a un curso desechable y sin matrículas. Las claves mínimas para autorizar son `id`, `email` y `role`; `id` y `role` provienen del JWT firmado y el cuerpo no puede declarar propiedad.

En `development`, `synchronize` crea los campos y la relación de propiedad. En `test` y `production`, donde `synchronize` está desactivado, el esquema debe actualizarse mediante una migración antes de desplegar esta versión.

## Sesión 20 · Controles de seguridad para una API pública

La API permite únicamente los orígenes indicados por `CORS_ORIGINS` (separados por comas); por defecto, `http://localhost:5173`. Ajusta ese valor al origen real de tu frontend. Se permiten los métodos `GET`, `POST`, `PATCH`, `DELETE` y `OPTIONS`, y los encabezados `Content-Type` y `Authorization`. No se usa `*`. CORS solo limita qué sitios web pueden leer respuestas desde navegadores: no reemplaza JWT ni roles, y no bloquea solicitudes de Thunder Client, Postman o scripts. Thunder Client no es una herramienta para comprobar CORS desde un navegador.

`ThrottlerGuard` limita el tráfico general a 20 solicitudes por minuto por IP observada por la API; `POST /v1/auth/login` tiene un límite más estricto de 5 por minuto. Al superar el límite, la API responde `429 Too Many Requests` sin indicar si el correo o la contraseña eran correctos. La limitación predeterminada usa memoria del proceso; un despliegue con varias réplicas requiere almacenamiento compartido para aplicar un límite común. Detrás de un proxy, configura explícitamente la confianza del proxy antes de basar los límites en la IP original del cliente.

En local se permite `http://localhost`. En producción todo el tráfico debe usar HTTPS/TLS, normalmente terminado por el proxy o balanceador. JWT, contraseñas y secretos deben transmitirse únicamente por HTTPS; los secretos se configuran en el entorno de despliegue y no se guardan en Git.

Para verificar CORS con la página incluida en [`requests/cors-check.html`](requests/cors-check.html), abre una terminal en la raíz del proyecto y ejecuta `python -m http.server 5173 --bind 127.0.0.1 --directory requests`; abre `http://localhost:5173/cors-check.html` y pulsa `Probar GET /v1/courses (público)`, que debe mostrar `HTTP 200`. Pulsa `Probar GET /v1/auth/me (sin token)` para comprobar que un origen permitido sigue recibiendo `401` si falta la identidad. En otra terminal ejecuta `python -m http.server 5174 --bind 127.0.0.1 --directory requests` y abre la misma página en `http://localhost:5174/cors-check.html`; el navegador debe bloquear la lectura y mostrar el mensaje de error. CORS no impide que la solicitud llegue al servidor.

Ejecuta `npm run test:throttling` para verificar localmente que las primeras cinco solicitudes al login pasan y la sexta devuelve `429`. En Thunder Client, una vez que pase un minuto o reinicies la API, también puedes enviar seis solicitudes `POST /v1/auth/login` seguidas con un cuerpo válido para observar el mismo límite.

Usa solo cuentas y datos de práctica. El token puede aparecer en la respuesta del login del cliente HTTP; no lo muestres completo en evidencia pública ni lo copies al archivo.

## Etapa 3 · Semana 11 · Arquitectura mantenible y comportamiento transversal

### Componentes transversales

- `RequestLoggingMiddleware` se aplica una sola vez a las rutas de la API. Registra método, patrón de ruta, estado HTTP y duración; no registra URL completa, query string, encabezados ni cuerpo.
- `ApiExceptionFilter` se aplica globalmente. Los errores HTTP mantienen una forma `{ "statusCode", "message", "error" }`; los errores inesperados responden `500` con un mensaje genérico, sin traza ni detalles internos.
- `TimingInterceptor` se aplica globalmente desde `main.ts` y registra la duración del handler al completar o fallar. No transforma la respuesta ni consume las excepciones; el middleware registra además el tiempo total de la solicitud.
- `ValidationPipe` es global y `ParseIntPipe` valida parámetros numéricos de ruta. Las pruebas del filter provocan una excepción inesperada de forma aislada, sin exponer una ruta de fallo intencional en la API.

### Regla de actualización de cursos

`CoursesController` traduce HTTP y delega la actualización a `UpdateCourseUseCase`. El caso de uso depende del contrato pequeño `CourseUpdateRepository`, no de Nest HTTP ni de TypeORM. La regla de propietario (o administrador) está dentro del caso de uso. `TypeOrmCourseUpdateRepository` adapta ese contrato a la entidad y al repositorio TypeORM. Las pruebas del caso de uso usan un repositorio falso, sin iniciar rutas ni una base de datos.

### Demostración (hasta ocho minutos)

1. Inicia la API localmente y configura una cuenta docente de práctica y `practiceOtherCourseId` en el cliente HTTP. Ese id debe ser de un curso cuyo propietario sea otra cuenta docente.
2. Ejecuta las solicitudes de [`requests/architecture-week11.http`](requests/architecture-week11.http): actualización correcta `200`, id inválido `400`, curso inexistente `404` y docente ajena `403`.
3. En el código, señala el controlador (`courses.controller.ts`), la regla desacoplada (`application/update-course.use-case.ts`), el contrato del repositorio en ese mismo archivo y el adaptador de persistencia (`infrastructure/typeorm-course-update.repository.ts`).
4. Señala la aplicación transversal única en `app.module.ts` y `main.ts`, y las pruebas aisladas del caso de uso y del formato de errores.

Ejecuta `npm test -- --runInBand` y `npm run build` para validar la etapa. Usa únicamente cuentas locales de práctica y no incluyas tokens ni credenciales en capturas.

## Etapa 4 · Semana 12 · Pruebas unitarias que protegen reglas

Las pruebas unitarias del `UpdateCourseUseCase` usan un repositorio simulado y cubren actualización autorizada, curso inexistente y rechazo de un docente que no es propietario. Las pruebas del controlador verifican que delega el identificador, el DTO y el usuario autenticado, traduce los errores de negocio a `404`/`403` y vuelve a propagar errores inesperados. No se conectan a PostgreSQL ni realizan solicitudes de red.

Ejecuta la suite completa con `npm test -- --runInBand`; para revisar cobertura usa `npm test -- --coverage`.

### Demostración de la regla protegida

1. Ejecuta primero `npm test -- --runInBand`.
2. En `src/v1/courses/application/update-course.use-case.ts`, comenta temporalmente la condición de propiedad y el `throw new CourseOwnershipError()`. Ejecuta `npm test -- --runInBand src/v1/courses/application/update-course.use-case.spec.ts`: la prueba de docente ajeno debe fallar porque ya no se rechaza la actualización.
3. Restaura la regla y vuelve a ejecutar `npm test -- --runInBand`. Si se borrara esa prueba, una regresión que permita a cualquier docente modificar cursos ajenos quedaría sin protección unitaria.

## Etapa 4 · Semana 13 · Pruebas e2e

Las pruebas e2e inician la aplicación NestJS y envían solicitudes HTTP con Supertest. Para ejecutarlas contra una base aislada:

1. Crea la base PostgreSQL `coursehub_test`.
2. Copia `.env.test.example` a `.env.test.local` y completa localmente la contraseña de PostgreSQL. Este archivo está ignorado por Git; no compartas ni confirmes sus credenciales.
3. Ejecuta `npm run test:e2e -- --runInBand` dos veces. El entorno de pruebas solo permite la base `coursehub_test` y sincroniza allí el esquema.

La suite comprueba la ruta pública `GET /v1/courses`, la creación autenticada de un curso con rol docente y que `POST /v1/courses` sin token responda `401`. La prueba de escritura elimina el curso y el usuario de prueba al terminar, por lo que las ejecuciones son repetibles.

## Etapa 4 · Semana 14 · OpenAPI y documentación de seguridad

La API usa versionado URI explícito: los endpoints de negocio están bajo `/v1`. En desarrollo y pruebas, Swagger UI está disponible en `http://localhost:3000/docs` y el documento OpenAPI en `http://localhost:3000/docs-json`; ambos describen el mismo conjunto de rutas. La interfaz no se publica cuando `NODE_ENV=production`.

Los recursos Authentication, Courses, Enrollments y Students incluyen sus DTO, respuestas y errores HTTP relevantes. Las operaciones que realmente requieren JWT declaran el esquema Bearer; los endpoints protegidos de cursos documentan `401` y `403`. El formato de error coincide con `ApiExceptionFilter`.

### Comprobar el contrato

1. Inicia la API local con `npm run start:dev`.
2. Abre `http://localhost:3000/docs` y señala el login, `GET /v1/courses` y `GET /v1/auth/me`. En `POST /v1/courses`, revisa el esquema `bearerAuth` y las respuestas `401` y `403`.
3. Importa `postman/collections/coursehub-local.postman_collection.json` en Postman y selecciona el entorno `postman/environments/coursehub-local.postman_environment.json`.
4. Completa `email` y `password` solo en las variables locales de Postman con una cuenta de práctica docente o administradora. Ejecuta las solicitudes en orden: registro de práctica, login, cursos públicos, identidad protegida, creación protegida y rechazo sin token. El token se guarda automáticamente como variable de entorno.
5. No exportes ni confirmes un entorno que contenga contraseña o token. El archivo de entorno de ejemplo contiene valores sensibles vacíos.

El conjunto e2e verifica `/docs-json`, la versión de OpenAPI, las rutas `/v1` y los requisitos de seguridad junto con las respuestas HTTP reales.

## Sesión 28 · Versionado e integración con un cliente

El versionado URI se configura antes de generar OpenAPI y usa `/v1` en los endpoints de negocio. La colección Postman importa solicitudes de registro y login, lectura pública, lectura protegida y escritura protegida. El registro genera un correo aleatorio `example.test` y una contraseña efímera para no guardar datos personales o credenciales en el repositorio.

La solicitud de registro genera una cuenta estudiantil aleatoria en la base local y no la elimina automáticamente; ejecútala solo cuando quieras comprobar el registro. La solicitud final `Comprobar rechazo sin token (401)` desactiva explícitamente la autenticación y ejecuta `GET /v1/auth/me`. Sus pruebas verifican el estado HTTP `401` y el formato `{ statusCode, message, error }` que devuelve el filtro global. Para la escritura permitida, configura localmente una cuenta con rol docente o administrador.

La prueba e2e también comprueba `403` cuando un estudiante autenticado intenta crear un curso. Ejecuta `npm run test:e2e -- --runInBand` para verificar el contrato y ambos resultados de autorización contra la base de pruebas.

## Sesión 30 · Carga básica y extensión GraphQL

### Hipótesis y límites de la prueba de carga

Hipótesis de práctica: en el entorno local de Docker, una serie de 12 solicitudes a `GET /v1/courses`, con un máximo de dos solicitudes simultáneas, completa sin errores HTTP. El script registra los estados y las latencias mínima, media, p95 y máxima. Este resultado describe únicamente esta ejecución; no certifica capacidad ni rendimiento de producción.

Ejecuta `npm run test:load`. El script tiene la URL de destino fija en `127.0.0.1`, realiza como máximo 12 solicitudes y aplica un timeout de cinco segundos; no permite dirigir la carga a servicios externos. La API limita solicitudes a 20 por minuto, por lo que espera al menos un minuto antes de repetir la medición. Guarda la salida JSON como evidencia junto con el entorno local utilizado.

### Consulta GraphQL de cursos

La extensión añade una consulta pública `courses` en `POST /graphql`, en paralelo al endpoint REST existente. Reutiliza `CoursesService`, devuelve como máximo los diez cursos de la primera página y solo expone `id`, `title`, `level` e `isPublished`. El límite global de solicitudes de la API también aplica a GraphQL; la introspección se desactiva en producción.

Reconstruye el entorno local con `docker compose up --build -d` y comprueba la consulta en PowerShell:

```powershell
$graphqlBody = @{ query = '{ courses { id title level isPublished } }' } | ConvertTo-Json -Compress
Invoke-RestMethod -Uri 'http://localhost:3000/graphql' -Method Post -ContentType 'application/json' -Body $graphqlBody
```

La respuesta debe incluir `data.courses`. La prueba del resolver verifica que se usan los valores de paginación por defecto y que la respuesta GraphQL no expone campos adicionales del modelo.

Valida con `npm test -- --runInBand src/courses/graphql/courses.resolver.spec.ts`, `npm run build` y, con el entorno local iniciado, `npm run test:load`.

## Sesión 31 · Revisión integral y corrección priorizada

| Riesgo identificado | Impacto | Esfuerzo | Decisión |
| ------------------- | ------- | -------- | -------- |
| Pruebas unitarias de estudiantes no configuraban sus dependencias y la prueba de estado esperaba el texto predeterminado de NestJS | Alto | Bajo | Corregido en esta sesión con dobles de prueba y una expectativa alineada con el mensaje actual |
| Falta comprobar el workflow de GitHub Actions en esta rama | Alto | Bajo | Workflow añadido en `.github/workflows/quality.yml`; pendiente de ejecutar en GitHub Actions tras publicar la rama |
| No hay migraciones TypeORM para crear o actualizar el esquema en producción | Alto | Alto | Pendiente; Docker Compose sigue siendo un procedimiento de práctica local |

La corrección seleccionada mantiene las reglas de negocio intactas: las pruebas de estudiantes ahora inyectan un servicio/repositorio simulado y verifican la delegación de filtros y el filtrado por estado activo. La prueba del controlador de estado espera el mensaje que la API devuelve actualmente.

### Guion de demostración actualizado

1. Ejecuta `npm test -- --runInBand` y muestra que la suite unitaria termina sin fallos.
2. Ejecuta `npm run lint` y `npm run build` para mostrar las verificaciones estáticas y la compilación.
3. Con PostgreSQL de pruebas y `.env.test.local` configurados, ejecuta `npm run test:e2e -- --runInBand`; muestra el acceso público, los rechazos `401`/`403` y la escritura permitida.
4. Presenta `/docs` y la consulta GraphQL `courses`; explica que GraphQL reutiliza `CoursesService` y limita los campos expuestos.
5. Expón los límites pendientes: el workflow debe confirmarse en GitHub Actions y aún no hay migraciones de producción. No presentes el Compose local como despliegue de producción.

## Sesión 32 · Demostración y defensa técnica

### Guion de demostración

1. **Problema y alcance:** CourseHub API permite gestionar cursos, estudiantes y matrículas. Los actores de práctica son estudiantes, docentes y administradores.
2. **Arquitectura:** muestra `GET /v1/courses` desde el controlador al servicio y persistencia. Para la actualización de cursos, explica el flujo `CoursesController` → `UpdateCourseUseCase` → `CourseUpdateRepository` → adaptador TypeORM.
3. **Seguridad:** inicia sesión con una cuenta de práctica. Explica que `401` significa que falta una identidad válida y `403` que la identidad autenticada no tiene permiso. Demuestra rechazo sin token y rechazo de rol insuficiente; no muestres tokens.
4. **Calidad:** ejecuta `npm test -- --runInBand` y `npm run test:e2e -- --runInBand`; señala además que GitHub Actions ejecuta lint, pruebas unitarias, e2e y build. El resultado remoto se confirma después de publicar la rama.
5. **Contrato y operación:** abre `/docs`, enseña la configuración de ejemplo sin valores reales y ejecuta el entorno local reproducible con `docker compose up --build -d`.
6. **Extensión y límite:** demuestra `POST /graphql` con `{ courses { id title level isPublished } }`. La consulta reutiliza el servicio existente y solo expone esos campos. Declara que aún no hay migraciones de producción y prioriza agregarlas antes de un despliegue real.

Usa cuentas y datos de práctica. Si falla Docker o la conexión local, muestra las capturas y resultados guardados como contingencia, aclarando que no sustituyen una demostración en vivo.

### Respuestas para la defensa

- **¿Por qué la regla de actualización vive en un caso de uso?** Mantiene autorización y regla de negocio fuera del controlador HTTP y de TypeORM; se prueba con un repositorio simulado.
- **¿Cuál es la diferencia entre `401` y `403`?** `401` indica que no se autenticó una identidad válida; `403` indica que la identidad sí existe, pero no tiene permiso para esa operación.
- **¿Qué prueba detecta una regresión importante?** La prueba unitaria de propiedad rechaza a un docente ajeno; las e2e comprueban el acceso público, el rechazo sin token y el permiso por rol.
- **¿Cómo puede iniciar otra persona la aplicación sin recibir secretos?** Copia `.env.example` a `.env`, agrega credenciales locales propias y ejecuta Compose; `.env` no se publica.
- **¿Cuál es el límite técnico y la mejora prioritaria?** No hay migraciones TypeORM para producción; la siguiente mejora es crear y probar migraciones antes de desplegar contra una base nueva.
