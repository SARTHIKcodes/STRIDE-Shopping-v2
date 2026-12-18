import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

// Touch the database using the same generated client and URL as the API,
// then let Prisma apply the tracked migrations.
if (!process.env.DATABASE_URL?.startsWith('file:')) {
  console.error('SQLite requires DATABASE_URL="file:./stride.db" in backend/.env. Clear any old DATABASE_URL from your terminal.');
  process.exit(1);
}
const db = new PrismaClient();
try {
  await db.$queryRaw`SELECT 1`;
} finally {
  await db.$disconnect();
}
const require = createRequire(import.meta.url);
const result = spawnSync(process.execPath, [require.resolve('prisma/build/index.js'), 'migrate', 'deploy'], { stdio: 'inherit', env: process.env });
if (result.error) throw result.error;
process.exit(result.status ?? 1);
