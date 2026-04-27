import fs from 'fs';
import path from 'path';

async function migrateLocal() {
  const { executeBatchLocal } = await import('./lib/local-sqlite');
  const migrations = ['0001_initial.sql', '0002_add_constraints_and_rewards.sql'];

  for (const file of migrations) {
    console.log(`Applying ${file} to LOCAL sqlite...`);
    const sql = fs.readFileSync(path.join(process.cwd(), 'migrations', file), 'utf-8');
    
    // Split into statements
    const stmts = sql.split(';').map(s => s.trim()).filter(s => s.length > 0);
    try {
      executeBatchLocal(stmts);
      console.log(`✅ Success: ${file}`);
    } catch (e: any) {
      console.error(`❌ Failed: ${file}\n`, e.message);
      process.exit(1);
    }
  }
  console.log('✅ Local migrations complete!');
}

migrateLocal();
