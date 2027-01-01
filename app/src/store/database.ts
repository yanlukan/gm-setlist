import { openDB, type IDBPDatabase } from 'idb'

const DB_NAME = 'playbook'
const DB_VERSION = 2

let dbPromise: Promise<IDBPDatabase> | null = null

/** Forget a connection that is gone, unless a newer one has taken its place. */
function forget(gone: Promise<IDBPDatabase>): void {
  if (dbPromise === gone) dbPromise = null
}

export function db(): Promise<IDBPDatabase> {
  // Cache the PROMISE, not the resolved value: concurrent callers during the
  // first open would otherwise each start their own openDB and race.
  if (dbPromise) return dbPromise
  const opening: Promise<IDBPDatabase> = openDB(DB_NAME, DB_VERSION, {
    upgrade(db, oldVersion) {
      if (oldVersion < 1) {
        db.createObjectStore('songEdits', { keyPath: 'title' })
        db.createObjectStore('setlists')
        db.createObjectStore('customSongs')
        db.createObjectStore('settings')
      }
      if (oldVersion < 2) {
        db.createObjectStore('snapshots', { keyPath: 'id', autoIncrement: true })
      }
    },
    // The browser closed the connection itself, as iOS may do to an app left
    // in the background. Kept, it would fail every save until a relaunch.
    terminated: () => forget(opening),
  })
  dbPromise = opening
  opening.catch(() => forget(opening)) // a failed open must not be the answer for good
  return opening
}

export function resetDb(): void {
  const pending = dbPromise
  dbPromise = null
  if (pending) pending.then(d => d.close()).catch(() => {})
}

/**
 * Do one piece of work on the database. When it fails, open the database
 * again and do that same work once more: a connection can be gone without the
 * browser having said so, and the change that finds out must not be the one
 * lost. Browsers do not agree on what that error is called, so any failure
 * gets its second try; a real one (storage full) fails again and is passed on.
 * The work must be safe to do twice.
 */
export async function withDb<T>(work: (d: IDBPDatabase) => Promise<T>): Promise<T> {
  let used: Promise<IDBPDatabase> | null = null
  try {
    used = db()
    return await work(await used)
  } catch {
    // Another failed save may have opened a new one already: then use that
    if (used && used === dbPromise) resetDb()
    return work(await db())
  }
}

/** The last write asked for, by what it writes. */
const lastAsked = new Map<string, object>()

/**
 * A write that replaces what is saved under `what` (one song's edits, one
 * setting). Its second try comes late: when a newer write of the same thing
 * was asked for in the meantime, trying again would put the older one back
 * over it, so it is left to the newer one.
 */
export async function replaceSaved(what: string, work: (d: IDBPDatabase) => Promise<unknown>): Promise<void> {
  const mine = {}
  lastAsked.set(what, mine)
  let tried = false
  await withDb(async d => {
    if (tried && lastAsked.get(what) !== mine) return
    tried = true
    await work(d)
  })
}
