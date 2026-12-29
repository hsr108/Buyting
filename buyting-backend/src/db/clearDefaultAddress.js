// The database allows one default address per user, so the old one must go first.
export const clearDefaultAddress = (client, userId) =>
    client.query("UPDATE addresses SET is_default = false WHERE user_id = $1 AND is_default", [userId]);
