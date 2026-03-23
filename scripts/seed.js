const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '..', 'database', 'exercises.db');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('❌ Error al conectar con la base de datos:', err.message);
    process.exit(1);
  } else {
    console.log('✓ Conectado a la base de datos');
  }
});

// Datos de seed
const seedData = `
-- Insertar estudiantes
INSERT OR REPLACE INTO students (id, name, email) VALUES
(1, 'Ana García', 'ana.garcia@email.com'),
(2, 'Carlos López', 'carlos.lopez@email.com'),
(3, 'María Rodríguez', 'maria.rodriguez@email.com'),
(4, 'Juan Pérez', 'juan.perez@email.com'),
(5, 'Laura Martínez', 'laura.martinez@email.com'),
(6, 'Pedro Sánchez', 'pedro.sanchez@email.com'),
(7, 'Sofia Herrera', 'sofia.herrera@email.com'),
(8, 'Diego Torres', 'diego.torres@email.com');

-- Insertar cursos
INSERT OR REPLACE INTO courses (id, name, description, credits) VALUES
(1, 'Bases de Datos', 'Introducción a bases de datos relacionales', 4),
(2, 'Programación Web', 'Desarrollo de aplicaciones web modernas', 3),
(3, 'Algoritmos', 'Estructuras de datos y algoritmos', 4),
(4, 'Redes de Computadoras', 'Fundamentos de redes y protocolos', 3),
(5, 'Ingeniería de Software', 'Metodologías de desarrollo de software', 3);

-- Insertar profesores
INSERT OR REPLACE INTO teachers (id, name, department, email, hire_date, salary) VALUES
(1, 'Dr. Roberto Silva', 'Ciencias de la Computación', 'roberto.silva@universidad.edu', '2015-08-15', 75000.00),
(2, 'Dra. Carmen Vega', 'Ciencias de la Computación', 'carmen.vega@universidad.edu', '2018-01-20', 68000.00),
(3, 'Prof. Miguel Santos', 'Matemáticas', 'miguel.santos@universidad.edu', '2012-03-10', 72000.00),
(4, 'Dra. Isabel Morales', 'Ciencias de la Computación', 'isabel.morales@universidad.edu', '2020-09-01', 65000.00);

-- Insertar inscripciones
INSERT OR REPLACE INTO enrollments (student_id, course_id, grade) VALUES
(1, 1, 8.5), (1, 2, 9.0), (1, 3, 7.5),
(2, 1, 7.0), (2, 4, 8.0),
(3, 2, 9.5), (3, 3, 8.0), (3, 5, 8.5),
(4, 1, 6.5), (4, 2, 7.5), (4, 4, 7.0),
(5, 3, 9.0), (5, 5, 8.0),
(6, 1, 8.0), (6, 4, 7.5),
(7, 2, 8.5), (7, 3, 9.0), (7, 5, 9.5),
(8, 1, 7.5), (8, 4, 8.5);

-- Insertar asignaciones de cursos
INSERT OR REPLACE INTO course_assignments (teacher_id, course_id, semester, year) VALUES
(1, 1, 'Fall', 2024), (1, 3, 'Spring', 2024),
(2, 2, 'Fall', 2024), (2, 5, 'Spring', 2024),
(3, 3, 'Fall', 2024), (4, 4, 'Fall', 2024), (4, 5, 'Fall', 2024);

-- Insertar productos
INSERT OR REPLACE INTO products (id, name, category, price, stock) VALUES
(1, 'Laptop Dell XPS 13', 'Computadoras', 1299.99, 15),
(2, 'iPhone 14', 'Teléfonos', 999.99, 25),
(3, 'Samsung Galaxy S23', 'Teléfonos', 899.99, 20),
(4, 'iPad Air', 'Tablets', 599.99, 12),
(5, 'MacBook Pro', 'Computadoras', 2199.99, 8),
(6, 'AirPods Pro', 'Accesorios', 249.99, 50),
(7, 'Monitor LG 27"', 'Monitores', 329.99, 18),
(8, 'Teclado Mecánico', 'Accesorios', 129.99, 30);

-- Insertar órdenes
INSERT OR REPLACE INTO orders (id, customer_name, total_amount, order_date, status) VALUES
(1, 'Ana García', 1549.98, '2024-01-15 10:30:00', 'completed'),
(2, 'Carlos López', 999.99, '2024-01-16 14:20:00', 'completed'),
(3, 'María Rodríguez', 2449.98, '2024-01-17 09:15:00', 'shipped'),
(4, 'Juan Pérez', 379.98, '2024-01-18 16:45:00', 'pending'),
(5, 'Laura Martínez', 729.98, '2024-01-19 11:00:00', 'completed');

-- Insertar items de órdenes
INSERT OR REPLACE INTO order_items (order_id, product_id, quantity, unit_price) VALUES
(1, 1, 1, 1299.99), (1, 6, 1, 249.99),
(2, 2, 1, 999.99),
(3, 5, 1, 2199.99), (3, 6, 1, 249.99),
(4, 7, 1, 329.99), (4, 8, 1, 129.99), (4, 6, 1, 249.99),
(5, 4, 1, 599.99), (5, 8, 1, 129.99);
`;

db.exec(seedData, (err) => {
  if (err) {
    console.error('❌ Error al insertar datos de prueba:', err.message);
  } else {
    console.log('✅ Datos de prueba insertados exitosamente');
    
    // Verificar datos insertados
    db.all("SELECT COUNT(*) as count FROM students", (err, rows) => {
      if (!err) console.log(`📊 Estudiantes: ${rows[0].count}`);
    });
    
    db.all("SELECT COUNT(*) as count FROM courses", (err, rows) => {
      if (!err) console.log(`📚 Cursos: ${rows[0].count}`);
    });
    
    db.all("SELECT COUNT(*) as count FROM products", (err, rows) => {
      if (!err) console.log(`🛒 Productos: ${rows[0].count}`);
    });
    
    db.all("SELECT COUNT(*) as count FROM orders", (err, rows) => {
      if (!err) console.log(`📦 Órdenes: ${rows[0].count}`);
    });
  }
  
  db.close((err) => {
    if (err) {
      console.error('❌ Error al cerrar la base de datos:', err.message);
    } else {
      console.log('✓ Base de datos cerrada correctamente');
      console.log('🎉 ¡Datos de prueba cargados! Ya puedes usar el servidor.');
    }
  });
});
