import fs from 'fs';
import path from 'path';

const endpoint = process.env.CLOUDFLARE_D1_ENDPOINT;
const token = process.env.CLOUDFLARE_API_TOKEN;

async function runSQL(sql) {
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ sql }),
  });
  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Failed to execute SQL: ${res.status} ${res.statusText}\n${errorText}`);
  }
  return await res.json();
}

async function migrate() {
  const migrations = ['0001_initial.sql', '0002_add_constraints_and_rewards.sql'];

  for (const file of migrations) {
    console.log(`Applying ${file}...`);
    const sql = fs.readFileSync(path.join(process.cwd(), 'migrations', file), 'utf-8');
    
    try {
      await runSQL(sql);
      console.log(`✅ Success: ${file}`);
    } catch (e) {
      console.error(`❌ Failed: ${file}\n`, e.message);
      process.exit(1);
    }
  }
  console.log('✅ All migrations complete!');
}

migrate();
