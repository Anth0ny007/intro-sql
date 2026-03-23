const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

describe('Ejercicio 02: JOINs y Relaciones', () => {
  let db;
  
  beforeAll((done) => {
    const dbPath = path.join(__dirname, '..', 'database', 'exercises.db');
    db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        console.error('Error al conectar con la base de datos:', err);
        done(err);
      } else {
        done();
      }
    });
  });
  
  afterAll((done) => {
    if (db) {
      db.close(done);
    } else {
      done();
    }
  });
  
  function runQuery(query) {
    return new Promise((resolve, reject) => {
      db.all(query, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }
  
  function getStudentQuery() {
    const studentPath = path.join(__dirname, '..', 'exercises', '02-joins-relations', 'student.sql');
    if (fs.existsSync(studentPath)) {
      return fs.readFileSync(studentPath, 'utf-8');
    }
    return '';
  }
  
  test('Tarea 1: Debe obtener estudiantes con sus cursos usando JOINs', async () => {
    const query = `
      SELECT s.name as student_name, c.name as course_name
      FROM students s
      INNER JOIN enrollments e ON s.id = e.student_id
      INNER JOIN courses c ON e.course_id = c.id
      ORDER BY s.name, c.name;
    `;
    
    const result = await runQuery(query);
    
    expect(result.length).toBeGreaterThan(0);
    expect(result[0]).toHaveProperty('student_name');
    expect(result[0]).toHaveProperty('course_name');
    
    // Verificar que no hay valores null (INNER JOIN correcto)
    result.forEach(row => {
      expect(row.student_name).not.toBeNull();
      expect(row.course_name).not.toBeNull();
    });
  });
  
  test('Tarea 2: Debe encontrar estudiantes en "Bases de Datos" con calificaciones', async () => {
    const query = `
      SELECT s.name as student_name, e.grade
      FROM students s
      INNER JOIN enrollments e ON s.id = e.student_id
      INNER JOIN courses c ON e.course_id = c.id
      WHERE c.name = 'Bases de Datos'
      ORDER BY e.grade DESC;
    `;
    
    const result = await runQuery(query);
    
    expect(result.length).toBeGreaterThan(0);
    expect(result[0]).toHaveProperty('student_name');
    expect(result[0]).toHaveProperty('grade');
    
    // Verificar que están ordenados por calificación descendente
    for (let i = 1; i < result.length; i++) {
      expect(result[i].grade <= result[i-1].grade).toBe(true);
    }
  });
  
  test('Tarea 3: Debe calcular promedio de calificaciones por curso', async () => {
    const query = `
      SELECT c.name as course_name, ROUND(AVG(e.grade), 2) as average_grade
      FROM courses c
      INNER JOIN enrollments e ON c.id = e.course_id
      GROUP BY c.id, c.name
      ORDER BY average_grade DESC;
    `;
    
    const result = await runQuery(query);
    
    expect(result.length).toBeGreaterThan(0);
    expect(result[0]).toHaveProperty('course_name');
    expect(result[0]).toHaveProperty('average_grade');
    
    // Verificar que los promedios son números válidos
    result.forEach(row => {
      expect(typeof row.average_grade).toBe('number');
      expect(row.average_grade).toBeGreaterThanOrEqual(0);
      expect(row.average_grade).toBeLessThanOrEqual(10);
    });
  });
  
  test('Tarea 4: Debe listar estudiantes con calificación superior a 8.0', async () => {
    const query = `
      SELECT DISTINCT s.name as student_name
      FROM students s
      INNER JOIN enrollments e ON s.id = e.student_id
      WHERE e.grade > 8.0
      ORDER BY s.name;
    `;
    
    const result = await runQuery(query);
    
    expect(result.length).toBeGreaterThan(0);
    expect(result[0]).toHaveProperty('student_name');
    
    // Verificar que no hay duplicados (DISTINCT)
    const names = result.map(r => r.student_name);
    const uniqueNames = [...new Set(names)];
    expect(names.length).toBe(uniqueNames.length);
  });
  
  test('Verificación de sintaxis: La consulta del estudiante debe ejecutarse sin errores', async () => {
    const studentQuery = getStudentQuery();
    
    if (studentQuery.trim()) {
      // Dividir consultas por punto y coma y ejecutar cada una
      const queries = studentQuery.split(';').filter(q => q.trim() && !q.trim().startsWith('--'));
      
      for (const query of queries) {
        if (query.trim()) {
          await expect(runQuery(query.trim())).resolves.toBeDefined();
        }
      }
    }
  });
  
  test('Validación de estructura: Los JOINs deben usar las claves foráneas correctas', async () => {
    // Verificar que las tablas tienen las relaciones correctas
    const foreignKeyQuery = `
      SELECT s.name, c.name, e.grade 
      FROM students s, courses c, enrollments e 
      WHERE s.id = e.student_id AND c.id = e.course_id
      LIMIT 1;
    `;
    
    const result = await runQuery(foreignKeyQuery);
    expect(result.length).toBe(1);
  });
});
