[![Open in Codespaces](https://classroom.github.com/assets/launch-codespace-2972f46106e565e64193e422d61a12cf1da4916b45550586e14ef0a7c637dd04.svg)](https://classroom.github.com/open-in-codespaces?assignment_repo_id=23334590)
Nuria no este país. Con lágrimas endoso. # SQL Exercises Server

Servidor de ejercicios SQL para GitHub Classroom con autograding, SQLite y testing automatizado.

## 🚀 Características

- **DevContainer**: Entorno de desarrollo completamente configurado
- **SQLite**: Base de datos ligera y fácil de usar
- **Hot Reload**: Servidor con recarga automática para desarrollo
- **Interface Web**: Editor SQL integrado con syntax highlighting
- **WebSocket**: Actualizaciones en tiempo real
- **Jest Testing**: Tests automatizados para autograding
- **GitHub Classroom**: Integración completa con autograding

## 🏗️ Estructura del Proyecto

```
sqltemplate/
├── .devcontainer/          # Configuración del DevContainer
├── database/              # Base de datos SQLite
├── exercises/             # Ejercicios SQL organizados
│   ├── 01-basic-select/   # Ejercicio 1: SELECT básico
│   └── 02-joins-relations/# Ejercicio 2: JOINs
├── public/                # Interface web
├── scripts/               # Scripts de configuración
├── tests/                 # Tests de Jest para autograding
├── server.js              # Servidor Express principal
└── package.json           # Dependencias y scripts
```

## 🛠️ Instalación y Configuración

### Opción 1: DevContainer (Recomendado)

1. Abre el proyecto en VS Code.
2. Instala la extensión "Dev Containers".
3. Presiona `Ctrl+Shift+P` y selecciona "Dev Containers: Reopen in Container".
4. Espera a que se configure el entorno automáticamente.

### Opción 2: Local

```bash
# Instalar dependencias
npm install

# Configurar base de datos
npm run setup

# Cargar datos de prueba
npm run seed

# Iniciar servidor de desarrollo
npm run dev
```

## 🎯 Uso

### Para Estudiantes

1. Abre http://localhost:3000 en tu navegador
2. Selecciona un ejercicio de la lista, en la esquina izquierda. 
![Ejercicios](image.png)
3. Lee la descripción del ejercicio.
4. Escribe tu consulta SQL en el editor.
5. Haz clic en "Ejecutar" para probar tu consulta.
![alt text](image-1.png)
6. Haz clic en "Guardar" para guardar tu progreso.
7. Haz clic en "Probar" para ejecutar los tests.

## 📊 Base de Datos

El proyecto incluye una base de datos SQLite con las siguientes tablas:

- **students**: Información de estudiantes
- **courses**: Catálogo de cursos
- **enrollments**: Inscripciones y calificaciones
- **teachers**: Información de profesores
- **products**: Catálogo de productos (e-commerce)
- **orders**: Órdenes de compra
- **order_items**: Detalles de órdenes

## 🧪 Testing

Los tests están organizados por ejercicio y validan:

- **Sintaxis**: Las consultas se ejecutan sin errores
- **Resultados**: Los datos devueltos son correctos
- **Estructura**: Las consultas usan las técnicas apropiadas
- **Rendimiento**: Las consultas son eficientes


## 🎨 Interface Web

La interface incluye:

- **Editor SQL**: Con syntax highlighting y autocompletado
- **Lista de Ejercicios**: Navegación fácil entre ejercicios
- **Resultados**: Visualización tabular de resultados
- **Estado en Tiempo Real**: WebSocket para actualizaciones instantáneas

## 📝 Ejercicios Incluidos

### 01-basic-select
- Consultas SELECT básicas
- Filtros con WHERE
- Ordenamiento con ORDER BY
- Búsquedas con LIKE

### 02-joins-relations  
- INNER JOINs entre tablas
- Consultas con múltiples tablas
- Agregaciones con GROUP BY
- Filtros con HAVING

## 🔧 Scripts Disponibles

```json
{
  "start": "node server.js",           // Iniciar servidor producción
  "dev": "nodemon server.js",          // Servidor con hot reload
  "test": "jest",                      // Ejecutar tests
  "test:watch": "jest --watch",        // Tests en modo watch
  "test:ci": "jest --ci --coverage",   // Tests para CI/CD
  "setup": "node scripts/setup.js",    // Configurar BD
  "seed": "node scripts/seed.js",      // Cargar datos de prueba
  "grade": "npm test -- --json --outputFile=results.json" // Autograding
}
```
## 📋 Requisitos

- Node.js 18+
- SQLite3
- VS Code (recomendado)
- Git
