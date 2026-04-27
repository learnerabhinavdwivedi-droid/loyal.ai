import { DatabaseSync } from 'node:sqlite';
import path from 'path';

const dbPath = path.join(process.cwd(), 'local-dev.db');
const db = new DatabaseSync(dbPath);

try {
  db.exec('ALTER TABLE Firms ADD COLUMN geofence_radius INTEGER DEFAULT 100;');
  console.log('Successfully added geofence_radius to Firms table.');
} catch (e) {
  if (e.message.includes('duplicate column name')) {
    console.log('Column already exists.');
  } else {
    console.error('Migration failed:', e.message);
  }
}
