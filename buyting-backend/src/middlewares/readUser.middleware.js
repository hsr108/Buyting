import jwt from "jsonwebtoken";

// For public pages: remembers who is logged in, for the activity log only. It protects nothing.
// Without a good token the visitor stays anonymous and the page still opens.
export const readUser = (req, res, next) => {
    const token = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ", "");
    try {
        const { _id } = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, { algorithms: ["HS256"] });
        req.user = { _id };
    } catch {
        // not logged in
    }
    next();
};
