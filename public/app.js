// Inicializar Socket.IO
const socket = io();

// Variables globales
let currentExerciseId = null;
let sqlEditor = null;

// Inicializar CodeMirror
document.addEventListener('DOMContentLoaded', function() {
    sqlEditor = CodeMirror.fromTextArea(document.getElementById('sqlEditor'), {
        mode: 'text/x-sql',
        theme: 'monokai',
        lineNumbers: true,
        autoCloseBrackets: true,
        matchBrackets: true,
        indentWithTabs: true,
        smartIndent: true,
        lineWrapping: true,
        extraKeys: {
            "Ctrl-Enter": runQuery,
            "Ctrl-S": saveQuery
        }
    });

    sqlEditor.setSize(null, 300);
    
    // Cargar ejercicios
    loadExercises();
    
    // Event listeners
    document.getElementById('runQuery').addEventListener('click', runQuery);
    document.getElementById('saveQuery').addEventListener('click', saveQuery);
    document.getElementById('runTests').addEventListener('click', runTests);
    
    // Sidebar de ejercicios
    initializeSidebar();
});

// Inicializar sidebar de ejercicios
function initializeSidebar() {
    const toggle = document.getElementById('exercisesToggle');
    const sidebar = document.getElementById('exercisesSidebar');
    const overlay = document.getElementById('sidebarOverlay');
    const closeBtn = document.getElementById('closeSidebar');
    
    // Mostrar sidebar al pasar el mouse sobre el botón
    toggle.addEventListener('mouseenter', showSidebar);
    
    // Mostrar sidebar al hacer clic en el botón
    toggle.addEventListener('click', showSidebar);
    
    // Cerrar sidebar
    closeBtn.addEventListener('click', hideSidebar);
    overlay.addEventListener('click', hideSidebar);
    
    function showSidebar() {
        sidebar.classList.remove('-translate-x-full');
        sidebar.classList.add('translate-x-0');
        overlay.classList.remove('hidden');
        overlay.classList.add('block');
    }
    
    function hideSidebar() {
        sidebar.classList.remove('translate-x-0');
        sidebar.classList.add('-translate-x-full');
        overlay.classList.remove('block');
        overlay.classList.add('hidden');
    }
    
    // Mantener el sidebar abierto mientras el mouse esté sobre él
    sidebar.addEventListener('mouseenter', function() {
        sidebar.classList.remove('-translate-x-full');
        sidebar.classList.add('translate-x-0');
    });
}

// Cargar lista de ejercicios
async function loadExercises() {
    try {
        const response = await fetch('/api/exercises');
        const exercises = await response.json();
        
        const exercisesList = document.getElementById('exercisesList');
        exercisesList.innerHTML = '';
        
        exercises.forEach(exercise => {
            const exerciseElement = document.createElement('div');
            exerciseElement.className = 'p-3 bg-gray-700 rounded-md cursor-pointer hover:bg-gray-600 transition-colors';
            exerciseElement.innerHTML = `
                <h3 class="font-semibold text-blue-300">${exercise.name}</h3>
                <p class="text-sm text-gray-400 mt-1">${exercise.id}</p>
            `;
            
            exerciseElement.addEventListener('click', () => loadExercise(exercise.id));
            exercisesList.appendChild(exerciseElement);
        });
    } catch (error) {
        showError('Error al cargar ejercicios: ' + error.message);
    }
}

// Cargar ejercicio específico
async function loadExercise(exerciseId) {
    try {
        const response = await fetch(`/api/exercises/${exerciseId}`);
        const exercise = await response.json();
        
        currentExerciseId = exerciseId;
        
        // Ocultar mensaje de "no hay ejercicio" y mostrar descripción
        const noExerciseMessage = document.getElementById('noExerciseMessage');
        const descriptionElement = document.getElementById('exerciseDescription');
        
        if (noExerciseMessage) {
            noExerciseMessage.classList.add('hidden');
        }
        
        descriptionElement.classList.remove('hidden');
        
        // Convertir Markdown a HTML básico (reemplazar saltos de línea y formato básico)
        const formattedDescription = exercise.description
            .replace(/^# (.*$)/gim, '<h1 class="text-2xl font-bold mb-3">$1</h1>')
            .replace(/^## (.*$)/gim, '<h2 class="text-xl font-semibold mb-2 text-blue-300">$1</h2>')
            .replace(/^### (.*$)/gim, '<h3 class="text-lg font-semibold mb-2 text-green-300">$1</h3>')
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/`(.*?)`/g, '<code class="bg-gray-800 px-1 rounded">$1</code>')
            .replace(/```([\s\S]*?)```/g, '<pre class="bg-gray-800 p-3 rounded my-2 overflow-x-auto">$1</pre>')
            .replace(/\n\n/g, '</p><p class="mb-2">')
            .replace(/^- (.*$)/gim, '<li class="ml-4">• $1</li>');
        
        descriptionElement.querySelector('.prose').innerHTML = '<p class="mb-2">' + formattedDescription + '</p>';
        
        // Cargar consulta del estudiante
        sqlEditor.setValue(exercise.studentQuery || '');
        
        // Unirse al ejercicio via WebSocket
        socket.emit('joinExercise', exerciseId);
        
        // Actualizar UI
        updateActiveExercise(exerciseId);
        clearResults();
        
        // Ocultar sidebar al seleccionar ejercicio
        hideSidebarAfterSelection();
        
    } catch (error) {
        showError('Error al cargar ejercicio: ' + error.message);
    }
}

// Función para ocultar el sidebar después de seleccionar un ejercicio
function hideSidebarAfterSelection() {
    const sidebar = document.getElementById('exercisesSidebar');
    const overlay = document.getElementById('sidebarOverlay');
    
    sidebar.classList.remove('translate-x-0');
    sidebar.classList.add('-translate-x-full');
    overlay.classList.remove('block');
    overlay.classList.add('hidden');
}

// Ejecutar consulta
async function runQuery() {
    if (!sqlEditor.getValue().trim()) {
        showError('Por favor, escribe una consulta SQL');
        return;
    }
    
    const query = sqlEditor.getValue();
    
    try {
        showLoading();
        
        const response = await fetch('/api/query', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                query: query,
                exerciseId: currentExerciseId
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showResults(data.result);
        } else {
            showError(data.error);
        }
        
    } catch (error) {
        showError('Error al ejecutar consulta: ' + error.message);
    }
}

// Guardar consulta
async function saveQuery() {
    if (!currentExerciseId) {
        showError('Selecciona un ejercicio primero');
        return;
    }
    
    const query = sqlEditor.getValue();
    
    try {
        const response = await fetch(`/api/exercises/${currentExerciseId}/save`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ query: query })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showSuccess('Consulta guardada exitosamente');
        } else {
            showError(data.error);
        }
        
    } catch (error) {
        showError('Error al guardar consulta: ' + error.message);
    }
}

// Ejecutar tests
async function runTests() {
    if (!currentExerciseId) {
        showError('Selecciona un ejercicio primero');
        return;
    }
    
    const query = sqlEditor.getValue();
    
    try {
        showLoading('Ejecutando tests con Jest...');
        
        const response = await fetch(`/api/exercises/${currentExerciseId}/test`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ query: query })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showTestResults(data);
        } else {
            showError(data.error || 'Error al ejecutar tests');
        }
        
    } catch (error) {
        showError('Error al ejecutar tests: ' + error.message);
    }
}

// Mostrar resultados de tests
function showTestResults(testData) {
    const resultsElement = document.getElementById('results');
    
    if (testData.error) {
        resultsElement.innerHTML = `
            <div class="space-y-2">
                <p class="text-red-400">❌ Error al ejecutar tests</p>
                <p class="text-gray-400">${testData.error}</p>
                ${testData.rawOutput ? `<pre class="text-xs text-gray-500 mt-2 overflow-x-auto">${testData.rawOutput}</pre>` : ''}
            </div>
        `;
        return;
    }
    
    const passedTests = testData.numPassedTests || 0;
    const failedTests = testData.numFailedTests || 0;
    const totalTests = testData.numTotalTests || 0;
    
    let html = '<div class="space-y-4">';
    
    // Resumen
    html += '<div class="p-4 rounded-md ' + (testData.success ? 'bg-green-900/30 border border-green-600' : 'bg-red-900/30 border border-red-600') + '">';
    html += `<h3 class="text-lg font-semibold mb-2 ${testData.success ? 'text-green-400' : 'text-red-400'}">`;
    html += testData.success ? '✅ Todos los tests pasaron' : '❌ Algunos tests fallaron';
    html += '</h3>';
    html += `<p class="text-sm">Total: ${totalTests} | Pasados: ${passedTests} | Fallidos: ${failedTests}</p>`;
    html += '</div>';
    
    // Detalles de cada test
    if (testData.tests && testData.tests.length > 0) {
        html += '<div class="space-y-2">';
        
        testData.tests.forEach((test, index) => {
            const isPassed = test.status === 'passed';
            const icon = isPassed ? '✅' : '❌';
            const color = isPassed ? 'text-green-400' : 'text-red-400';
            const bgColor = isPassed ? 'bg-green-900/20' : 'bg-red-900/20';
            
            html += `<div class="p-3 rounded-md ${bgColor}">`;
            html += `<div class="flex items-start">`;
            html += `<span class="mr-2">${icon}</span>`;
            html += `<div class="flex-1">`;
            html += `<p class="${color} font-medium">${test.title}</p>`;
            
            if (test.duration) {
                html += `<p class="text-xs text-gray-500 mt-1">${test.duration}ms</p>`;
            }
            
            if (!isPassed && test.failureMessages && test.failureMessages.length > 0) {
                html += '<div class="mt-2 text-sm text-gray-300">';
                test.failureMessages.forEach(msg => {
                    // Limpiar y formatear el mensaje de error
                    const cleanMsg = msg.replace(/\u001b\[\d+m/g, '').trim();
                    html += `<pre class="text-xs overflow-x-auto bg-gray-900 p-2 rounded mt-1">${cleanMsg}</pre>`;
                });
                html += '</div>';
            }
            
            html += '</div></div></div>';
        });
        
        html += '</div>';
    }
    
    html += '</div>';
    
    resultsElement.innerHTML = html;
}

// Mostrar resultados
function showResults(result) {
    const resultsElement = document.getElementById('results');
    
    if (Array.isArray(result)) {
        // Mostrar tabla de resultados
        let html = '<div class="overflow-x-auto">';
        
        if (result.length > 0) {
            const columns = Object.keys(result[0]);
            
            html += '<table class="w-full text-sm border-collapse">';
            html += '<thead><tr class="border-b border-gray-600">';
            
            columns.forEach(col => {
                html += `<th class="text-left p-2 font-semibold text-blue-300">${col}</th>`;
            });
            
            html += '</tr></thead><tbody>';
            
            result.forEach((row, index) => {
                html += `<tr class="border-b border-gray-700 ${index % 2 === 0 ? 'bg-gray-800' : 'bg-gray-750'}">`;
                columns.forEach(col => {
                    html += `<td class="p-2">${row[col] !== null ? row[col] : '<span class="text-gray-500">NULL</span>'}</td>`;
                });
                html += '</tr>';
            });
            
            html += '</tbody></table>';
        } else {
            html += '<p class="text-yellow-400">No se encontraron resultados</p>';
        }
        
        html += `</div><div class="mt-4 text-sm text-gray-400">Resultados: ${result.length} filas</div>`;
        resultsElement.innerHTML = html;
        
    } else if (typeof result === 'object') {
        // Mostrar información de la consulta
        resultsElement.innerHTML = `
            <div class="space-y-2">
                <p class="text-green-400">✓ ${result.message || 'Consulta ejecutada exitosamente'}</p>
                ${result.changes ? `<p class="text-blue-300">Filas afectadas: ${result.changes}</p>` : ''}
                ${result.lastID ? `<p class="text-blue-300">Último ID insertado: ${result.lastID}</p>` : ''}
                ${result.status ? `<p class="text-yellow-300">${result.status}</p>` : ''}
            </div>
        `;
    } else {
        resultsElement.innerHTML = `<p class="text-green-400">${result}</p>`;
    }
}

// Mostrar error
function showError(message) {
    const resultsElement = document.getElementById('results');
    resultsElement.innerHTML = `<p class="text-red-400">❌ Error: ${message}</p>`;
}

// Mostrar éxito
function showSuccess(message) {
    const resultsElement = document.getElementById('results');
    resultsElement.innerHTML = `<p class="text-green-400">✓ ${message}</p>`;
}

// Mostrar loading
function showLoading(message = 'Ejecutando consulta...') {
    const resultsElement = document.getElementById('results');
    resultsElement.innerHTML = `
        <div class="flex items-center">
            <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-400 mr-2"></div>
            <p class="text-blue-400">${message}</p>
        </div>
    `;
}

// Limpiar resultados
function clearResults() {
    const resultsElement = document.getElementById('results');
    resultsElement.innerHTML = '<p class="text-gray-400 italic">Los resultados aparecerán aquí...</p>';
}

// Actualizar ejercicio activo en la UI
function updateActiveExercise(exerciseId) {
    const exerciseElements = document.querySelectorAll('#exercisesList > div');
    exerciseElements.forEach(el => {
        el.classList.remove('border-2', 'border-blue-500');
        if (el.querySelector('p').textContent === exerciseId) {
            el.classList.add('border-2', 'border-blue-500');
        }
    });
    
    // Actualizar el botón flotante para mostrar que hay un ejercicio activo
    const toggleBtn = document.getElementById('exercisesToggle');
    toggleBtn.classList.add('ring-4', 'ring-blue-400', 'ring-opacity-50');
}

// WebSocket event handlers
socket.on('connect', () => {
    const statusElement = document.getElementById('connectionStatus');
    statusElement.className = 'fixed bottom-4 right-4 px-4 py-2 rounded-full text-sm bg-green-800';
    statusElement.innerHTML = `
        <span class="flex items-center">
            <div class="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
            Conectado
        </span>
    `;
});

socket.on('disconnect', () => {
    const statusElement = document.getElementById('connectionStatus');
    statusElement.className = 'fixed bottom-4 right-4 px-4 py-2 rounded-full text-sm bg-red-800';
    statusElement.innerHTML = `
        <span class="flex items-center">
            <div class="w-2 h-2 bg-red-400 rounded-full mr-2"></div>
            Desconectado
        </span>
    `;
});

socket.on('queryResult', (data) => {
    console.log('Resultado recibido via WebSocket:', data);
});

socket.on('queryError', (data) => {
    console.log('Error recibido via WebSocket:', data);
});
