import { S3Client } from "@aws-sdk/client-s3";
import { env } from "./env";

export const storage = new S3Client({
  region: env.STORAGE_REGION || "eu-west-1",

  credentials:
    env.STORAGE_ACCESS_KEY && env.STORAGE_SECRET_KEY
      ? {
          accessKeyId: env.STORAGE_ACCESS_KEY,
          secretAccessKey: env.STORAGE_SECRET_KEY,
        }
      : undefined,
});

export const STORAGE_BUCKET = env.STORAGE_BUCKET;

export default storage;