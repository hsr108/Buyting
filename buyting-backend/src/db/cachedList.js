import { redis } from "./redis.js";

// Returns the list saved in Redis, or loads it from PostgreSQL and keeps it for 60 seconds.
export const cachedList = async (name, load) => {
    let key;
    try {
        const version = await redis.get("products:version");
        key = `products:v${version ?? 0}:${name}`;
        const saved = await redis.get(key);
        if (saved) return JSON.parse(saved);
    } catch {
        // Redis is down: PostgreSQL answers
    }

    const list = await load();
    if (key) await redis.set(key, JSON.stringify(list), "EX", 60).catch(() => {});
    return list;
};
