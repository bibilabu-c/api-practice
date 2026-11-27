import "dotenv/config";
import { Pool } from "pg";
import { readFile } from "node:fs/promises";

const connectionString = process.env.DATABASE_URL?.trim();
if (!connectionString) {
    throw new Error("DATABASE_URL is required. Copy .env.example to .env and configure PostgreSQL.");
}

const postgresPool = new Pool({ connectionString });

export async function initializeDatabase(): Promise<void> {
    const schema = await readFile(new URL("../sql/schema.sql", import.meta.url), "utf8");
    const statements = schema.split(";").map((statement) => statement.trim()).filter(Boolean);
    for (const statement of statements) {
        await postgresPool.query(statement);
    }
}

export async function closeDatabase(): Promise<void> {
    await postgresPool.end();
}

const pool = {
    async query<T>(sql: string, params: unknown[] = []): Promise<{ rows: T[]; rowCount: number }> {
        const result = await postgresPool.query(sql, params as any[]);
        return { rows: result.rows as T[], rowCount: result.rowCount ?? 0 };
    }
};

export default pool;
