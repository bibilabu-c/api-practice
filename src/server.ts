import app from "./app.js";
import { closeDatabase, initializeDatabase } from "./db/pool.js";

const PORT = Number(process.env.PORT ?? 3000);

await initializeDatabase();

const server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT} with PostgreSQL`);
});

for (const signal of ["SIGINT", "SIGTERM"] as const) {
    process.once(signal, () => {
        server.close(() => {
            void closeDatabase().catch(console.error);
        });
    });
}
