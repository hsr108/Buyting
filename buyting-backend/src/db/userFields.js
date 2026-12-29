// The database uses snake_case. The React apps expect these names.
// password_hash and refresh_token are left out, so they can never be sent by mistake.
export const userFields = `
    id AS "_id", name, email, country_code AS "countryCode", phone, avatar, role,
    email_verified AS "emailVerified", is_active AS "isActive",
    created_at AS "createdAt", updated_at AS "updatedAt"`;  