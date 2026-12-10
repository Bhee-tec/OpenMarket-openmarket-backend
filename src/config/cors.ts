import { CorsOptions } from "cors";
import { env } from "./env";

const allowedOrigins = [
  env.CLIENT_URL,
];

export const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    // Allow requests without an origin (mobile apps, server-to-server).
    if (!origin) {
      return callback(null, true);
    }

    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(
      new Error("Access denied by CORS policy.")
    );
  },

  methods: [
    "GET",
    "POST",
    "PUT",
    "PATCH",
    "DELETE",
    "OPTIONS",
  ],

  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "X-Requested-With",
  ],

  credentials: true,

  optionsSuccessStatus: 204,
};