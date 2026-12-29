import { sql } from "./sql.js";

// Each test file starts with empty tables in the test database.
export const emptyDatabase = () => sql("TRUNCATE users, categories CASCADE");
