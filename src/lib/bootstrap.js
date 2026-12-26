import { dbConnect } from './db.js';
import { ensureSeeded } from './seed/index.js';

const state = globalThis.__czBoot ?? (globalThis.__czBoot = { promise: null });

/**
 * Call before any database work. Connects once, and on a brand-new database
 * loads the starting content and creates the first admin account.
 */
export async function ready() {
  if (!state.promise) {
    state.promise = (async () => {
      await dbConnect();
      await ensureSeeded();
    })().catch((err) => {
      state.promise = null;
      throw err;
    });
  }
  return state.promise;
}
