import Redis from "ioredis";
import { env } from "./env";

export const redis = new Redis(env.REDIS_URL, {
  maxRetriesPerRequest: null,
  enableReadyCheck: true,
  lazyConnect: true,
  retryStrategy(times) {
    if (times > 10) {
      console.error("Redis connection retries exceeded.");
      return null;
    }

    return Math.min(times * 500, 5000);
  },
});

redis.on("connect", () => {
  console.log("Redis connecting...");
});

redis.on("ready", () => {
  console.log("Redis is ready.");
});

redis.on("error", (error) => {
  console.error("Redis error:", error.message);
});

redis.on("close", () => {
  console.log("Redis connection closed.");
});

export const connectRedis = async (): Promise<void> => {
  try {
    if (redis.status === "wait") {
      await redis.connect();
    }

    if (redis.status !== "ready") {
      throw new Error("Redis failed to become ready.");
    }
  } catch (error) {
    console.error("Redis connection failed:", error);
    throw error;
  }
};

export const disconnectRedis = async (): Promise<void> => {
  try {
    if (redis.status !== "end") {
      await redis.quit();
    }
  } catch (error) {
    console.error("Redis disconnection failed:", error);
    throw error;
  }
};