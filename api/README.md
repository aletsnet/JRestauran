# PuntoRestauran API

API REST para el sistema Punto Restauran.

## Requisitos

- Java 17+
- Maven 3.6+

## Ejecutar

```bash
cd api
mvn spring-boot:run
```

## Endpoints

### Salud
- `GET /api/health` - Estado de la API
- `GET /api/ping` - Verificar conectividad

### Autenticación
- `POST /api/auth/login` - Iniciar sesión
- `POST /api/auth/logout` - Cerrar sesión
- `GET /api/auth/validate` - Validar token

### Esquema
- `GET /api/schema` - Obtener esquema JSON
- `POST /api/schema/generate` - Generar desde SQL
- `PUT /api/schema` - Actualizar esquema
- `POST /api/schema/upload` - Cargar archivo
- `GET /api/schema/validate` - Validar BD
- `GET /api/schema/tables` - Listar tablas
- `GET /api/schema/tables/{name}` - Estructura tabla

### Tablas (CRUD Genérico)
- `GET /api/tables` - Tablas disponibles
- `GET /api/tables/{table}` - Datos (paginación)
- `GET /api/tables/{table}/columns` - Columnas
- `GET /api/tables/{table}/{id}` - Registro por ID
- `POST /api/tables/{table}` - Crear registro
- `PUT /api/tables/{table}/{id}` - Actualizar
- `DELETE /api/tables/{table}/{id}` - Eliminar

### Rutas
- `GET /api/routes` - Todas las rutas

## Ejemplo Login

```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

## Usuario por defecto

- Usuario: `admin`
- Contraseña: `admin123`

## Sesión

- Duración: 7 días
- Se renueva con actividad
- Se cierra explícitamente o por inactividad
