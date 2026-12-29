import { pool } from "./postgres.js";

// Runs several writes as one: all are saved, or none.
// Every query inside "work" must use the client it is given, never pool.query.
export const withTransaction = async (work) => {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        const result = await work(client);
        await client.query("COMMIT");
        return result;
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};
