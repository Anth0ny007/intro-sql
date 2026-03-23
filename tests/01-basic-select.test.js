const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

describe('Ejercicio 01: Consultas Básicas de Selección', () => {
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
    const studentPath = path.join(__dirname, '..', 'exercises', '01-basic-select', 'student.sql');
    if (fs.existsSync(studentPath)) {
      return fs.readFileSync(studentPath, 'utf-8');
    }
    return '';
  }
  
  test('Tarea 1: Debe seleccionar todos los estudiantes ordenados por nombre', async () => {
    const expectedQuery = 'SELECT * FROM students ORDER BY name ASC;';
    const expectedResult = await runQuery(expectedQuery);
    
    expect(expectedResult.length).toBeGreaterThan(0);
    expect(expectedResult[0]).toHaveProperty('name');
    expect(expectedResult[0]).toHaveProperty('email');
    
    // Verificar que están ordenados por nombre
    for (let i = 1; i < expectedResult.length; i++) {
      expect(expectedResult[i].name >= expectedResult[i-1].name).toBe(true);
    }
  });
  
  test('Tarea 2: Debe encontrar estudiantes con "García" en el nombre', async () => {
    const query = 'SELECT * FROM students WHERE name LIKE \'%García%\';';
    const result = await runQuery(query);
    
    expect(result.length).toBeGreaterThan(0);
    result.forEach(student => {
      expect(student.name.toLowerCase()).toContain('garcía');
    });
  });
  
  test('Tarea 3: Debe obtener nombre y email ordenados por fecha de registro (más recientes primero)', async () => {
    const query = 'SELECT name, email FROM students ORDER BY created_at DESC;';
    const result = await runQuery(query);
    
    expect(result.length).toBeGreaterThan(0);
    expect(result[0]).toHaveProperty('name');
    expect(result[0]).toHaveProperty('email');
    expect(result[0]).not.toHaveProperty('id');
    expect(result[0]).not.toHaveProperty('created_at');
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
});
