const fs = require('fs');
const os = require('os');
const path = require('path');

const {
  initializeDatabase,
  getDatabase
} = require('../src/config/database');

async function setupTestDatabase() {
  const tempDirectory = fs.mkdtempSync(
    path.join(os.tmpdir(), 'eventify-test-')
  );

  const testDatabasePath = path.join(tempDirectory, 'test.sqlite');

  await initializeDatabase(testDatabasePath);

  return function cleanup() {
    getDatabase().close();
    fs.rmSync(tempDirectory, { recursive: true, force: true });
  };
}

module.exports = { setupTestDatabase };