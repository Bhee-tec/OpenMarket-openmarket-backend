import app from "./app";
import { env } from "./config/env";
import { connectDatabase, disconnectDatabase } from "./config/database";
import { connectRedis, disconnectRedis } from "./config/redis";

const startServer = async (): Promise<void> => {
  try {
    // Connect to PostgreSQL
    await connectDatabase();
    console.log("PostgreSQL connected successfully.");

    // Connect to Redis
    await connectRedis();
    console.log("Redis connected successfully.");

    // Start HTTP server
    const server = app.listen(env.PORT, () => {
      console.log("-----------------------------------");
      console.log("CMV Market API");
      console.log(`Environment: ${env.NODE_ENV}`);
      console.log(`Port: ${env.PORT}`);
      console.log(`URL: http://localhost:${env.PORT}`);
      console.log("-----------------------------------");
    });

    // Graceful shutdown
    const shutdown = async (signal: string): Promise<void> => {
      console.log(`${signal} received. Shutting down...`);

      server.close(async () => {
        try {
          await disconnectRedis();
          await disconnectDatabase();

          console.log("All connections closed.");
          process.exit(0);
        } catch (error) {
          console.error("Shutdown error:", error);
          process.exit(1);
        }
      });
    };

    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT", () => shutdown("SIGINT"));

    server.on("error", (error) => {
      console.error("HTTP server error:", error);
      process.exit(1);
    });
  } catch (error) {
    console.error("Failed to start CMV Market:", error);

    await disconnectRedis().catch(() => {});
    await disconnectDatabase().catch(() => {});

    process.exit(1);
  }
};

startServer();