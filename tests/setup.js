// Jest setup file
const path = require('path');

// Configure test environment
global.testTimeout = 10000;

// Helper function to get database path
global.getDbPath = () => {
  return path.join(__dirname, '..', 'database', 'exercises.db');
};

// Console log configuration for tests
console.log('🧪 Jest test environment configured');
console.log('📁 Database path:', global.getDbPath());
