import { closeDatabase, initializeDatabase } from "./pool.js";

try {
    await initializeDatabase();
    console.log("PostgreSQL ready: hotel schema initialized.");
} finally {
    await closeDatabase();
}
