import { DatabaseSync } from 'node:sqlite';
import path from 'path';

// Store in the project root so it persists
const dbPath = path.join(process.cwd(), 'local-dev.db');
const db = new DatabaseSync(dbPath);

export function executeSqlLocal(sql: string, params: (string | number | boolean | null)[]): any[] {
  // node:sqlite requires params to be passed but doesn't handle objects/arrays well if not specified cleanly
  // For basic SELECT/INSERT/UPDATE, prepare + all/run works.
  const stmt = db.prepare(sql);
  
  const mappedParams = params.map(p => typeof p === 'boolean' ? (p ? 1 : 0) : p);
  
  if (sql.trim().toUpperCase().startsWith('SELECT') || sql.trim().toUpperCase().startsWith('PRAGMA')) {
    return stmt.all(...mappedParams);
  } else {
    const info = stmt.run(...mappedParams);
    // If it's returning anything (e.g. RETURNING clause) we might want all(), but standard CF D1 queries usually don't
    return []; 
  }
}

export function executeBatchLocal(statements: string[]): void {
  for (const sql of statements) {
    if (sql.trim()) {
      db.exec(sql);
    }
  }
}
