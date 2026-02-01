import * as SQLite from "expo-sqlite";

// Define the shape of our account metadata
export interface AccountMetadata {
    id: string; // UUID
    issuer: string;
    label: string;
    algorithm: string; // SHA1, SHA256, etc.
    digits: number;
    period: number;
    type: "totp" | "hotp";
    counter?: number; // For HOTP
    icon?: string; // URI or generic name
    order_index: number;
    created_at: number;
}

let db: SQLite.SQLiteDatabase | null = null;

export async function getDB() {
    if (db) return db;
    db = await SQLite.openDatabaseAsync("g_auth_meta.db");
    return db;
}

export async function initDB() {
    const database = await getDB();

    await database.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS accounts (
      id TEXT PRIMARY KEY NOT NULL,
      issuer TEXT NOT NULL,
      label TEXT NOT NULL,
      algorithm TEXT DEFAULT 'SHA1',
      digits INTEGER DEFAULT 6,
      period INTEGER DEFAULT 30,
      type TEXT DEFAULT 'totp',
      counter INTEGER DEFAULT 0,
      icon TEXT,
      order_index INTEGER DEFAULT 0,
      created_at INTEGER NOT NULL
    );
  `);
}

/**
 * Add a new account metadata (NOT THE SECRET)
 */
export async function addAccount(account: AccountMetadata) {
    const database = await getDB();
    await database.runAsync(
        `INSERT INTO accounts (id, issuer, label, algorithm, digits, period, type, counter, icon, order_index, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            account.id,
            account.issuer,
            account.label,
            account.algorithm,
            account.digits,
            account.period,
            account.type,
            account.counter ?? 0,
            account.icon ?? null,
            account.order_index,
            account.created_at,
        ],
    );
}

export async function getAccounts(): Promise<AccountMetadata[]> {
    const database = await getDB();
    const rows = await database.getAllAsync<AccountMetadata>(
        `SELECT * FROM accounts ORDER BY order_index ASC`,
    );
    return rows;
}

export async function updateAccountOrder(id: string, newIndex: number) {
    const database = await getDB();
    await database.runAsync(`UPDATE accounts SET order_index = ? WHERE id = ?`, [
        newIndex,
        id,
    ]);
}

export async function deleteAccount(id: string) {
    const database = await getDB();
    await database.runAsync(`DELETE FROM accounts WHERE id = ?`, [id]);
}

/**
 * Updates basic metadata like label or issuer
 */
export async function updateAccountMetadata(
    id: string,
    issuer: string,
    label: string,
) {
    const database = await getDB();
    await database.runAsync(
        `UPDATE accounts SET issuer = ?, label = ? WHERE id = ?`,
        [issuer, label, id],
    );
}
