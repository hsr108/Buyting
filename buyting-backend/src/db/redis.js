import Redis from "ioredis";

// Redis keeps product lists and waiting sign-ups. When it is down, requests fail at once:
// PostgreSQL answers for the lists, and only email sign-up has to wait.
export const redis = new Redis({
    host: process.env.REDIS_HOST || "localhost",
    enableOfflineQueue: false,
    commandTimeout: 500,
    retryStrategy: () => 5000
});

// Without this, a lost connection would fill the log with long errors.
redis.on("error", (error) => {
    console.error("Redis is not reachable. The shop works without it:", error.message);
});
