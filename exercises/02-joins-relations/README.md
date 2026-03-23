# Ejercicio 2: JOINs y Relaciones

## Objetivo
Practicar consultas con JOIN para combinar datos de múltiples tablas relacionadas.

## Descripción
Trabajarás con las tablas `students`, `courses`, y `enrollments` para obtener información sobre las inscripciones de estudiantes en cursos.

### Estructura de las tablas:

#### `students`
- `id`: ID del estudiante
- `name`: Nombre del estudiante
- `email`: Email del estudiante

#### `courses` 
- `id`: ID del curso
- `name`: Nombre del curso
- `credits`: Créditos del curso

#### `enrollments`
- `id`: ID de la inscripción
- `student_id`: ID del estudiante (FK)
- `course_id`: ID del curso (FK) 
- `grade`: Calificación obtenida

## Tareas

### Tarea 1
Obtén una lista de todos los estudiantes con los cursos en los que están inscritos (nombre del estudiante y nombre del curso).

### Tarea 2
Encuentra todos los estudiantes que están inscritos en "Bases de Datos" junto con sus calificaciones.

### Tarea 3
Calcula el promedio de calificaciones por curso (nombre del curso y promedio).

### Tarea 4
Lista los estudiantes que tienen una calificación superior a 8.0 en cualquier curso.

## Pistas
- Usa `INNER JOIN` para combinar tablas relacionadas
- Usa `WHERE` después de los JOINs para filtrar
- Usa `GROUP BY` con funciones de agregación como `AVG()`
- Usa `HAVING` para filtrar resultados agregados
