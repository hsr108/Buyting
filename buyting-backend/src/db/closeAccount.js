import { pool } from "./postgres.js";

// The row stays, because old orders and reviews point to it. The email becomes free for a new account.
// Returns false when the user still has an open order.
export const closeAccount = async (userId) => {
    const { rowCount } = await pool.query(
        `UPDATE users
         SET is_active = false, refresh_token = NULL, updated_at = now(),
             email = 'deleted_' || id || '_' || email,
             google_id = 'deleted_' || id || '_' || google_id
         WHERE id = $1 AND NOT EXISTS (
             SELECT 1 FROM orders
             WHERE user_id = $1 AND status IN ('pending', 'confirmed', 'processing', 'shipped')
         )`,
        [userId]
    );
    return rowCount > 0;
};
