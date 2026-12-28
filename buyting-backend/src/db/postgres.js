import pg from "pg";

export const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    connectionTimeoutMillis: 5000
});

// Without this, a lost connection would stop the whole app.
pool.on("error", (error) => {
    console.error("PostgreSQL connection lost:", error.message);
});