import { redis } from "./redis.js";

// Call it after an admin saves. Visitors then get new lists, and the old ones expire by themselves.
// shortcut: if Redis is down at that moment, an old list can come back for up to 60 seconds. Checkout never uses it.
export const forgetLists = () => redis.incr("products:version").catch(() => {});
