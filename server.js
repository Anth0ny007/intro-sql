const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const bodyParser = require('body-parser');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');
const fs = require('fs');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
}));
app.use(cors());
app.use(morgan('combined'));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Servir archivos estáticos
app.use(express.static(path.join(__dirname, 'public')));

// Base de datos SQLite
const dbPath = path.join(__dirname, 'database', 'exercises.db');
let db = null;

// Inicializar base de datos
function initDatabase() {
  return new Promise((resolve, reject) => {
    db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        console.error('Error al conectar con la base de datos:', err.message);
        reject(err);
      } else {
        console.log('Conectado a la base de datos SQLite');
        resolve();
      }
    });
  });
}

// Ejecutar consulta SQL
function runQuery(query, params = []) {
  return new Promise((resolve, reject) => {
    if (query.trim().toLowerCase().startsWith('select')) {
      db.all(query, params, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    } else {
      db.run(query, params, function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ 
            changes: this.changes, 
            lastID: this.lastID,
            message: 'Query ejecutada exitosamente'
          });
        }
      });
    }
  });
}

// Rutas de la API
app.get('/api/exercises', (req, res) => {
  const exercisesPath = path.join(__dirname, 'exercises');
  
  try {
    const exercises = fs.readdirSync(exercisesPath)
      .filter(dir => fs.statSync(path.join(exercisesPath, dir)).isDirectory())
      .map(dir => {
        const exercisePath = path.join(exercisesPath, dir);
        const readmePath = path.join(exercisePath, 'README.md');
        
        let description = 'Sin descripción disponible';
        if (fs.existsSync(readmePath)) {
          description = fs.readFileSync(readmePath, 'utf-8');
        }
        
        return {
          id: dir,
          name: dir.replace(/^\d+-/, '').replace(/-/g, ' '),
          description: description
        };
      });
    
    res.json(exercises);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/exercises/:id', (req, res) => {
  const exerciseId = req.params.id;
  const exercisePath = path.join(__dirname, 'exercises', exerciseId);
  
  if (!fs.existsSync(exercisePath)) {
    return res.status(404).json({ error: 'Ejercicio no encontrado' });
  }
  
  try {
    const readmePath = path.join(exercisePath, 'README.md');
    const solutionPath = path.join(exercisePath, 'solution.sql');
    const studentPath = path.join(exercisePath, 'student.sql');
    
    const exercise = {
      id: exerciseId,
      name: exerciseId.replace(/^\d+-/, '').replace(/-/g, ' '),
      description: fs.existsSync(readmePath) ? fs.readFileSync(readmePath, 'utf-8') : 'Sin descripción',
      solution: fs.existsSync(solutionPath) ? fs.readFileSync(solutionPath, 'utf-8') : '',
      studentQuery: fs.existsSync(studentPath) ? fs.readFileSync(studentPath, 'utf-8') : ''
    };
    
    res.json(exercise);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/query', async (req, res) => {
  const { query, exerciseId } = req.body;
  
  if (!query) {
    return res.status(400).json({ error: 'Query es requerida' });
  }
  
  try {
    const result = await runQuery(query);
    
    // Emitir resultado via WebSocket para actualizaciones en tiempo real
    io.emit('queryResult', {
      exerciseId,
      query,
      result,
      timestamp: new Date().toISOString()
    });
    
    res.json({
      success: true,
      result: result,
      query: query
    });
  } catch (error) {
    io.emit('queryError', {
      exerciseId,
      query,
      error: error.message,
      timestamp: new Date().toISOString()
    });
    
    res.status(400).json({
      success: false,
      error: error.message,
      query: query
    });
  }
});

app.post('/api/exercises/:id/save', (req, res) => {
  const exerciseId = req.params.id;
  const { query } = req.body;
  
  const exercisePath = path.join(__dirname, 'exercises', exerciseId);
  const studentPath = path.join(exercisePath, 'student.sql');
  
  if (!fs.existsSync(exercisePath)) {
    return res.status(404).json({ error: 'Ejercicio no encontrado' });
  }
  
  try {
    fs.writeFileSync(studentPath, query, 'utf-8');
    res.json({ success: true, message: 'Consulta guardada exitosamente' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/exercises/:id/test', (req, res) => {
  const exerciseId = req.params.id;
  const { exec } = require('child_process');
  
  // Guardar primero la consulta si se proporciona
  if (req.body.query) {
    const exercisePath = path.join(__dirname, 'exercises', exerciseId);
    const studentPath = path.join(exercisePath, 'student.sql');
    
    if (fs.existsSync(exercisePath)) {
      try {
        fs.writeFileSync(studentPath, req.body.query, 'utf-8');
      } catch (error) {
        return res.status(500).json({ error: 'Error al guardar la consulta: ' + error.message });
      }
    }
  }
  
  // Ejecutar tests de Jest para el ejercicio específico
  const testFile = path.join(__dirname, 'tests', `${exerciseId}.test.js`);
  
  if (!fs.existsSync(testFile)) {
    return res.status(404).json({ 
      success: false, 
      error: 'Archivo de tests no encontrado para este ejercicio' 
    });
  }
  
  const command = `npx jest ${testFile} --json --testLocationInResults`;
  
  exec(command, { cwd: __dirname }, (error, stdout, stderr) => {
    try {
      const output = JSON.parse(stdout);
      
      const testResults = {
        success: output.success,
        numPassedTests: output.numPassedTests,
        numFailedTests: output.numFailedTests,
        numTotalTests: output.numTotalTests,
        tests: []
      };
      
      if (output.testResults && output.testResults.length > 0) {
        const testFile = output.testResults[0];
        
        testFile.assertionResults.forEach(test => {
          testResults.tests.push({
            title: test.title,
            status: test.status,
            duration: test.duration,
            failureMessages: test.failureMessages
          });
        });
      }
      
      res.json(testResults);
      
    } catch (parseError) {
      // Si no se puede parsear JSON, enviar output crudo
      res.json({
        success: false,
        error: 'Error al ejecutar tests',
        rawOutput: stdout || stderr,
        parseError: parseError.message
      });
    }
  });
});

// WebSocket para comunicación en tiempo real
io.on('connection', (socket) => {
  console.log('Usuario conectado:', socket.id);
  
  socket.on('joinExercise', (exerciseId) => {
    socket.join(`exercise-${exerciseId}`);
    console.log(`Usuario ${socket.id} se unió al ejercicio ${exerciseId}`);
  });
  
  socket.on('leaveExercise', (exerciseId) => {
    socket.leave(`exercise-${exerciseId}`);
    console.log(`Usuario ${socket.id} salió del ejercicio ${exerciseId}`);
  });
  
  socket.on('disconnect', () => {
    console.log('Usuario desconectado:', socket.id);
  });
});

// Ruta principal
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Manejo de errores 404
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint no encontrado' });
});

// Manejo de errores globales
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Error interno del servidor' });
});

// Inicializar servidor
async function startServer() {
  try {
    await initDatabase();
    
    server.listen(PORT, () => {
      console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
      console.log(`Base de datos: ${dbPath}`);
    });
  } catch (error) {
    console.error('Error al inicializar el servidor:', error);
    process.exit(1);
  }
}

// Manejar cierre graceful
process.on('SIGINT', () => {
  console.log('\nCerrando servidor...');
  if (db) {
    db.close();
  }
  process.exit(0);
});

startServer();
