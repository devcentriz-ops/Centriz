// Load the starting content into MongoDB.
//
//   npm run seed          add anything that is missing (safe to repeat)
//   npm run seed:reset    wipe pages, posts and settings, then load them again
//                         (admin users, enquiries and uploaded media are kept)

import nextEnv from '@next/env';

nextEnv.loadEnvConfig(process.cwd());

const { dbConnect, dbDisconnect } = await import('../src/lib/db.js');
const { seedDatabase } = await import('../src/lib/seed/index.js');

const reset = process.argv.includes('--reset');

try {
  await dbConnect();
  await seedDatabase({ reset, log: (message) => console.log(`• ${message}`) });
  console.log('\nDone. Start the site with "npm run dev" and sign in at /admin');
} catch (err) {
  console.error('\nSeeding failed:', err.message);
  process.exitCode = 1;
} finally {
  await dbDisconnect();
}
