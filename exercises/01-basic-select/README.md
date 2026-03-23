# Ejercicio 1: Consultas Básicas de Selección

## Objetivo
Practicar consultas SELECT básicas con filtros y ordenamiento.

## Descripción
En este ejercicio trabajarás con la tabla `students` que contiene información de estudiantes universitarios.

### Estructura de la tabla `students`:
- `id`: Identificador único del estudiante
- `name`: Nombre completo del estudiante  
- `email`: Correo electrónico
- `created_at`: Fecha de registro

## Tareas

### Tarea 1
Selecciona todos los estudiantes ordenados por nombre alfabéticamente.

### Tarea 2
Encuentra todos los estudiantes cuyo nombre contenga "García".

### Tarea 3
Obtén el nombre y email de todos los estudiantes, ordenados por fecha de registro (más recientes primero).

## Datos de ejemplo
```
id | name            | email                    | created_at
1  | Ana García      | ana.garcia@email.com     | 2024-01-15 10:00:00
2  | Carlos López    | carlos.lopez@email.com   | 2024-01-16 11:00:00
3  | María Rodríguez | maria.rodriguez@email.com| 2024-01-17 12:00:00
```

## Pistas
- Usa `WHERE` para filtrar resultados
- Usa `ORDER BY` para ordenar
- Usa `LIKE` con `%` para búsquedas parciales
- Usa `DESC` para orden descendente
