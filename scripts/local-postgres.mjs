import EmbeddedPostgres from 'embedded-postgres';
import path from 'node:path';
import fs from 'node:fs';

const dataDir = path.resolve(process.cwd(), '.pgdata');
const isInitOnly = process.argv.includes('--init-only');

async function main() {
  const alreadyExists = fs.existsSync(path.join(dataDir, 'PG_VERSION'));
  const pg = new EmbeddedPostgres({
    databaseDir: dataDir,
    user: 'postgres',
    password: 'postgres',
    port: 54329,
    persistent: true,
    onLog: (msg) => {
      if (process.env.DEBUG_PG) console.log('[pg]', msg);
    },
    onError: (err) => {
      console.error('[pg-error]', err);
    },
  });

  if (!alreadyExists) {
    console.log('Initialising local PostgreSQL cluster in .pgdata...');
    await pg.initialise();
  }

  console.log('Starting local PostgreSQL on 127.0.0.1:54329...');
  await pg.start();

  try {
    await pg.createDatabase('crk_law_chambers');
    console.log('Created database crk_law_chambers.');
  } catch {
    // Database already exists
  }

  console.log('PostgreSQL ready: postgresql://postgres:postgres@127.0.0.1:54329/crk_law_chambers');

  if (isInitOnly) {
    await pg.stop();
    process.exit(0);
  }

  const shutdown = async () => {
    console.log('\nStopping local PostgreSQL...');
    await pg.stop();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
