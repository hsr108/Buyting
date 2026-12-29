import pg from "pg";

// Port 5434 is the test database. The real one is on 5433.
const pool = new pg.Pool({
    connectionString: "postgres://buyting:buyting@localhost:5434/buyting_test",
    allowExitOnIdle: true
});

// Runs one query in the test database and returns the rows.
export const sql = async (text, values) => (await pool.query(text, values)).rows;
