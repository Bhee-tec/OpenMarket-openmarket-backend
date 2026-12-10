import express, { Application } from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import compression from "compression";
import morgan from "morgan";

import { corsOptions } from "./config/cors";
import { errorMiddleware } from "./middleware/error.middleware";
import { apiLimiter } from "./middleware/rate-limit.middleware";
import routes from "./routes";

const app: Application = express();

// ==========================================
// SECURITY MIDDLEWARE
// ==========================================

app.use(helmet());

app.use(cors(corsOptions));

// ==========================================
// REQUEST PARSING
// ==========================================

app.use(express.json({ limit: "10mb" }));

app.use(express.urlencoded({
  extended: true,
  limit: "10mb",
}));

app.use(cookieParser());

// ==========================================
// PERFORMANCE
// ==========================================

app.use(compression());

// ==========================================
// LOGGING
// ==========================================

if (process.env.NODE_ENV !== "test") {
  app.use(morgan("combined"));
}

// ==========================================
// RATE LIMITING
// ==========================================

app.use("/api", apiLimiter);

// ==========================================
// HEALTH CHECK
// ==========================================

app.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "CMV Market API is running.",
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

// ==========================================
// API ROUTES
// ==========================================

app.use("/api", routes);

// ==========================================
// 404 HANDLER
// ==========================================

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: "The requested resource was not found.",
  });
});

// ==========================================
// GLOBAL ERROR HANDLER
// ==========================================

app.use(errorMiddleware);

export default app;