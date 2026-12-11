
const {
  initializeDatabase,
  getDatabase,
  saveDatabase
} = require('../src/config/database');

async function promoteAdmin() {
  const email = (process.argv[2] || '').trim().toLowerCase();

  if (!email) {
    console.log('Please provide the registered email address.');
    process.exitCode = 1;
    return;
  }

  await initializeDatabase();

  const db = getDatabase();

  db.run(
    'UPDATE users SET role = ? WHERE LOWER(email) = ?',
    ['admin', email]
  );

  if (db.getRowsModified() === 0) {
    console.log('User not found. Register this account first.');
    db.close();
    process.exitCode = 1;
    return;
  }

  saveDatabase();
  db.close();

  console.log('Admin role assigned successfully!');
}

promoteAdmin().catch(error => {
  console.error('Error:', error.message);
  process.exitCode = 1;
});
